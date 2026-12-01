// Arte del bosque de kelp (nutria, pez luna, langosta, morena y león marino) y de
// dos animales más de mar abierto (pez espada y pez volador): dibujos, fondos y escenas.
import { EYE } from '../animals.js';

export const THEMES = [
  {
    key: 'nutria',
    name: 'Nutria marina',
    zone: 'Copas del kelp · bosque de kelp',
    accent: '#ffc98a',
    names: ['Flotar', 'Bigotes', 'Almeja', 'Siesta', 'Manitas', 'Copas de kelp', 'Erizos', 'Volteretas', 'Abrazo', 'Gran nutria'],
  },
  {
    key: 'pezluna',
    name: 'Pez luna',
    zone: 'Claro del bosque · bosque de kelp',
    accent: '#d6e2f0',
    names: ['Luna llena', 'Plateado', 'Tomar el sol', 'Disco', 'Aletas altas', 'Claro', 'Medusitas', 'Deriva', 'Gigante tranquilo', 'Gran pez luna'],
  },
  {
    key: 'langosta',
    name: 'Langosta',
    zone: 'Rocas del fondo · bosque de kelp',
    accent: '#ff9a6b',
    names: ['Antenas', 'Patitas', 'Caparazón', 'Grieta', 'Marcha atrás', 'Coletazo', 'Erizos', 'Piedras', 'Muda', 'Gran langosta'],
  },
  {
    key: 'morena',
    name: 'Morena',
    zone: 'Grietas oscuras · bosque de kelp',
    accent: '#c8e66a',
    names: ['Asomarse', 'Agujero', 'Sonrisa', 'Lunares', 'Escondite', 'Ondular', 'Grietas', 'Penumbra', 'Roca hueca', 'Gran morena'],
  },
  {
    key: 'leonmarino',
    name: 'León marino',
    zone: 'Roca de los leones · bosque de kelp',
    accent: '#e8c49a',
    names: ['Ladridos', 'Bigotes', 'Zambullida', 'Piruetas', 'Roca', 'Siesta al sol', 'Persecución', 'Manada', 'Kelp alto', 'Gran león marino'],
  },
  {
    key: 'espada',
    name: 'Pez espada',
    zone: 'Corriente veloz · mar abierto',
    accent: '#a6bcff',
    names: ['Espada', 'Rapidez', 'Corriente', 'Aleta alta', 'Azul profundo', 'Esgrima', 'Cardumen', 'Estela', 'Mar sin fin', 'Gran pez espada'],
  },
  {
    key: 'volador',
    name: 'Pez volador',
    zone: 'Superficie al sol · mar abierto',
    accent: '#86e4ff',
    names: ['Despegue', 'Alas', 'Salto', 'Planeo', 'Gotas', 'Sol', 'Brisa', 'Bandada', 'Vuelo largo', 'Gran pez volador'],
  },
];

// ── Dibujos (SVG de 200 × 150) ───────────────────────────────────────────

const NUTRIA = `
  <ellipse cx="70" cy="142" rx="14" ry="7" fill="#6e4329"/><ellipse cx="130" cy="142" rx="14" ry="7" fill="#6e4329"/>
  <ellipse cx="100" cy="110" rx="48" ry="36" fill="#8a5a3c"/>
  <ellipse cx="100" cy="114" rx="32" ry="26" fill="#c49a72"/>
  <circle cx="62" cy="42" r="7" fill="#6e4329"/><circle cx="138" cy="42" r="7" fill="#6e4329"/>
  <ellipse cx="100" cy="60" rx="44" ry="32" fill="#8a5a3c"/>
  <ellipse cx="100" cy="68" rx="31" ry="23" fill="#ecd6b8"/>
  ${EYE(85, 58, 6)}${EYE(115, 58, 6)}
  <circle cx="76" cy="74" r="5" fill="#f2a594" opacity="0.7"/><circle cx="124" cy="74" r="5" fill="#f2a594" opacity="0.7"/>
  <ellipse cx="100" cy="70" rx="7" ry="5" fill="#3a2418"/>
  <path d="M92 79 Q 96 84 100 79 Q 104 84 108 79" fill="none" stroke="#3a2418" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M86 75 L64 70 M86 79 L64 80 M114 75 L136 70 M114 79 L136 80" stroke="#7a5236" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M82 110 C 82 92, 118 92, 118 110 Z" fill="#f6e4cc" stroke="#c9a882" stroke-width="2"/>
  <path d="M100 94 V110 M91 97 L88 110 M109 97 L112 110" stroke="#c9a882" stroke-width="1.5"/>
  <ellipse cx="80" cy="108" rx="9" ry="7" fill="#6e4329"/><ellipse cx="120" cy="108" rx="9" ry="7" fill="#6e4329"/>`;

const PEZLUNA = `
  <path d="M112 46 C 116 24, 128 8, 142 2 C 144 20, 142 36, 138 50 Z" fill="#8a9bb6"/>
  <path d="M112 104 C 116 126, 128 142, 142 148 C 144 130, 142 114, 138 100 Z" fill="#8a9bb6"/>
  <path d="M136 36 C 152 38, 160 48, 156 58 C 164 64, 164 74, 158 80 C 164 88, 162 100, 154 104 C 156 112, 148 118, 136 114 Z" fill="#9fb0c8"/>
  <ellipse cx="92" cy="75" rx="56" ry="46" fill="#c6d2e1"/>
  <path d="M40 86 C 52 112, 110 124, 146 100 C 112 112, 60 108, 40 86 Z" fill="#e6edf5"/>
  <circle cx="112" cy="54" r="4" fill="#dbe4ef"/><circle cx="124" cy="70" r="3" fill="#dbe4ef"/><circle cx="104" cy="96" r="3.5" fill="#dbe4ef"/>
  <path d="M86 76 C 96 66, 110 70, 106 84 C 100 86, 92 82, 86 76 Z" fill="#8a9bb6"/>
  <circle cx="62" cy="62" r="11" fill="#fff"/>${EYE(63, 63, 6.5)}
  <circle cx="58" cy="84" r="5" fill="#f2a5b4" opacity="0.6"/>
  <ellipse cx="40" cy="78" rx="4" ry="5" fill="#5f6f8c"/>`;

const LANGOSTA = `
  <path d="M40 58 C 44 30, 80 8, 130 10 C 160 12, 180 20, 196 30" fill="none" stroke="#c9472a" stroke-width="5" stroke-linecap="round"/>
  <path d="M46 60 C 56 40, 90 26, 130 28 C 154 30, 170 36, 184 44" fill="none" stroke="#d9572f" stroke-width="4" stroke-linecap="round"/>
  <g stroke="#b53e24" stroke-width="4" stroke-linecap="round" fill="none">
    <path d="M50 92 L42 112 L34 118"/><path d="M62 96 L58 118 L50 126"/><path d="M76 98 L76 120 L70 128"/><path d="M90 98 L94 120 L90 128"/>
    <path d="M36 82 L18 92 L10 90"/>
  </g>
  <path d="M182 92 C 194 96, 198 110, 192 122 L 182 114 L 176 126 L 170 112 L 160 118 C 160 104, 168 92, 182 92 Z" fill="#e8643a"/>
  <ellipse cx="162" cy="96" rx="11" ry="14" fill="#f07444"/>
  <ellipse cx="146" cy="89" rx="12" ry="17" fill="#e8643a"/>
  <ellipse cx="129" cy="83" rx="13" ry="19" fill="#f07444"/>
  <ellipse cx="111" cy="79" rx="14" ry="21" fill="#e8643a"/>
  <path d="M106 68 h10 M124 70 h10 M141 78 h9 M157 86 h8" stroke="#ffb27a" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M26 78 C 26 56, 60 50, 98 56 C 104 70, 104 86, 98 98 C 62 104, 28 98, 26 78 Z" fill="#f07444"/>
  <path d="M54 56 l4 -9 l4 9 M70 54 l4 -9 l4 9 M86 55 l4 -8 l4 8" fill="#ffb27a"/>
  <path d="M40 88 C 56 96, 80 96, 96 92" fill="none" stroke="#c9472a" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="62" cy="74" r="4" fill="#ffb27a"/><circle cx="80" cy="70" r="3" fill="#ffb27a"/>
  <circle cx="40" cy="62" r="10" fill="#fff"/>${EYE(39, 63, 6)}
  <circle cx="48" cy="82" r="4.5" fill="#ff9e94" opacity="0.8"/>
  <path d="M26 84 Q 32 90 38 86" fill="none" stroke="#8e2a22" stroke-width="2.5" stroke-linecap="round"/>`;

const MORENA = `
  <path d="M100 150 C 100 112, 116 70, 156 58 C 186 50, 200 70, 200 90 L 200 150 Z" fill="#6a5a50"/>
  <path d="M120 150 C 124 130, 140 124, 160 128 C 180 132, 192 142, 200 150 Z" fill="#5a4b43"/>
  <ellipse cx="152" cy="98" rx="28" ry="23" fill="#2a2026"/>
  <path d="M150 104 C 120 112, 100 96, 92 78 C 86 64, 76 58, 62 58" fill="none" stroke="#8fb43a" stroke-width="32" stroke-linecap="round"/>
  <path d="M150 112 C 122 118, 104 104, 96 90" fill="none" stroke="#c8dc6a" stroke-width="8" stroke-linecap="round"/>
  <path d="M62 38 C 84 32, 100 44, 108 62" fill="none" stroke="#6f9426" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="54" cy="62" rx="30" ry="22" fill="#8fb43a"/>
  <path d="M26 64 C 30 76, 46 82, 60 76 C 50 74, 38 72, 26 64 Z" fill="#8a2f3a"/>
  <path d="M26 64 C 36 70, 50 72, 62 72" fill="none" stroke="#5e7a1e" stroke-width="2.5" stroke-linecap="round"/>
  <g fill="#5e7a1e">
    <circle cx="74" cy="56" r="3.5"/><circle cx="66" cy="74" r="3"/><circle cx="84" cy="70" r="3.5"/><circle cx="96" cy="84" r="3"/>
    <circle cx="104" cy="94" r="3.5"/><circle cx="118" cy="96" r="3"/><circle cx="130" cy="106" r="3.5"/><circle cx="112" cy="104" r="2.5"/><circle cx="86" cy="60" r="2.5"/>
  </g>
  <circle cx="48" cy="52" r="10" fill="#fff"/>${EYE(47, 53, 6)}
  <circle cx="66" cy="66" r="5" fill="#f2a594" opacity="0.6"/>
  <path d="M124 104 C 128 126, 176 128, 180 104 C 172 118, 132 118, 124 104 Z" fill="#6a5a50"/>`;

const LEONMARINO = `
  <ellipse cx="112" cy="140" rx="80" ry="12" fill="#6a5a50"/>
  <path d="M172 122 L 196 108 L 192 130 Z" fill="#6e4629"/>
  <path d="M64 46 C 54 70, 58 102, 78 124 C 98 140, 150 142, 176 132 C 188 126, 186 118, 174 116 C 150 112, 120 100, 104 74 C 98 58, 92 44, 80 38 Z" fill="#8b5e3c"/>
  <path d="M66 60 C 62 86, 70 112, 92 130 C 82 106, 80 82, 82 60 Z" fill="#b08458"/>
  <ellipse cx="74" cy="38" rx="24" ry="19" fill="#8b5e3c"/>
  <ellipse cx="52" cy="46" rx="15" ry="11" fill="#b08458"/>
  <path d="M88 30 C 92 26, 96 28, 94 32" fill="none" stroke="#5a3a22" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="41" cy="42" rx="5" ry="4" fill="#2a1a10"/>
  <path d="M44 52 Q 50 56 56 52" fill="none" stroke="#2a1a10" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M46 50 L30 52 M48 53 L32 58 M52 54 L40 62" stroke="#5a3a22" stroke-width="1.5" stroke-linecap="round"/>
  ${EYE(70, 32, 6)}
  <circle cx="66" cy="46" r="4" fill="#f2a594" opacity="0.6"/>
  <path d="M90 100 C 84 118, 72 132, 54 138 C 72 142, 96 132, 104 114 Z" fill="#6e4629"/>`;

const ESPADA = `
  <path d="M2 77 L 44 71 L 44 81 Z" fill="#a9b6cc"/>
  <path d="M72 62 C 74 42, 80 28, 92 20 C 96 36, 100 50, 106 60 Z" fill="#2c4888"/>
  <path d="M160 76 C 170 60, 180 46, 196 32 C 192 52, 186 66, 176 76 C 186 86, 192 100, 196 120 C 180 106, 170 92, 160 76 Z" fill="#2c4888"/>
  <path d="M34 78 C 48 58, 110 54, 148 68 L 166 76 L 148 84 C 110 98, 48 96, 34 78 Z" fill="#3d63b0"/>
  <path d="M38 82 C 58 94, 110 96, 150 82 C 112 90, 62 90, 38 82 Z" fill="#e2eaf6"/>
  <path d="M140 66 l4 -6 l4 6 Z M140 86 l4 6 l4 -6 Z" fill="#2c4888"/>
  <path d="M72 86 C 82 100, 94 108, 104 106 C 98 98, 92 90, 88 84 Z" fill="#2c4888"/>
  <circle cx="52" cy="72" r="9" fill="#fff"/>${EYE(51, 73, 5.5)}
  <path d="M34 80 Q 40 84 46 82" fill="none" stroke="#1d3150" stroke-width="2" stroke-linecap="round"/>`;

const VOLADOR = `
  <path d="M70 82 C 92 100, 124 114, 158 118 C 140 102, 116 90, 94 82 Z" fill="#6cb4e8"/>
  <path d="M154 78 L 182 52 C 178 64, 176 72, 170 78 L 198 108 C 180 100, 166 90, 154 80 Z" fill="#1f5fa8"/>
  <path d="M22 78 C 38 64, 110 62, 150 72 L 164 78 L 150 84 C 110 94, 38 92, 22 78 Z" fill="#2f7fd0"/>
  <path d="M26 82 C 48 92, 110 94, 150 84 C 110 88, 52 88, 26 82 Z" fill="#e8f4ff"/>
  <path d="M110 88 C 118 96, 128 100, 136 98 C 130 94, 122 90, 118 86 Z" fill="#1f5fa8"/>
  <path d="M62 74 C 80 42, 120 18, 164 14 C 152 30, 128 54, 92 74 Z" fill="#a8e0ff" opacity="0.92"/>
  <path d="M68 72 L 120 26 M74 73 L 136 24 M80 73 L 150 20 M86 73 L 142 40" stroke="#5aa6dc" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="40" cy="74" r="9" fill="#fff"/>${EYE(39, 75, 5.5)}
  <path d="M24 80 Q 30 84 36 82" fill="none" stroke="#173f70" stroke-width="2" stroke-linecap="round"/>
  <circle cx="188" cy="124" r="3" fill="#dff4ff"/><circle cx="178" cy="134" r="2" fill="#dff4ff"/><circle cx="194" cy="138" r="2.5" fill="#dff4ff"/>`;

export const ART = {
  nutria: { facing: 'front', svg: NUTRIA, water: '#2f8a76', bg: 'linear-gradient(180deg, #5cc4a4 0%, #2f8a76 40%, #1f6a5c 75%, #124640 100%)' },
  pezluna: { facing: 'left', svg: PEZLUNA, water: '#2a7f78', bg: 'linear-gradient(180deg, #4fb8b0 0%, #2a7f78 40%, #1c6060 75%, #0f4044 100%)' },
  langosta: { facing: 'left', svg: LANGOSTA, water: '#236e60', bg: 'linear-gradient(180deg, #45a690 0%, #236e60 40%, #18544c 75%, #0c3634 100%)' },
  morena: { facing: 'left', svg: MORENA, water: '#1c5a52', bg: 'linear-gradient(180deg, #358c7c 0%, #1c5a52 40%, #12423e 75%, #082a2a 100%)' },
  leonmarino: { facing: 'left', svg: LEONMARINO, water: '#2a8070', bg: 'linear-gradient(180deg, #52b89c 0%, #2a8070 40%, #1c6256 75%, #10403a 100%)' },
  espada: { facing: 'left', svg: ESPADA, water: '#14427a', bg: 'linear-gradient(180deg, #2462a4 0%, #14427a 40%, #0d2f5c 75%, #061c3c 100%)' },
  volador: { facing: 'left', svg: VOLADOR, water: '#1a74b4', bg: 'linear-gradient(180deg, #46b4ea 0%, #1a7cbc 40%, #135c96 75%, #0b3e6c 100%)' },
};

// ── Escenas de fondo (390 × 844; el fondo marino va abajo) ───────────────

const circle = (cx, cy, r) => `M${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

// Un tallo de kelp desde el fondo (y = base) hasta `top`, con hojas alternas y flotadores.
const kelp = (d, x, base, top, lean, color, a = 1) => {
  const at = (t) => [x + lean * Math.sin(t * Math.PI * 1.4), base - (base - top) * t];
  const pts = Array.from({ length: 13 }, (_, i) => at(i / 12));
  d.stroke(`M${pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(' L ')}`, color, 5, a);
  const n = Math.floor((base - top) / 44);
  for (let i = 1; i <= n; i++) {
    const [px, py] = at(i / (n + 0.5));
    const s = i % 2 ? 1 : -1;
    d.fill(`M${px} ${py} C ${px + s * 14} ${py - 16}, ${px + s * 30} ${py - 12}, ${px + s * 38} ${py + 2} C ${px + s * 24} ${py + 6}, ${px + s * 10} ${py + 6}, ${px} ${py} Z`, color, a);
    d.fill(circle(px + s * 5, py - 3, 4), color, a);
  }
};

// Fondo rocoso con matas de kelp: base común de las escenas del bosque.
const kelpFloor = (d, rock, rockDark, sand) => {
  d.fill('M0 706 C 90 690, 210 708, 300 696 S 370 690, 390 698 V844 H0Z', sand);
  d.fill('M0 650 C 30 630, 70 640, 90 680 C 100 700, 96 720, 90 744 L0 750 Z', rock);
  d.fill('M390 664 C 350 648, 312 668, 304 708 L 306 750 L390 752 Z', rock);
  d.fill('M0 700 C 24 694, 46 706, 52 740 L0 752 Z', rockDark);
  d.fill('M390 716 C 366 710, 344 724, 344 752 L390 756 Z', rockDark);
  d.fill('M0 776 C 120 760, 260 776, 390 766 V844 H0Z', rockDark, 0.6);
};

const urchin = (d, x, y, r, color) => {
  for (let k = 0; k < 12; k++) {
    const a = Math.PI + (k / 11) * Math.PI;
    d.stroke(`M${x} ${y} L${(x + Math.cos(a) * r * 1.8).toFixed(1)} ${(y + Math.sin(a) * r * 1.8).toFixed(1)}`, color, 1.5);
  }
  d.fill(`M${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`, color);
};

const star = (d, x, y, color) => d.fill(`M${x} ${y} l6 -14 l6 14 l14 2 l-11 9 l4 14 l-13 -8 l-13 8 l4 -14 l-11 -9 Z`, color);

export const SCENES = {
  nutria: {
    water: ['#74d6b6', '#44ad92', '#2c8572', '#1d6254', '#12433a'],
    sun: 0.7,
    rays: 1.2,
    mote: '#effff4',
    decor: (d) => {
      // copas del bosque: kelp que llega hasta la superficie y se extiende arriba
      for (const [x, lean, a] of [[30, 10, 0.5], [120, -8, 0.45], [250, 12, 0.45], [360, -10, 0.5]]) kelp(d, x, 760, 40, lean, '#1d5a3c', a);
      d.fill('M0 30 C 40 18, 80 40, 130 26 S 210 30, 250 22 S 340 34, 390 24 V58 C 330 70, 260 50, 200 62 S 60 54, 0 66 Z', '#2f7a48', 0.55);
      kelpFloor(d, '#3e5a52', '#2a403a', '#8a8a62');
      for (const [x, lean] of [[64, 8], [326, -8]]) kelp(d, x, 730, 360, lean, '#3f8a4a');
      urchin(d, 170, 724, 9, '#5a2a6a');
      urchin(d, 210, 732, 7, '#6a3080');
      d.fill('M250 760 c 0 -10, 16 -10, 16 0 Z', '#d8c4a8');
    },
  },
  pezluna: {
    water: ['#62ccc0', '#36a09a', '#25787a', '#18575c', '#0e3a40'],
    sun: 0.6,
    rays: 1.1,
    mote: '#eefcff',
    decor: (d) => {
      // claro del bosque: kelp a los lados, agua abierta en medio y un pez luna lejano
      for (const [x, lean, a] of [[20, 10, 0.45], [70, -8, 0.4], [330, 8, 0.4], [376, -10, 0.45]]) kelp(d, x, 760, 120, lean, '#1d5a4c', a);
      d.fill('M196 380 C 196 350, 250 346, 254 380 C 254 414, 196 414, 196 380 Z', '#1f5e64', 0.35);
      d.fill('M222 350 L 232 318 L 240 352 Z M222 410 L 232 442 L 240 408 Z', '#1f5e64', 0.35);
      d.fill('M0 714 C 120 698, 270 716, 390 704 V844 H0Z', '#9a9a70');
      d.fill('M0 650 C 30 640, 60 660, 66 710 L0 720 Z', '#355650');
      d.fill('M390 660 C 360 650, 330 676, 330 716 L390 720 Z', '#355650');
      for (const [x, lean] of [[40, 6], [356, -6]]) kelp(d, x, 720, 300, lean, '#3a8a58');
      d.fill('M0 780 C 130 766, 260 780, 390 770 V844 H0Z', '#7e7e5a');
      d.fill('M170 770 c 0 -10, 16 -10, 16 0 Z', '#e4d4b8');
    },
  },
  langosta: {
    water: ['#58b89e', '#33907c', '#246c5e', '#184c44', '#0d322e'],
    sun: 0.5,
    rays: 1,
    mote: '#f2ffe8',
    decor: (d) => {
      // fondo rocoso del bosque: rocas con grietas, erizos y estrellas entre los pies del kelp
      for (const [x, lean, a] of [[50, 8, 0.4], [170, -10, 0.35], [300, 10, 0.4]]) kelp(d, x, 760, 60, lean, '#184a3a', a);
      d.fill('M0 680 C 60 650, 130 660, 160 700 C 170 716, 168 730, 160 744 L0 750 Z', '#4a5a54');
      d.fill('M390 670 C 330 650, 260 670, 236 712 L 232 748 L390 752 Z', '#4a5a54');
      d.fill('M60 716 C 60 700, 100 700, 104 716 C 100 724, 64 724, 60 716 Z', '#1c2624');
      d.fill('M290 712 C 292 698, 326 698, 330 712 C 326 720, 294 720, 290 712 Z', '#1c2624');
      d.fill('M0 740 C 100 728, 260 744, 390 734 V844 H0Z', '#7e7a5c');
      for (const [x, lean] of [[140, 6], [220, -6], [370, 4]]) kelp(d, x, 740, 420, lean, '#3a7e4a');
      urchin(d, 180, 760, 9, '#5a2a6a');
      urchin(d, 330, 770, 8, '#6a3080');
      star(d, 90, 780, '#ff7a5c');
      d.fill('M250 800 c 0 -10, 16 -10, 16 0 Z', '#e4d0b4');
    },
  },
  morena: {
    water: ['#3f9a88', '#25705f', '#1a5248', '#103834', '#07221f'],
    sun: 0.35,
    rays: 0.8,
    mote: '#e2fff0',
    decor: (d) => {
      // la parte más umbría del bosque: grandes rocas llenas de agujeros
      for (const [x, lean, a] of [[30, 10, 0.4], [140, -8, 0.35], [260, 10, 0.35], [370, -8, 0.4]]) kelp(d, x, 760, 40, lean, '#123e32', a);
      d.fill('M0 560 C 50 540, 120 570, 150 640 C 164 680, 160 720, 150 750 L0 756 Z', '#3a4642');
      d.fill('M390 590 C 330 570, 270 610, 250 670 C 240 710, 248 740, 256 756 L390 760 Z', '#3a4642');
      for (const [x, y, rx, ry] of [[50, 620, 18, 14], [100, 690, 20, 15], [320, 650, 22, 16], [300, 720, 16, 12], [362, 700, 14, 11]]) {
        d.fill(`M${x - rx} ${y} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`, '#141a18');
      }
      d.fill('M0 740 C 120 726, 260 744, 390 732 V844 H0Z', '#4e5040');
      for (const [x, lean] of [[190, 6], [222, -8]]) kelp(d, x, 750, 460, lean, '#2a6a40');
      urchin(d, 150, 770, 8, '#4a2058');
      d.fill('M0 790 C 130 778, 260 792, 390 782 V844 H0Z', '#3a3c30');
    },
  },
  leonmarino: {
    water: ['#6ad0b2', '#3ea68c', '#2a7e6c', '#1c5c50', '#103e36'],
    sun: 0.65,
    rays: 1.15,
    mote: '#f4fff6',
    decor: (d) => {
      // borde del bosque: kelp, una gran roca y leones marinos lejanos jugando
      for (const [x, lean, a] of [[24, 10, 0.45], [90, -8, 0.4], [330, 10, 0.4], [380, -8, 0.45]]) kelp(d, x, 760, 60, lean, '#1d5a42', a);
      const lion = (x, y, s, a) => {
        d.fill(`M${x} ${y} C ${x + 14 * s} ${y - 12 * s}, ${x + 60 * s} ${y - 10 * s}, ${x + 84 * s} ${y} L ${x + 100 * s} ${y - 8 * s} L ${x + 98 * s} ${y + 10 * s} L ${x + 84 * s} ${y + 4 * s} C ${x + 56 * s} ${y + 14 * s}, ${x + 14 * s} ${y + 12 * s}, ${x} ${y} Z`, '#1a5a50', a);
        d.fill(`M${x + 30 * s} ${y + 8 * s} L ${x + 22 * s} ${y + 24 * s} L ${x + 40 * s} ${y + 10 * s} Z`, '#1a5a50', a);
      };
      lion(150, 330, 1, 0.35);
      lion(230, 470, 0.7, 0.3);
      d.fill('M0 712 C 110 698, 260 714, 390 702 V844 H0Z', '#8a8662');
      d.fill('M150 720 C 160 650, 230 630, 270 660 C 296 680, 300 710, 296 730 Z', '#465a52');
      d.fill('M190 660 C 210 648, 240 650, 256 664', '#56706a');
      for (const [x, lean] of [[50, 8], [120, -6], [350, 6]]) kelp(d, x, 730, 380, lean, '#3e8a4c');
      star(d, 60, 770, '#ffa050');
      d.fill('M0 790 C 130 776, 260 790, 390 780 V844 H0Z', '#76724f');
    },
  },
  espada: {
    water: ['#2c70b4', '#1a508c', '#123a6c', '#0b264c', '#05152e'],
    sun: 0.3,
    rays: 0.7,
    mote: '#d8eaff',
    decor: (d) => {
      // corriente de alta mar: un pez espada lejano, un banco de peces y el fondo muy abajo
      d.fill('M80 300 L 112 296 L 112 302 Z', '#0c2c58', 0.4);
      d.fill('M108 300 C 120 288, 170 286, 196 296 L 210 286 L 206 300 L 212 314 L 196 304 C 170 314, 120 312, 108 300 Z', '#0c2c58', 0.4);
      d.fill('M140 292 L 150 274 L 160 291 Z', '#0c2c58', 0.4);
      for (let i = 0; i < 14; i++) {
        const x = 200 + (i % 5) * 26 + (i % 2) * 10;
        const y = 500 + Math.floor(i / 5) * 22 + (i % 3) * 4;
        d.fill(`M${x} ${y} C ${x + 6} ${y - 5}, ${x + 14} ${y - 5}, ${x + 18} ${y} L ${x + 24} ${y - 4} L ${x + 24} ${y + 4} L ${x + 18} ${y} C ${x + 14} ${y + 5}, ${x + 6} ${y + 5}, ${x} ${y} Z`, '#0e3a6a', 0.45);
      }
      d.stroke('M0 600 C 100 590, 200 610, 390 596', '#3a80c0', 2, 0.25);
      d.stroke('M0 640 C 120 630, 240 650, 390 636', '#3a80c0', 2, 0.2);
      d.fill('M0 780 C 120 766, 270 782, 390 772 V844 H0Z', '#061c3a');
    },
  },
  volador: {
    water: ['#5cc8f2', '#2c94d0', '#1a70aa', '#124f82', '#0a3460'],
    sun: 0.75,
    rays: 1.2,
    mote: '#f2fbff',
    decor: (d) => {
      // justo bajo la superficie: peces voladores lejanos con las alas abiertas y mucha luz
      const flyer = (x, y, s, a) => {
        d.fill(`M${x} ${y} C ${x + 10 * s} ${y - 6 * s}, ${x + 40 * s} ${y - 6 * s}, ${x + 54 * s} ${y} L ${x + 66 * s} ${y - 10 * s} L ${x + 62 * s} ${y + 1 * s} L ${x + 70 * s} ${y + 12 * s} L ${x + 54 * s} ${y + 3 * s} C ${x + 40 * s} ${y + 8 * s}, ${x + 10 * s} ${y + 6 * s}, ${x} ${y} Z`, '#145890', a);
        d.fill(`M${x + 14 * s} ${y - 2 * s} C ${x + 24 * s} ${y - 20 * s}, ${x + 40 * s} ${y - 28 * s}, ${x + 58 * s} ${y - 30 * s} C ${x + 48 * s} ${y - 18 * s}, ${x + 36 * s} ${y - 6 * s}, ${x + 24 * s} ${y} Z`, '#145890', a);
      };
      flyer(60, 140, 1, 0.35);
      flyer(250, 220, 0.8, 0.3);
      flyer(140, 420, 0.9, 0.25);
      flyer(290, 560, 0.7, 0.2);
      for (const [x, y, r] of [[80, 60, 4], [96, 76, 3], [270, 90, 4], [286, 70, 2.5]]) d.fill(circle(x, y, r), '#e8f8ff', 0.4);
      d.fill('M0 790 C 120 776, 270 792, 390 782 V844 H0Z', '#0a3a68');
    },
  },
};
