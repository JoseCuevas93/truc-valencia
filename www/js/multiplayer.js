/**
 * Truc Valencià - Mòdul Multijugador en Xarxa Local (Zona Wi-Fi / Hotspot)
 * Gestiona WebSocket, Lobby de sala amb Codi QR, cadires amb Bots i sincronització.
 */

const ONLINE_PUBLIC_ORIGIN = 'https://truc-valencia.onrender.com';
const ONLINE_WS_URL = 'wss://truc-valencia.onrender.com/ws';

class TrucMultiplayer {
  constructor(app) {
    this.app = app;
    this.ws = null;
    this.isHost = false;
    this.isRoomReady = false;
    this.roomCode = 'TRUC';
    this.mySeat = 0;
    this.mode = '2v2';
    this.seats = [];
    this.isConnected = false;
    this.localServerUrl = this.resolvePublicUrl();
    this.qrCodeInstance = null;
    this.pingInterval = null;
    this.connectTimeout = null;
    this.pendingDealEvent = null;
    this.gameStarted = false;

    this.initDOM();
  }

  isLocalOrAppHost() {
    const h = window.location.hostname || '';
    const p = window.location.protocol || '';
    return (
      p === 'capacitor:' ||
      p === 'file:' ||
      !h ||
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '0.0.0.0'
    );
  }

  resolvePublicUrl() {
    if (this.isLocalOrAppHost()) {
      return ONLINE_PUBLIC_ORIGIN;
    }
    const origin = `${window.location.protocol}//${window.location.host}`;
    if (/localhost|127\.0\.0\.1|capacitor:/i.test(origin)) {
      return ONLINE_PUBLIC_ORIGIN;
    }
    return origin;
  }

  resolveWsUrl() {
    if (this.isLocalOrAppHost()) {
      return ONLINE_WS_URL;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 25000);
  }

  stopHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    if (this.connectTimeout) {
      clearTimeout(this.connectTimeout);
      this.connectTimeout = null;
    }
  }

  initDOM() {
    this.modalLobby = document.getElementById('modal-multiplayer-lobby');
    this.modalJoin = document.getElementById('modal-join-room');
    this.qrContainer = document.getElementById('lobby-qrcode');
    this.qrUrlText = document.getElementById('lobby-url-text');
    this.lobbyRoomTitle = document.getElementById('lobby-room-title');
    this.lobbySeatsContainer = document.getElementById('lobby-seats-grid');
    this.btnStartMpGame = document.getElementById('btn-start-mp-game');
    this.btnCancelLobby = document.getElementById('btn-cancel-lobby');
    this.lobbyStatusMsg = document.getElementById('lobby-status-msg');
    this.lobbyRoomCodeBadge = document.getElementById('lobby-room-code-badge');

    if (this.btnStartMpGame) {
      this.btnStartMpGame.addEventListener('click', () => this.handleStartGame());
    }
    if (this.btnCancelLobby) {
      this.btnCancelLobby.addEventListener('click', () => this.disconnectAndClose());
    }

    // Botons per a canviar modalitat (2v2 o 1v1) a la sala
    const btn2v2 = document.getElementById('btn-mp-mode-2v2');
    const btn1v1 = document.getElementById('btn-mp-mode-1v1');
    if (btn2v2) {
      btn2v2.addEventListener('click', () => {
        if (!this.isHost) return;
        this.switchMode('2v2');
      });
    }
    if (btn1v1) {
      btn1v1.addEventListener('click', () => {
        if (!this.isHost) return;
        this.switchMode('1v1');
      });
    }
  }

  // Detecta URL del servidor via API o host actual (mai retorna localhost per al QR)
  async fetchServerInfo() {
    // En APK Android o localhost, usem sempre el servidor online públic de Render
    if (this.isLocalOrAppHost()) {
      this.localServerUrl = ONLINE_PUBLIC_ORIGIN;
      // Llança un ping HTTP en paral·lel per a despertar Render si estava en repòs
      fetch(`${ONLINE_PUBLIC_ORIGIN}/api/info`).catch(() => {});
      return { url: this.localServerUrl };
    }

    try {
      const res = await fetch('/api/info');
      if (res.ok) {
        const data = await res.json();
        if (data && data.url && !/localhost|127\.0\.0\.1/i.test(data.url)) {
          this.localServerUrl = data.url;
          return data;
        }
      }
    } catch (e) {
      console.warn('No s\'ha pogut obtindre /api/info');
    }

    this.localServerUrl = this.resolvePublicUrl();
    return { url: this.localServerUrl };
  }

  // Connecta al servidor WebSocket amb reintents automàtics (per si Render està despertant-se)
  connect(onOpen, attempt = 1) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.isConnected = true;
      this.startHeartbeat();
      if (onOpen) onOpen();
      return;
    }

    // Neteja socket anterior si estava mig obert o tancant-se
    if (this.ws) {
      try { this.ws.onopen = null; this.ws.onclose = null; this.ws.onerror = null; this.ws.onmessage = null; } catch (e) {}
      try { this.ws.close(); } catch (e) {}
      this.ws = null;
    }
    this.stopHeartbeat();

    const wsUrl = this.resolveWsUrl();
    const maxAttempts = 3;

    if (attempt === 1) {
      this.showLobbyStatus('⏳ Conectando con el servidor online...', 'warn');
    } else {
      this.showLobbyStatus(`⏳ Despertando servidor online... (intento ${attempt}/${maxAttempts})`, 'warn');
    }

    if (wsUrl === ONLINE_WS_URL) {
      fetch(`${ONLINE_PUBLIC_ORIGIN}/api/info`).catch(() => {});
    }

    let opened = false;
    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    this.connectTimeout = setTimeout(() => {
      if (!opened && this.ws === ws) {
        try { ws.close(); } catch (e) {}
      }
    }, 15000);

    ws.onopen = () => {
      if (this.ws !== ws) return;
      opened = true;
      if (this.connectTimeout) {
        clearTimeout(this.connectTimeout);
        this.connectTimeout = null;
      }
      this.isConnected = true;
      this.startHeartbeat();
      if (onOpen) onOpen();
    };

    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'pong') return;
        this.handleServerMessage(msg);
      } catch (err) {
        console.error('Error parsejant missatge WebSocket:', err);
      }
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.stopHeartbeat();
      this.isConnected = false;
      this.isRoomReady = false;

      if (!opened && attempt < maxAttempts) {
        setTimeout(() => {
          if (this.ws === ws || this.ws === null) {
            this.connect(onOpen, attempt + 1);
          }
        }, 2000);
        return;
      }

      if (!opened) {
        this.showLobbyStatus('❌ No se pudo conectar con el servidor online. Comprueba tu conexión e inténtalo de nuevo.', 'error');
      } else {
        this.showLobbyStatus('Conexión perdida con el servidor.', 'error');
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket Error:', err);
    };
  }

  send(obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  generateRoomCode() {
    // Genera un codi aleatori de 4 caràcters fàcils de llegir (sense caràcters confusos com 0/O, 1/I)
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // --- ACCIONS DE L'AMFITRIÓ ---

  async hostCreateRoom(mode = '2v2', hostName = 'Tú (Anfitrión)') {
    this.gameStarted = false;
    this.isRoomReady = false;
    this.pendingDealEvent = null;
    this.seats = [];
    this.roomCode = this.generateRoomCode();
    this.mode = mode;
    this.isHost = true;
    this.mySeat = 0;
    this.localServerUrl = this.resolvePublicUrl();

    this.openLobbyModal();
    await this.fetchServerInfo();

    this.connect(() => {
      this.send({
        type: 'create_room',
        room: this.roomCode,
        mode: this.mode,
        name: hostName
      });
    });
  }

  switchMode(newMode) {
    if (!this.isHost || !this.isConnected) return;
    this.mode = newMode;

    const btn2v2 = document.getElementById('btn-mp-mode-2v2');
    const btn1v1 = document.getElementById('btn-mp-mode-1v1');
    if (btn2v2) btn2v2.classList.toggle('active', newMode === '2v2');
    if (btn1v1) btn1v1.classList.toggle('active', newMode === '1v1');

    this.send({
      type: 'create_room',
      room: this.roomCode,
      mode: newMode,
      name: 'Tú (Anfitrión)'
    });
  }

  toggleBot(seatIdx, isBot, botName) {
    if (!this.isHost) return;
    this.send({
      type: 'toggle_bot',
      seat: seatIdx,
      isBot: isBot,
      botName: botName
    });
  }

  handleStartGame() {
    if (!this.isHost || !this.isConnected || !this.isRoomReady) return;
    this.send({ type: 'start_game' });
    this.onGameStarted();
  }

  // --- ACCIONS DEL CONVIDAT ---

  renderJoinSeatChoices(mode = '2v2') {
    const container = document.getElementById('join-seats-selection');
    if (!container) return;
    container.innerHTML = '';

    const choices = (mode === '2v2') ? [
      { seat: 2, title: "Compañero del Anfitrión", desc: "Silla 3 (Arriba) • Juegas con el Anfitrión", avatar: "🧑‍🌾", badge: "💚 Nuestro Equipo", recommended: true },
      { seat: 1, title: "Rival 1", desc: "Silla 2 (Derecha) • Equipo contrario", avatar: "🧔", badge: "⚔️ Equipo Rival" },
      { seat: 3, title: "Rival 2", desc: "Silla 4 (Izquierda) • Equipo contrario", avatar: "👴", badge: "⚔️ Equipo Rival" },
    ] : [
      { seat: 1, title: "Rival Mano a Mano", desc: "Silla 2 • Frente al Anfitrión", avatar: "👴", badge: "⚔️ Rival", recommended: true }
    ];

    this.selectedJoinSeat = choices[0].seat;

    choices.forEach(ch => {
      const el = document.createElement('div');
      el.className = `join-seat-choice ${ch.recommended ? 'selected' : ''}`;
      el.setAttribute('data-seat', ch.seat);
      el.innerHTML = `
        <div class="choice-avatar">${ch.avatar}</div>
        <div class="choice-info">
          <div class="choice-title-row">
            <span class="choice-title">${ch.title}</span>
            <span class="choice-badge">${ch.badge}</span>
          </div>
          <div class="choice-sub">${ch.desc}</div>
        </div>
      `;
      el.addEventListener('click', () => {
        container.querySelectorAll('.join-seat-choice').forEach(c => c.classList.remove('selected'));
        el.classList.add('selected');
        this.selectedJoinSeat = ch.seat;
      });
      container.appendChild(el);
    });
  }

  joinRoom(roomCode = 'TRUC', playerName = 'Amigo', seatRequested = null) {
    this.gameStarted = false;
    this.isRoomReady = false;
    this.pendingDealEvent = null;
    this.seats = [];
    this.roomCode = (roomCode || 'TRUC').trim().toUpperCase();
    this.isHost = false;
    this.selectedJoinSeat = seatRequested !== null ? seatRequested : (this.selectedJoinSeat || 2);
    this.localServerUrl = this.resolvePublicUrl();

    this.openLobbyModal();
    this.showLobbyStatus(`⏳ Conectando a la sala #${this.roomCode}...`, 'warn');

    this.fetchServerInfo().then(() => {
      this.connect(() => {
        this.send({
          type: 'join_room',
          room: this.roomCode,
          name: playerName,
          seatRequested: this.selectedJoinSeat
        });
      });
    });
  }

  disconnectAndClose() {
    this.gameStarted = false;
    this.isRoomReady = false;
    this.pendingDealEvent = null;
    this.seats = [];
    this.stopHeartbeat();
    if (this.ws) {
      try { this.ws.onclose = null; this.ws.onerror = null; } catch (e) {}
      try { this.ws.close(); } catch (e) {}
      this.ws = null;
    }
    this.isConnected = false;
    this.app.isMultiplayer = false;
    if (this.app.updateOnlineSignalsVisibility) {
      this.app.updateOnlineSignalsVisibility();
    }
    if (this.modalLobby) this.modalLobby.classList.remove('active');
    if (this.modalJoin) this.modalJoin.classList.remove('active');
    if (this.app.modalWelcome) this.app.modalWelcome.classList.add('active');
  }

  // --- REBUDA DE MISSATGES DEL SERVIDOR ---

  handleServerMessage(msg) {
    switch (msg.type) {
      case 'room_created':
        this.mySeat = msg.seat;
        this.seats = msg.roomInfo.seats;
        this.mode = msg.roomInfo.mode;
        this.isRoomReady = true;
        this.renderLobbyUI(msg.roomInfo);
        this.showLobbyStatus('✅ Sala lista. Comparte el QR o el código con tus amigos.', 'info');
        this.app.isMultiplayer = true;
        this.openLobbyModal();
        break;

      case 'room_joined':
        this.mySeat = msg.seat;
        this.seats = msg.roomInfo.seats;
        this.mode = msg.roomInfo.mode;
        this.isRoomReady = true;
        this.renderLobbyUI(msg.roomInfo);
        this.showLobbyStatus('✅ Conectado. Esperando a que el anfitrión empiece la partida...', 'info');
        this.app.isMultiplayer = true;
        if (this.modalJoin) this.modalJoin.classList.remove('active');
        this.openLobbyModal();
        break;

      case 'lobby_update':
        this.seats = msg.roomInfo.seats;
        this.renderLobbyUI(msg.roomInfo);
        if (msg.msg) this.showLobbyStatus(msg.msg, 'info');
        break;

      case 'game_started':
        this.seats = msg.roomInfo.seats;
        this.onGameStarted();
        break;

      case 'game_event':
        this.handleIncomingGameEvent(msg.fromSeat, msg.event);
        break;

      case 'player_disconnected':
        this.showLobbyStatus(`Un jugador de la silla ${msg.seat + 1} se ha desconectado.`, 'warn');
        if (msg.roomInfo) {
          this.seats = msg.roomInfo.seats;
          this.renderLobbyUI(msg.roomInfo);
        }
        break;

      case 'error':
        alert(msg.message || 'Error en la sala');
        this.disconnectAndClose();
        break;
    }
  }

  // --- RENDERITZAT DEL LOBBY I QR CODE ---

  openLobbyModal() {
    if (this.app.modalWelcome) this.app.modalWelcome.classList.remove('active');
    if (this.modalLobby) {
      this.modalLobby.classList.add('active');

      const btn2v2 = document.getElementById('btn-mp-mode-2v2');
      const btn1v1 = document.getElementById('btn-mp-mode-1v1');
      if (btn2v2) btn2v2.classList.toggle('active', this.mode === '2v2');
      if (btn1v1) btn1v1.classList.toggle('active', this.mode === '1v1');

      if (!this.seats || this.seats.length === 0) {
        const defaultSeats = this.mode === '2v2' ? [
          { id: 0, name: 'Tú (Anfitrión)', isBot: false, connected: true, avatar: '🧑‍🌾', role: 'Anfitrión' },
          { id: 1, name: 'Batiste', isBot: true, connected: true, avatar: '🧔', role: 'Rival' },
          { id: 2, name: 'Pepet', isBot: true, connected: true, avatar: '🧑‍🌾', role: 'Compañero' },
          { id: 3, name: 'Vicent', isBot: true, connected: true, avatar: '👴', role: 'Rival' },
        ] : [
          { id: 0, name: 'Tú (Anfitrión)', isBot: false, connected: true, avatar: '🧑‍🌾', role: 'Anfitrión' },
          { id: 1, name: 'Vicent', isBot: true, connected: true, avatar: '👴', role: 'Rival' },
        ];
        this.renderLobbyUI({ room: this.roomCode, mode: this.mode, seats: defaultSeats });
      }
    }
  }

  renderLobbyUI(roomInfo) {
    this.mode = roomInfo.mode || this.mode;
    if (this.lobbyRoomTitle) {
      this.lobbyRoomTitle.textContent = `Sala: #${roomInfo.room} (${this.mode === '2v2' ? '2 vs 2' : '1 vs 1'})`;
    }
    if (this.lobbyRoomCodeBadge) {
      this.lobbyRoomCodeBadge.textContent = roomInfo.room;
    }

    const btn2v2 = document.getElementById('btn-mp-mode-2v2');
    const btn1v1 = document.getElementById('btn-mp-mode-1v1');
    if (btn2v2) btn2v2.classList.toggle('active', this.mode === '2v2');
    if (btn1v1) btn1v1.classList.toggle('active', this.mode === '1v1');

    // URL pública garantida (mai localhost) per a que els amics escanegen el QR
    let baseUrl = this.localServerUrl || this.resolvePublicUrl();
    if (!baseUrl || /localhost|127\.0\.0\.1|capacitor:/i.test(baseUrl)) {
      baseUrl = ONLINE_PUBLIC_ORIGIN;
    }
    baseUrl = baseUrl.replace(/\/+$/, '');
    const joinUrl = `${baseUrl}/?join=${roomInfo.room}&mode=${roomInfo.mode}`;
    if (this.qrUrlText) {
      this.qrUrlText.textContent = joinUrl;
    }

    // Generació del Codi QR offline amb QRCode.js
    if (this.qrContainer && typeof QRCode !== 'undefined') {
      this.qrContainer.innerHTML = '';
      try {
        this.qrCodeInstance = new QRCode(this.qrContainer, {
          text: joinUrl,
          width: 124,
          height: 124,
          colorDark: '#0a1c12',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      } catch (e) {
        console.warn('Error generant QR:', e);
      }
    }

    // Renderitza les Cadires de la Sala
    if (this.lobbySeatsContainer) {
      this.lobbySeatsContainer.innerHTML = '';
      const defaultBotNames = ['Tu', 'Batiste', 'Pepet', 'Vicent'];

      roomInfo.seats.forEach((seat, idx) => {
        const isMySeat = (idx === this.mySeat);
        const card = document.createElement('div');
        card.className = `lobby-seat-card ${isMySeat ? 'my-seat' : ''} ${seat.isBot ? 'bot-seat' : (seat.connected ? 'human-seat' : 'empty-seat')}`;

        let statusText = '';
        if (seat.isBot) statusText = '🤖 Bot IA';
        else if (seat.connected) statusText = isMySeat ? '👑 Tú (Anfitrión)' : '📱 Invitado';
        else statusText = '⏳ Esperando amigo...';

        let botToggleBtn = '';
        if (this.isHost && idx !== 0) {
          if (seat.isBot) {
            botToggleBtn = `<button class="btn-toggle-bot remove-bot" data-seat="${idx}">✕ Vaciar</button>`;
          } else if (!seat.connected) {
            botToggleBtn = `<button class="btn-toggle-bot add-bot" data-seat="${idx}" data-name="${defaultBotNames[idx]}">+ Bot ${defaultBotNames[idx]}</button>`;
          }
        }

        card.innerHTML = `
          <div class="seat-badge-idx">Silla ${idx + 1} (${seat.role || ''})</div>
          <div class="seat-avatar">${seat.avatar || '👤'}</div>
          <div class="seat-name">${seat.name}</div>
          <div class="seat-status-pill ${seat.isBot ? 'is-bot' : (seat.connected ? 'is-connected' : 'is-empty')}">${statusText}</div>
          ${botToggleBtn ? `<div class="seat-actions">${botToggleBtn}</div>` : ''}
        `;

        this.lobbySeatsContainer.appendChild(card);
      });

      // Bindea els botons de canviar Bot
      if (this.isHost) {
        this.lobbySeatsContainer.querySelectorAll('.btn-toggle-bot.add-bot').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const sIdx = parseInt(e.target.getAttribute('data-seat'), 10);
            const bName = e.target.getAttribute('data-name') || 'Bot';
            this.toggleBot(sIdx, true, bName);
          });
        });

        this.lobbySeatsContainer.querySelectorAll('.btn-toggle-bot.remove-bot').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const sIdx = parseInt(e.target.getAttribute('data-seat'), 10);
            this.toggleBot(sIdx, false, 'Esperando amigo...');
          });
        });
      }
    }

    // Botó de Començar Partida: sols visible i actiu per a l'amfitrió quan la sala està connectada
    if (this.btnStartMpGame) {
      if (this.isHost) {
        this.btnStartMpGame.style.display = 'block';
        if (!this.isConnected || !this.isRoomReady) {
          this.btnStartMpGame.disabled = true;
          this.btnStartMpGame.textContent = '⏳ Conectando al servidor...';
        } else {
          // Comprova si totes les cadires estan plenes (per humans o bots)
          const allReady = roomInfo.seats.every(s => s.isBot || s.connected);
          this.btnStartMpGame.disabled = !allReady;
          this.btnStartMpGame.textContent = allReady ? '▶ EMPEZAR PARTIDA' : 'Esperando jugadores o bots...';
        }
      } else {
        this.btnStartMpGame.style.display = 'none';
      }
    }
  }

  showLobbyStatus(text, type = 'info') {
    if (this.lobbyStatusMsg) {
      this.lobbyStatusMsg.textContent = text;
      this.lobbyStatusMsg.className = `lobby-status-msg status-${type}`;
    }
  }

  // --- INICI DE LA PARTIDA MULTIJUGADOR ---

  onGameStarted() {
    if (this.gameStarted) return;
    this.gameStarted = true;
    if (this.modalLobby) this.modalLobby.classList.remove('active');

    // Configura mode a l'app sense llançar encara una mà local aleatòria
    this.app.isMultiplayer = true;
    this.app.mySeat = this.mySeat;
    this.app.hasChosenMode = true;
    this.app.setupMode(this.mode, false);
    if (this.app.updateOnlineSignalsVisibility) {
      this.app.updateOnlineSignalsVisibility();
    }

    // Actualitza noms i avatars a la taula segons la perspectiva d'este mòbil
    this.updateTablePerspective();

    this.app.engine.resetMatch();
    this.app.cleanTableUI();
    this.app.updateScoreboard();
    this.app.renderCoffeeBoard();

    if (this.isHost) {
      // Espera un instant breu perquè els convidats acaben d'obrir la taula abans de rebre deal_hand
      this.app.scheduleGameTimeout(() => {
        this.app.startHand();
      }, 200);
    } else if (this.pendingDealEvent) {
      const pending = this.pendingDealEvent;
      this.pendingDealEvent = null;
      this.applyDealHand(pending);
    }
  }

  // Mapeig relatiu: en este mòbil, JO sempre estic a baix (posició 0)
  getRelativeSeat(absPlayerIdx) {
    if (this.mode === '2v2') {
      return (absPlayerIdx - this.mySeat + 4) % 4;
    } else {
      return (absPlayerIdx - this.mySeat + 2) % 2;
    }
  }

  updateTablePerspective() {
    const is2v2 = this.mode === '2v2';
    const nameBottom = document.querySelector('#p1-area .player-name');
    const avBottom = document.querySelector('#p1-area .player-avatar');
    const myName = this.seats[this.mySeat] ? this.seats[this.mySeat].name : 'Tu';

    if (!is2v2) {
      const oppSeat = (this.mySeat + 1) % 2;
      const oppInfo = this.seats[oppSeat] || { name: 'Rival', avatar: '👴' };
      if (nameBottom) nameBottom.textContent = `${myName} (Tu)`;
      if (avBottom && this.seats[this.mySeat] && this.seats[this.mySeat].avatar) {
        avBottom.textContent = this.seats[this.mySeat].avatar;
      }
      if (this.app.elNameTop) this.app.elNameTop.textContent = oppInfo.name || 'Rival';
      if (this.app.elLabelTeam2) this.app.elLabelTeam2.textContent = oppInfo.name || 'Rival';
      if (this.app.elAvatarTop && oppInfo.avatar) this.app.elAvatarTop.textContent = oppInfo.avatar;
      return;
    }

    // Slots relatius a la pantalla:
    // rel 0 -> Baix (Jo)
    // rel 1 -> Dreta
    // rel 2 -> Dalt (El meu company)
    // rel 3 -> Esquerra
    const names = {};
    for (let p = 0; p < 4; p++) {
      const rel = this.getRelativeSeat(p);
      const s = this.seats[p] || { name: `Jugador ${p + 1}` };
      names[rel] = s.name;
    }

    const nameTop = document.querySelector('#box-square-top .player-name');
    const nameLeft = document.querySelector('#box-square-left .player-name');
    const nameRight = document.querySelector('#box-square-right .player-name');

    const avTop = document.querySelector('#box-square-top .player-avatar');
    const avLeft = document.querySelector('#box-square-left .player-avatar');
    const avRight = document.querySelector('#box-square-right .player-avatar');

    if (nameBottom) nameBottom.textContent = `${myName} (Tu)`;
    if (nameTop) nameTop.textContent = names[2] || 'Pepet';
    if (nameRight) nameRight.textContent = names[1] || 'Batiste';
    if (nameLeft) nameLeft.textContent = names[3] || 'Vicent';

    const avatars = {};
    for (let p = 0; p < 4; p++) {
      const rel = this.getRelativeSeat(p);
      const s = this.seats[p] || {};
      avatars[rel] = s.avatar || (p === 0 ? '🧑‍🌾' : (p === 1 ? '🧔' : (p === 2 ? '🧑‍🌾' : '👴')));
    }
    if (avBottom && avatars[0]) avBottom.textContent = avatars[0];
    if (avTop && avatars[2]) avTop.textContent = avatars[2];
    if (avRight && avatars[1]) avRight.textContent = avatars[1];
    if (avLeft && avatars[3]) avLeft.textContent = avatars[3];
  }

  // L'amfitrió envia a cada client sols la seua mà de cartes
  hostBroadcastDeal() {
    if (!this.isHost) return;
    const h = this.app.engine.currentHand;
    if (!h) return;

    for (let p = 1; p < this.app.engine.playerCount; p++) {
      const seat = this.seats[p];
      if (seat && !seat.isBot && seat.connected) {
        this.send({
          type: 'game_event',
          target: p,
          event: {
            action: 'deal_hand',
            hand: h.hands[p],
            manoIndex: h.manoIndex,
            dealerIndex: this.app.engine.dealerIndex,
            scores: this.app.engine.scores
          }
        });
      }
    }
  }

  // Comprova si un equip té algun jugador humà connectat
  hasHumanInTeam(team) {
    if (!this.seats || !Array.isArray(this.seats)) {
      return team === 'team1';
    }
    for (let i = 0; i < this.seats.length; i++) {
      if (TrucEngine.getPlayerTeam(i) === team) {
        const s = this.seats[i];
        if (i === 0 && (!s || !s.isBot)) {
          return true;
        }
        if (s && !s.isBot && s.connected) {
          return true;
        }
      }
    }
    return false;
  }

  applyDealHand(event) {
    this.app.lastResolvedTrickIndex = -1;
    this.app.isAiThinking = false;
    this.app.engine.dealerIndex = event.dealerIndex;
    if (event.scores) {
      this.app.engine.scores = { ...event.scores };
    }
    const h = this.app.engine.startNewHand();
    h.hands[this.mySeat] = event.hand;
    h.manoIndex = event.manoIndex;
    h.turnIndex = event.manoIndex;
    this.app.engine.dealerIndex = event.dealerIndex;
    h.envit.playerPoints[this.mySeat] = TrucEngine.calculateEnvit(event.hand);

    this.app.cleanTableUI();
    this.app.renderPlayerCards();
    this.app.renderOtherPlayersCards();
    this.app.updateManoBadges();
    this.app.updateBetStatus();
    this.app.updateScoreboard();
    this.app.updateActionButtons();
  }

  // --- REBUDA I REEMISSIÓ D'ESDEVENIMENTS DE JOC ---

  handleIncomingGameEvent(fromSeat, event) {
    if (!event) return;

    // Ignora els teus propis esdeveniments si vénen retransmesos pel servidor
    if (event.player !== undefined && event.player === this.mySeat && event.action !== 'card_played_sync') {
      return;
    }

    // 1. Repartiment de mà rebut pel client
    if (event.action === 'deal_hand') {
      if (!this.gameStarted) {
        this.pendingDealEvent = event;
        return;
      }
      this.applyDealHand(event);
      return;
    }

    // 2. Jugada de carta
    if (event.action === 'play_card') {
      if (this.isHost) {
        // L'amfitrió valida i executa la carta al motor
        this.app.engine.playCard(fromSeat, event.card, true);
        if (this.app.engine.mode === '2v2') {
          this.app.renderSquareTableCards();
        } else {
          this.app.renderTableCards1v1();
        }
        this.app.renderOtherPlayersCards();
        trucAudio.playCardSlap();
        this.app.checkTrickOrTurn();

        // Emet la carta a tots els altres mòbils
        this.send({
          type: 'game_event',
          target: 'all',
          event: {
            action: 'card_played_sync',
            player: fromSeat,
            card: event.card,
            turnIndex: this.app.engine.currentHand ? this.app.engine.currentHand.turnIndex : 0
          }
        });
      }
      return;
    }

    // Sincronització de carta jugada per a tots
    if (event.action === 'card_played_sync') {
      if (!this.isHost) {
        if (event.player !== this.mySeat) {
          this.app.engine.playCard(event.player, event.card, true);
          trucAudio.playCardSlap();
        }
        if (event.turnIndex !== undefined && this.app.engine.currentHand) {
          this.app.engine.currentHand.turnIndex = event.turnIndex;
        }
        if (this.app.engine.mode === '2v2') {
          this.app.renderSquareTableCards();
        } else {
          this.app.renderTableCards1v1();
        }
        this.app.renderOtherPlayersCards();
        this.app.checkTrickOrTurn();
        this.app.updateActionButtons();
      }
      return;
    }

    // 3. Cantades de Truc i Envit
    if (event.action === 'truc_called') {
      const caller = (event.player !== undefined) ? event.player : fromSeat;
      this.app.engine.callTruc(caller, true);
      this.app.showSpeech(caller, event.dialogue || '¡TRUC!');
      this.app.updateBetStatus();
      this.app.updateActionButtons();
      this.app.renderPlayerCards();
      trucAudio.playChant();

      if (this.isHost) {
        const callerTeam = TrucEngine.getPlayerTeam(caller);
        const oppTeam = TrucEngine.getOpponentTeam(callerTeam);
        // Només programa IA si a l'equip contrari NO hi ha cap humà
        if (!this.hasHumanInTeam(oppTeam)) {
          const responderIdx = this.app.getTeamResponderIndex(oppTeam);
          if (this.app.isBotPlayer(responderIdx)) {
            this.app.scheduleAiTurn(responderIdx, 900);
          }
        }
      }
      return;
    }

    if (event.action === 'truc_responded') {
      const respPlayer = (event.player !== undefined) ? event.player : fromSeat;
      this.app.engine.respondTruc(respPlayer, event.accepted);
      this.app.showSpeech(respPlayer, event.dialogue || (event.accepted ? '¡VULL!' : 'NO EN VULL'));
      this.app.updateBetStatus();
      this.app.updateActionButtons();
      this.app.renderPlayerCards();

      if (!event.accepted) {
        trucAudio.playScoreClink();
        this.app.updateScoreboard();
        this.app.handleHandFinished();
      } else if (this.isHost) {
        const h = this.app.engine.currentHand;
        if (h && h.envit.pendingResponseFromTeam === null && h.truc.pendingResponseFromTeam === null) {
          if (this.app.isBotPlayer(h.turnIndex) && !h.isFinished) {
            this.app.scheduleAiTurn(h.turnIndex, 800);
          }
        }
      }
      return;
    }

    if (event.action === 'envit_called') {
      const caller = (event.player !== undefined) ? event.player : fromSeat;
      if (event.beforeTruc) {
        this.app.engine.callEnvitBeforeTruc(caller);
      } else {
        this.app.engine.callEnvit(caller, event.envitType || 'envide', true);
      }
      this.app.showSpeech(caller, event.dialogue || '¡ENVIDE!');
      this.app.updateBetStatus();
      this.app.updateActionButtons();
      this.app.renderPlayerCards();
      trucAudio.playChant();

      if (this.isHost) {
        const callerTeam = TrucEngine.getPlayerTeam(caller);
        const oppTeam = TrucEngine.getOpponentTeam(callerTeam);
        // Només programa IA si a l'equip contrari NO hi ha cap humà
        if (!this.hasHumanInTeam(oppTeam)) {
          const responderIdx = this.app.getTeamResponderIndex(oppTeam);
          if (this.app.isBotPlayer(responderIdx)) {
            this.app.scheduleAiTurn(responderIdx, 900);
          }
        }
      }
      return;
    }

    if (event.action === 'envit_responded') {
      const respPlayer = (event.player !== undefined) ? event.player : fromSeat;
      this.app.engine.respondEnvit(respPlayer, event.accepted);
      this.app.showSpeech(respPlayer, event.dialogue || (event.accepted ? '¡VULL!' : 'NO EN VULL'));
      this.app.updateBetStatus();
      this.app.updateActionButtons();
      this.app.renderPlayerCards();
      if (!event.accepted) {
        trucAudio.playScoreClink();
        this.app.updateScoreboard();
      }
      if (this.isHost) {
        const h = this.app.engine.currentHand;
        if (h) {
          if (h.truc.pendingResponseFromTeam) {
            const oppTeam = h.truc.pendingResponseFromTeam;
            if (!this.hasHumanInTeam(oppTeam)) {
              const respIdx = this.app.getTeamResponderIndex(oppTeam);
              if (this.app.isBotPlayer(respIdx)) {
                this.app.scheduleAiTurn(respIdx, 900);
                return;
              }
            }
          } else if (h.envit.pendingResponseFromTeam === null) {
            if (this.app.isBotPlayer(h.turnIndex) && !h.isFinished) {
              this.app.scheduleAiTurn(h.turnIndex, 800);
            }
          }
        }
      }
      return;
    }

    if (event.action === 'fes_ne_una') {
      const caller = (event.player !== undefined) ? event.player : fromSeat;
      this.app.engine.callFesNeUna(caller);
      this.app.showSpeech(caller, event.text);
      this.app.updateActionButtons();
      return;
    }

    if (event.action === 'player_folded') {
      const folder = (event.player !== undefined) ? event.player : fromSeat;
      const oppTeam = TrucEngine.getOpponentTeam(TrucEngine.getPlayerTeam(folder));
      this.app.showSpeech(folder, "Me'n vaig al barall...");
      const pts = this.app.engine.currentHand.truc.level === 1 ? 1 : this.app.engine.currentHand.truc.level;
      this.app.engine.addPoints(oppTeam, pts, 'Rivals guanyen per barall');
      this.app.engine.currentHand.isFinished = true;
      this.app.engine.currentHand.handWinnerTeam = oppTeam;
      this.app.engine.recordHandFinishedSummary();
      trucAudio.playScoreClink();
      this.app.updateScoreboard();
      this.app.handleHandFinished();
      return;
    }

    if (event.action === 'speech') {
      this.app.showSpeech(event.player, event.text);
      return;
    }

    // 4. Senyes / Emoticonos online (visibles per a tots els participants)
    if (event.action === 'emoji_signal') {
      const sender = (event.player !== undefined) ? event.player : fromSeat;
      if (event.emoji) {
        this.app.showEmojiSignal(sender, event.emoji);
      }
      return;
    }
  }

  // Emet la meua acció al servidor / amfitrió
  emitMyPlayCard(card, turnIndex) {
    if (this.isHost) {
      // Amfitrió juga directament
      this.send({
        type: 'game_event',
        target: 'all',
        event: {
          action: 'card_played_sync',
          player: 0,
          card: card,
          turnIndex: turnIndex
        }
      });
    } else {
      // Convidat envia a l'amfitrió
      this.send({
        type: 'game_event',
        target: 0,
        event: {
          action: 'play_card',
          card: card
        }
      });
    }
  }

  emitMyTrucCall(dialogue = '¡TRUC!') {
    this.send({
      type: 'game_event',
      target: 'all',
      event: {
        action: 'truc_called',
        player: this.mySeat,
        dialogue: dialogue
      }
    });
  }

  emitMyTrucResponse(accepted) {
    this.send({
      type: 'game_event',
      target: 'all',
      event: {
        action: 'truc_responded',
        player: this.mySeat,
        accepted: accepted
      }
    });
  }

  emitMyEnvitCall(type = 'envide', dialogue = '¡ENVIDE!', beforeTruc = false) {
    this.send({
      type: 'game_event',
      target: 'all',
      event: {
        action: 'envit_called',
        player: this.mySeat,
        dialogue: dialogue,
        envitType: type,
        beforeTruc: beforeTruc
      }
    });
  }

  emitMyEnvitResponse(accepted) {
    this.send({
      type: 'game_event',
      target: 'all',
      event: {
        action: 'envit_responded',
        player: this.mySeat,
        accepted: accepted
      }
    });
  }

  emitMyEmojiSignal(emoji) {
    this.send({
      type: 'game_event',
      target: 'all',
      event: {
        action: 'emoji_signal',
        player: this.mySeat,
        emoji: emoji
      }
    });
  }
}
