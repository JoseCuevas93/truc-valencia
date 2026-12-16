/**
 * Truc Valencià - Motor del Joc (Game Engine)
 * Regles oficials valencianes del Truc i l'Envit
 * Suporta 1 vs 1 i 2 vs 2 (per parelles)
 */

class TrucEngine {
  constructor(options = {}) {
    this.targetScore = options.targetScore || 24; // 24 pedres per cama (12 a males + 12 a bones)
    this.mode = options.mode || '1v1'; // '1v1' o '2v2'
    this.playerCount = this.mode === '2v2' ? 4 : 2;
    this.resetMatch();
  }

  setMode(mode) {
    this.mode = mode;
    this.playerCount = mode === '2v2' ? 4 : 2;
    this.resetMatch();
  }

  resetMatch() {
    this.scores = { team1: 0, team2: 0 }; // team1: Tu (+ Company), team2: Rivals
    this.camesWon = { team1: 0, team2: 0 };
    this.handNumber = 0;
    this.dealerIndex = 0; // Qui reparteix (rota en sentit horari)
    this.currentHand = null;
    this.lastHandSummary = null; // Pedretes guanyades en l'última mà
    this.gameOver = false;
    this.matchWinner = null;
  }

  // Quin equip pertany cada jugador (0, 2 -> team1; 1, 3 -> team2)
  static getPlayerTeam(playerIdx) {
    return (playerIdx % 2 === 0) ? 'team1' : 'team2';
  }

  static getOpponentTeam(team) {
    return team === 'team1' ? 'team2' : 'team1';
  }

  // Descripció tradicional valenciana dels punts: 12 a males i 12 a bones
  static formatTraditionalScore(pts) {
    if (pts <= 12) {
      return {
        total: pts,
        phase: 'males',
        label: 'A males',
        phasePoints: pts,
        text: pts === 0 ? '0 a males' : `${pts} a males`
      };
    } else {
      const bones = Math.min(12, pts - 12);
      return {
        total: pts,
        phase: 'bones',
        label: 'A bones',
        phasePoints: bones,
        text: `${bones} a bones`
      };
    }
  }

  // Calcula els punts d'envit d'una mà de cartes (2 del mateix pal + 20, o la més alta)
  static calculateEnvitPoints(cards) {
    if (!cards || cards.length === 0) return 0;

    const suits = {};
    for (const card of cards) {
      if (!suits[card.suit]) suits[card.suit] = [];
      suits[card.suit].push(card);
    }

    let maxEnvit = 0;
    for (const suit in suits) {
      const list = suits[suit];
      if (list.length >= 2) {
        list.sort((a, b) => b.envit - a.envit);
        const sumTwo = list[0].envit + list[1].envit + 20;
        if (sumTwo > maxEnvit) maxEnvit = sumTwo;
      }
    }

    if (maxEnvit === 0) {
      maxEnvit = Math.max(...cards.map(c => c.envit));
    }

    return maxEnvit;
  }

  // Compara dues cartes: 1 si card1 > card2, -1 si card2 > card1, 0 si empat (basa parda)
  static compareCards(card1, card2) {
    if (!card1 && !card2) return 0;
    if (!card1) return -1;
    if (!card2) return 1;
    if (card1.rank > card2.rank) return 1;
    if (card1.rank < card2.rank) return -1;
    return 0;
  }

  // Inicia una nova mà repartint 3 cartes a cadascú
  startNewHand() {
    this.handNumber++;
    const deck = createShuffledDeck();

    // La "mà" és el jugador a la dreta del qui reparteix (següent en torn)
    const manoIndex = (this.dealerIndex + 1) % this.playerCount;

    // Reparteix 3 cartes a cada jugador
    const hands = [];
    for (let p = 0; p < this.playerCount; p++) {
      hands.push([deck[p * 3], deck[p * 3 + 1], deck[p * 3 + 2]]);
    }

    // Calcula els punts d'envit de cada jugador
    const envitPoints = hands.map(h => TrucEngine.calculateEnvitPoints(h));

    // Punts màxims d'envit per equip
    const team1Envit = this.playerCount === 4
      ? Math.max(envitPoints[0], envitPoints[2])
      : envitPoints[0];

    const team2Envit = this.playerCount === 4
      ? Math.max(envitPoints[1], envitPoints[3])
      : envitPoints[1];

    this.currentHand = {
      hands: hands, // Cartes restants a la mà de cadascú
      playedCards: Array.from({ length: this.playerCount }, () => []),
      manoIndex: manoIndex,
      turnIndex: manoIndex,
      currentTrick: 0, // 0, 1, 2
      tricks: [
        { cards: Array(this.playerCount).fill(null), winnerTeam: null, winningPlayer: null },
        { cards: Array(this.playerCount).fill(null), winnerTeam: null, winningPlayer: null },
        { cards: Array(this.playerCount).fill(null), winnerTeam: null, winningPlayer: null }
      ],
      trickWins: { team1: 0, team2: 0, ties: 0 },

      // Estat de l'Envit: "Envide", "Torne", "La Falta"
      envit: {
        state: 'available', // available, called, accepted, declined, resolved, expired
        callerPlayer: null,
        callerTeam: null,
        level: 0,           // 1: Envide (2 pts), 2: Torne (4 pts), 3: La Falta
        currentBet: 0,
        pendingResponseFromTeam: null,
        partnerOrderedEnvit: null, // 'team1', 'team2' o null (Fes-ne una)
        playerPoints: envitPoints,
        team1Points: team1Envit,
        team2Points: team2Envit,
        resolvedWinnerTeam: null,
        isResolved: false,
        awardedPoints: 0
      },

      // Estat del Truc
      truc: {
        state: 'none',      // none, called, accepted, declined
        level: 1,           // 1: Normal (1 pt), 2: Truc (2 pts), 3: Retruc (3 pts), 4: Quatre val (4 pts), 5: Joc Fora
        lastCallerPlayer: null,
        lastCallerTeam: null,
        pendingResponseFromTeam: null
      },

      isFinished: false,
      handWinnerTeam: null,
      pointsSummary: []
    };

    return this.currentHand;
  }

  // --- ORDRE DE TIRADA I ENVIDE EN 2v2 ---

  // Retorna els jugadors d'un equip en l'ordre que els toca tirar en la mà
  getTeamThrowingOrder(team) {
    const h = this.currentHand;
    if (!h) return [];
    const order = [];
    for (let i = 0; i < this.playerCount; i++) {
      const p = (h.manoIndex + i) % this.playerCount;
      if (TrucEngine.getPlayerTeam(p) === team) {
        order.push(p);
      }
    }
    return order;
  }

  // És el primer de la seua parella en tirar en la mà?
  isFirstOfTeam(playerIdx) {
    if (this.mode !== '2v2') return true;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    const order = this.getTeamThrowingOrder(team);
    return order[0] === playerIdx;
  }

  // És el segon de la seua parella en tirar en la mà?
  isSecondOfTeam(playerIdx) {
    if (this.mode !== '2v2') return true;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    const order = this.getTeamThrowingOrder(team);
    return order[1] === playerIdx;
  }

  // Comprova si el primer jugador pot dir-li al company "Fes-ne una"
  canCallFesNeUna(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    if (this.mode !== '2v2') return false;
    if (h.currentTrick > 0) return false;
    if (h.envit.state !== 'available') return false;
    if (h.truc.pendingResponseFromTeam !== null) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    if (h.envit.partnerOrderedEnvit === team) return false;
    return this.isFirstOfTeam(playerIdx);
  }

  // Llança l'ordre al company de fer-ne una
  callFesNeUna(playerIdx) {
    const h = this.currentHand;
    if (!this.canCallFesNeUna(playerIdx)) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    h.envit.partnerOrderedEnvit = team;
    return true;
  }

  // --- LÒGICA DE L'ENVIT (Envide, Torne, La Falta) ---

  canCallEnvit(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    // Només a la primera basa abans que s'haja acabat
    if (h.currentTrick > 0) return false;
    if (h.envit.state !== 'available') return false;
    if (h.truc.pendingResponseFromTeam !== null) return false;
    // En 2v2 tradicional valencià, NOMÉS pot envidar el segon jugador de la parella en tirar
    if (this.mode === '2v2' && !this.isSecondOfTeam(playerIdx)) return false;
    return true;
  }

  canRaiseEnvit(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    if (h.envit.state === 'called' && h.envit.pendingResponseFromTeam === team) {
      return h.envit.level < 3; // Pot apujar a Torne (2) o La Falta (3)
    }
    return false;
  }

  callEnvit(playerIdx, type = 'envide', force = false) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    if (!force && type === 'envide' && !this.canCallEnvit(playerIdx) && !h.truc.onHold) {
      return false;
    }
    const team = TrucEngine.getPlayerTeam(playerIdx);

    let targetLevel = 1;
    let betPoints = 2;

    if (type === 'envide') {
      targetLevel = 1;
      betPoints = 2;
    } else if (type === 'torne') {
      targetLevel = 2;
      betPoints = 4;
    } else if (type === 'la_falta') {
      targetLevel = 3;
      const leadingScore = Math.max(this.scores.team1, this.scores.team2);
      betPoints = Math.max(2, this.targetScore - leadingScore);
    }

    h.envit.state = 'called';
    h.envit.callerPlayer = playerIdx;
    h.envit.callerTeam = team;
    h.envit.level = targetLevel;
    h.envit.currentBet = betPoints;
    h.envit.pendingResponseFromTeam = TrucEngine.getOpponentTeam(team);

    return true;
  }

  respondEnvit(playerIdx, accepted) {
    const h = this.currentHand;
    if (!h) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    if (h.envit.pendingResponseFromTeam !== team) return false;

    if (accepted) {
      h.envit.state = 'accepted';
      h.envit.pendingResponseFromTeam = null;
      // ATENCIÓ TRUC VALENCIÀ TRADICIONAL:
      // Els punts de l'Envit NO es resolen ni es conten ara en la 1a basa!
      // Es resoldran al final de les 3 mans (al final de la mà) per a no desvelar
      // quines cartes té cadascú durant la partida del Truc.
    } else {
      // Rebutjat: qui ha cantat guanya els punts del nivell previ immediatament
      h.envit.state = 'declined';
      h.envit.pendingResponseFromTeam = null;
      const pts = h.envit.level === 1 ? 1 : (h.envit.level === 2 ? 2 : 4);
      const winnerTeam = h.envit.callerTeam;
      h.envit.resolvedWinnerTeam = winnerTeam;
      h.envit.awardedPoints = pts;
      this.addPoints(winnerTeam, pts, `Envit no volgut`);
    }

    // Si hi havia un Truc pausat per "Abans Envide", es reprèn el Truc
    if (h.truc.onHold) {
      h.truc.onHold = false;
      h.truc.pendingResponseFromTeam = h.truc.onHoldRespondingTeam;
    }

    return true;
  }

  // Resol l'Envit al final de la mà (després de jugar les 3 bases)
  resolveEnvitShowdown() {
    const h = this.currentHand;
    if (!h || h.envit.state !== 'accepted' || h.envit.isResolved) return null;

    const p1 = h.envit.team1Points;
    const p2 = h.envit.team2Points;
    let winnerTeam = null;

    if (p1 > p2) {
      winnerTeam = 'team1';
    } else if (p2 > p1) {
      winnerTeam = 'team2';
    } else {
      // En cas d'empat guanya l'equip de qui és la MÀ
      winnerTeam = TrucEngine.getPlayerTeam(h.manoIndex);
    }

    h.envit.resolvedWinnerTeam = winnerTeam;
    h.envit.isResolved = true;
    h.envit.awardedPoints = h.envit.currentBet;
    this.addPoints(winnerTeam, h.envit.awardedPoints, `Envit guanyat al final (${winnerTeam === 'team1' ? p1 : p2} vs ${winnerTeam === 'team1' ? p2 : p1})`);

    this.checkEndConditions();

    return {
      winnerTeam,
      team1Points: p1,
      team2Points: p2,
      isTie: p1 === p2,
      awardedPoints: h.envit.awardedPoints
    };
  }

  // --- LÒGICA DEL TRUC ---

  canCallTruc(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);

    if (h.truc.pendingResponseFromTeam !== null) return false;
    if (h.envit && h.envit.pendingResponseFromTeam !== null) return false;
    if (h.truc.level >= 5) return false;
    if (h.truc.lastCallerTeam === team && h.truc.level > 1) return false;

    // Només es pot cantar Truc en el teu torn (abans de jugar carta)
    if (h.turnIndex !== playerIdx) return false;

    return true;
  }

  canRaiseTruc(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    return h.truc.pendingResponseFromTeam === team && h.truc.level < 5;
  }

  // Comprova si es pot dir "Abans Envide" o "Vull i Envide" davant d'un Truc/Retruque a la 1a basa
  canCallEnvitBeforeTruc(playerIdx) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    if (this.mode === '2v2' && !this.isSecondOfTeam(playerIdx)) return false;
    return (
      h.currentTrick === 0 &&
      h.envit.state === 'available' &&
      h.truc.pendingResponseFromTeam === team &&
      h.truc.level >= 2
    );
  }

  // Dir "Abans Envide": posa el Truc en pausa i llança l'Envit
  callEnvitBeforeTruc(playerIdx) {
    const h = this.currentHand;
    if (!this.canCallEnvitBeforeTruc(playerIdx)) return false;

    const team = TrucEngine.getPlayerTeam(playerIdx);
    h.truc.onHold = true;
    h.truc.onHoldRespondingTeam = team;
    h.truc.pendingResponseFromTeam = null; // Pausa temporal de resposta al truc

    return this.callEnvit(playerIdx, 'envide');
  }

  // Dir "Vull i Envide": accepta el Truc i llança l'Envit immediatament
  acceptTrucAndCallEnvit(playerIdx) {
    const h = this.currentHand;
    if (!this.canCallEnvitBeforeTruc(playerIdx)) return false;

    // Primer accepta el Truc
    h.truc.state = 'accepted';
    h.truc.pendingResponseFromTeam = null;

    // I canta l'Envit
    return this.callEnvit(playerIdx, 'envide');
  }

  callTruc(playerIdx, force = false) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    if (!force && !this.canCallTruc(playerIdx) && !this.canRaiseTruc(playerIdx)) return false;

    // Només expira l'Envit si ja no estem a la 1a basa
    if (h.currentTrick > 0 && h.envit.state === 'available') {
      h.envit.state = 'expired';
    }

    const team = TrucEngine.getPlayerTeam(playerIdx);
    h.truc.level = h.truc.level + 1; // 2: Truc, 3: Retruc, 4: Quatre val, 5: Joc Fora
    h.truc.state = 'called';
    h.truc.lastCallerPlayer = playerIdx;
    h.truc.lastCallerTeam = team;
    h.truc.pendingResponseFromTeam = TrucEngine.getOpponentTeam(team);

    return true;
  }

  respondTruc(playerIdx, accepted) {
    const h = this.currentHand;
    if (!h) return false;
    const team = TrucEngine.getPlayerTeam(playerIdx);
    if (h.truc.pendingResponseFromTeam !== team) return false;

    if (accepted) {
      h.truc.state = 'accepted';
      h.truc.pendingResponseFromTeam = null;
      // En la 1a mà (currentTrick === 0) l'Envit continua disponible per al segon de la parella!
      // Només expira si ja hem passat a la 2a o 3a mà.
      if (h.currentTrick > 0 && h.envit.state === 'available') {
        h.envit.state = 'expired';
      }
    } else {
      // Rebutjat: la mà acaba a l'instant
      h.truc.state = 'declined';
      h.truc.pendingResponseFromTeam = null;
      h.isFinished = true;
      const winnerTeam = h.truc.lastCallerTeam;
      h.handWinnerTeam = winnerTeam;

      // Si s'havia acceptat l'Envit, es resol i suma punts en acabar la mà
      if (h.envit.state === 'accepted' && !h.envit.isResolved) {
        this.resolveEnvitShowdown();
      }

      let pts = 1;
      if (h.truc.level === 2) pts = 1;
      else if (h.truc.level === 3) pts = 2;
      else if (h.truc.level === 4) pts = 3;
      else if (h.truc.level === 5) pts = 4;

      this.addPoints(winnerTeam, pts, `Truc no volgut (Nivell ${h.truc.level})`);
      this.checkEndConditions();
      this.recordHandFinishedSummary();
    }

    return true;
  }

  // --- JUGAR CARTA ---

  canPlayCard(playerIdx, card) {
    const h = this.currentHand;
    if (!h || h.isFinished) return false;
    if (h.turnIndex !== playerIdx) return false;
    if (h.envit.pendingResponseFromTeam !== null) return false;
    if (h.truc.pendingResponseFromTeam !== null) return false;

    const cards = h.hands[playerIdx];
    return cards.some(c => c.id === card.id);
  }

  playCard(playerIdx, card, force = false) {
    const h = this.currentHand;
    if (!force && !this.canPlayCard(playerIdx, card)) return false;

    if (h.currentTrick > 0 && h.envit.state === 'available') {
      h.envit.state = 'expired';
    }

    const cards = h.hands[playerIdx] || [];
    const cardIdx = cards.findIndex(c => c.id === card.id);
    if (cardIdx !== -1) {
      cards.splice(cardIdx, 1);
    } else if (cards.length > 0) {
      cards.splice(0, 1);
    }
    h.playedCards[playerIdx].push(card);

    const trick = h.tricks[h.currentTrick];
    trick.cards[playerIdx] = card;

    // Comprova si tots els jugadors han tirat en aquesta basa
    const cardsPlayedInTrick = trick.cards.filter(c => c !== null).length;
    if (cardsPlayedInTrick === this.playerCount) {
      this.resolveCurrentTrick();
    } else {
      // Rota el torn al següent jugador en sentit antihorari (a dretes)
      h.turnIndex = (playerIdx + 1) % this.playerCount;
    }

    return true;
  }

  // Resol la basa actual
  resolveCurrentTrick() {
    const h = this.currentHand;
    const trick = h.tricks[h.currentTrick];
    const cards = trick.cards;

    // Troba la carta més alta de la taula
    let highestRank = -1;
    let playersWithHighestRank = [];

    for (let p = 0; p < this.playerCount; p++) {
      const card = cards[p];
      if (card.rank > highestRank) {
        highestRank = card.rank;
        playersWithHighestRank = [p];
      } else if (card.rank === highestRank) {
        playersWithHighestRank.push(p);
      }
    }

    // Comprova si els jugadors amb la carta més alta són de diferents equips (Basa Parda)
    // o del mateix equip (guanya l'equip)
    const teamsWithHighest = [...new Set(playersWithHighestRank.map(p => TrucEngine.getPlayerTeam(p)))];

    if (teamsWithHighest.length > 1) {
      // Diferents equips tenen la mateixa carta més alta -> EMPARDADA (empat)
      trick.winnerTeam = 'tie';
      trick.winningPlayer = playersWithHighestRank[0];
      h.trickWins.ties++;
      // En cas d'empat (empardada), tira primer el que va de MÀ!
      h.turnIndex = h.manoIndex;
    } else {
      // Un sol equip té la millor carta (guanya aquest equip)
      const winTeam = teamsWithHighest[0];
      trick.winnerTeam = winTeam;

      // Si empaten els dos membres de la mateixa parella, tira primer el que va de mà!
      let leaderPlayer = playersWithHighestRank[0];
      if (playersWithHighestRank.length > 1) {
        leaderPlayer = playersWithHighestRank.reduce((closest, p) => {
          const distClosest = (closest - h.manoIndex + this.playerCount) % this.playerCount;
          const distP = (p - h.manoIndex + this.playerCount) % this.playerCount;
          return distP < distClosest ? p : closest;
        }, playersWithHighestRank[0]);
      }
      trick.winningPlayer = leaderPlayer;

      if (winTeam === 'team1') h.trickWins.team1++;
      else h.trickWins.team2++;

      // Qui guanya la mà és el primer a tirar a la següent
      h.turnIndex = leaderPlayer;
    }

    // Comprova guanyador de la mà
    const handResult = this.checkHandWinner();
    if (handResult !== null) {
      this.finishHand(handResult);
    } else {
      h.currentTrick++;
      if (h.currentTrick > 0 && h.envit.state === 'available') {
        h.envit.state = 'expired';
      }
    }
  }

  // Regles tradicionals de resolució de la mà a 3 bases
  checkHandWinner() {
    const h = this.currentHand;
    const t0 = h.tricks[0].winnerTeam;
    const t1 = h.tricks[1].winnerTeam;
    const t2 = h.tricks[2].winnerTeam;
    const manoTeam = TrucEngine.getPlayerTeam(h.manoIndex);

    // Si un equip ja té 2 bases
    if (h.trickWins.team1 >= 2) return 'team1';
    if (h.trickWins.team2 >= 2) return 'team2';

    // Després de la 2a basa
    if (h.currentTrick === 1 && t1 !== null) {
      // 1a parda, 2a guanyada: qui guanya la 2a guanya la mà!
      if (t0 === 'tie' && t1 !== 'tie') return t1;
      // 1a guanyada per X, 2a parda: X guanya la mà!
      if (t0 !== 'tie' && t1 === 'tie') return t0;
    }

    // Després de la 3a basa
    if (h.currentTrick === 2 && t2 !== null) {
      // 1a X, 2a Y, 3a parda: qui va guanyar la 1a guanya!
      if (t0 !== 'tie' && t1 !== 'tie' && t0 !== t1 && t2 === 'tie') return t0;
      // 1a parda, 2a parda, 3a Z: Z guanya!
      if (t0 === 'tie' && t1 === 'tie' && t2 !== 'tie') return t2;
      // Totes tres pardes: guanya l'equip de la MÀ!
      if (t0 === 'tie' && t1 === 'tie' && t2 === 'tie') return manoTeam;
      if (t2 !== 'tie') return t2;
    }

    return null;
  }

  finishHand(winnerTeam) {
    const h = this.currentHand;
    h.isFinished = true;
    h.handWinnerTeam = winnerTeam;

    // 1. Resolució de l'Envit al final de la mà (després de les 3 bases)
    if (h.envit.state === 'accepted' && !h.envit.isResolved) {
      this.resolveEnvitShowdown();
    }

    // Si amb els punts d'envit ja s'ha guanyat la partida (l'Envit va davant del Truc)
    if (this.gameOver) {
      this.recordHandFinishedSummary();
      return;
    }

    // 2. Resolució dels punts del Truc
    let trucPoints = 1;
    if (h.truc.level === 2) trucPoints = 2;
    else if (h.truc.level === 3) trucPoints = 3;
    else if (h.truc.level === 4) trucPoints = 4;
    else if (h.truc.level === 5) {
      const needed = Math.max(1, this.targetScore - this.scores[winnerTeam]);
      trucPoints = needed;
    }

    this.addPoints(winnerTeam, trucPoints, `Mà guanyada (${trucPoints} pt${trucPoints > 1 ? 's' : ''})`);
    this.checkEndConditions();
    this.recordHandFinishedSummary();
  }

  getCurrentHandPointsWon() {
    if (!this.currentHand || !this.currentHand.pointsSummary) return { team1: 0, team2: 0 };
    let team1 = 0, team2 = 0;
    for (const p of this.currentHand.pointsSummary) {
      if (p.team === 'team1') team1 += p.amount;
      else if (p.team === 'team2') team2 += p.amount;
    }
    return { team1, team2 };
  }

  recordHandFinishedSummary() {
    if (!this.currentHand) return null;
    const pts = this.getCurrentHandPointsWon();
    this.lastHandSummary = {
      handNumber: this.handNumber,
      team1Points: pts.team1,
      team2Points: pts.team2,
      handWinnerTeam: this.currentHand.handWinnerTeam,
      pointsSummary: [...(this.currentHand.pointsSummary || [])]
    };
    return this.lastHandSummary;
  }

  addPoints(team, amount, reason = '') {
    this.scores[team] += amount;
    if (this.currentHand) {
      this.currentHand.pointsSummary.push({
        team,
        amount,
        reason,
        totalTeam1: this.scores.team1,
        totalTeam2: this.scores.team2
      });
    }
  }

  checkEndConditions() {
    if (this.scores.team1 >= this.targetScore || this.scores.team2 >= this.targetScore) {
      this.gameOver = true;
      if (this.scores.team1 >= this.targetScore && this.scores.team1 > this.scores.team2) {
        this.camesWon.team1++;
        this.matchWinner = 'team1';
      } else {
        this.camesWon.team2++;
        this.matchWinner = 'team2';
      }
    }
  }

  nextHand() {
    this.recordHandFinishedSummary();
    this.dealerIndex = (this.dealerIndex + 1) % this.playerCount;
    return this.startNewHand();
  }
}
