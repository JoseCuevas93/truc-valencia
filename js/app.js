/**
 * Truc Valencià - Controlador Principal de la Interfície d'Usuari (UI Controller)
 * Suport complet per a 1v1 i 2v2 amb Marcador Tradicional de Granets de Café (A males / A bones)
 */

class TrucApp {
  constructor() {
    this.engine = new TrucEngine({ targetScore: 24, mode: '1v1' });
    this.bots = [];
    this.showHierarchy = true;
    this.isAiThinking = false;
    this.speechTimeouts = {};
    this.gameTimeouts = [];
    this.sessionToken = 0;
    this.hasChosenMode = false;
    this.lastSignalTime = 0;

    this.initDOM();
    this.bindEvents();

    // Pre-inicialitza el tauler i obre el modal de benvinguda a l'inici
    this.setupMode('1v1');
    this.clearAllGameTimers();
    this.openModal(this.modalWelcome);
  }

  scheduleGameTimeout(fn, delay) {
    const token = this.sessionToken;
    const id = setTimeout(() => {
      this.gameTimeouts = this.gameTimeouts.filter(t => t !== id);
      if (this.sessionToken !== token) return;
      fn();
    }, delay);
    this.gameTimeouts.push(id);
    return id;
  }

  clearAllGameTimers() {
    this.sessionToken++;
    this.gameTimeouts.forEach(id => clearTimeout(id));
    this.gameTimeouts = [];
    this.isAiThinking = false;
  }

  clearAllSpeechBubbles() {
    Object.keys(this.speechTimeouts).forEach(k => clearTimeout(this.speechTimeouts[k]));
    this.speechTimeouts = {};
    [this.elBubbleP1, this.elBubbleTop, this.bubbleSqTop, this.bubbleSqLeft, this.bubbleSqRight].forEach(el => {
      if (el) {
        el.style.display = 'none';
        el.classList.remove('emoji-signal-bubble');
      }
    });
  }

  getRivalName1v1(short = false) {
    if (this.isMultiplayer && this.multiplayer && this.multiplayer.seats) {
      const oppSeat = ((this.multiplayer.mySeat || 0) + 1) % 2;
      const opp = this.multiplayer.seats[oppSeat];
      if (opp && opp.name) return opp.name;
    }
    return short ? 'Vicent' : 'Tio Vicent';
  }

  initDOM() {
    // Capçalera i marcadors
    this.elModeBadge = document.getElementById('mode-badge-tag');
    this.elLabelTeam1 = document.getElementById('label-team1');
    this.elLabelTeam2 = document.getElementById('label-team2');
    this.elScoreP1 = document.getElementById('score-p1');
    this.elScoreP2 = document.getElementById('score-p2');
    this.elHintTeam1 = document.getElementById('hint-team1');
    this.elHintTeam2 = document.getElementById('hint-team2');

    // Jugador de Dalt (Oponent en 1v1 o Company en 2v2)
    this.elAvatarTop = document.getElementById('avatar-top');
    this.elNameTop = document.getElementById('name-top');
    this.elBadgeManoTop = document.getElementById('badge-mano-top');
    this.elOpponentCards = document.getElementById('opponent-cards-container');
    this.elBubbleTop = document.getElementById('bubble-top');

    // Jugadors Laterals en 2v2 (Vicent esquerra, Batiste dreta)
    this.elMiddleRow = document.getElementById('middle-players-row');
    this.elCardsLeft = document.getElementById('cards-side-left');
    this.elCardsRight = document.getElementById('cards-side-right');
    this.elBadgeManoLeft = document.getElementById('badge-mano-left');
    this.elBadgeManoRight = document.getElementById('badge-mano-right');
    this.elBubbleLeft = document.getElementById('bubble-left');
    this.elBubbleRight = document.getElementById('bubble-right');

    // Jugador (Tu)
    this.elBadgeManoP1 = document.getElementById('badge-mano-p1');
    this.elEnvitHint = document.getElementById('player-envit-hint');
    this.elValEnvitHint = document.getElementById('val-envit-hint');
    this.elPlayerCards = document.getElementById('player-cards-container');
    this.elBubbleP1 = document.getElementById('bubble-player');

    // Indicador d'aposta
    this.elBetStatusPill = document.getElementById('bet-status-pill');
    this.elBetText = document.getElementById('bet-text');

    // Panells d'accions
    this.elStandardDock = document.getElementById('standard-actions-dock');
    this.elResponseDock = document.getElementById('response-dock');
    this.elResponseDockTitle = document.getElementById('response-dock-title');

    // Botons
    this.btnCallTruc = document.getElementById('btn-call-truc');
    this.btnCallEnvit = document.getElementById('btn-call-envit');
    this.btnFesNeUna = document.getElementById('btn-fes-ne-una');
    this.btnFold = document.getElementById('btn-fold');
    this.btnAccept = document.getElementById('btn-accept');
    this.btnRaise = document.getElementById('btn-raise');
    this.btnDecline = document.getElementById('btn-decline');

    // Botons tradicionals: Abans Envide / Vull i Envide davant d'un Truc
    this.rowEnvitBeforeTruc = document.getElementById('row-envit-before-truc');
    this.btnEnvitBeforeTruc = document.getElementById('btn-envit-before-truc');
    this.btnVullAndEnvit = document.getElementById('btn-vull-and-envit');

    // Taula 2v2 i 1v1
    this.topPlayersRow1v1 = document.getElementById('top-players-row-1v1');
    this.toastTie1v1 = document.getElementById('toast-tie-1v1');
    this.containerTricks1v1 = document.getElementById('container-tricks-1v1');
    this.table2v2Square = document.getElementById('table-2v2-square');
    this.slot2v2Top = document.getElementById('slot-2v2-top');
    this.slot2v2Left = document.getElementById('slot-2v2-left');
    this.slot2v2Right = document.getElementById('slot-2v2-right');
    this.slot2v2Bottom = document.getElementById('slot-2v2-bottom');
    this.arenaTrickTitle = document.getElementById('arena-trick-title');
    this.arenaTrickWinner = document.getElementById('arena-trick-winner');
    this.arenaTieAlert = document.getElementById('arena-tie-alert');
    this.lastResolvedTrickIndex = -1;

    // Elements 2v2 Quadrat
    this.badgeManoSqTop = document.getElementById('badge-mano-sq-top');
    this.badgeManoSqLeft = document.getElementById('badge-mano-sq-left');
    this.badgeManoSqRight = document.getElementById('badge-mano-sq-right');
    this.bubbleSqTop = document.getElementById('bubble-sq-top');
    this.bubbleSqLeft = document.getElementById('bubble-sq-left');
    this.bubbleSqRight = document.getElementById('bubble-sq-right');
    this.cardsSqTop = document.getElementById('cards-sq-top');
    this.cardsSqLeft = document.getElementById('cards-sq-left');
    this.cardsSqRight = document.getElementById('cards-sq-right');

    // Xuleta / Recordatori de Punts (Dalt a la dreta)
    this.remTeam1Label = document.getElementById('rem-team1-label');
    this.remTeam2Label = document.getElementById('rem-team2-label');
    this.remTeam1Pts = document.getElementById('rem-team1-pts');
    this.remTeam2Pts = document.getElementById('rem-team2-pts');
    this.remStatus = document.getElementById('rem-status');

    // Modals
    this.modalWelcome = document.getElementById('modal-welcome-mode');
    this.btnCloseWelcome = document.getElementById('btn-close-welcome');
    this.modalCoffee = document.getElementById('modal-coffee');
    this.modalRules = document.getElementById('modal-rules');
    this.modalSettings = document.getElementById('modal-settings');
    this.modalGameOver = document.getElementById('modal-gameover');

    // Desplegable de senyes i emoticonos (sols versió online)
    this.elSignalsWrapper = document.getElementById('online-signals-wrapper');
    this.btnToggleSignals = document.getElementById('btn-toggle-signals');
    this.elSignalsMenu = document.getElementById('signals-dropdown-menu');

    // Multijugador en Xarxa Local (Hotspot)
    this.isMultiplayer = false;
    this.mySeat = 0;
    this.multiplayer = new TrucMultiplayer(this);
  }

  bindEvents() {
    // Selector inicial de modalitat (1v1 o 2v2)
    document.getElementById('btn-choose-1v1').addEventListener('click', () => {
      this.leaveOnlineIfConnected();
      this.hasChosenMode = true;
      this.closeModal(this.modalWelcome);
      this.setupMode('1v1');
    });

    document.getElementById('btn-choose-2v2').addEventListener('click', () => {
      this.leaveOnlineIfConnected();
      this.hasChosenMode = true;
      this.closeModal(this.modalWelcome);
      this.setupMode('2v2');
    });

    // Multijugador Local / Online - Crear Sala
    const btnMp = document.getElementById('btn-choose-multiplayer');
    if (btnMp) {
      btnMp.addEventListener('click', () => {
        this.leaveOnlineIfConnected();
        this.clearAllGameTimers();
        this.hasChosenMode = true;
        this.closeModal(this.modalWelcome);
        this.multiplayer.hostCreateRoom('2v2', 'Tú (Anfitrión)');
      });
    }

    // Botons per a eixir del mode actual i canviar a un altre mode
    const btnSwitchMode = document.getElementById('btn-switch-mode');
    const btnBrandMenu = document.getElementById('btn-brand-menu');
    const btnSettingsSwitch = document.getElementById('btn-settings-switch-mode');
    const btnGameOverMenu = document.getElementById('btn-gameover-menu');

    if (btnSwitchMode) {
      btnSwitchMode.addEventListener('click', () => this.openModeSwitchMenu());
    }
    if (btnBrandMenu) {
      btnBrandMenu.addEventListener('click', () => this.openModeSwitchMenu());
    }
    if (btnSettingsSwitch) {
      btnSettingsSwitch.addEventListener('click', () => {
        this.closeModal(this.modalSettings);
        this.openModeSwitchMenu();
      });
    }
    if (btnGameOverMenu) {
      btnGameOverMenu.addEventListener('click', () => {
        this.closeModal(this.modalGameOver);
        this.openModeSwitchMenu(true);
      });
    }

    // Modal per a Unir-se a Sala (amb codi o QR)
    const modalJoin = document.getElementById('modal-join-room');
    const inputRoomCode = document.getElementById('input-join-room-code');
    const inputName = document.getElementById('input-player-name');
    const btnConfirmJoin = document.getElementById('btn-confirm-join');
    const btnCancelJoin = document.getElementById('btn-cancel-join');
    const btnJoinRoomChoice = document.getElementById('btn-choose-join-room');

    if (btnJoinRoomChoice) {
      btnJoinRoomChoice.addEventListener('click', () => {
        this.leaveOnlineIfConnected();
        this.clearAllGameTimers();
        this.closeModal(this.modalWelcome);
        if (modalJoin) {
          modalJoin.classList.add('active');
          if (inputRoomCode) {
            inputRoomCode.value = '';
            setTimeout(() => inputRoomCode.focus(), 150);
          }
          this.multiplayer.renderJoinSeatChoices('2v2');
        }
      });
    }

    if (btnConfirmJoin && inputName) {
      btnConfirmJoin.onclick = () => {
        const pName = inputName.value.trim() || 'Amigo';
        const rCode = (inputRoomCode ? inputRoomCode.value.trim().toUpperCase() : '') || 'TRUC';
        if (!rCode) {
          alert('¡Tienes que introducir el código de la sala!');
          if (inputRoomCode) inputRoomCode.focus();
          return;
        }
        if (modalJoin) modalJoin.classList.remove('active');
        const chosenSeat = this.multiplayer.selectedJoinSeat;
        this.multiplayer.joinRoom(rCode, pName, chosenSeat);
      };

      if (inputRoomCode) {
        inputRoomCode.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            inputName.focus();
          }
        });
      }

      inputName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          btnConfirmJoin.click();
        }
      });
    }

    if (btnCancelJoin) {
      btnCancelJoin.onclick = () => {
        if (modalJoin) modalJoin.classList.remove('active');
        this.openModal(this.modalWelcome);
      };
    }

    // Comprova si hem entrat directament escanejant un QR (?join=SALA)
    const urlParams = new URLSearchParams(window.location.search);
    const joinCode = urlParams.get('join');
    if (joinCode) {
      this.closeModal(this.modalWelcome);
      if (modalJoin) {
        modalJoin.classList.add('active');
        if (inputRoomCode) inputRoomCode.value = joinCode.toUpperCase();
        const joinMode = urlParams.get('mode') || '2v2';
        this.multiplayer.renderJoinSeatChoices(joinMode);
      }
    }

    // Botons de joc
    this.btnCallTruc.addEventListener('click', () => this.handlePlayerCallTruc());
    this.btnCallEnvit.addEventListener('click', () => this.handlePlayerCallEnvit());
    this.btnFesNeUna.addEventListener('click', () => this.handlePlayerFesNeUna());
    this.btnFold.addEventListener('click', () => this.handlePlayerFold());

    this.btnAccept.addEventListener('click', () => this.handlePlayerResponse(true));
    this.btnDecline.addEventListener('click', () => this.handlePlayerResponse(false));
    this.btnRaise.addEventListener('click', () => this.handlePlayerRaise());

    // Botons especials: Abans Envide i Vull i Envide
    this.btnEnvitBeforeTruc.addEventListener('click', () => this.handlePlayerEnvitBeforeTruc());
    this.btnVullAndEnvit.addEventListener('click', () => this.handlePlayerVullAndEnvit());

    // Botons del Marcador de Café
    document.getElementById('btn-coffee-toggle').addEventListener('click', () => {
      this.renderCoffeeBoard();
      this.openModal(this.modalCoffee);
    });

    document.getElementById('btn-open-coffee').addEventListener('click', () => {
      this.renderCoffeeBoard();
      this.openModal(this.modalCoffee);
    });

    // Modals d'Ajustos i Regles
    document.getElementById('btn-rules').addEventListener('click', () => this.openModal(this.modalRules));
    document.getElementById('btn-settings').addEventListener('click', () => this.openModal(this.modalSettings));

    document.getElementById('btn-rematch').addEventListener('click', () => {
      this.closeModal(this.modalGameOver);
      this.startNewGame();
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) this.closeModal(modal);
      });
    });

    // Configuració
    document.getElementById('setting-mode-select').addEventListener('change', (e) => {
      if (this.isMultiplayer) {
        const ok = confirm('¿Quieres salir de la partida online para cambiar de modo?');
        if (!ok) {
          e.target.value = this.engine.mode;
          return;
        }
        this.leaveOnlineIfConnected();
      }
      this.hasChosenMode = true;
      this.setupMode(e.target.value);
    });

    document.getElementById('setting-target-score').addEventListener('change', (e) => {
      this.engine.targetScore = parseInt(e.target.value, 10);
      this.updateScoreboard();
    });

    document.getElementById('setting-audio').addEventListener('change', (e) => {
      trucAudio.enabled = e.target.checked;
    });

    document.getElementById('setting-vibration').addEventListener('change', (e) => {
      trucAudio.vibrationEnabled = e.target.checked;
    });

    document.getElementById('setting-hierarchy').addEventListener('change', (e) => {
      this.showHierarchy = e.target.checked;
      this.renderPlayerCards();
    });

    // Desplegable de senyes / emoticonos (versió online)
    if (this.btnToggleSignals && this.elSignalsMenu) {
      this.btnToggleSignals.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !this.elSignalsMenu.classList.contains('open');
        this.elSignalsMenu.classList.toggle('open', willOpen);
        this.btnToggleSignals.classList.toggle('open', willOpen);
        this.btnToggleSignals.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      this.elSignalsMenu.querySelectorAll('.signal-emoji-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const emoji = btn.getAttribute('data-emoji');
          this.closeSignalsMenu();
          if (emoji) {
            this.handlePlayerSendSignal(emoji);
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (this.elSignalsWrapper && !this.elSignalsWrapper.contains(e.target)) {
          this.closeSignalsMenu();
        }
      });
    }
  }

  leaveOnlineIfConnected() {
    if (this.multiplayer) {
      this.multiplayer.gameStarted = false;
      this.multiplayer.isRoomReady = false;
      this.multiplayer.pendingDealEvent = null;
      this.multiplayer.seats = [];
      if (this.multiplayer.stopHeartbeat) this.multiplayer.stopHeartbeat();
      if (this.multiplayer.ws) {
        try { this.multiplayer.ws.onclose = null; } catch (e) {}
        try { this.multiplayer.ws.onerror = null; } catch (e) {}
        try { this.multiplayer.ws.close(); } catch (e) {}
        this.multiplayer.ws = null;
      }
      this.multiplayer.isConnected = false;
      this.multiplayer.isHost = false;
      this.multiplayer.mySeat = 0;
      if (this.multiplayer.modalLobby) this.multiplayer.modalLobby.classList.remove('active');
      if (this.multiplayer.modalJoin) this.multiplayer.modalJoin.classList.remove('active');
    }
    this.isMultiplayer = false;
    this.mySeat = 0;
    this.updateOnlineSignalsVisibility();
  }

  openModeSwitchMenu(skipConfirm = false) {
    if (!skipConfirm && this.isMultiplayer && this.multiplayer && this.multiplayer.isConnected) {
      const ok = confirm('¿Seguro que quieres salir de la partida online para cambiar de modo?');
      if (!ok) return;
      this.leaveOnlineIfConnected();
      this.clearAllGameTimers();
      this.clearAllSpeechBubbles();
    }

    this.closeSignalsMenu();
    if (this.modalCoffee) this.closeModal(this.modalCoffee);
    if (this.modalRules) this.closeModal(this.modalRules);
    if (this.modalSettings) this.closeModal(this.modalSettings);
    if (this.modalGameOver) this.closeModal(this.modalGameOver);

    if (this.btnCloseWelcome) {
      // Mostra la X per a tornar a la partida actual si no s'ha desconnectat d'online
      this.btnCloseWelcome.style.display = (this.hasChosenMode && !skipConfirm) ? 'flex' : 'none';
    }
    this.openModal(this.modalWelcome);
  }

  setupMode(mode, autoStart = true) {
    this.clearAllGameTimers();
    this.clearAllSpeechBubbles();
    this.engine.setMode(mode);
    this.elModeBadge.textContent = this.isMultiplayer ? `${mode.toUpperCase()} 🌐` : mode.toUpperCase();

    // Restaura noms i avatars offline per defecte quan no és online
    if (!this.isMultiplayer) {
      const p1Name = document.querySelector('#p1-area .player-name');
      const p1Av = document.querySelector('#p1-area .player-avatar');
      if (p1Name) p1Name.textContent = 'Tu';
      if (p1Av) p1Av.textContent = '🤠';

      const topName = document.querySelector('#box-square-top .player-name');
      const topAv = document.querySelector('#box-square-top .player-avatar');
      const leftName = document.querySelector('#box-square-left .player-name');
      const leftAv = document.querySelector('#box-square-left .player-avatar');
      const rightName = document.querySelector('#box-square-right .player-name');
      const rightAv = document.querySelector('#box-square-right .player-avatar');
      if (topName) topName.textContent = 'Pepet (Company)';
      if (topAv) topAv.textContent = '🧑‍🌾';
      if (leftName) leftName.textContent = 'Vicent';
      if (leftAv) leftAv.textContent = '👴';
      if (rightName) rightName.textContent = 'Batiste';
      if (rightAv) rightAv.textContent = '🧔';
    }

    if (mode === '2v2') {
      this.elLabelTeam1.textContent = 'Nosaltres';
      this.elLabelTeam2.textContent = 'Ells';
      this.elAvatarTop.textContent = '🧑‍🌾';
      this.elNameTop.textContent = 'Pepet (Company)';
      if (this.topPlayersRow1v1) this.topPlayersRow1v1.style.display = 'none';
      if (this.containerTricks1v1) this.containerTricks1v1.style.display = 'none';
      if (this.table2v2Square) this.table2v2Square.style.display = 'flex';

      // 3 Bots a dretes (sentit antihorari):
      // Player 1: Batiste (Dreta, Rival 1)
      // Player 2: Pepet (Dalt, Company)
      // Player 3: Vicent (Esquerra, Rival 2)
      this.bots = [
        null, // Player 0 (Tu)
        new TrucAI('batiste', 1),
        new TrucAI('pepet', 2),
        new TrucAI('vicent', 3)
      ];
    } else {
      this.elLabelTeam1.textContent = 'Tu';
      this.elLabelTeam2.textContent = this.getRivalName1v1(true);
      this.elAvatarTop.textContent = '👴';
      this.elNameTop.textContent = this.getRivalName1v1(false);
      if (this.topPlayersRow1v1) this.topPlayersRow1v1.style.display = 'flex';
      if (this.containerTricks1v1) this.containerTricks1v1.style.display = 'flex';
      if (this.table2v2Square) this.table2v2Square.style.display = 'none';

      // 1 Bot: Vicent (Player 1)
      this.bots = [
        null,
        new TrucAI('vicent', 1)
      ];
    }

    document.getElementById('setting-mode-select').value = mode;
    this.updateOnlineSignalsVisibility();
    if (autoStart) {
      this.startNewGame();
    }
  }

  closeSignalsMenu() {
    if (this.elSignalsMenu) this.elSignalsMenu.classList.remove('open');
    if (this.btnToggleSignals) {
      this.btnToggleSignals.classList.remove('open');
      this.btnToggleSignals.setAttribute('aria-expanded', 'false');
    }
  }

  updateOnlineSignalsVisibility() {
    if (!this.elSignalsWrapper) return;
    if (this.isMultiplayer) {
      this.elSignalsWrapper.style.display = 'inline-flex';
    } else {
      this.elSignalsWrapper.style.display = 'none';
      this.closeSignalsMenu();
    }
  }

  handlePlayerSendSignal(emoji) {
    if (!this.isMultiplayer || !this.multiplayer) return;
    const now = Date.now();
    if (now - this.lastSignalTime < 400) return;
    this.lastSignalTime = now;

    const myIdx = this.multiplayer.mySeat || 0;
    this.showEmojiSignal(myIdx, emoji);
    this.multiplayer.emitMyEmojiSignal(emoji);
  }

  getPlayerBubbleElement(playerIdx) {
    const rel = this.getRelativePlayerIndex(playerIdx);
    if (this.engine.mode === '2v2') {
      if (rel === 1) return this.bubbleSqRight || this.elBubbleP1; // dreta
      if (rel === 2) return this.bubbleSqTop || this.elBubbleP1;   // dalt
      if (rel === 3) return this.bubbleSqLeft || this.elBubbleP1;  // esquerra
      return this.elBubbleP1;
    }
    return rel === 0 ? this.elBubbleP1 : this.elBubbleTop;
  }

  showEmojiSignal(playerIdx, emoji) {
    const el = this.getPlayerBubbleElement(playerIdx);
    if (!el) return;

    el.classList.add('emoji-signal-bubble');
    el.textContent = emoji;
    // Reinicia animació si ja estava oberta
    el.style.display = 'none';
    void el.offsetWidth;
    el.style.display = 'block';

    trucAudio.playSignalPop();

    if (this.speechTimeouts[playerIdx]) clearTimeout(this.speechTimeouts[playerIdx]);
    this.speechTimeouts[playerIdx] = setTimeout(() => {
      el.style.display = 'none';
      el.classList.remove('emoji-signal-bubble');
    }, 3000);
  }

  openModal(modal) {
    modal.classList.add('active');
  }

  closeModal(modal) {
    modal.classList.remove('active');
  }

  getRelativePlayerIndex(p) {
    if (!this.isMultiplayer || !this.multiplayer) return p;
    const mySeat = this.multiplayer.mySeat || 0;
    if (this.engine.mode === '2v2') {
      return (p - mySeat + 4) % 4;
    } else {
      return (p - mySeat + 2) % 2;
    }
  }

  showSpeech(playerIdx, text) {
    const el = this.getPlayerBubbleElement(playerIdx);
    if (!el) return;

    el.classList.remove('emoji-signal-bubble');
    el.textContent = text;
    el.style.display = 'none';
    void el.offsetWidth;
    el.style.display = 'block';

    if (this.speechTimeouts[playerIdx]) clearTimeout(this.speechTimeouts[playerIdx]);
    this.speechTimeouts[playerIdx] = setTimeout(() => { el.style.display = 'none'; }, 2200);
  }

  // Dibuixa la taula quadrada 2v2 mantenint les cartes prèvies apartadetes
  renderSquareTableCards(winningPlayerForActiveTrick = null) {
    const h = this.engine.currentHand;
    if (!h) return;

    // Slots relatius segons la perspectiva del jugador d'este dispositiu:
    // rel 0 -> Baix, rel 1 -> Dreta, rel 2 -> Dalt, rel 3 -> Esquerra
    for (let p = 0; p < 4; p++) {
      const rel = this.getRelativePlayerIndex(p);
      let slot = this.slot2v2Bottom;
      if (rel === 1) slot = this.slot2v2Right;
      else if (rel === 2) slot = this.slot2v2Top;
      else if (rel === 3) slot = this.slot2v2Left;
      if (!slot) continue;

      const played = [];
      for (let t = 0; t <= h.currentTrick; t++) {
        const card = h.tricks[t] && h.tricks[t].cards[p];
        if (card) {
          played.push({
            card,
            trickIdx: t,
            isCurrentTrick: (t === h.currentTrick)
          });
        }
      }

      if (played.length === 0) {
        slot.innerHTML = '';
        slot.className = 'trick-slot square-slot';
      } else {
        slot.className = 'trick-slot square-slot filled';
        let html = '<div class="card-wrapper-cluster">';
        played.forEach((item) => {
          const isCurrent = item.isCurrentTrick;
          let wrapperCls = 'card-item-container';
          if (!isCurrent) {
            wrapperCls += ` apartadita apartadita-${item.trickIdx + 1}`;
          } else {
            wrapperCls += ' active-card';
          }

          if (isCurrent && winningPlayerForActiveTrick === p) {
            wrapperCls += ' winner-card-item';
          }

          html += `<div class="${wrapperCls}">`;
          if (!isCurrent) {
            html += `<span class="card-trick-badge">${item.trickIdx + 1}a</span>`;
          }
          html += renderCardHTML(item.card, { playable: false, showHierarchy: this.showHierarchy });
          html += `</div>`;
        });
        html += '</div>';
        slot.innerHTML = html;
      }
    }
  }

  // Dibuixa les cartes al tauler de bases 1v1 sincronitzat amb l'estat del motor
  renderTableCards1v1() {
    const h = this.engine.currentHand;
    if (!h) return;

    const mySeat = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const oppSeat = (mySeat + 1) % 2;

    for (let t = 0; t < 3; t++) {
      const trick = h.tricks[t];
      const slotTop = document.getElementById(`slot-top-${t}`);
      const slotP1 = document.getElementById(`slot-p1-${t}`);

      const myCard = trick && trick.cards ? trick.cards[mySeat] : null;
      const oppCard = trick && trick.cards ? trick.cards[oppSeat] : null;

      if (slotP1) {
        if (myCard) {
          slotP1.innerHTML = renderCardHTML(myCard, { playable: false, showHierarchy: this.showHierarchy });
          slotP1.classList.add('filled');
        } else {
          slotP1.innerHTML = '';
          slotP1.classList.remove('filled');
        }
      }

      if (slotTop) {
        if (oppCard) {
          slotTop.innerHTML = renderCardHTML(oppCard, { playable: false, showHierarchy: this.showHierarchy });
          slotTop.classList.add('filled');
        } else {
          slotTop.innerHTML = '';
          slotTop.classList.remove('filled');
        }
      }
    }
  }

  startNewGame() {
    this.engine.resetMatch();
    this.updateScoreboard();
    this.renderCoffeeBoard();
    this.startHand();
  }

  cleanTableUI() {
    // Neteja bases 1v1
    for (let i = 0; i < 3; i++) {
      const sp1 = document.getElementById(`slot-p1-${i}`);
      const stop = document.getElementById(`slot-top-${i}`);
      if (sp1) sp1.innerHTML = '';
      if (stop) stop.innerHTML = '';
      const badge = document.getElementById(`badge-trick-${i}`);
      if (badge) {
        badge.style.display = 'none';
        badge.className = 'trick-result-badge';
      }
      const col = document.getElementById(`trick-col-${i}`);
      if (col) col.classList.remove('active-trick');
    }
    const col0 = document.getElementById('trick-col-0');
    if (col0) col0.classList.add('active-trick');
    if (this.toastTie1v1) this.toastTie1v1.style.display = 'none';

    // Neteja taula 2v2 quadrat
    if (this.slot2v2Top) {
      [this.slot2v2Top, this.slot2v2Left, this.slot2v2Right, this.slot2v2Bottom].forEach(s => {
        if (s) {
          s.innerHTML = '';
          s.className = 'trick-slot square-slot';
        }
      });
      if (this.arenaTrickWinner) this.arenaTrickWinner.style.display = 'none';
      if (this.arenaTieAlert) this.arenaTieAlert.style.display = 'none';
      if (this.arenaTrickTitle) this.arenaTrickTitle.textContent = '1a Mà';

      for (let i = 0; i < 3; i++) {
        const pill = document.getElementById(`pill-trick-${i}`);
        const badge = document.getElementById(`pill-badge-${i}`);
        if (pill) pill.classList.toggle('active-pill', i === 0);
        if (badge) {
          badge.className = 'pill-badge';
          badge.textContent = (i === 0 ? 'En joc' : '-');
        }
      }
    }
  }

  startHand() {
    this.lastResolvedTrickIndex = -1;
    const h = this.engine.startNewHand();
    trucAudio.playCardSlide();
    this.cleanTableUI();

    this.updateBetStatus();
    this.updateScoreboard();
    this.renderPlayerCards();
    this.renderOtherPlayersCards();
    this.updateManoBadges();
    this.updateActionButtons();

    // Sincronitza el nou repartiment de mà en multijugador (sols l'amfitrió)
    if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
      this.multiplayer.hostBroadcastDeal();
    }

    // Si el torn inicial correspon a un bot
    if (this.isBotPlayer(h.turnIndex)) {
      if (!this.isMultiplayer || this.multiplayer.isHost) {
        this.scheduleAiTurn(h.turnIndex, 900);
      }
    }
  }

  updateManoBadges() {
    const h = this.engine.currentHand;
    if (!h) return;
    const mano = h.manoIndex;
    const relMano = this.getRelativePlayerIndex(mano);

    this.elBadgeManoP1.classList.toggle('hidden', relMano !== 0);

    if (this.engine.mode === '2v2') {
      if (this.badgeManoSqRight) this.badgeManoSqRight.classList.toggle('hidden', relMano !== 1); // rel 1 (dreta)
      if (this.badgeManoSqTop) this.badgeManoSqTop.classList.toggle('hidden', relMano !== 2);   // rel 2 (dalt)
      if (this.badgeManoSqLeft) this.badgeManoSqLeft.classList.toggle('hidden', relMano !== 3); // rel 3 (esquerra)
    } else {
      if (this.elBadgeManoTop) this.elBadgeManoTop.classList.toggle('hidden', relMano !== 1);
    }
  }

  updateScoreboard() {
    const t1 = this.engine.scores.team1;
    const t2 = this.engine.scores.team2;

    this.elScoreP1.textContent = t1;
    this.elScoreP2.textContent = t2;

    // Format tradicional valencià: A males i A bones
    const infoT1 = TrucEngine.formatTraditionalScore(t1);
    const infoT2 = TrucEngine.formatTraditionalScore(t2);

    this.elHintTeam1.textContent = infoT1.text;
    this.elHintTeam2.textContent = infoT2.text;

    // Actualitza la xuleta / recordatori de les pedretes guanyades en l'última mà
    const summary = this.engine.lastHandSummary;
    const is2v2 = this.engine.mode === '2v2';
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const label1 = is2v2 ? 'Nos.' : 'Tu';
    const label2 = is2v2 ? 'Ells' : this.getRivalName1v1(true);

    if (this.remTeam1Label) this.remTeam1Label.textContent = label1;
    if (this.remTeam2Label) this.remTeam2Label.textContent = label2;

    if (summary) {
      const p1 = summary.team1Points || 0;
      const p2 = summary.team2Points || 0;

      if (this.remTeam1Pts) {
        this.remTeam1Pts.textContent = p1 > 0 ? `+${p1}` : '0';
        this.remTeam1Pts.style.color = p1 > 0 ? '#2ecc71' : '#a0aec0';
      }
      if (this.remTeam2Pts) {
        this.remTeam2Pts.textContent = p2 > 0 ? `+${p2}` : '0';
        this.remTeam2Pts.style.color = p2 > 0 ? '#e74c3c' : '#a0aec0';
      }

      if (this.remStatus) {
        if (p1 > p2) {
          const pedrWord = p1 === 1 ? 'pedreta' : 'pedretes';
          this.remStatus.textContent = `${label1} (+${p1} ${pedrWord})`;
        } else if (p2 > p1) {
          const pedrWord = p2 === 1 ? 'pedreta' : 'pedretes';
          this.remStatus.textContent = `${label2} (+${p2} ${pedrWord})`;
        } else if (p1 > 0 && p1 === p2) {
          this.remStatus.textContent = `Empat (+${p1} pedr.)`;
        } else {
          this.remStatus.textContent = '0 pedretes';
        }
      }
    } else {
      if (this.remTeam1Pts) {
        this.remTeam1Pts.textContent = '-';
        this.remTeam1Pts.style.color = '#a0aec0';
      }
      if (this.remTeam2Pts) {
        this.remTeam2Pts.textContent = '-';
        this.remTeam2Pts.style.color = '#a0aec0';
      }
      if (this.remStatus) {
        this.remStatus.textContent = '1a mà en joc';
      }
    }

    if (t1 > t2) {
      this.elScoreP1.classList.add('leader');
      this.elScoreP2.classList.remove('leader');
    } else if (t2 > t1) {
      this.elScoreP2.classList.add('leader');
      this.elScoreP1.classList.remove('leader');
    } else {
      this.elScoreP1.classList.remove('leader');
      this.elScoreP2.classList.remove('leader');
    }

    const h = this.engine.currentHand;
    if (h) {
      this.elValEnvitHint.textContent = h.envit.playerPoints[myIdx] !== undefined ? h.envit.playerPoints[myIdx] : h.envit.playerPoints[0];
    }

    this.renderCoffeeBoard();
  }

  // --- RENDERITZAT DEL TAULER DE GRANETS DE CAFÉ (AGRUPATS DE 4 EN 4) ---
  renderCoffeeBoard() {
    const t1 = this.engine.scores.team1;
    const t2 = this.engine.scores.team2;

    document.getElementById('coffee-title-t1').textContent = `${this.elLabelTeam1.textContent}: ${t1} (${TrucEngine.formatTraditionalScore(t1).text})`;
    document.getElementById('coffee-title-t2').textContent = `${this.elLabelTeam2.textContent}: ${t2} (${TrucEngine.formatTraditionalScore(t2).text})`;

    // Dibuixa els grups de 4 granets per a cada equip
    this.renderTeamCoffeeGroups('t1', t1);
    this.renderTeamCoffeeGroups('t2', t2);
  }

  // Genera el codi SVG d'un granet de café tradicional
  getCoffeeBeanSVG(isFilled) {
    const fillColor = isFilled ? '#61381b' : 'none';
    const strokeColor = isFilled ? '#f5c518' : 'rgba(255, 255, 255, 0.2)';
    const splitColor = isFilled ? '#f1c40f' : 'rgba(255, 255, 255, 0.2)';
    const filledClass = isFilled ? 'filled' : '';

    return `
      <svg class="coffee-bean-icon ${filledClass}" viewBox="0 0 100 100">
        <path d="M50 8 C22 8 8 28 8 50 C8 72 22 92 50 92 C78 92 92 72 92 50 C92 28 78 8 50 8 Z" 
              fill="${fillColor}" stroke="${strokeColor}" stroke-width="6"/>
        <path d="M50 14 Q40 50 60 86" fill="none" stroke="${splitColor}" stroke-width="7" stroke-linecap="round"/>
      </svg>
    `;
  }

  renderTeamCoffeeGroups(teamPrefix, points) {
    // Els 12 primers a males (3 caixes de 4 = 12 granets)
    const malesGroupsEl = document.getElementById(`${teamPrefix}-males-groups`);
    // Els 12 següents a bones (3 caixes de 4 = 12 granets)
    const bonesGroupsEl = document.getElementById(`${teamPrefix}-bones-groups`);

    const malesPoints = Math.min(12, points);
    const bonesPoints = Math.max(0, Math.min(12, points - 12));

    malesGroupsEl.innerHTML = this.buildCoffeeBoxesHTML(malesPoints);
    bonesGroupsEl.innerHTML = this.buildCoffeeBoxesHTML(bonesPoints);
  }

  buildCoffeeBoxesHTML(pointsInPhase) {
    let html = '';
    // 3 caixes de 4 granets cadascuna
    for (let box = 0; box < 3; box++) {
      html += `<div class="coffee-box-4">`;
      for (let b = 0; b < 4; b++) {
        const beanIndex = box * 4 + b;
        const isFilled = beanIndex < pointsInPhase;
        html += this.getCoffeeBeanSVG(isFilled);
      }
      html += `</div>`;
    }
    return html;
  }

  updateBetStatus() {
    const h = this.engine.currentHand;
    if (!h) {
      this.elBetStatusPill.style.display = 'none';
      return;
    }

    const hasTruc = h.truc.level > 1 && h.truc.state !== 'declined';
    const trucNames = { 2: 'TRUC (2 pts)', 3: 'RETRUC (3 pts)', 4: 'QUATRE VAL (4 pts)', 5: 'JOC FORA' };
    const trucText = hasTruc ? (trucNames[h.truc.level] || 'TRUC') : '';

    if (h.envit.state === 'called') {
      const envitNames = { 1: 'ENVIDE', 2: 'TORNE', 3: 'LA FALTA' };
      this.elBetText.textContent = `${envitNames[h.envit.level] || 'ENVIDE'} (${h.envit.currentBet} pts)`;
      this.elBetStatusPill.style.display = 'flex';
    } else if (h.envit.state === 'accepted' && !h.envit.isResolved) {
      if (hasTruc) {
        this.elBetText.textContent = `${trucText} | ENVIDE (${h.envit.currentBet} pts al final)`;
      } else {
        this.elBetText.textContent = `ENVIDE (${h.envit.currentBet} pts al final)`;
      }
      this.elBetStatusPill.style.display = 'flex';
    } else if (hasTruc) {
      this.elBetText.textContent = trucText;
      this.elBetStatusPill.style.display = 'flex';
    } else {
      this.elBetStatusPill.style.display = 'none';
    }
  }

  renderOtherPlayersCards() {
    const h = this.engine.currentHand;
    if (!h) return;

    if (this.engine.mode === '2v2') {
      const mySeat = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
      const pRight = (mySeat + 1) % 4;
      const pTop = (mySeat + 2) % 4;
      const pLeft = (mySeat + 3) % 4;

      // Jugador a la dreta (rel 1)
      if (this.cardsSqRight) {
        this.cardsSqRight.innerHTML = '';
        for (let i = 0; i < (h.hands[pRight] ? h.hands[pRight].length : 0); i++) {
          this.cardsSqRight.insertAdjacentHTML('beforeend', '<div class="mini-card-back"></div>');
        }
      }
      // Company al davant / dalt (rel 2)
      if (this.cardsSqTop) {
        this.cardsSqTop.innerHTML = '';
        for (let i = 0; i < (h.hands[pTop] ? h.hands[pTop].length : 0); i++) {
          this.cardsSqTop.insertAdjacentHTML('beforeend', '<div class="mini-card-back"></div>');
        }
      }
      // Jugador a l'esquerra (rel 3)
      if (this.cardsSqLeft) {
        this.cardsSqLeft.innerHTML = '';
        for (let i = 0; i < (h.hands[pLeft] ? h.hands[pLeft].length : 0); i++) {
          this.cardsSqLeft.insertAdjacentHTML('beforeend', '<div class="mini-card-back"></div>');
        }
      }
    } else {
      // 1v1 clàssic (Tio Vicent o rival online)
      if (this.elOpponentCards) {
        this.elOpponentCards.innerHTML = '';
        const mySeat = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
        const oppSeat = (mySeat + 1) % 2;
        const topCount = h.hands[oppSeat] ? h.hands[oppSeat].length : 0;
        for (let i = 0; i < topCount; i++) {
          this.elOpponentCards.insertAdjacentHTML('beforeend', renderCardHTML(null, { hidden: true }));
        }
      }
    }
  }

  renderPlayerCards() {
    const h = this.engine.currentHand;
    if (!h) return;
    this.elPlayerCards.innerHTML = '';
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const isPlayerTurn = (h.turnIndex === myIdx) && h.envit.pendingResponseFromTeam === null && h.truc.pendingResponseFromTeam === null;

    const cards = h.hands[myIdx] || [];
    cards.forEach(card => {
      const isPlayable = isPlayerTurn && !h.isFinished;
      const html = renderCardHTML(card, {
        playable: isPlayable,
        showHierarchy: this.showHierarchy
      });

      const wrapper = document.createElement('div');
      wrapper.innerHTML = html.trim();
      const cardElem = wrapper.firstChild;

      if (isPlayable) {
        cardElem.addEventListener('click', () => this.handlePlayerPlayCard(card));
      }

      this.elPlayerCards.appendChild(cardElem);
    });
  }

  updateActionButtons() {
    this.updateOnlineSignalsVisibility();
    const h = this.engine.currentHand;
    if (!h || h.isFinished) {
      this.elStandardDock.style.display = 'none';
      this.elResponseDock.style.display = 'none';
      return;
    }

    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);

    // Si hi ha una aposta pendent de resposta pel meu equip
    if (h.envit.pendingResponseFromTeam === myTeam || h.truc.pendingResponseFromTeam === myTeam) {
      this.elStandardDock.style.display = 'none';
      this.elResponseDock.style.display = 'flex';

      if (h.envit.pendingResponseFromTeam === myTeam) {
        this.rowEnvitBeforeTruc.style.display = 'none';
        const callerName = (this.isMultiplayer && this.multiplayer && this.multiplayer.seats && this.multiplayer.seats[h.envit.callerPlayer])
          ? this.multiplayer.seats[h.envit.callerPlayer].name
          : (this.bots[h.envit.callerPlayer] ? this.bots[h.envit.callerPlayer].name : 'El rival');
        const levelNames = { 1: 'ENVIDE', 2: 'TORNE', 3: 'LA FALTA' };
        this.elResponseDockTitle.textContent = `¡${callerName} ha cantat ${levelNames[h.envit.level]}! (${h.envit.currentBet} punts)`;

        this.btnRaise.textContent = h.envit.level === 1 ? '▲ Torne' : '▲ La Falta';
        this.btnRaise.disabled = !this.engine.canRaiseEnvit(myIdx);
      } else {
        const callerName = (this.isMultiplayer && this.multiplayer && this.multiplayer.seats && this.multiplayer.seats[h.truc.lastCallerPlayer])
          ? this.multiplayer.seats[h.truc.lastCallerPlayer].name
          : (this.bots[h.truc.lastCallerPlayer] ? this.bots[h.truc.lastCallerPlayer].name : 'El rival');
        const trucNames = { 2: 'TRUC', 3: 'RETRUQUE', 4: 'QUATRE VAL', 5: 'JOC FORA' };
        this.elResponseDockTitle.textContent = `¡${callerName} ha cantat ${trucNames[h.truc.level]}!`;
        const nextNames = { 2: '▲ Retruque', 3: '▲ Quatre val', 4: '▲ Joc fora' };
        this.btnRaise.textContent = nextNames[h.truc.level] || '▲ Pujar';
        this.btnRaise.disabled = !this.engine.canRaiseTruc(myIdx);

        // Si truquen de primeres a la 1a basa: mostrar botons d'Abans Envide i Vull i Envide
        if (this.engine.canCallEnvitBeforeTruc(myIdx)) {
          this.rowEnvitBeforeTruc.style.display = 'flex';
        } else {
          this.rowEnvitBeforeTruc.style.display = 'none';
        }
      }
      return;
    }

    // Panell normal de joc
    this.rowEnvitBeforeTruc.style.display = 'none';
    this.elResponseDock.style.display = 'none';
    this.elStandardDock.style.display = 'flex';

    // Botó Truc (soles actiu en el teu torn)
    const canTruc = this.engine.canCallTruc(myIdx);
    this.btnCallTruc.disabled = !canTruc;
    const trucLabels = { 1: '⚡ Truc', 2: '⚡ Retruque', 3: '⚡ Quatre val', 4: '⚡ Joc Fora' };
    this.btnCallTruc.textContent = trucLabels[h.truc.level] || '⚡ Truc';
    if (!canTruc && h.turnIndex !== myIdx) {
      this.btnCallTruc.title = 'Només pots trucar en el teu torn';
    } else {
      this.btnCallTruc.title = '';
    }

    // Botó Envit / Fes-ne una segons 1v1 o 2v2
    if (this.engine.mode === '2v2') {
      if (this.engine.isFirstOfTeam(myIdx)) {
        // El primer de la parella NO pot envidar: només pot dir "Fes-ne una" al company
        this.btnCallEnvit.style.display = 'none';
        this.btnFesNeUna.style.display = 'inline-block';
        this.btnFesNeUna.disabled = !this.engine.canCallFesNeUna(myIdx);
        if (h.envit.partnerOrderedEnvit === myTeam) {
          this.btnFesNeUna.textContent = '🗣️ Fes-ne una (Dit)';
          this.btnFesNeUna.disabled = true;
        } else {
          this.btnFesNeUna.textContent = '🗣️ Fes-ne una';
        }
      } else {
        // El segon de la parella té la potestat d'Envidar
        this.btnFesNeUna.style.display = 'none';
        this.btnCallEnvit.style.display = 'inline-block';
        this.btnCallEnvit.disabled = !this.engine.canCallEnvit(myIdx);
        if (h.envit.partnerOrderedEnvit === myTeam) {
          this.btnCallEnvit.className = 'game-btn btn-gold';
          this.btnCallEnvit.textContent = "🪙 Envide (El company ho demana!)";
        } else {
          this.btnCallEnvit.className = 'game-btn btn-secondary';
          this.btnCallEnvit.textContent = '🪙 Envide';
        }
      }
    } else {
      // 1v1
      this.btnFesNeUna.style.display = 'none';
      this.btnCallEnvit.style.display = 'inline-block';
      this.btnCallEnvit.className = 'game-btn btn-secondary';
      this.btnCallEnvit.disabled = !this.engine.canCallEnvit(myIdx);
      this.btnCallEnvit.textContent = '🪙 Envide';
    }

    this.btnFold.disabled = false;
  }

  // Retorna el bot que ha de respondre per un equip
  getTeamResponderIndex(team) {
    if (this.engine.mode === '2v2') {
      const order = this.engine.getTeamThrowingOrder(team);
      // Respon el segon de l'equip o el primer disponible
      return order.length > 1 ? order[1] : (order[0] || 1);
    }
    return 1;
  }

  // --- ACCIONS DEL JUGADOR (TU) ---

  handlePlayerFesNeUna() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const success = this.engine.callFesNeUna(myIdx);
    if (!success) return;

    trucAudio.playChant();
    const partnerSeat = (myIdx + 2) % 4;
    const partnerName = (this.isMultiplayer && this.multiplayer && this.multiplayer.seats && this.multiplayer.seats[partnerSeat])
      ? this.multiplayer.seats[partnerSeat].name
      : 'Pepet';
    const text = `¡Fes-ne una, ${partnerName}!`;
    this.showSpeech(myIdx, text);
    this.updateActionButtons();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.send({
        type: 'game_event',
        target: 'all',
        event: {
          action: 'fes_ne_una',
          player: myIdx,
          text: text
        }
      });
    }
  }

  isBotPlayer(playerIdx) {
    if (!this.isMultiplayer) return playerIdx !== 0;
    if (!this.multiplayer || !this.multiplayer.seats || !this.multiplayer.seats[playerIdx]) return false;
    return this.multiplayer.seats[playerIdx].isBot;
  }

  handlePlayerPlayCard(card) {
    if (this.isAiThinking) return;
    const h = this.engine.currentHand;
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;

    const success = this.engine.playCard(myIdx, card);
    if (!success) return;

    trucAudio.playCardSlap();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.emitMyPlayCard(card, h.turnIndex);
    }

    if (this.engine.mode === '2v2') {
      this.renderSquareTableCards();
    } else {
      this.renderTableCards1v1();
    }

    this.renderPlayerCards();
    this.updateActionButtons();
    this.checkTrickOrTurn();
  }

  handlePlayerCallTruc() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const success = this.engine.callTruc(myIdx);
    if (!success) return;

    trucAudio.playChant();
    const h = this.engine.currentHand;
    const labels = { 2: '¡TRUC!', 3: '¡RETRUQUE!', 4: '¡QUATRE VAL!', 5: '¡JOC FORA!' };
    const dialogue = labels[h.truc.level] || '¡TRUC!';
    this.showSpeech(myIdx, dialogue);

    this.updateBetStatus();
    this.updateActionButtons();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.emitMyTrucCall(dialogue);
    }

    const oppTeam = TrucEngine.getOpponentTeam(TrucEngine.getPlayerTeam(myIdx));
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
        const responderIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(responderIdx)) {
          this.scheduleAiTurn(responderIdx, 900);
        }
      }
    }
  }

  handlePlayerCallEnvit() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const success = this.engine.callEnvit(myIdx, 'envide');
    if (!success) return;

    trucAudio.playChant();
    const dialogue = '¡ENVIDE!';
    this.showSpeech(myIdx, dialogue);

    this.updateBetStatus();
    this.updateActionButtons();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.emitMyEnvitCall('envide', dialogue, false);
    }

    const oppTeam = TrucEngine.getOpponentTeam(TrucEngine.getPlayerTeam(myIdx));
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
        const responderIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(responderIdx)) {
          this.scheduleAiTurn(responderIdx, 900);
        }
      }
    }
  }

  handlePlayerResponse(accepted) {
    const h = this.engine.currentHand;
    if (!h) return;
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);

    if (h.envit.pendingResponseFromTeam === myTeam) {
      this.engine.respondEnvit(myIdx, accepted);
      this.showSpeech(myIdx, accepted ? '¡VULL!' : 'NO EN VULL');

      if (this.isMultiplayer && this.multiplayer) {
        this.multiplayer.emitMyEnvitResponse(accepted);
      }

      if (accepted) {
        trucAudio.playCardSlide();
      } else {
        trucAudio.playScoreClink();
        this.updateScoreboard();
      }
    } else if (h.truc.pendingResponseFromTeam === myTeam) {
      this.engine.respondTruc(myIdx, accepted);
      this.showSpeech(myIdx, accepted ? '¡VULL!' : 'NO EN VULL');

      if (this.isMultiplayer && this.multiplayer) {
        this.multiplayer.emitMyTrucResponse(accepted);
      }

      if (!accepted) {
        trucAudio.playScoreClink();
        this.updateScoreboard();
        this.handleHandFinished();
        return;
      }
    }

    this.updateBetStatus();
    this.updateActionButtons();
    this.renderPlayerCards();

    // Si hi ha una resposta de Truc pendent per part d'un bot (per exemple, després d'Abans Envide):
    const oppTeam = TrucEngine.getOpponentTeam(myTeam);
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (h.truc.pendingResponseFromTeam === oppTeam) {
        if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
          const responder = this.getTeamResponderIndex(oppTeam);
          if (this.isBotPlayer(responder)) {
            this.scheduleAiTurn(responder, 900);
            return;
          }
        }
      }

      // Si no hi ha cap aposta pendent i és el torn d'un bot:
      if (h.envit.pendingResponseFromTeam === null && h.truc.pendingResponseFromTeam === null) {
        if (this.isBotPlayer(h.turnIndex) && !h.isFinished) {
          this.scheduleAiTurn(h.turnIndex, 800);
        }
      }
    }
  }

  handlePlayerRaise() {
    const h = this.engine.currentHand;
    if (!h) return;
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);

    let dialogue = '';
    if (h.envit.pendingResponseFromTeam === myTeam) {
      const type = h.envit.level === 1 ? 'torne' : 'la_falta';
      this.engine.callEnvit(myIdx, type);
      trucAudio.playChant();
      dialogue = type === 'torne' ? '¡TORNE!' : '¡LA FALTA!';
      this.showSpeech(myIdx, dialogue);

      if (this.isMultiplayer && this.multiplayer) {
        this.multiplayer.emitMyEnvitCall(type, dialogue);
      }
    } else if (h.truc.pendingResponseFromTeam === myTeam) {
      this.engine.callTruc(myIdx);
      trucAudio.playChant();
      const labels = { 3: '¡RETRUQUE!', 4: '¡QUATRE VAL!', 5: '¡JOC FORA!' };
      dialogue = labels[h.truc.level] || '¡RETRUQUE!';
      this.showSpeech(myIdx, dialogue);

      if (this.isMultiplayer && this.multiplayer) {
        this.multiplayer.emitMyTrucCall(dialogue);
      }
    }

    this.updateBetStatus();
    this.updateActionButtons();

    const oppTeam = TrucEngine.getOpponentTeam(myTeam);
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
        const responderIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(responderIdx)) {
          this.scheduleAiTurn(responderIdx, 900);
        }
      }
    }
  }

  handlePlayerEnvitBeforeTruc() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const success = this.engine.callEnvitBeforeTruc(myIdx);
    if (!success) return;

    trucAudio.playChant();
    const dialogue = '¡ABANS ENVIDE!';
    this.showSpeech(myIdx, dialogue);

    this.updateBetStatus();
    this.updateActionButtons();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.emitMyEnvitCall('envide', dialogue, true);
    }

    const myTeam = TrucEngine.getPlayerTeam(myIdx);
    const oppTeam = TrucEngine.getOpponentTeam(myTeam);
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
        const responderIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(responderIdx)) {
          this.scheduleAiTurn(responderIdx, 900);
        }
      }
    }
  }

  handlePlayerVullAndEnvit() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const success = this.engine.acceptTrucAndCallEnvit(myIdx);
    if (!success) return;

    trucAudio.playChant();
    const dialogue = '¡VULL I ENVIDE!';
    this.showSpeech(myIdx, dialogue);

    this.updateBetStatus();
    this.updateActionButtons();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.emitMyTrucResponse(true);
      this.multiplayer.emitMyEnvitCall('envide', dialogue);
    }

    const myTeam = TrucEngine.getPlayerTeam(myIdx);
    const oppTeam = TrucEngine.getOpponentTeam(myTeam);
    if (!this.isMultiplayer || this.multiplayer.isHost) {
      if (!this.isMultiplayer || !this.multiplayer.hasHumanInTeam(oppTeam)) {
        const responderIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(responderIdx)) {
          this.scheduleAiTurn(responderIdx, 900);
        }
      }
    }
  }

  handlePlayerFold() {
    const h = this.engine.currentHand;
    if (!h || h.isFinished) return;
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);
    const oppTeam = TrucEngine.getOpponentTeam(myTeam);

    this.showSpeech(myIdx, "Me'n vaig al barall...");
    const pts = h.truc.level === 1 ? 1 : h.truc.level;
    this.engine.addPoints(oppTeam, pts, this.engine.mode === '1v1' ? 'El rival guanya per barall' : 'Rivals guanyen per barall');
    h.isFinished = true;
    h.handWinnerTeam = oppTeam;
    this.engine.recordHandFinishedSummary();

    if (this.isMultiplayer && this.multiplayer) {
      this.multiplayer.send({
        type: 'game_event',
        target: 'all',
        event: {
          action: 'player_folded',
          player: myIdx
        }
      });
    }

    trucAudio.playScoreClink();
    this.updateScoreboard();
    this.handleHandFinished();
  }

  // --- TORN I ACCIONS DELS BOTS (IA) ---

  scheduleAiTurn(botIdx, delay = 1000) {
    this.isAiThinking = true;
    this.scheduleGameTimeout(() => {
      this.runAiTurn(botIdx);
      this.isAiThinking = false;
    }, delay);
  }

  runAiTurn(botIdx) {
    const h = this.engine.currentHand;
    if (!h || h.isFinished) return;
    const bot = this.bots[botIdx];
    if (!bot) return;

    const botTeam = TrucEngine.getPlayerTeam(botIdx);

    // 1. Respondre a l'Envit si està pendent
    if (h.envit.pendingResponseFromTeam === botTeam) {
      const resp = bot.decideEnvitResponse(this.engine);
      if (resp.action === 'respond_envit') {
        this.engine.respondEnvit(botIdx, resp.accept);
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'envit_responded',
              player: botIdx,
              accepted: resp.accept,
              dialogue: resp.dialogue
            }
          });
        }
        if (resp.accept) {
          trucAudio.playCardSlide();
          // L'Envit queda acceptat i es resoldrà al final de les 3 mans
        } else {
          trucAudio.playScoreClink();
          this.updateScoreboard();
        }
      } else if (resp.action === 'raise_envit') {
        this.engine.callEnvit(botIdx, resp.type);
        trucAudio.playChant();
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'envit_called',
              player: botIdx,
              dialogue: resp.dialogue,
              envitType: resp.type
            }
          });
        }
        this.updateBetStatus();
        this.updateActionButtons();
        this.renderPlayerCards();

        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (!hasHumanOpp) {
          const respIdx = this.getTeamResponderIndex(oppTeam);
          if (this.isBotPlayer(respIdx)) {
            this.scheduleAiTurn(respIdx, 900);
          }
        }
        return;
      }

      this.updateBetStatus();
      this.updateActionButtons();
      this.renderPlayerCards();

      // Només continua la tirada de cartes si no hi ha cap aposta pendent (com un Truc reprès)
      if (h.envit.pendingResponseFromTeam === null && h.truc.pendingResponseFromTeam === null) {
        if (h.turnIndex !== 0 && !h.isFinished) {
          this.scheduleAiTurn(h.turnIndex, 900);
        }
      }
      return;
    }

    // 2. Respondre al Truc si està pendent
    if (h.truc.pendingResponseFromTeam === botTeam) {
      const resp = bot.decideTrucResponse(this.engine);
      if (resp.action === 'respond_truc') {
        this.engine.respondTruc(botIdx, resp.accept);
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'truc_responded',
              player: botIdx,
              accepted: resp.accept,
              dialogue: resp.dialogue
            }
          });
        }
        if (!resp.accept) {
          trucAudio.playScoreClink();
          this.updateScoreboard();
          this.handleHandFinished();
          return;
        }
      } else if (resp.action === 'raise_truc') {
        this.engine.callTruc(botIdx);
        trucAudio.playChant();
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'truc_called',
              player: botIdx,
              dialogue: resp.dialogue
            }
          });
        }
        this.updateBetStatus();
        this.updateActionButtons();
        this.renderPlayerCards();

        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (!hasHumanOpp) {
          const respIdx = this.getTeamResponderIndex(oppTeam);
          if (this.isBotPlayer(respIdx)) {
            this.scheduleAiTurn(respIdx, 900);
          }
        }
        return;
      } else if (resp.action === 'envit_before_truc') {
        this.engine.callEnvitBeforeTruc(botIdx);
        trucAudio.playChant();
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'envit_called',
              player: botIdx,
              dialogue: resp.dialogue,
              envitType: 'envide',
              beforeTruc: true
            }
          });
        }
        this.updateBetStatus();
        this.updateActionButtons();

        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (!hasHumanOpp) {
          const respIdx = this.getTeamResponderIndex(oppTeam);
          if (this.isBotPlayer(respIdx)) {
            this.scheduleAiTurn(respIdx, 900);
          }
        }
        return;
      } else if (resp.action === 'vull_and_envit') {
        this.engine.acceptTrucAndCallEnvit(botIdx);
        trucAudio.playChant();
        this.showSpeech(botIdx, resp.dialogue);
        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'truc_responded',
              player: botIdx,
              accepted: true
            }
          });
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'envit_called',
              player: botIdx,
              dialogue: resp.dialogue,
              envitType: 'envide'
            }
          });
        }
        this.updateBetStatus();
        this.updateActionButtons();

        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (!hasHumanOpp) {
          const respIdx = this.getTeamResponderIndex(oppTeam);
          if (this.isBotPlayer(respIdx)) {
            this.scheduleAiTurn(respIdx, 900);
          }
        }
        return;
      }

      this.updateBetStatus();
      this.updateActionButtons();
      this.renderPlayerCards();

      if (h.envit.pendingResponseFromTeam === null && h.truc.pendingResponseFromTeam === null) {
        if (h.turnIndex !== 0 && !h.isFinished) {
          this.scheduleAiTurn(h.turnIndex, 900);
        }
      }
      return;
    }

    // 3. Si és el torn del bot per tirar carta
    if (h.turnIndex === botIdx) {
      // Possible "Fes-ne una" si és 2v2 i el bot és el primer de la parella
      if (this.engine.mode === '2v2' && this.engine.isFirstOfTeam(botIdx)) {
        const fesNeUnaCall = bot.decideFesNeUnaCall(this.engine);
        if (fesNeUnaCall) {
          this.engine.callFesNeUna(botIdx);
          trucAudio.playChant();
          this.showSpeech(botIdx, fesNeUnaCall.dialogue);
          this.updateActionButtons();
        }
      }

      // Possible Envide abans de tirar (només si canCallEnvit)
      const envitCall = bot.decideEnvitCall(this.engine);
      if (envitCall) {
        this.engine.callEnvit(botIdx, envitCall.type);
        trucAudio.playChant();
        this.showSpeech(botIdx, envitCall.dialogue);
        this.updateBetStatus();
        this.updateActionButtons();

        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'envit_called',
              player: botIdx,
              dialogue: envitCall.dialogue,
              envitType: envitCall.type
            }
          });
        }

        // Si l'aposta va contra algun humà, espera resposta humana
        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (hasHumanOpp) return; // Espera resposta humana

        const respIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(respIdx)) {
          this.scheduleAiTurn(respIdx, 900);
        }
        return;
      }

      // Possible Truc abans de tirar
      const trucCall = bot.decideTrucCall(this.engine);
      if (trucCall) {
        this.engine.callTruc(botIdx);
        trucAudio.playChant();
        this.showSpeech(botIdx, trucCall.dialogue);
        this.updateBetStatus();
        this.updateActionButtons();

        if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
          this.multiplayer.send({
            type: 'game_event',
            target: 'all',
            event: {
              action: 'truc_called',
              player: botIdx,
              dialogue: trucCall.dialogue
            }
          });
        }

        const oppTeam = TrucEngine.getOpponentTeam(botTeam);
        const hasHumanOpp = (this.isMultiplayer && this.multiplayer)
          ? this.multiplayer.hasHumanInTeam(oppTeam)
          : (oppTeam === 'team1');

        if (hasHumanOpp) return; // Espera resposta humana

        const respIdx = this.getTeamResponderIndex(oppTeam);
        if (this.isBotPlayer(respIdx)) {
          this.scheduleAiTurn(respIdx, 900);
        }
        return;
      }

      // Tira carta
      const cardToPlay = bot.chooseCardToPlay(this.engine);
      if (!cardToPlay) return;

      const currentTrick = h.currentTrick;
      this.engine.playCard(botIdx, cardToPlay);
      trucAudio.playCardSlap();

      // Sincronitza carta del bot amb multijugador!
      if (this.isMultiplayer && this.multiplayer && this.multiplayer.isHost) {
        this.multiplayer.send({
          type: 'game_event',
          target: 'all',
          event: {
            action: 'card_played_sync',
            player: botIdx,
            card: cardToPlay,
            turnIndex: h.turnIndex
          }
        });
      }

      // Dibuixa carta al tapet (al slot corresponent)
      if (this.engine.mode === '2v2') {
        this.renderSquareTableCards();
      } else {
        this.renderTableCards1v1();
      }

      this.renderOtherPlayersCards();
      this.updateActionButtons();
      this.checkTrickOrTurn();
    }
  }

  checkTrickOrTurn() {
    const h = this.engine.currentHand;
    if (!h) return;
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : (this.mySeat || 0);

    if (this.engine.mode === '2v2') {
      // Comprova si alguna basa s'acaba de resoldre (s'han tirat les 4 cartes)
      for (let i = 0; i < 3; i++) {
        const trick = h.tricks[i];
        if (trick.winnerTeam !== null && this.lastResolvedTrickIndex < i) {
          this.lastResolvedTrickIndex = i;
          const winningPlayer = trick.winningPlayer;
          const winnerTeam = trick.winnerTeam;

          // 1. Resplendor daurat a la carta guanyadora de l'arena
          this.renderSquareTableCards(winningPlayer);

          // 2. Anunciador central i avisos de Mà Parda / La major damunt
          if (this.arenaTrickWinner) {
            let winnerMsg = '';
            const myTeam = TrucEngine.getPlayerTeam(myIdx);
            const pName = (this.isMultiplayer && this.multiplayer && this.multiplayer.seats && this.multiplayer.seats[winningPlayer])
              ? this.multiplayer.seats[winningPlayer].name
              : (winningPlayer === myIdx ? 'Tu' : (this.bots[winningPlayer] ? this.bots[winningPlayer].name : `Jugador ${winningPlayer + 1}`));

            if (winnerTeam === myTeam) {
              winnerMsg = (winningPlayer === myIdx ? '¡Has guanyat tu la mà!' : `¡Guanya ${pName} per a Nosaltres!`);
              this.arenaTrickWinner.className = 'winner-glow-text win-team1';
              if (this.arenaTieAlert) this.arenaTieAlert.style.display = 'none';
            } else if (winnerTeam !== 'tie') {
              winnerMsg = `¡Guanya ${pName} per a Ells!`;
              this.arenaTrickWinner.className = 'winner-glow-text win-team2';
              if (this.arenaTieAlert) this.arenaTieAlert.style.display = 'none';
            } else {
              winnerMsg = '¡Empardada (Empat)!';
              this.arenaTrickWinner.className = 'winner-glow-text tie';
              if (this.arenaTieAlert) {
                this.arenaTieAlert.textContent = (i === 0) ? '¡La major damunt!' : '¡Desempat automàtic!';
                this.arenaTieAlert.style.display = 'block';
              }
            }
            this.arenaTrickWinner.textContent = winnerMsg;
            this.arenaTrickWinner.style.display = 'block';
          }

          // 3. Actualitza la xapa de la mà
          const pillBadge = document.getElementById(`pill-badge-${i}`);
          if (pillBadge) {
            if (winnerTeam === 'team1') {
              pillBadge.className = 'pill-badge win-team1';
              pillBadge.textContent = 'Nosaltres';
            } else if (winnerTeam === 'team2') {
              pillBadge.className = 'pill-badge win-team2';
              pillBadge.textContent = 'Ells';
            } else {
              pillBadge.className = 'pill-badge tie';
              pillBadge.textContent = 'Empardada';
            }
          }

          // EN CAS DE SEGUIR HAVENT EMPAT (1a empardada i 2a empardada): DESEMPAT AUTOMÀTIC!
          if (i === 1 && winnerTeam === 'tie' && h.tricks[0].winnerTeam === 'tie') {
            this.autoResolveThirdTrickTieBreak(1600);
            return;
          }

          // 4. Pausa de 1600ms per vore les 4 cartes i celebrar el guanyador
          this.isAiThinking = true;
          setTimeout(() => {
            // Manté les cartes prèvies apartadetes per a la següent mà!
            this.renderSquareTableCards();
            if (this.arenaTrickWinner) this.arenaTrickWinner.style.display = 'none';
            this.isAiThinking = false;

            if (h.isFinished) {
              trucAudio.playScoreClink();
              this.updateScoreboard();
              this.handleHandFinished();
              return;
            }

            // Actualitza títol de la següent mà
            if (this.arenaTrickTitle) {
              this.arenaTrickTitle.textContent = `${h.currentTrick + 1}a Mà`;
            }
            for (let k = 0; k < 3; k++) {
              const p = document.getElementById(`pill-trick-${k}`);
              const b = document.getElementById(`pill-badge-${k}`);
              if (p) p.classList.toggle('active-pill', k === h.currentTrick);
              if (b && k === h.currentTrick && b.textContent === '-') {
                b.textContent = 'En joc';
              }
            }

            // El jugador que ha guanyat la basa tira primer (o la mà si va ser parda)!
            if (this.isBotPlayer(h.turnIndex)) {
              if (!this.isMultiplayer || this.multiplayer.isHost) {
                this.scheduleAiTurn(h.turnIndex, 800);
              }
            } else if (h.turnIndex === myIdx) {
              this.renderPlayerCards();
              this.updateActionButtons();
            } else {
              this.updateActionButtons();
            }
          }, 1600);
          return;
        }
      }

      // Si la basa encara no s'ha completat (menys de 4 cartes tirades): continua el torn següent
      if (this.isBotPlayer(h.turnIndex)) {
        if (!this.isMultiplayer || this.multiplayer.isHost) {
          this.scheduleAiTurn(h.turnIndex, 850);
        }
      } else if (h.turnIndex === myIdx) {
        this.renderPlayerCards();
        this.updateActionButtons();
      } else {
        this.updateActionButtons();
      }
      return;
    }

    // Modalitat 1v1 clàssica
    for (let i = 0; i < 3; i++) {
      const trick = h.tricks[i];
      const badge = document.getElementById(`badge-trick-${i}`);
      if (trick.winnerTeam !== null && badge) {
        badge.style.display = 'inline-block';
        if (trick.winnerTeam === 'team1') {
          badge.textContent = 'Tu';
          badge.className = 'trick-result-badge win-team1';
        } else if (trick.winnerTeam === 'team2') {
          badge.textContent = this.getRivalName1v1(true);
          badge.className = 'trick-result-badge win-team2';
        } else {
          badge.textContent = 'Empardada';
          badge.className = 'trick-result-badge tie';
        }
      }
    }

    // Avisos de basa parda en 1v1
    const t0 = h.tricks[0].winnerTeam;
    const t1 = h.tricks[1].winnerTeam;
    if (h.currentTrick === 1 && t0 === 'tie' && t1 === null && this.lastResolvedTrickIndex < 0) {
      this.lastResolvedTrickIndex = 0;
      if (this.toastTie1v1) {
        this.toastTie1v1.textContent = '¡Empardada! Tira la mà: ¡La major damunt!';
        this.toastTie1v1.style.display = 'block';
        setTimeout(() => { if (this.toastTie1v1) this.toastTie1v1.style.display = 'none'; }, 2600);
      }
    }

    // Si segona parda en 1v1 -> Desempat automàtic mirant l'altra carta!
    if (t0 === 'tie' && t1 === 'tie' && this.lastResolvedTrickIndex < 1) {
      this.lastResolvedTrickIndex = 1;
      if (this.toastTie1v1) {
        this.toastTie1v1.textContent = "¡Segona Empardada! Es mira l'altra carta per a desempatar...";
        this.toastTie1v1.style.display = 'block';
      }
      this.autoResolveThirdTrickTieBreak(1600);
      return;
    }

    // Columna activa
    for (let i = 0; i < 3; i++) {
      const col = document.getElementById(`trick-col-${i}`);
      if (col) {
        if (i === h.currentTrick && !h.isFinished) {
          col.classList.add('active-trick');
        } else {
          col.classList.remove('active-trick');
        }
      }
    }

    if (h.isFinished) {
      trucAudio.playScoreClink();
      this.updateScoreboard();
      this.handleHandFinished();
      return;
    }

    if (this.isBotPlayer(h.turnIndex)) {
      if (!this.isMultiplayer || this.multiplayer.isHost) {
        this.scheduleAiTurn(h.turnIndex, 900);
      }
    } else if (h.turnIndex === myIdx) {
      this.renderPlayerCards();
      this.updateActionButtons();
    } else {
      this.updateActionButtons();
    }
  }

  // Desempat automàtic mirant l'última carta de cada jugador
  autoResolveThirdTrickTieBreak(delayMs = 1500) {
    this.isAiThinking = true;
    this.scheduleGameTimeout(() => {
      const h = this.engine.currentHand;
      if (!h || h.isFinished) return;

      // Prepara arena per al desempat de la 3a mà
      if (this.engine.mode === '2v2') {
        if (this.arenaTrickWinner) this.arenaTrickWinner.style.display = 'none';
        if (this.arenaTieAlert) this.arenaTieAlert.style.display = 'none';
        if (this.arenaTrickTitle) this.arenaTrickTitle.textContent = '3a Mà (Desempat)';

        const p2 = document.getElementById('pill-trick-2');
        const b2 = document.getElementById('pill-badge-2');
        if (p2) p2.classList.add('active-pill');
        if (b2) b2.textContent = 'Desempat';
      } else {
        const col2 = document.getElementById('trick-col-2');
        if (col2) col2.classList.add('active-trick');
        if (this.toastTie1v1) this.toastTie1v1.style.display = 'none';
      }

      // Tira automàticament l'última carta de cada jugador començant per la mà
      const order = [];
      for (let i = 0; i < this.engine.playerCount; i++) {
        order.push((h.manoIndex + i) % this.engine.playerCount);
      }

      order.forEach(p => {
        const remainingCard = h.hands[p] && h.hands[p][0];
        if (remainingCard) {
          this.engine.playCard(p, remainingCard);
        }
      });

      if (this.engine.mode !== '2v2') {
        this.renderTableCards1v1();
      }

      trucAudio.playCardSlap();
      this.renderPlayerCards();
      this.renderOtherPlayersCards();

      // Comprova qui ha guanyat el desempat de la 3a mà
      const trick3 = h.tricks[2];
      const winPlayer = trick3 ? trick3.winningPlayer : 0;
      const winTeam = trick3 ? trick3.winnerTeam : 'tie';
      const manoTeam = TrucEngine.getPlayerTeam(h.manoIndex);

      if (this.engine.mode === '2v2') {
        this.renderSquareTableCards(winPlayer);

        const b2 = document.getElementById('pill-badge-2');
        if (b2) {
          b2.className = `pill-badge ${winTeam === 'team1' ? 'win-team1' : (winTeam === 'team2' ? 'win-team2' : 'tie')}`;
          b2.textContent = winTeam === 'team1' ? 'Nosaltres' : (winTeam === 'team2' ? 'Ells' : 'Empardada');
        }

        if (this.arenaTrickWinner) {
          if (winTeam !== 'tie') {
            this.arenaTrickWinner.textContent = `¡Desempat guanyat per ${winTeam === 'team1' ? 'Nosaltres' : 'Ells'}!`;
            this.arenaTrickWinner.className = `winner-glow-text ${winTeam === 'team1' ? 'win-team1' : 'win-team2'}`;
          } else {
            this.arenaTrickWinner.textContent = `¡Totes 3 empardades: Guanya la mà (${manoTeam === 'team1' ? 'Nosaltres' : 'Ells'})!`;
            this.arenaTrickWinner.className = `winner-glow-text ${manoTeam === 'team1' ? 'win-team1' : 'win-team2'}`;
          }
          this.arenaTrickWinner.style.display = 'block';
        }
      } else {
        const badge2 = document.getElementById('badge-trick-2');
        if (badge2) {
          badge2.style.display = 'inline-block';
          if (winTeam === 'team1') {
            badge2.textContent = 'Tu';
            badge2.className = 'trick-result-badge win-team1';
          } else if (winTeam === 'team2') {
            badge2.textContent = this.getRivalName1v1(true);
            badge2.className = 'trick-result-badge win-team2';
          } else {
            badge2.textContent = 'Empardada (Mà)';
            badge2.className = 'trick-result-badge tie';
          }
        }
      }

      this.scheduleGameTimeout(() => {
        this.isAiThinking = false;
        trucAudio.playScoreClink();
        this.updateScoreboard();
        this.handleHandFinished();
      }, 2200);

    }, delayMs);
  }

  handleHandFinished() {
    const h = this.engine.currentHand;
    const winnerTeam = h.handWinnerTeam;
    const is1v1 = this.engine.mode === '1v1';
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);
    const oppIdx = (myIdx + 1) % this.engine.playerCount;

    // 1. Si s'havia acceptat l'Envit a la 1a basa, es resol i es canta ARA al final de les 3 mans
    const hadAcceptedEnvit = h.envit.state === 'accepted' || h.envit.isResolved;

    if (hadAcceptedEnvit) {
      if (!h.envit.isResolved) {
        this.engine.resolveEnvitShowdown();
      }
      const p1 = h.envit.team1Points;
      const p2 = h.envit.team2Points;
      const myEnvit = (myTeam === 'team1') ? p1 : p2;
      const oppEnvit = (myTeam === 'team1') ? p2 : p1;
      const winTeam = h.envit.resolvedWinnerTeam;

      trucAudio.playScoreClink();
      this.updateScoreboard();

      // Seqüència tradicional valenciana de comprovació de l'envit al final (singular en 1v1, plural en 2v2)
      this.showSpeech(oppIdx, `Tinc ${oppEnvit} d'envit`);
      this.scheduleGameTimeout(() => {
        if (winTeam === myTeam) {
          if (myEnvit === oppEnvit) {
            this.showSpeech(myIdx, is1v1
              ? `¡Empat a ${myEnvit}, i la mà és meua!`
              : `¡Empat a ${myEnvit}, i la mà és nostra!`);
          } else {
            this.showSpeech(myIdx, `¡Els meus ${myEnvit} són bons!`);
          }
        } else {
          if (myEnvit === oppEnvit) {
            this.showSpeech(myIdx, is1v1
              ? `Empat a ${myEnvit}, però eres la mà`
              : `Empat a ${myEnvit}, però sou la mà`);
          } else {
            this.showSpeech(myIdx, `Bons són (en tinc ${myEnvit})`);
          }
        }
      }, 1000);
    }

    // 2. Diàlegs i resolució del Truc (després de cantar l'envit si n'hi havia)
    const delayTruc = hadAcceptedEnvit ? 2300 : 300;

    this.scheduleGameTimeout(() => {
      if (winnerTeam === myTeam) {
        this.showSpeech(myIdx, is1v1 ? "¡Meua la mà!" : "¡Nostra la mà!");
        trucAudio.playVictory();
      } else {
        this.showSpeech(oppIdx, is1v1 ? "¡Meua la mà!" : "¡Nostra la mà!");
      }

      this.updateScoreboard();
      this.updateActionButtons();

      if (this.engine.gameOver) {
        this.scheduleGameTimeout(() => this.handleGameOver(), 1600);
        return;
      }

      // En multijugador, sols l'amfitrió programa el canvi de mà i reparteix les noves cartes!
      if (this.isMultiplayer && this.multiplayer && !this.multiplayer.isHost) {
        return;
      }

      this.scheduleGameTimeout(() => {
        this.engine.dealerIndex = (this.engine.dealerIndex + 1) % this.engine.playerCount;
        this.startHand();
      }, 2500);
    }, delayTruc);
  }

  handleGameOver() {
    const myIdx = (this.isMultiplayer && this.multiplayer) ? this.multiplayer.mySeat : 0;
    const myTeam = TrucEngine.getPlayerTeam(myIdx);
    const isPlayerWinner = this.engine.matchWinner === myTeam;
    const is1v1 = this.engine.mode === '1v1';
    const modal = this.modalGameOver;
    const emoji = document.getElementById('gameover-emoji');
    const title = document.getElementById('gameover-title');
    const subtitle = document.getElementById('gameover-subtitle');
    const score = document.getElementById('gameover-score');

    if (isPlayerWinner) {
      trucAudio.playVictory();
      emoji.textContent = '🏆';
      if (is1v1) {
        title.textContent = '¡HAS GUANYAT LA CAMA!';
        subtitle.textContent = `Enhorabona! Has completat les ${this.engine.targetScore} pedres i t'emportes la cama.`;
      } else {
        title.textContent = '¡HEU GUANYAT LA CAMA!';
        subtitle.textContent = `Enhorabona! Heu completat les 12 a males i les 12 a bones fins als ${this.engine.targetScore} punts.`;
      }
    } else {
      trucAudio.playDefeat();
      emoji.textContent = '👴';
      if (is1v1) {
        const rivalName = this.getRivalName1v1(false);
        title.textContent = `HA GUANYAT ${rivalName.toUpperCase()}`;
        subtitle.textContent = `${rivalName} ha completat les ${this.engine.targetScore} pedres esta vegada.`;
      } else {
        title.textContent = 'HAN GUANYAT ELLS';
        subtitle.textContent = `Els rivals han completat les ${this.engine.targetScore} pedres esta vegada.`;
      }
    }

    const myScore = (myTeam === 'team1') ? this.engine.scores.team1 : this.engine.scores.team2;
    const oppScore = (myTeam === 'team1') ? this.engine.scores.team2 : this.engine.scores.team1;
    score.textContent = `${myScore} - ${oppScore}`;
    this.openModal(modal);
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    window.trucApp = new TrucApp();
  });
} else {
  window.trucApp = new TrucApp();
}
