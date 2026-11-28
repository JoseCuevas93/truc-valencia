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
            <radialGradient id="oroCoinBg" cx="42%" cy="38%" r="65%">
              <stop offset="0%" stop-color="#fff8cc"/>
              <stop offset="30%" stop-color="#fcd34d"/>
              <stop offset="70%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
          </defs>
          <!-- Vora exterior d'or gravat -->
          <circle cx="50" cy="50" r="47" fill="url(#oroCoinBg)" stroke="#1a1a1a" stroke-width="2.2"/>
          <!-- Aro de perles / punts clàssic de la baralla espanyola tradicional -->
          <circle cx="50" cy="50" r="42.5" fill="none" stroke="#78350f" stroke-width="2.6" stroke-dasharray="3.4 2.6"/>
          <!-- Línia circular interior que emmarca el bust -->
          <circle cx="50" cy="50" r="37.5" fill="none" stroke="#1a1a1a" stroke-width="1.6"/>
          
          <!-- Busto romà laureat de perfil (mirant a l'esquerra com a la baralla tradicional) -->
          <g id="roman-bust">
            <!-- Manto / coll roig carmesí a la base -->
            <path d="M34 81 C38 75 42 74 53 74 C62 74 68 76 71 82 C65 85 53 87 40 86 Z" fill="#b91c1c" stroke="#1a1a1a" stroke-width="1.8"/>
            <path d="M36 82 C44 77 56 77 69 82" stroke="#fef08a" stroke-width="1.4" fill="none"/>
            
            <!-- Coll i mandíbula -->
            <path d="M43 60 L44 74 C48 75 56 75 60 74 L60 62" fill="#ffd700" stroke="#1a1a1a" stroke-width="1.6" stroke-linejoin="round"/>
            
            <!-- Cap i perfil facial clàssic mirant a l'esquerra -->
            <path d="M48 27 C44 28 42 32 41 36 C40 37 40 38 39 39 L35 48 L39 49 C37 51 36 53 38 54 C39 55 42 55 42 56 C40 58 41 60 44 60 C48 60 52 57 54 53 C59 51 62 45 61 38 C60 30 55 26 48 27 Z" 
                  fill="#fef08a" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
            
            <!-- Cabell clàssic ondulat amb monyo / cinta darrere -->
            <path d="M48 26 C53 26 59 30 60 36 C62 43 59 49 57 52 C56 55 58 59 62 61 C64 62 63 65 60 66 C57 66 55 63 54 59 C52 57 48 58 45 57 C50 54 51 48 51 46 C52 41 50 34 46 32 C48 30 50 28 48 26 Z" 
                  fill="#d97706" stroke="#1a1a1a" stroke-width="1.6"/>
            <!-- Monyo posterior amb llaç -->
            <ellipse cx="62" cy="46" rx="4" ry="6" fill="#b45309" stroke="#1a1a1a" stroke-width="1.5"/>
            <path d="M60 52 C61 56 63 58 65 62" stroke="#1a1a1a" stroke-width="1.6" fill="none"/>

            <!-- Corona de llorer clàssica sobre el front -->
            <g stroke="#1a1a1a" stroke-width="1.2" fill="#15803d">
              <path d="M43 32 Q46 29 48 33 Q45 35 43 32 Z" fill="#22c55e"/>
              <path d="M46 31 Q50 27 52 32 Q48 34 46 31 Z" fill="#16a34a"/>
              <path d="M50 30 Q54 27 55 32 Q52 34 50 30 Z" fill="#22c55e"/>
              <path d="M53 31 Q57 29 58 34 Q54 35 53 31 Z" fill="#16a34a"/>
              <!-- Tija de la corona -->
              <path d="M42 34 Q50 32 58 35" stroke="#14532d" stroke-width="1.4" fill="none"/>
            </g>

            <!-- Ull de perfil, cella i orella -->
            <path d="M43 40 Q45 39 47 41" stroke="#1a1a1a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
            <ellipse cx="44.5" cy="43" rx="1.5" ry="1.2" fill="#1a1a1a"/>
            <path d="M51 45 C52 43 54 44 54 47 C54 50 52 51 50 51" stroke="#1a1a1a" stroke-width="1.4" fill="none"/>
            <!-- Boca i comissura -->
            <path d="M39 52 Q42 53 44 52" stroke="#1a1a1a" stroke-width="1.4" fill="none"/>
          </g>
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
 * Renderitza la distribució autèntica dels Bastos segons la baralla espanyola tradicional Fournier
 */
function renderBastosCardSymbols(n) {
  const defs = `
    <defs>
      <linearGradient id="bastoGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="35%" stop-color="#f59e0b"/>
        <stop offset="70%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <linearGradient id="bastoGreen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#bbf7d0"/>
        <stop offset="35%" stop-color="#22c55e"/>
        <stop offset="70%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#14532d"/>
      </linearGradient>
      <linearGradient id="bastoRed" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#fed7aa"/>
        <stop offset="35%" stop-color="#f97316"/>
        <stop offset="70%" stop-color="#ea580c"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </linearGradient>
      <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#86efac"/>
        <stop offset="60%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#052e16"/>
      </linearGradient>
      <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#7dd3fc"/>
        <stop offset="50%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>

      <!-- Model de bastó daurat/groc -->
      <g id="club-gold">
        <path d="M-3 -8 C-8 -11 -7 -4 -2 -3 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M3 -3 C8 -7 8 0 2 2 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2 5 C-7 2 -6 8 -1 8 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2.2 15 L-2.8 12 C-2.2 7 -3.2 2 -2.5 -4 C-4 -8 -3.5 -13 0 -15 C3.5 -13 4 -8 2.5 -4 C3.2 2 2.2 7 2.8 12 L2.2 15 Z" 
              fill="url(#bastoGold)" stroke="#451a03" stroke-width="0.9" stroke-linejoin="round"/>
        <circle cx="-1.5" cy="-6" r="1.2" fill="#78350f"/>
        <circle cx="1.5" cy="1" r="1.3" fill="#78350f"/>
        <circle cx="-1.2" cy="7" r="1.2" fill="#78350f"/>
      </g>

      <!-- Model de bastó verd -->
      <g id="club-green">
        <path d="M-3 -8 C-8 -11 -7 -4 -2 -3 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M3 -3 C8 -7 8 0 2 2 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2 5 C-7 2 -6 8 -1 8 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2.2 15 L-2.8 12 C-2.2 7 -3.2 2 -2.5 -4 C-4 -8 -3.5 -13 0 -15 C3.5 -13 4 -8 2.5 -4 C3.2 2 2.2 7 2.8 12 L2.2 15 Z" 
              fill="url(#bastoGreen)" stroke="#052e16" stroke-width="0.9" stroke-linejoin="round"/>
        <circle cx="-1.5" cy="-6" r="1.2" fill="#14532d"/>
        <circle cx="1.5" cy="1" r="1.3" fill="#14532d"/>
        <circle cx="-1.2" cy="7" r="1.2" fill="#14532d"/>
      </g>

      <!-- Model de bastó taronja/roig -->
      <g id="club-red">
        <path d="M-3 -8 C-8 -11 -7 -4 -2 -3 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M3 -3 C8 -7 8 0 2 2 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2 5 C-7 2 -6 8 -1 8 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.6"/>
        <path d="M-2.2 15 L-2.8 12 C-2.2 7 -3.2 2 -2.5 -4 C-4 -8 -3.5 -13 0 -15 C3.5 -13 4 -8 2.5 -4 C3.2 2 2.2 7 2.8 12 L2.2 15 Z" 
              fill="url(#bastoRed)" stroke="#431407" stroke-width="0.9" stroke-linejoin="round"/>
        <circle cx="-1.5" cy="-6" r="1.2" fill="#7c2d12"/>
        <circle cx="1.5" cy="1" r="1.3" fill="#7c2d12"/>
        <circle cx="-1.2" cy="7" r="1.2" fill="#7c2d12"/>
      </g>
    </defs>
  `;

  if (n === 1) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) rotate(-16) scale(1.65, 1.75)">
            <path d="M-4 -10 C-11 -15 -9 -4 -3 -3 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.5"/>
            <path d="M4 -5 C11 -10 11 0 3 3 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.5"/>
            <path d="M-4 3 C-11 0 -9 9 -2 8 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.5"/>
            <path d="M3 10 C10 8 9 16 2 14 Z" fill="url(#leafGrad)" stroke="#052e16" stroke-width="0.5"/>
            <path d="M-2.5 16 L-3.5 12 C-3 6 -4 1 -3.5 -5 C-5.5 -10 -5 -16 0 -17 C5 -16 5.5 -10 3.5 -5 C4 1 3 6 3.5 12 L2.5 16 Z" 
                  fill="url(#bastoGold)" stroke="#451a03" stroke-width="0.9" stroke-linejoin="round"/>
            <ellipse cx="0" cy="-14" rx="4" ry="1.5" fill="#fef08a" stroke="#78350f" stroke-width="0.6"/>
            <circle cx="-2" cy="-7" r="1.5" fill="#78350f"/>
            <circle cx="2" cy="0" r="1.6" fill="#78350f"/>
            <circle cx="-1.8" cy="7" r="1.5" fill="#78350f"/>
            <path d="M-3 -3 Q0 -1 3 -3" stroke="#ea580c" stroke-width="1.2" fill="none"/>
            <path d="M-2.5 5 Q0 7 2.5 5" stroke="#ea580c" stroke-width="1.2" fill="none"/>
          </g>
        </svg>
      </div>
    `;
  }

  if (n === 3) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) scale(1.15, 1.2)">
            <use href="#club-red" transform="rotate(0)"/>
            <use href="#club-green" transform="rotate(32)"/>
            <use href="#club-gold" transform="rotate(-32)"/>
            <ellipse cx="0" cy="0" rx="6.5" ry="3.5" fill="none" stroke="url(#ribbonGrad)" stroke-width="2.6"/>
            <path d="M-6 0 C-10 -2 -10 4 -7 7 C-5 9 -2 3 -4 1 Z" fill="url(#ribbonGrad)" stroke="#0369a1" stroke-width="0.5"/>
            <path d="M6 0 C10 -2 10 4 7 7 C5 9 2 3 4 1 Z" fill="url(#ribbonGrad)" stroke="#0369a1" stroke-width="0.5"/>
          </g>
        </svg>
      </div>
    `;
  }

  if (n === 4) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) scale(1.05, 1.05)">
            <use href="#club-green" transform="translate(-13, -22) rotate(34)"/>
            <use href="#club-red" transform="translate(13, -22) rotate(-34)"/>
            <use href="#club-red" transform="translate(-13, 22) rotate(146)"/>
            <use href="#club-green" transform="translate(13, 22) rotate(-146)"/>
          </g>
        </svg>
      </div>
    `;
  }

  if (n === 5) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) scale(1.05, 1.05)">
            <use href="#club-green" transform="translate(-13, -22) rotate(34)"/>
            <use href="#club-red" transform="translate(13, -22) rotate(-34)"/>
            <use href="#club-gold" transform="translate(0, 0) rotate(90) scale(1.1, 1.1)"/>
            <use href="#club-red" transform="translate(-13, 22) rotate(146)"/>
            <use href="#club-green" transform="translate(13, 22) rotate(-146)"/>
          </g>
        </svg>
      </div>
    `;
  }

  if (n === 6) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) scale(0.9, 0.95)">
            <use href="#club-red" transform="translate(-16, -21)"/>
            <use href="#club-green" transform="translate(0, -21)"/>
            <use href="#club-red" transform="translate(16, -21)"/>
            <use href="#club-green" transform="translate(-16, 21)"/>
            <use href="#club-red" transform="translate(0, 21)"/>
            <use href="#club-green" transform="translate(16, 21)"/>
          </g>
        </svg>
      </div>
    `;
  }

  if (n === 7) {
    return `
      <div class="card-bastos-art">
        <svg viewBox="0 0 68 98" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          ${defs}
          <g transform="translate(34, 49) scale(0.85, 0.92)">
            <use href="#club-red" transform="translate(-16, -23)"/>
            <use href="#club-green" transform="translate(0, -23)"/>
            <use href="#club-red" transform="translate(16, -23)"/>
            <use href="#club-gold" transform="translate(0, 0) rotate(90) scale(1.15, 1.15)"/>
            <use href="#club-green" transform="translate(-16, 23)"/>
            <use href="#club-red" transform="translate(0, 23)"/>
            <use href="#club-green" transform="translate(16, 23)"/>
          </g>
        </svg>
      </div>
    `;
  }

  return '';
}

/**
 * Renderitza la disposició interna dels símbols segons el nombre de la carta (seguint fidelment la foto de la baralla espanyola)
 */
function renderCardSymbols(card) {
  const n = card.number;

  // Si és del pal de Bastos, usa el renderitzador dedicat tradicional de Bastos
  if (card.suit === SUITS.BASTOS) {
    return renderBastosCardSymbols(n);
  }

  if (n === 1) {
    return `<div class="card-center-symbols single-symbol">${getSuitIconSVG(card.suit, 56)}</div>`;
  }

  if (n === 3) {
    return `
      <div class="card-layout-3">
        <div class="layout-row row-top">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 25)}</div>
        </div>
        <div class="layout-row row-bottom">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 25)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 25)}</div>
        </div>
      </div>
    `;
  }

  if (n === 4) {
    return `
      <div class="card-layout-4">
        <div class="layout-row row-top">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 23)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 23)}</div>
        </div>
        <div class="layout-row row-bottom">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 23)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 23)}</div>
        </div>
      </div>
    `;
  }

  if (n === 5) {
    return `
      <div class="card-layout-5">
        <div class="layout-row row-top">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 22)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 22)}</div>
        </div>
        <div class="layout-row row-center">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 22)}</div>
        </div>
        <div class="layout-row row-bottom">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 22)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 22)}</div>
        </div>
      </div>
    `;
  }

  if (n === 6) {
    return `
      <div class="card-layout-6">
        <div class="layout-col col-left">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
        </div>
        <div class="layout-col col-right">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 20)}</div>
        </div>
      </div>
    `;
  }

  if (n === 7) {
    return `
      <div class="card-layout-7">
        <div class="layout-row row-top">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 19)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 19)}</div>
        </div>
        <div class="layout-row row-center-3">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 18)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 18)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 18)}</div>
        </div>
        <div class="layout-row row-bottom">
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 19)}</div>
          <div class="card-symbol-item">${getSuitIconSVG(card.suit, 19)}</div>
        </div>
      </div>
    `;
  }

  return '';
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
      
      <!-- Índex Superior Esquerre (estil net i fidel a la foto de la baralla) -->
      <div class="card-corner corner-top">
        <span class="card-corner-number">${card.number}</span>
      </div>

      <!-- Badge especial si és La Major, El Bast o Manilla -->
      ${specialBadge}

      <!-- Símbols centrals organitzats segons el nombre -->
      ${renderCardSymbols(card)}

      <!-- Força/Jerarquia per facilitar el joc -->
      ${hierarchyBadge}

      <!-- Índex Inferior Dret (invertit com a la foto) -->
      <div class="card-corner corner-bottom">
        <span class="card-corner-number">${card.number}</span>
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
