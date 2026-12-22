#!/usr/bin/env python3
"""
Servidor local HTTP i WebSockets per al Truc Valencià
Suporta joc en xarxa local (Zona Wi-Fi / Hotspot) sense dependències externes.
"""

import http.server
import socket
import socketserver
import os
import sys
import json
import hashlib
import base64
import struct
import threading
import time
import re
import html
from urllib.parse import urlsplit, parse_qs, quote

# Assegura que la consola no falle amb caràcters UTF-8 a Windows
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

def get_local_ip():
    """Detecta la IP local de la màquina a la xarxa Wi-Fi/Hotspot/LAN"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        ip = s.getsockname()[0]
    except Exception:
        try:
            ip = socket.gethostbyname(socket.gethostname())
        except Exception:
            ip = '127.0.0.1'
    finally:
        s.close()
    return ip

# --- PROTOCOL WEBSOCKET RFC 6455 EN PYTHON PUR ---

def ws_make_handshake(key):
    magic = b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
    sha1 = hashlib.sha1(key.encode('utf-8') + magic).digest()
    accept = base64.b64encode(sha1).decode('utf-8')
    return (
        "HTTP/1.1 101 Switching Protocols\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
    ).encode('utf-8')

def ws_encode_frame(data, opcode=0x1):
    payload = data.encode('utf-8') if isinstance(data, str) else data
    length = len(payload)
    if length <= 125:
        header = bytes([0x80 | opcode, length])
    elif length <= 65535:
        header = bytes([0x80 | opcode, 126]) + struct.pack('>H', length)
    else:
        header = bytes([0x80 | opcode, 127]) + struct.pack('>Q', length)
    return header + payload

def ws_read_frame(sock):
    """Llig i descodifica un frame de WebSocket des del socket client"""
    header = sock.recv(2)
    if not header or len(header) < 2:
        return None, None
    b1, b2 = header[0], header[1]
    fin = bool(b1 & 0x80)
    opcode = b1 & 0x0f
    masked = bool(b2 & 0x80)
    payload_len = b2 & 0x7f

    if payload_len == 126:
        ext = sock.recv(2)
        if len(ext) < 2: return None, None
        payload_len = struct.unpack('>H', ext)[0]
    elif payload_len == 127:
        ext = sock.recv(8)
        if len(ext) < 8: return None, None
        payload_len = struct.unpack('>Q', ext)[0]

    mask = None
    if masked:
        mask = sock.recv(4)
        if len(mask) < 4: return None, None

    # Llig tot el payload
    payload = bytearray()
    while len(payload) < payload_len:
        chunk = sock.recv(min(4096, payload_len - len(payload)))
        if not chunk:
            return None, None
        payload.extend(chunk)

    if masked and mask:
        for i in range(len(payload)):
            payload[i] ^= mask[i % 4]

    return opcode, payload

# --- GESTOR DE SALES MULTIJUGADOR ---

class Room:
    def __init__(self, code, mode='2v2'):
        self.code = code
        self.mode = mode  # '2v2' o '1v1'
        self.max_seats = 4 if mode == '2v2' else 2
        self.lock = threading.Lock()
        self.started = False
        
        # Sillas predeterminadas
        if mode == '2v2':
            self.seats = [
                {"id": 0, "name": "Tú (Anfitrión)", "isBot": False, "connected": False, "ws": None, "avatar": "🧑‍🌾", "role": "Anfitrión"},
                {"id": 1, "name": "Batiste", "isBot": True, "connected": True, "ws": None, "avatar": "🧔", "role": "Rival"},
                {"id": 2, "name": "Pepet", "isBot": True, "connected": True, "ws": None, "avatar": "🧑‍🌾", "role": "Compañero"},
                {"id": 3, "name": "Vicent", "isBot": True, "connected": True, "ws": None, "avatar": "👴", "role": "Rival"},
            ]
        else:
            self.seats = [
                {"id": 0, "name": "Tú (Anfitrión)", "isBot": False, "connected": False, "ws": None, "avatar": "🧑‍🌾", "role": "Anfitrión"},
                {"id": 1, "name": "Vicent", "isBot": True, "connected": True, "ws": None, "avatar": "👴", "role": "Rival"},
            ]

    def get_info(self):
        with self.lock:
            return {
                "room": self.code,
                "mode": self.mode,
                "started": self.started,
                "seats": [
                    {
                        "id": s["id"],
                        "name": s["name"],
                        "isBot": s["isBot"],
                        "connected": s["connected"],
                        "avatar": s["avatar"],
                        "role": s["role"]
                    } for s in self.seats
                ]
            }

    def broadcast(self, message_dict, exclude_ws=None):
        raw = ws_encode_frame(json.dumps(message_dict))
        with self.lock:
            for s in self.seats:
                ws = s.get("ws")
                if ws and ws != exclude_ws and s.get("connected"):
                    try:
                        ws.sendall(raw)
                    except Exception:
                        pass

    def send_to_seat(self, seat_idx, message_dict):
        raw = ws_encode_frame(json.dumps(message_dict))
        with self.lock:
            if 0 <= seat_idx < len(self.seats):
                ws = self.seats[seat_idx].get("ws")
                if ws and self.seats[seat_idx].get("connected"):
                    try:
                        ws.sendall(raw)
                    except Exception:
                        pass

ROOMS = {}
ROOMS_LOCK = threading.Lock()

def get_or_create_room(code='TRUC', mode='2v2'):
    with ROOMS_LOCK:
        if code not in ROOMS or ROOMS[code].started or ROOMS[code].mode != mode:
            ROOMS[code] = Room(code, mode)
        return ROOMS[code]

# --- MANEJADOR DE CONNEXIONS WEBSOCKET ---

def handle_websocket(sock, client_addr):
    current_room = None
    current_seat = None

    try:
        while True:
            opcode, payload = ws_read_frame(sock)
            if opcode is None or opcode == 0x8:  # Connexió tancada
                break
            if opcode == 0x9:  # Ping
                sock.sendall(ws_encode_frame(payload, opcode=0xA))
                continue
            if opcode == 0x1:  # Text frame
                text = payload.decode('utf-8', errors='replace')
                try:
                    msg = json.loads(text)
                except Exception:
                    continue

                mtype = msg.get("type")

                # 0. Keepalive ping (evita desconnexions per inactivitat en Render)
                if mtype == "ping":
                    try:
                        sock.sendall(ws_encode_frame(json.dumps({"type": "pong"})))
                    except Exception:
                        pass
                    continue

                # 1. Crear Sala
                if mtype == "create_room":
                    code = msg.get("room", "TRUC").upper().strip()
                    mode = msg.get("mode", "2v2")
                    name = msg.get("name", "Tu (Amfitrió)")
                    current_room = get_or_create_room(code, mode)
                    with current_room.lock:
                        current_room.mode = mode
                        current_room.max_seats = 4 if mode == '2v2' else 2
                        current_room.seats[0]["name"] = name
                        current_room.seats[0]["connected"] = True
                        current_room.seats[0]["ws"] = sock
                        current_seat = 0

                    sock.sendall(ws_encode_frame(json.dumps({
                        "type": "room_created",
                        "seat": 0,
                        "roomInfo": current_room.get_info()
                    })))

                # 2. Unir-se a Sala
                elif mtype == "join_room":
                    code = msg.get("room", "TRUC").upper().strip()
                    name = msg.get("name", "Convidat")
                    seat_req = msg.get("seatRequested")

                    with ROOMS_LOCK:
                        current_room = ROOMS.get(code)

                    if not current_room:
                        sock.sendall(ws_encode_frame(json.dumps({
                            "type": "error",
                            "message": f"La sala #{code} no existe o el anfitrión se ha desconectado."
                        })))
                        continue

                    if current_room.started:
                        sock.sendall(ws_encode_frame(json.dumps({
                            "type": "error",
                            "message": f"¡La partida en la sala #{code} ya ha empezado!"
                        })))
                        continue

                    assigned_seat = None

                    with current_room.lock:
                        # Si ha demanat una cadira concreta i és vàlida:
                        if seat_req is not None and isinstance(seat_req, int) and 1 <= seat_req < len(current_room.seats):
                            target_s = current_room.seats[seat_req]
                            # Si té un bot o no té connexió websocket viva, agafa-la!
                            if target_s["isBot"] or not target_s.get("ws"):
                                assigned_seat = seat_req

                        # Si no o si estava ocupada per altre humà, agafa la primera disponible
                        if assigned_seat is None:
                            for s in current_room.seats[1:]:
                                if s["isBot"] or not s.get("ws"):
                                    assigned_seat = s["id"]
                                    break

                        if assigned_seat is not None:
                            s = current_room.seats[assigned_seat]
                            s["name"] = name
                            s["isBot"] = False
                            s["connected"] = True
                            s["ws"] = sock
                            current_seat = assigned_seat

                    if assigned_seat is not None:
                        sock.sendall(ws_encode_frame(json.dumps({
                            "type": "room_joined",
                            "seat": assigned_seat,
                            "roomInfo": current_room.get_info()
                        })))
                        current_room.broadcast({
                            "type": "lobby_update",
                            "roomInfo": current_room.get_info(),
                            "msg": f"¡{name} se ha sentado en la silla {assigned_seat + 1}!"
                        }, exclude_ws=sock)
                    else:
                        sock.sendall(ws_encode_frame(json.dumps({
                            "type": "error",
                            "message": "¡La sala ya está llena!"
                        })))

                # 3. Canviar Bot / Humà a una cadira (sols amfitrió)
                elif mtype == "toggle_bot":
                    if current_room and current_seat == 0:
                        seat_idx = msg.get("seat")
                        is_bot = msg.get("isBot", True)
                        bot_name = msg.get("botName", "Bot")
                        with current_room.lock:
                            if 1 <= seat_idx < len(current_room.seats):
                                s = current_room.seats[seat_idx]
                                s["isBot"] = is_bot
                                s["name"] = bot_name if is_bot else "Esperando amigo..."
                                s["connected"] = is_bot
                                if is_bot:
                                    s["ws"] = None

                        current_room.broadcast({
                            "type": "lobby_update",
                            "roomInfo": current_room.get_info()
                        })

                # 4. Començar Partida
                elif mtype == "start_game":
                    if current_room:
                        with current_room.lock:
                            current_room.started = True
                        current_room.broadcast({
                            "type": "game_started",
                            "roomInfo": current_room.get_info()
                        })

                # 5. Reemissió d'esdeveniments de joc (cartes, truc, envit, veus)
                elif mtype == "game_event":
                    if current_room:
                        target = msg.get("target", "all")
                        event_data = msg.get("event")
                        if target == "all":
                            current_room.broadcast({
                                "type": "game_event",
                                "fromSeat": current_seat,
                                "event": event_data
                            }, exclude_ws=sock)
                        elif isinstance(target, int):
                            current_room.send_to_seat(target, {
                                "type": "game_event",
                                "fromSeat": current_seat,
                                "event": event_data
                            })

    except Exception:
        pass
    finally:
        # Quan un jugador es desconnecta
        if current_room and current_seat is not None:
            with current_room.lock:
                if current_seat < len(current_room.seats):
                    s = current_room.seats[current_seat]
                    s["connected"] = False
                    s["ws"] = None
                    if current_seat != 0:
                        s["isBot"] = True
                        s["name"] = f"Bot ({s.get('role', 'Rival')})"
            current_room.broadcast({
                "type": "player_disconnected",
                "seat": current_seat,
                "roomInfo": current_room.get_info()
            })
            # Neteja de la sala si ja no queda cap persona connectada
            with current_room.lock:
                any_connected = any(s.get("connected") and not s.get("isBot") for s in current_room.seats)
            if not any_connected:
                with ROOMS_LOCK:
                    if current_room.code in ROOMS and ROOMS[current_room.code] is current_room:
                        del ROOMS[current_room.code]
        try:
            sock.close()
        except Exception:
            pass

# --- CATÀLEG DINÀMIC DE JOCS ESO I APK ---

def extract_html_title(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            head = f.read(4096)
        m = re.search(r'<title[^>]*>(.*?)</title>', head, re.IGNORECASE | re.DOTALL)
        if m:
            title = html.unescape(re.sub(r'\s+', ' ', m.group(1)).strip())
            if title:
                return title
    except Exception:
        pass
    base = os.path.splitext(os.path.basename(filepath))[0]
    return base.replace('_', ' ').replace('-', ' ').strip()

def scan_games_catalog(base_dir):
    juegos_dir = os.path.join(base_dir, 'juegos')
    catalog_meta = {}
    catalog_path = os.path.join(juegos_dir, 'catalogo.json')
    if os.path.isfile(catalog_path):
        try:
            with open(catalog_path, 'r', encoding='utf-8') as f:
                catalog_meta = json.load(f)
        except Exception:
            catalog_meta = {}

    courses = {'1eso': [], '2eso': []}
    for course in ('1eso', '2eso'):
        cdir = os.path.join(juegos_dir, course)
        if not os.path.isdir(cdir):
            continue
        entries = sorted(os.listdir(cdir), key=lambda x: x.lower())
        for name in entries:
            full = os.path.join(cdir, name)
            rel_key = None
            url = None
            html_file = None

            if os.path.isfile(full) and name.lower().endswith('.html'):
                rel_key = f"{course}/{name}"
                url = f"/juegos/{course}/{quote(name)}"
                html_file = full
            elif os.path.isdir(full) and os.path.isfile(os.path.join(full, 'index.html')):
                rel_key = f"{course}/{name}/index.html"
                url = f"/juegos/{course}/{quote(name)}/"
                html_file = os.path.join(full, 'index.html')

            if not rel_key or not html_file:
                continue

            meta = catalog_meta.get(rel_key, {})
            courses[course].append({
                "id": rel_key,
                "title": meta.get("title") or extract_html_title(html_file),
                "description": meta.get("description", "Juego educativo interactivo listo para jugar en el navegador."),
                "icon": meta.get("icon", "🎮"),
                "tag": meta.get("tag", "1.º ESO" if course == "1eso" else "2.º ESO"),
                "order": meta.get("order", 999),
                "url": url,
            })
        courses[course].sort(key=lambda item: (item.get("order", 999), item["title"].lower()))

    apk_path = os.path.join(base_dir, 'truc-valencia.apk')
    apk_available = os.path.isfile(apk_path)
    apk_size = os.path.getsize(apk_path) if apk_available else 0
    apk_info = {
        "available": apk_available,
        "filename": "truc-valencia.apk",
        "url": "/descargar/truc-valencia.apk",
        "sizeBytes": apk_size,
        "sizeLabel": f"{apk_size / (1024 * 1024):.1f} MB" if apk_available else "",
    }
    return {"apk": apk_info, "courses": courses}


# --- SERVIDOR HTTP INTEGRAT AMB SUPORT WEBSOCKET ---

class UnifiedHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Desactiva memòria cau durant el desenvolupament i joc local
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def guess_type(self, path):
        if path.endswith('.apk'):
            return 'application/vnd.android.package-archive'
        if path.endswith('.webmanifest') or path.endswith('.json'):
            return 'application/manifest+json'
        if path.endswith('.js'):
            return 'application/javascript'
        if path.endswith('.css'):
            return 'text/css'
        return super().guess_type(path)

    def serve_apk_download(self):
        apk_path = os.path.join(os.getcwd(), 'truc-valencia.apk')
        if not os.path.isfile(apk_path):
            self.send_error(404, "APK no disponible en el servidor")
            return
        size = os.path.getsize(apk_path)
        self.send_response(200)
        self.send_header('Content-Type', 'application/vnd.android.package-archive')
        self.send_header('Content-Disposition', 'attachment; filename="truc-valencia.apk"')
        self.send_header('Content-Length', str(size))
        self.end_headers()
        with open(apk_path, 'rb') as f:
            while True:
                chunk = f.read(65536)
                if not chunk:
                    break
                self.wfile.write(chunk)

    def do_GET(self):
        parsed = urlsplit(self.path)
        clean_path = parsed.path
        query_params = parse_qs(parsed.query)

        # Endpoint d'informació de xarxa per al codi QR
        if clean_path == '/api/info':
            local_ip = get_local_ip()
            host_header = self.headers.get('Host')
            proto = self.headers.get('X-Forwarded-Proto', 'https' if host_header and ('.onrender.com' in host_header or '.railway.app' in host_header) else 'http')
            if host_header and not host_header.startswith('localhost') and not host_header.startswith('127.0.0.1') and not host_header.startswith('192.168.'):
                public_url = f"{proto}://{host_header}"
            else:
                public_url = f"http://{local_ip}:{self.server.server_address[1]}"
            info = {
                "ip": host_header or local_ip,
                "port": self.server.server_address[1],
                "url": public_url
            }
            body = json.dumps(info).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        # Endpoint dinàmic amb el catàleg de jocs ESO i informació de l'APK
        if clean_path == '/api/juegos':
            payload = scan_games_catalog(os.getcwd())
            body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        # Descàrrega directa de l'APK Android
        if clean_path in ('/descargar/truc-valencia.apk', '/truc-valencia.apk'):
            self.serve_apk_download()
            return

        # Comprovació de connexió WebSocket a /ws
        upgrade = self.headers.get('Upgrade', '').lower()
        if upgrade == 'websocket':
            key = self.headers.get('Sec-WebSocket-Key')
            if key:
                handshake_resp = ws_make_handshake(key)
                self.connection.sendall(handshake_resp)
                self.close_connection = True
                # Executa la connexió WebSocket directament en este fil de connexió
                handle_websocket(self.connection, self.client_address)
                return

        # Ruta /truc/ -> redirigix a /truc per a mantindre rutes relatives netes
        if clean_path == '/truc/':
            target = '/truc' + (f'?{parsed.query}' if parsed.query else '')
            self.send_response(302)
            self.send_header('Location', target)
            self.end_headers()
            return

        # Ruta /truc -> obri el joc del Truc Valencià (index.html)
        if clean_path == '/truc':
            self.path = '/index.html' + (f'?{parsed.query}' if parsed.query else '')
            super().do_GET()
            return

        # Ruta arrel /: si porta ?join= (codi QR del Truc), entra directe al Truc; si no, mostra el portal
        if clean_path == '/':
            if 'join' in query_params:
                self.path = '/index.html' + (f'?{parsed.query}' if parsed.query else '')
            elif os.path.isfile(os.path.join(os.getcwd(), 'portal.html')):
                self.path = '/portal.html'
            super().do_GET()
            return

        super().do_GET()

class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True

def run_server(port=8000):
    directory = os.path.dirname(os.path.abspath(__file__))
    os.chdir(directory)

    # Suport per a variables d'entorn al núvol (Render, Railway, etc.)
    env_port = os.environ.get('PORT')
    if env_port:
        try:
            port = int(env_port)
        except ValueError:
            pass

    local_ip = get_local_ip()
    server = None
    port_range = [port] if env_port else range(port, port + 25)
    for p in port_range:
        try:
            server = ThreadingTCPServer(("0.0.0.0", p), UnifiedHTTPRequestHandler)
            port = p
            break
        except OSError:
            continue

    if not server:
        print("Error: No s'ha pogut obrir cap port lliure.")
        sys.exit(1)

    url_mobile = f"http://{local_ip}:{port}"
    url_local = f"http://localhost:{port}"

    print("\n" + "=" * 66)
    print("      🃏 TRUC VALENCIÀ - SERVIDOR MULTIJUGADOR LOCAL 🌐")
    print("=" * 66)
    print(f"\n  [IP LOCAL / WI-FI HOTSPOT]: {local_ip}")
    print(f"  [AMFITRIÓ]: Obre al teu navegador: {url_local}")
    print(f"  [CONVIDATS]: Els teus amics escanegen el QR o entren a:")
    print(f"\n      👉  {url_mobile}  👈\n")
    print("  [ZONA WI-FI / HOTSPOT]:")
    print("     1. Activa la 'Zona Wi-Fi' al teu mòbil Android.")
    print("     2. Els teus amics es connecten al teu Wi-Fi.")
    print("     3. Clic 'Multijugador Local' i escanegen el QR del teu mòbil!")
    print("\n" + "=" * 66)
    print(" Prem [Ctrl + C] per aturar el servidor.\n")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor aturat. Fins prompte!")
        server.server_close()

if __name__ == '__main__':
    run_server()
