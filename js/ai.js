/**
 * Truc Valencià - Intel·ligència Artificial
 * Suporta 1 vs 1 i 2 vs 2 (Bots companys i rivals amb personalitats valencianes)
 */

class TrucAI {
  constructor(personality = 'vicent', playerIndex = 1) {
    this.playerIndex = playerIndex;
    this.personality = personality;

    const botProfiles = {
      vicent: { name: 'Tio Vicent', avatar: '👴', bluffChance: 0.18, aggressive: 0.6 },
      pepet:  { name: 'Pepet (Company)', avatar: '🧑‍🌾', bluffChance: 0.12, aggressive: 0.5 },
      batiste:{ name: 'Batiste', avatar: '🧔', bluffChance: 0.22, aggressive: 0.75 }
    };

    const profile = botProfiles[personality] || botProfiles.vicent;
    this.name = profile.name;
    this.avatar = profile.avatar;
    this.bluffProbability = profile.bluffChance;
    this.aggressive = profile.aggressive;

    this.dialogues = {
      truc: [
        "¡Truc a la mà!",
        "¡A vore què portes, Truc!",
        "¡Truc, que no tremoles!",
        "¡Va eixe Truc!"
      ],
      retruc: [
        "¡Retruque!",
        "¡Retruque t'he dit!",
        "¡I Retruque!",
        "¡No em vingues amb històries: Retruque!"
      ],
      quatre_val: [
        "¡Quatre val la parada!",
        "¡Quatre val, collons!"
      ],
      joc_fora: [
        "¡Joc Fora! ¡Tota la cama ací!"
      ],
      vull: [
        "¡Vull!",
        "¡Bé que vull!",
        "¡Avant que vull!",
        "¡I tant que vull!"
      ],
      no_vull: [
        "No en vull, per a tu.",
        "Mala sort, no en vull.",
        "No en vull, guarda't-ho.",
        "Passe, no vull res."
      ],
      envide: [
        "¡Envide!",
        "¡Envide a la millor!",
        "¡Envide amb força!"
      ],
      torne: [
        "¡Torne!",
        "¡Torne dos més!",
        "¡Torne, no et tingues por!"
      ],
      la_falta: [
        "¡La Falta!",
        "¡La Falta a la taula!"
      ],
      bona: [
        "¡Bona carta!",
        "¡Ahí l'has clavat!",
        "Molt bona eixa."
      ],
      fes_ne_una: [
        "¡Fes-ne una, company!",
        "¡Fes-ne una si portes!",
        "¡Fes-ne una, que en tinc!",
        "¡Va, tira-li i fes-ne una!"
      ]
    };
  }

  getRandomDialogue(type) {
    const list = this.dialogues[type] || [];
    if (list.length === 0) return '';
    return list[Math.floor(Math.random() * list.length)];
  }

  evaluateHandStrength(cards) {
    if (!cards || cards.length === 0) return 0;
    const ranks = cards.map(c => c.rank);
    const maxRank = Math.max(...ranks);
    const sumRank = ranks.reduce((a, b) => a + b, 0);

    let strength = sumRank / cards.length;
    if (maxRank >= 8) strength += 2;
    if (maxRank >= 7) strength += 1;
    return Math.min(10, Math.max(1, strength));
  }

  // Decideix si dir-li al company "Fes-ne una" (només el primer de la parella en 2v2)
  decideFesNeUnaCall(engine) {
    const pIdx = this.playerIndex;
    if (!engine.canCallFesNeUna(pIdx)) return null;

    const h = engine.currentHand;
    const myEnvit = h.envit.playerPoints[pIdx];

    // Si té bons punts d'envit (26 o més), li demana al company que envide
    if (myEnvit >= 26 || (Math.random() < this.bluffProbability && Math.random() < 0.25)) {
      return { action: 'fes_ne_una', dialogue: this.getRandomDialogue('fes_ne_una') };
    }
    return null;
  }

  // Decideix si cantar Envide a la 1a basa (només el segon de la parella en 2v2 o en 1v1)
  decideEnvitCall(engine) {
    const pIdx = this.playerIndex;
    if (!engine.canCallEnvit(pIdx)) return null;

    const h = engine.currentHand;
    const myEnvit = h.envit.playerPoints[pIdx];
    const myTeam = TrucEngine.getPlayerTeam(pIdx);
    const partnerOrdered = (h.envit.partnerOrderedEnvit === myTeam);

    // Si el company li ha demanat "Fes-ne una!"
    if (partnerOrdered) {
      const respDialogue = (this.personality === 'pepet')
        ? "¡Si tu ho dius, company! ¡ENVIDE!"
        : "¡Va, que en porte! ¡ENVIDE!";
      return { action: 'call_envit', type: 'envide', dialogue: respDialogue };
    }

    const isBluff = Math.random() < this.bluffProbability;

    if (myEnvit >= 30) {
      return { action: 'call_envit', type: 'envide', dialogue: this.getRandomDialogue('envide') };
    }

    if (myEnvit >= 28 && Math.random() < 0.75) {
      return { action: 'call_envit', type: 'envide', dialogue: this.getRandomDialogue('envide') };
    }

    if (isBluff && Math.random() < 0.2) {
      return { action: 'call_envit', type: 'envide', dialogue: this.getRandomDialogue('envide'), isBluff: true };
    }

    return null;
  }

  // Decideix la resposta a Envide / Torne
  decideEnvitResponse(engine) {
    const pIdx = this.playerIndex;
    const h = engine.currentHand;
    if (!h) return null;

    const team = TrucEngine.getPlayerTeam(pIdx);
    if (h.envit.pendingResponseFromTeam !== team) return null;

    // En 2v2 utilitza els punts màxims del seu equip si se saben
    const myEnvit = h.envit.playerPoints[pIdx];
    const level = h.envit.level;

    // Amb 32 o 33: cantar Torne o La Falta!
    if (myEnvit >= 32 && level < 3 && Math.random() < 0.75) {
      if (level === 1) {
        return { action: 'raise_envit', type: 'torne', dialogue: this.getRandomDialogue('torne') };
      } else if (level === 2 && Math.random() < 0.6) {
        return { action: 'raise_envit', type: 'la_falta', dialogue: this.getRandomDialogue('la_falta') };
      }
    }

    if (myEnvit >= 28) {
      return { action: 'respond_envit', accept: true, dialogue: this.getRandomDialogue('vull') };
    }

    if (myEnvit >= 26 && Math.random() < 0.5) {
      return { action: 'respond_envit', accept: true, dialogue: this.getRandomDialogue('vull') };
    }

    if (h.envit.currentBet <= 2 && Math.random() < 0.15) {
      return { action: 'respond_envit', accept: true, dialogue: this.getRandomDialogue('vull'), isBluff: true };
    }

    return { action: 'respond_envit', accept: false, dialogue: this.getRandomDialogue('no_vull') };
  }

  // Decideix si cantar Truc
  decideTrucCall(engine) {
    const pIdx = this.playerIndex;
    if (!engine.canCallTruc(pIdx)) return null;

    const h = engine.currentHand;
    const myCards = h.hands[pIdx];
    const strength = this.evaluateHandStrength(myCards);
    const currentTrick = h.currentTrick;
    const myTeam = TrucEngine.getPlayerTeam(pIdx);
    const isBluff = Math.random() < this.bluffProbability;

    const myTeamWins = h.trickWins[myTeam];

    // Determina la paraula correcta segons el nivell:
    // Si està a 1 (inicial) -> canta Truc
    // Si està a 2 -> canta Retruque
    // Si està a 3 -> canta Quatre val
    // Si està a 4 -> canta Joc fora
    const nextLevel = (h.truc.level <= 1) ? 2 : (h.truc.level + 1);
    let dialogueKey = 'truc';
    if (nextLevel === 3) dialogueKey = 'retruc';
    else if (nextLevel === 4) dialogueKey = 'quatre_val';
    else if (nextLevel === 5) dialogueKey = 'joc_fora';

    if (currentTrick >= 1 && myTeamWins === 1 && strength >= 4) {
      return { action: 'call_truc', dialogue: this.getRandomDialogue(dialogueKey) };
    }

    if (currentTrick === 0 && strength >= 7 && Math.random() < 0.65) {
      return { action: 'call_truc', dialogue: this.getRandomDialogue(dialogueKey) };
    }

    if (isBluff && Math.random() < 0.3) {
      return { action: 'call_truc', dialogue: this.getRandomDialogue(dialogueKey), isBluff: true };
    }

    return null;
  }

  // Decideix com respondre al Truc del rival
  decideTrucResponse(engine) {
    const pIdx = this.playerIndex;
    const h = engine.currentHand;
    if (!h) return null;

    const team = TrucEngine.getPlayerTeam(pIdx);
    if (h.truc.pendingResponseFromTeam !== team) return null;

    // Si truquen de primeres a la 1a basa i l'Envit encara està lliure:
    // La tradició valenciana permet dir: "Abans Envide" o "Vull i Envide"!
    if (engine.canCallEnvitBeforeTruc(pIdx)) {
      const myEnvit = h.envit.playerPoints[pIdx];
      const wantsEnvit = myEnvit >= 28 || (Math.random() < this.bluffProbability);
      if (wantsEnvit) {
        if (Math.random() < 0.6) {
          return { action: 'envit_before_truc', dialogue: '¡Abans Envide!' };
        } else {
          return { action: 'vull_and_envit', dialogue: '¡Vull i Envide!' };
        }
      }
    }

    const myCards = h.hands[pIdx];
    const strength = this.evaluateHandStrength(myCards);
    const level = h.truc.level;
    const currentTrick = h.currentTrick;
    const myTeamWins = h.trickWins[team];

    const hasMajor = myCards.some(c => c.rank === 9);
    const hasBast = myCards.some(c => c.rank === 8);

    if ((hasMajor || hasBast) && level === 2 && Math.random() < 0.6) {
      return { action: 'raise_truc', dialogue: this.getRandomDialogue('retruc') };
    }

    if (hasMajor && level === 3 && Math.random() < 0.5) {
      return { action: 'raise_truc', dialogue: this.getRandomDialogue('quatre_val') };
    }

    if (myTeamWins === 1 && strength >= 3) {
      return { action: 'respond_truc', accept: true, dialogue: this.getRandomDialogue('vull') };
    }

    if (currentTrick === 0 && strength >= 4.5) {
      return { action: 'respond_truc', accept: true, dialogue: this.getRandomDialogue('vull') };
    }

    if (strength < 3 && level >= 3) {
      return { action: 'respond_truc', accept: false, dialogue: this.getRandomDialogue('no_vull') };
    }

    const acceptChance = (strength / 10) * 1.1;
    if (Math.random() < acceptChance) {
      return { action: 'respond_truc', accept: true, dialogue: this.getRandomDialogue('vull') };
    }

    return { action: 'respond_truc', accept: false, dialogue: this.getRandomDialogue('no_vull') };
  }

  // Tria la carta que ha de tirar
  chooseCardToPlay(engine) {
    const pIdx = this.playerIndex;
    const h = engine.currentHand;
    const myCards = [...h.hands[pIdx]];
    if (myCards.length === 0) return null;

    myCards.sort((a, b) => a.rank - b.rank);

    const currentTrick = h.currentTrick;
    const trick = h.tricks[currentTrick];
    const myTeam = TrucEngine.getPlayerTeam(pIdx);

    // Avalua les cartes jugades en aquesta basa fins ara
    let highestCardOnTable = null;
    let highestPlayer = null;

    for (let p = 0; p < engine.playerCount; p++) {
      const card = trick.cards[p];
      if (card) {
        if (!highestCardOnTable || card.rank > highestCardOnTable.rank) {
          highestCardOnTable = card;
          highestPlayer = p;
        }
      }
    }

    // Si ningú ha tirat encara en aquesta basa:
    if (!highestCardOnTable) {
      if (currentTrick === 0) {
        const midCard = myCards.find(c => c.rank >= 3 && c.rank <= 5);
        if (midCard) return midCard;
        return myCards[0];
      }
      if (currentTrick === 1 && h.trickWins[myTeam] === 1) {
        return myCards[myCards.length - 1]; // Tira forta
      }
      if (currentTrick === 1 && h.trickWins[TrucEngine.getOpponentTeam(myTeam)] === 1) {
        return myCards[myCards.length - 1];
      }
      return myCards[0];
    }

    // Si ja hi ha cartes a la taula:
    const winningTeamSoFar = TrucEngine.getPlayerTeam(highestPlayer);

    // ESTRATÈGIA DE COMPANY (2v2): Si el company ja va guanyant la basa clarament!
    if (engine.playerCount === 4 && winningTeamSoFar === myTeam && highestPlayer !== pIdx) {
      // Si el company té una carta forta (rank >= 5: un 3, Manilla o As):
      // NO XAFAR LA BASA AL COMPANY! Guarda les cartes bones i tira la més baixa
      if (highestCardOnTable.rank >= 5) {
        return myCards[0];
      }
    }

    // Si el rival va guanyant la basa, intenta superar-la amb la carta més baixa que guanye
    const winningCards = myCards.filter(c => c.rank > highestCardOnTable.rank);
    if (winningCards.length > 0) {
      return winningCards[0]; // La més baixa que guanya
    }

    // Si pot empatar (Basa parda)
    const tyingCards = myCards.filter(c => c.rank === highestCardOnTable.rank);
    if (tyingCards.length > 0 && currentTrick === 0 && Math.random() < 0.7) {
      return tyingCards[0];
    }

    // No pot guanyar: descarta la més inútil
    return myCards[0];
  }
}
