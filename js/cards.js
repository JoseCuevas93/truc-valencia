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
 * Genera el codi SVG vectorial net i d'alta definició per als símbols dels pals
 */
function getSuitIconSVG(suit, size = 28) {
  switch (suit) {
    case SUITS.OROS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg">
          <defs>
            <radialGradient id="oroGrad_${size}" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#fff5a5" />
              <stop offset="40%" stop-color="#f5c518" />
              <stop offset="85%" stop-color="#b8860b" />
              <stop offset="100%" stop-color="#7a5700" />
            </radialGradient>
          </defs>
          <!-- Moneda d'Or -->
          <circle cx="50" cy="50" r="44" fill="url(#oroGrad_${size})" stroke="#6b4c03" stroke-width="3" />
          <circle cx="50" cy="50" r="34" fill="none" stroke="#6b4c03" stroke-width="2" stroke-dasharray="4 2" />
          <circle cx="50" cy="50" r="18" fill="#d4af37" stroke="#483401" stroke-width="2" />
          <path d="M50 15 L50 25 M50 75 L50 85 M15 50 L25 50 M75 50 L85 50" stroke="#6b4c03" stroke-width="3" stroke-linecap="round"/>
          <circle cx="50" cy="50" r="6" fill="#fff" opacity="0.8" />
        </svg>
      `;

    case SUITS.COPAS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg">
          <defs>
            <linearGradient id="copaGrad_${size}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#c0392b" />
              <stop offset="50%" stop-color="#f39c12" />
              <stop offset="100%" stop-color="#962d22" />
            </linearGradient>
          </defs>
          <!-- Calze / Copa -->
          <path d="M22 20 Q50 28 78 20 L72 50 Q50 72 28 50 Z" fill="url(#copaGrad_${size})" stroke="#5c1d17" stroke-width="3" />
          <ellipse cx="50" cy="20" rx="28" ry="8" fill="#e74c3c" stroke="#5c1d17" stroke-width="2" />
          <!-- Tija i Base -->
          <rect x="45" y="55" width="10" height="24" rx="2" fill="#d35400" stroke="#5c1d17" stroke-width="2" />
          <ellipse cx="50" cy="82" rx="24" ry="7" fill="url(#copaGrad_${size})" stroke="#5c1d17" stroke-width="3" />
          <path d="M35 32 Q50 44 65 32" fill="none" stroke="#f1c40f" stroke-width="2.5" />
        </svg>
      `;

    case SUITS.ESPADAS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg">
          <!-- Espasa tradicional corbada -->
          <path d="M47 8 L53 8 L54 62 Q50 68 46 62 Z" fill="#95a5a6" stroke="#2c3e50" stroke-width="2" />
          <path d="M49 10 L50 60" stroke="#ecf0f1" stroke-width="1.5" />
          <!-- Guarda / Creu -->
          <path d="M25 65 Q50 60 75 65 L73 70 Q50 66 27 70 Z" fill="#f39c12" stroke="#7e5109" stroke-width="2" />
          <circle cx="25" cy="67" r="4" fill="#d68910" />
          <circle cx="75" cy="67" r="4" fill="#d68910" />
          <!-- Empunyadura i Pom -->
          <rect x="46" y="70" width="8" height="18" rx="2" fill="#7f8c8d" stroke="#2c3e50" stroke-width="1.5" />
          <circle cx="50" cy="92" r="6" fill="#f39c12" stroke="#7e5109" stroke-width="2" />
        </svg>
      `;

    case SUITS.BASTOS:
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="suit-svg">
          <!-- Bastó nudós verd amb branques -->
          <path d="M42 90 L40 35 Q40 12 50 10 Q60 12 60 35 L58 90 Z" fill="#27ae60" stroke="#145a32" stroke-width="3" />
          <circle cx="43" cy="40" r="4" fill="#1e8449" />
          <circle cx="56" cy="58" r="4.5" fill="#1e8449" />
          <circle cx="44" cy="74" r="3.5" fill="#1e8449" />
          <!-- Brots/Fulles -->
          <path d="M60 30 Q70 26 66 36 Z" fill="#2ecc71" stroke="#145a32" stroke-width="1.5" />
          <path d="M40 50 Q30 46 34 56 Z" fill="#2ecc71" stroke="#145a32" stroke-width="1.5" />
          <path d="M60 70 Q72 66 67 76 Z" fill="#2ecc71" stroke="#145a32" stroke-width="1.5" />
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
  const icon = getSuitIconSVG(card.suit, 40);
  const n = card.number;

  if (n === 1) {
    return `<div class="card-center-symbols single-symbol">${getSuitIconSVG(card.suit, 72)}</div>`;
  }

  // Genera graella de símbols per a 3, 4, 5, 6, 7
  let html = `<div class="card-center-grid count-${n}">`;
  for (let i = 0; i < n; i++) {
    html += `<div class="grid-icon">${getSuitIconSVG(card.suit, 28)}</div>`;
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
      
      <!-- Índex Superior Esquerre -->
      <div class="card-corner corner-top">
        <span class="card-corner-number">${card.number}</span>
        ${getSuitIconSVG(card.suit, 18)}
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
        ${getSuitIconSVG(card.suit, 18)}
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
