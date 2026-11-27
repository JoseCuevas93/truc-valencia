/**
 * Truc Valencià - Definició de la Baralla i Generador SVG de Cartes
 * 22 cartes oficials del Truc Valencià
 */

const SUITS = {
  OROS: 'oros',
  COPAS: 'copas',
  ESPADAS: 'espadas',
  BASTOS: 'bastos'
};

const SUIT_COLORS = {
  oros: '#d4af37',
  copas: '#c0392b',
  espadas: '#2c3e50',
  bastos: '#27ae60'
};

const SUIT_NAMES = {
  oros: 'Ors',
  copas: 'Copes',
  espadas: 'Espases',
  bastos: 'Bastos'
};

// Jerarquia oficial del Truc Valencià (de 9 a 1, de major a menor)
// 9: As d'espases (La Major)
// 8: As de bastos (El Bast)
// 7: 7 d'espases (Manilla d'espases)
// 6: 7 d'oros (Manilla d'ors)
// 5: Els 3s (tots iguals)
// 4: Els 7s bords (copas i bastos)
// 3: Els 6s
// 2: Els 5s
// 1: Els 4s
const DECK_CARDS = [
  // Asos
  { id: '1_espadas', suit: SUITS.ESPADAS, number: 1, rank: 9, envit: 1, name: "As d'Espases", alias: "As d'Espases", isSpecial: false },
  { id: '1_bastos',  suit: SUITS.BASTOS,  number: 1, rank: 8, envit: 1, name: "As de Bastos",  alias: "As de Bastos",  isSpecial: false },
  
  // Manilles (Sets)
  { id: '7_espadas', suit: SUITS.ESPADAS, number: 7, rank: 7, envit: 7, name: "7 d'Espases",   alias: "7 d'Espases",   isSpecial: false },
  { id: '7_oros',    suit: SUITS.OROS,    number: 7, rank: 6, envit: 7, name: "7 d'Ors",       alias: "7 d'Ors",       isSpecial: false },
  
  // Els 3s
  { id: '3_espadas', suit: SUITS.ESPADAS, number: 3, rank: 5, envit: 3, name: "3 d'Espases",   alias: "Tres",      isSpecial: false },
  { id: '3_bastos',  suit: SUITS.BASTOS,  number: 3, rank: 5, envit: 3, name: "3 de Bastos",    alias: "Tres",      isSpecial: false },
  { id: '3_copas',   suit: SUITS.COPAS,   number: 3, rank: 5, envit: 3, name: "3 de Copes",     alias: "Tres",      isSpecial: false },
  { id: '3_oros',    suit: SUITS.OROS,    number: 3, rank: 5, envit: 3, name: "3 d'Ors",       alias: "Tres",      isSpecial: false },
  
  // Sets bords
  { id: '7_copas',   suit: SUITS.COPAS,   number: 7, rank: 4, envit: 7, name: "7 de Copes",     alias: "Set bord",  isSpecial: false },
  { id: '7_bastos',  suit: SUITS.BASTOS,  number: 7, rank: 4, envit: 7, name: "7 de Bastos",    alias: "Set bord",  isSpecial: false },
  
  // Els 6s
  { id: '6_espadas', suit: SUITS.ESPADAS, number: 6, rank: 3, envit: 6, name: "6 d'Espases",   alias: "Sis",       isSpecial: false },
  { id: '6_bastos',  suit: SUITS.BASTOS,  number: 6, rank: 3, envit: 6, name: "6 de Bastos",    alias: "Sis",       isSpecial: false },
  { id: '6_copas',   suit: SUITS.COPAS,   number: 6, rank: 3, envit: 6, name: "6 de Copes",     alias: "Sis",       isSpecial: false },
  { id: '6_oros',    suit: SUITS.OROS,    number: 6, rank: 3, envit: 6, name: "6 d'Ors",       alias: "Sis",       isSpecial: false },
  
  // Els 5s
  { id: '5_espadas', suit: SUITS.ESPADAS, number: 5, rank: 2, envit: 5, name: "5 d'Espases",   alias: "Cinc",      isSpecial: false },
  { id: '5_bastos',  suit: SUITS.BASTOS,  number: 5, rank: 2, envit: 5, name: "5 de Bastos",    alias: "Cinc",      isSpecial: false },
  { id: '5_copas',   suit: SUITS.COPAS,   number: 5, rank: 2, envit: 5, name: "5 de Copes",     alias: "Cinc",      isSpecial: false },
  { id: '5_oros',    suit: SUITS.OROS,    number: 5, rank: 2, envit: 5, name: "5 d'Ors",       alias: "Cinc",      isSpecial: false },
  
  // Els 4s
  { id: '4_espadas', suit: SUITS.ESPADAS, number: 4, rank: 1, envit: 4, name: "4 d'Espases",   alias: "Quatre",    isSpecial: false },
  { id: '4_bastos',  suit: SUITS.BASTOS,  number: 4, rank: 1, envit: 4, name: "4 de Bastos",    alias: "Quatre",    isSpecial: false },
  { id: '4_copas',   suit: SUITS.COPAS,   number: 4, rank: 1, envit: 4, name: "4 de Copes",     alias: "Quatre",    isSpecial: false },
  { id: '4_oros',    suit: SUITS.OROS,    number: 4, rank: 1, envit: 4, name: "4 d'Ors",       alias: "Quatre",    isSpecial: false }
];

/**
 * Genera el codi SVG vectorial net i d'alta definició per als símbols dels pals (Baralla Espanyola Tradicional)
 */
function getSuitIconSVG(suit, size = 28) {
  switch (suit) {
    case SUITS.OROS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg suit-oros-svg">
          <defs>
            <radialGradient id="oroGold" cx="45%" cy="38%" r="62%">
              <stop offset="0%" stop-color="#fff9cc"/>
              <stop offset="25%" stop-color="#fcd34d"/>
              <stop offset="65%" stop-color="#d97706"/>
              <stop offset="100%" stop-color="#78350f"/>
            </radialGradient>
            <radialGradient id="oroCenter" cx="40%" cy="38%" r="55%">
              <stop offset="0%" stop-color="#fffde6"/>
              <stop offset="50%" stop-color="#fbbf24"/>
              <stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
          </defs>
          <!-- Vora exterior d'or gravat -->
          <circle cx="50" cy="50" r="46" fill="url(#oroGold)" stroke="#451a03" stroke-width="2.5"/>
          <!-- Perles decoratives de la baralla espanyola -->
          <circle cx="50" cy="50" r="40" fill="none" stroke="#78350f" stroke-width="2" stroke-dasharray="3.5 2.5"/>
          <circle cx="50" cy="50" r="35" fill="url(#oroGold)" stroke="#451a03" stroke-width="1.5"/>
          <!-- Raigs del Sol de la Baralla Espanyola (ondulats i rectes) -->
          <g stroke="#78350f" stroke-width="1.4" fill="#fbbf24">
            <path d="M50 14 Q53 23 50 32 Q47 23 50 14 Z" fill="#fffbeb"/>
            <path d="M50 86 Q53 77 50 68 Q47 77 50 86 Z" fill="#fffbeb"/>
            <path d="M14 50 Q23 53 32 50 Q23 47 14 50 Z" fill="#fffbeb"/>
            <path d="M86 50 Q77 53 68 50 Q77 47 86 50 Z" fill="#fffbeb"/>
            <path d="M24 24 Q33 30 36 36 Q29 33 24 24 Z" fill="#fde68a"/>
            <path d="M76 24 Q67 30 64 36 Q71 33 76 24 Z" fill="#fde68a"/>
            <path d="M24 76 Q33 70 36 64 Q29 67 24 76 Z" fill="#fde68a"/>
            <path d="M76 76 Q67 70 64 64 Q71 67 76 76 Z" fill="#fde68a"/>
          </g>
          <!-- Medalló rostre / sol central -->
          <circle cx="50" cy="50" r="16" fill="url(#oroCenter)" stroke="#542605" stroke-width="2"/>
          <circle cx="50" cy="50" r="8" fill="#fff" opacity="0.45"/>
          <!-- Ulls, nas i somriure del Sol -->
          <path d="M43 47 Q45 44 47 47 M53 47 Q55 44 57 47" stroke="#451a03" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path d="M50 48 L50 53 L47.5 53" stroke="#451a03" stroke-width="1.4" fill="none" stroke-linecap="round"/>
          <path d="M44.5 56 Q50 60 55.5 56" stroke="#451a03" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        </svg>
      `;

    case SUITS.COPAS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg suit-copas-svg">
          <defs>
            <linearGradient id="copaGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="35%" stop-color="#f59e0b"/>
              <stop offset="70%" stop-color="#d97706"/>
              <stop offset="100%" stop-color="#78350f"/>
            </linearGradient>
            <linearGradient id="copaRed" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="50%" stop-color="#b91c1c"/>
              <stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
          </defs>
          <!-- Remat esfèric de la tapadora -->
          <circle cx="50" cy="8" r="4.5" fill="url(#copaGold)" stroke="#451a03" stroke-width="1.5"/>
          <path d="M50 3.5 L50 12.5" stroke="#451a03" stroke-width="1.4"/>
          <!-- Tapa cònica bombada del calze -->
          <path d="M26 24 Q50 14 74 24 L71 28 Q50 19 29 28 Z" fill="url(#copaGold)" stroke="#451a03" stroke-width="1.8"/>
          <ellipse cx="50" cy="26" rx="23" ry="4.5" fill="url(#copaGold)" stroke="#451a03" stroke-width="1.8"/>
          <ellipse cx="50" cy="29" rx="21" ry="3.5" fill="url(#copaRed)" stroke="#451a03" stroke-width="1.2"/>
          <!-- Cos acampanat del calze -->
          <path d="M29 30 C28 48 35 58 50 60 C65 58 72 48 71 30 Z" fill="url(#copaGold)" stroke="#451a03" stroke-width="2"/>
          <!-- Franja heràldica vermella central de la copa -->
          <path d="M33 40 Q50 48 67 40 C66 46 63 51 50 53 C37 51 34 46 33 40 Z" fill="url(#copaRed)" stroke="#451a03" stroke-width="1.4"/>
          <ellipse cx="50" cy="46" rx="6" ry="2.5" fill="#fef08a" stroke="#78350f" stroke-width="1"/>
          <!-- Ansa / nudo central gòtic -->
          <rect x="46" y="60" width="8" height="15" fill="url(#copaGold)" stroke="#451a03" stroke-width="1.8"/>
          <ellipse cx="50" cy="67" rx="9" ry="3.5" fill="url(#copaGold)" stroke="#451a03" stroke-width="1.5"/>
          <!-- Base escalonada de peu ample -->
          <path d="M44 74 L32 87 Q50 93 68 87 L56 74 Z" fill="url(#copaGold)" stroke="#451a03" stroke-width="2"/>
          <ellipse cx="50" cy="87" rx="22" ry="6" fill="url(#copaGold)" stroke="#451a03" stroke-width="2"/>
          <ellipse cx="50" cy="87" rx="17" ry="3.5" fill="none" stroke="#78350f" stroke-width="1.2"/>
        </svg>
      `;

    case SUITS.ESPADAS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg suit-espadas-svg">
          <defs>
            <linearGradient id="espadaSteel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="30%" stop-color="#cbd5e1"/>
              <stop offset="70%" stop-color="#64748b"/>
              <stop offset="100%" stop-color="#334155"/>
            </linearGradient>
            <linearGradient id="espadaGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="50%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#854d0e"/>
            </linearGradient>
          </defs>
          <!-- Fulla recta d'acer esmolat -->
          <path d="M50 4 L54 12 L53 62 L47 62 L46 12 Z" fill="url(#espadaSteel)" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Canaladura central d'acer lluent -->
          <line x1="50" y1="7" x2="50" y2="60" stroke="#f8fafc" stroke-width="1.5"/>
          <line x1="48.5" y1="7" x2="48.5" y2="60" stroke="#0f172a" stroke-width="0.8" opacity="0.45"/>
          <!-- Gavilanes daurats en corba barroca -->
          <path d="M18 57 C28 54 40 60 50 63 C60 60 72 54 82 57 C85 58 84 62 80 62 C68 61 58 66 50 67 C42 66 32 61 20 62 C16 62 15 58 18 57 Z" fill="url(#espadaGold)" stroke="#451a03" stroke-width="1.8"/>
          <circle cx="18" cy="58" r="3.5" fill="url(#espadaGold)" stroke="#451a03" stroke-width="1.5"/>
          <circle cx="82" cy="58" r="3.5" fill="url(#espadaGold)" stroke="#451a03" stroke-width="1.5"/>
          <!-- Llaços de la guarda (Pas d'âne) -->
          <path d="M42 65 C40 71 42 75 46 76" fill="none" stroke="url(#espadaGold)" stroke-width="2"/>
          <path d="M58 65 C60 71 58 75 54 76" fill="none" stroke="url(#espadaGold)" stroke-width="2"/>
          <!-- Empunyadura torçada -->
          <rect x="46.5" y="65" width="7" height="19" rx="1.5" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="46.5" y1="69" x2="53.5" y2="71" stroke="#fef08a" stroke-width="1.2"/>
          <line x1="46.5" y1="74" x2="53.5" y2="76" stroke="#fef08a" stroke-width="1.2"/>
          <line x1="46.5" y1="79" x2="53.5" y2="81" stroke="#fef08a" stroke-width="1.2"/>
          <!-- Pom esfèric daurat -->
          <circle cx="50" cy="88" r="6" fill="url(#espadaGold)" stroke="#451a03" stroke-width="1.8"/>
          <circle cx="50" cy="95" r="2" fill="url(#espadaGold)" stroke="#451a03" stroke-width="1"/>
        </svg>
      `;

    case SUITS.BASTOS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg suit-bastos-svg">
          <defs>
            <linearGradient id="bastoWood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#b47b42"/>
              <stop offset="40%" stop-color="#7c4a1e"/>
              <stop offset="80%" stop-color="#542e0c"/>
              <stop offset="100%" stop-color="#3b1d04"/>
            </linearGradient>
            <linearGradient id="leafGreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#86efac"/>
              <stop offset="40%" stop-color="#22c55e"/>
              <stop offset="100%" stop-color="#15803d"/>
            </linearGradient>
          </defs>
          <!-- Brots i fulles verdes als nucs de la fusta -->
          <path d="M62 26 C75 18 80 26 72 34 C64 36 60 30 62 26 Z" fill="url(#leafGreen)" stroke="#052e16" stroke-width="1.4"/>
          <path d="M62 26 Q70 26 72 34" stroke="#dcfce7" stroke-width="0.8" fill="none"/>
          <path d="M38 46 C24 40 20 50 28 56 C36 58 39 52 38 46 Z" fill="url(#leafGreen)" stroke="#052e16" stroke-width="1.4"/>
          <path d="M38 46 Q28 48 28 56" stroke="#dcfce7" stroke-width="0.8" fill="none"/>
          <path d="M60 66 C74 62 76 72 68 78 C60 78 58 72 60 66 Z" fill="url(#leafGreen)" stroke="#052e16" stroke-width="1.4"/>
          <path d="M60 66 Q68 70 68 78" stroke="#dcfce7" stroke-width="0.8" fill="none"/>
          <path d="M42 20 C32 14 30 22 36 26 Z" fill="url(#leafGreen)" stroke="#052e16" stroke-width="1.2"/>
          
          <!-- Tronc de fusta nudós (garrot de roure tradicional) -->
          <path d="M40 92 L42 80 C40 76 38 72 40 68 C37 62 38 56 37 50 C35 44 38 38 39 32 C37 24 41 12 50 10 C59 12 63 24 61 32 C62 38 65 44 63 50 C62 56 63 62 60 68 C62 72 60 76 58 80 L60 92 Z" 
                fill="url(#bastoWood)" stroke="#271202" stroke-width="2.2" stroke-linejoin="round"/>
          
          <!-- Nucs de fusta tallats -->
          <ellipse cx="44" cy="34" rx="4.5" ry="3" fill="#3b1d04" stroke="#271202" stroke-width="1.2"/>
          <circle cx="44" cy="34" r="2" fill="#8d5b28"/>
          <ellipse cx="56" cy="52" rx="5" ry="3.5" fill="#3b1d04" stroke="#271202" stroke-width="1.2"/>
          <circle cx="56" cy="52" r="2.2" fill="#8d5b28"/>
          <ellipse cx="45" cy="70" rx="4.5" ry="3.5" fill="#3b1d04" stroke="#271202" stroke-width="1.2"/>
          <circle cx="45" cy="70" r="2" fill="#8d5b28"/>

          <!-- Vetes naturals de la fusta -->
          <path d="M49 14 Q52 48 49 88" stroke="#a16207" stroke-width="1.2" fill="none" opacity="0.6"/>
          <path d="M53 16 Q56 50 53 86" stroke="#271202" stroke-width="1" fill="none" opacity="0.5"/>
          <ellipse cx="50" cy="12" rx="9" ry="3" fill="#a16207" stroke="#271202" stroke-width="1.4"/>
        </svg>
      `;

    default:
      return '';
  }
}

/**
 * Renderitza la disposició interna dels símbols segons el nombre de la carta
 */
function renderCardSymbols(card) {
  const n = card.number;

  if (n === 1) {
    return `<div class="card-center-symbols single-symbol">${getSuitIconSVG(card.suit, 62)}</div>`;
  }

  // Mida proporcionada per a que les columnes queden perfectament enquadrades
  const iconSize = (n >= 6) ? 19 : (n >= 4 ? 22 : 25);
  let html = `<div class="card-center-grid count-${n}">`;
  for (let i = 0; i < n; i++) {
    html += `<div class="grid-icon">${getSuitIconSVG(card.suit, iconSize)}</div>`;
  }
  html += `</div>`;
  return html;
}

/**
 * Genera el codi HTML complet d'una carta renderitzada
 */
function renderCardHTML(card, options = {}) {
  const isHidden = options.hidden || false;
  const isPlayable = options.playable || false;
  const showHierarchy = options.showHierarchy !== false;

  if (isHidden) {
    return `
      <div class="card card-back" data-card-id="${card ? card.id : 'unknown'}">
        <div class="card-back-pattern">
          <div class="card-back-emblem">TRUC</div>
        </div>
      </div>
    `;
  }

  const badgeClass = card.isSpecial ? 'special-badge' : '';
  const specialBadge = card.isSpecial
    ? `<div class="card-ribbon ${badgeClass}">${card.alias.toUpperCase()}</div>`
    : '';

  const hierarchyBadge = showHierarchy
    ? `<span class="card-power-pill" title="Força al Truc: ${card.rank}/9">★ ${card.rank}</span>`
    : '';

  return `
    <div class="card card-front suit-${card.suit} ${isPlayable ? 'playable' : ''}" 
         data-card-id="${card.id}" 
         data-rank="${card.rank}" 
         data-suit="${card.suit}"
         data-number="${card.number}">
      
      <!-- Orla interior de la baralla espanyola tradicional -->
      <div class="card-inner-frame"></div>

      <!-- Índex Superior Esquerre -->
      <div class="card-corner corner-top">
        <span class="card-corner-number">${card.number}</span>
        ${getSuitIconSVG(card.suit, 15)}
      </div>

      <!-- Badge especial si és La Major, El Bast o Manilla -->
      ${specialBadge}

      <!-- Símbols centrals -->
      ${renderCardSymbols(card)}

      <!-- Força/Jerarquia per facilitar el joc -->
      ${hierarchyBadge}

      <!-- Índex Inferior Dret (invertit) -->
      <div class="card-corner corner-bottom">
        <span class="card-corner-number">${card.number}</span>
        ${getSuitIconSVG(card.suit, 15)}
      </div>
    </div>
  `;
}

// Funció auxiliar per obtenir una carta pel seu ID
function getCardById(id) {
  return DECK_CARDS.find(c => c.id === id) || null;
}

// Baralla i reparteix 3 cartes a cadascú
function createShuffledDeck() {
  const deck = [...DECK_CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
