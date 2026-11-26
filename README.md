# 🃏 Truc Valencià

Joc tradicional de cartes del **Truc Valencià**, optimitzat per a jugar en dispositius mòbils i preparat per a exportar directament com a aplicació per a **Google Play Store**.

---

## 📱 Com provar-lo des del Mòbil

1. Assegura't que l'ordinador i el mòbil estan connectats a la **mateixa xarxa Wi-Fi**.
2. Obre un terminal i entra a la carpeta:
   ```powershell
   cd "C:\Users\JOSE CUEVAS\.antigravity\truc"
   python serve.py
   ```
3. La consola et mostrarà la URL local, per exemple:
   ```text
   http://192.168.18.213:8000
   ```
4. Obre el navegador al teu mòbil (Chrome a Android o Safari a iOS) i entra en eixa adreça.
5. **Com a App Nativa**: Al menú del navegador (tres punts), selecciona **"Afegir a la pantalla d'inici"**. S'instal·larà amb la seua icona i s'executarà a pantalla completa sense barres del navegador, fins i tot sense connexió gràcies al *Service Worker* (PWA).

---

## 🎴 Regles del Truc Valencià Implementades

- **Baralla de 22 cartes**: Només es juguen els Asos d'espases i bastos, tots els 3, sets falsos, 6s, 5s i 4s.
- **Jerarquia oficial de força (de 9 a 1)**:
  1. As d'espases (*La Major*)
  2. As de bastos (*El Bast*)
  3. 7 d'espases (*Manilla d'espases*)
  4. 7 d'ors (*Manilla d'ors*)
  5. Els 3s (tots iguals)
  6. Sets falsos (7 de copes i 7 de bastos)
  7. Els 6s
  8. Els 5s
  9. Els 4s
- **L'Envit**: Càlcul precís segons les regles valencianes (dues o tres cartes del mateix pal = suma + 20, o la carta més alta). Opcions de *Envide*, *Torne-li* i *Falta Envit*.
- **El Truc**: Disputa a 3 bases. Gestió completa de les bases pardes (empats) segons si es produeixen en 1a, 2a o 3a basa, i decisió de la Mà. Opcions de *Truc*, *Retruc*, *Quatre val* i *Joc Fora*.
- **Punts de partida**: Marcador tradicional de *pedres* fins a 24 punts (o 12 en partida ràpida).

---

## 🤖 Intel·ligència Artificial ("Tio Vicent")

- Avalua el valor i la combinació de les seues cartes.
- Capacitat de **farol** (*tirar-se farols*) amb percentatge d'intimidació realista.
- Diàlegs i bafarades tradicionals valencianes animades a la taula.

---

## 🎵 So i Hàptica
- Efectes de so integrats amb **Web Audio API** (sense arxius externs pesats).
- **Vibració hàptica** en tocar cartes i cantar jugades en dispositius mòbils compatibles.

---

## 📦 Publicar a Google Play Store

Revisa el document complet [PLAY_STORE_GUIDE.md](file:///C:/Users/JOSE%20CUEVAS/.antigravity/truc/PLAY_STORE_GUIDE.md) per als passos detallats amb **Capacitor** o **PWABuilder**.
