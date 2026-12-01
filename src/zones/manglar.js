// Arte de los animales del manglar (cocodrilo, manatí, pez arquero, pez del fango, caracola)
// y de dos más para la fosa (calamar gigante y pez víbora): dibujo, fondo, escena y nombres.
import { EYE } from '../animals.js';

export const THEMES = [
  {
    key: 'cocodrilo',
    name: 'Cocodrilo',
    zone: 'Orilla del río · manglar',
    accent: '#9be07a',
    names: ['Raíces', 'Hocico', 'Escamas', 'Siesta', 'Charca', 'Sonrisa', 'Coletazo', 'Agua turbia', 'Orilla', 'Gran cocodrilo'],
  },
  {
    key: 'manati',
    name: 'Manatí',
    zone: 'Canal tranquilo · manglar',
    accent: '#c6d4e4',
    names: ['Calma', 'Bigotes', 'Hojitas', 'Mofletes', 'Canal', 'Abrazo', 'Aleteo', 'Agua dulce', 'Sirena', 'Gran manatí'],
  },
  {
    key: 'arquero',
    name: 'Pez arquero',
    zone: 'Bajo las hojas · manglar',
    accent: '#f2d36b',
    names: ['Puntería', 'Chorrito', 'Hojas', 'Mosquito', 'Manchas', 'Disparo', 'Ramas', 'Reflejo', 'Diana', 'Gran pez arquero'],
  },
  {
    key: 'fango',
    name: 'Pez del fango',
    zone: 'Llanura de fango · manglar',
    accent: '#e0bf8a',
    names: ['Barro', 'Saltito', 'Charco', 'Ojitos', 'Marea baja', 'Aletitas', 'Brinco', 'Madriguera', 'Lodazal', 'Gran saltarín'],
  },
  {
    key: 'caracola',
    name: 'Caracola',
    zone: 'Charcas de marea · manglar',
    accent: '#ffb3c4',
    names: ['Espiral', 'Nácar', 'Eco', 'Concha', 'Despacito', 'Marea', 'Rosa', 'Arena mojada', 'Canto del mar', 'Gran caracola'],
  },
  {
    key: 'calamar',
    name: 'Calamar gigante',
    zone: 'Aguas heladas · la fosa',
    accent: '#ff8fa3',
    names: ['Tentáculos', 'Tinta', 'Hielo', 'Ojazos', 'Ventosas', 'Remolino', 'Chorro', 'Leyenda', 'Kraken', 'Gran calamar'],
  },
  {
    key: 'vibora',
    name: 'Pez víbora',
    zone: 'Noche eterna · la fosa',
    accent: '#7ff0d0',
    names: ['Lucecitas', 'Sonrisa', 'Destello', 'Noche', 'Linterna', 'Sombra', 'Brillo', 'Silencio', 'Abismo', 'Gran pez víbora'],
  },
];

const COCODRILO = `
  <path d="M150 88 C 170 84, 184 70, 190 50 C 198 70, 190 98, 158 106 Z" fill="#4aa64e"/>
  <g fill="#3d9042">
    <circle cx="98" cy="56" r="6"/><circle cx="114" cy="56" r="6"/><circle cx="130" cy="59" r="6"/><circle cx="145" cy="65" r="5.5"/><circle cx="160" cy="72" r="5"/><circle cx="174" cy="68" r="4"/><circle cx="183" cy="58" r="3.5"/>
  </g>
  <path d="M84 104 C 80 122, 84 130, 96 130 C 104 130, 104 120, 100 106 Z" fill="#3d9042"/>
  <path d="M132 104 C 130 122, 134 130, 146 130 C 154 130, 154 120, 150 104 Z" fill="#3d9042"/>
  <path d="M70 76 C 80 56, 140 50, 164 76 C 172 96, 150 112, 112 112 C 84 112, 66 100, 70 76 Z" fill="#5cbf5a"/>
  <path d="M78 100 C 96 112, 140 112, 158 96 C 146 106, 96 108, 78 100 Z" fill="#e8f0a8"/>
  <path d="M92 106 C 90 120, 94 128, 106 128 C 114 128, 114 118, 110 106 Z" fill="#4aa64e"/>
  <path d="M140 104 C 138 120, 142 128, 154 128 C 162 128, 162 118, 158 104 Z" fill="#4aa64e"/>
  <path d="M14 82 C 12 68, 36 64, 66 64 C 86 64, 96 74, 94 90 C 86 102, 44 104, 20 96 C 12 94, 10 88, 14 82 Z" fill="#5cbf5a"/>
  <path d="M18 92 C 40 100, 70 100, 90 92 C 86 100, 44 104, 20 96 Z" fill="#e8f0a8"/>
  <g fill="#fff"><path d="M30 91 l3 6 l3 -5.5 Z"/><path d="M44 93 l3 6 l3 -5.5 Z"/><path d="M58 93 l3 6 l3 -5.5 Z"/></g>
  <path d="M18 88 C 40 96, 66 96, 86 86" fill="none" stroke="#2f7a34" stroke-width="3" stroke-linecap="round"/>
  <circle cx="20" cy="72" r="5" fill="#4aa64e"/><circle cx="20" cy="71" r="1.8" fill="#2f7a34"/>
  <circle cx="76" cy="84" r="5" fill="#ff9e94" opacity="0.7"/>
  <circle cx="66" cy="58" r="15" fill="#5cbf5a"/>
  <circle cx="66" cy="56" r="11" fill="#fff"/>${EYE(64, 57, 6)}
  <g fill="#7fd67a"><circle cx="112" cy="72" r="4"/><circle cx="128" cy="68" r="3.5"/><circle cx="140" cy="80" r="4"/><circle cx="100" cy="84" r="3"/></g>`;

const MANATI = `
  <path d="M156 78 C 166 76, 170 70, 176 62 C 196 62, 200 104, 178 106 C 172 98, 166 92, 156 92 Z" fill="#8494a8"/>
  <path d="M28 82 C 28 56, 66 42, 106 44 C 146 46, 166 64, 164 84 C 162 106, 138 118, 98 118 C 58 118, 28 106, 28 82 Z" fill="#9eabbc"/>
  <path d="M44 102 C 70 116, 130 118, 156 98 C 136 108, 72 110, 44 102 Z" fill="#c3cdda"/>
  <path d="M96 52 C 104 58, 104 66, 98 72 M118 52 C 126 58, 126 66, 120 72" fill="none" stroke="#8a98ab" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M70 104 C 64 124, 76 136, 92 128 C 92 118, 88 110, 84 104 Z" fill="#8494a8"/>
  <ellipse cx="30" cy="88" rx="24" ry="20" fill="#b7c3d1"/>
  <ellipse cx="20" cy="76" rx="4" ry="3" fill="#5e6c7e"/><ellipse cx="32" cy="74" rx="4" ry="3" fill="#5e6c7e"/>
  <g fill="#6f7d8e"><circle cx="14" cy="88" r="1.6"/><circle cx="22" cy="92" r="1.6"/><circle cx="16" cy="96" r="1.6"/><circle cx="38" cy="90" r="1.6"/><circle cx="44" cy="96" r="1.6"/><circle cx="30" cy="96" r="1.6"/></g>
  <path d="M16 102 Q 28 110 42 102" fill="none" stroke="#5e6c7e" stroke-width="3" stroke-linecap="round"/>
  <circle cx="58" cy="84" r="6" fill="#ffb0b8" opacity="0.7"/>
  ${EYE(58, 70, 5)}
  <path d="M4 110 C 10 100, 22 100, 28 106 C 20 112, 10 114, 4 110 Z" fill="#7cc46a"/>
  <path d="M6 109 C 14 106, 20 105, 26 106" fill="none" stroke="#5aa64e" stroke-width="1.5" stroke-linecap="round"/>`;

const ARQUERO = `
  <circle cx="22" cy="50" r="3" fill="#cdf3ff"/><circle cx="16" cy="36" r="3.6" fill="#cdf3ff"/><circle cx="12" cy="20" r="4.2" fill="#cdf3ff"/>
  <path d="M22 50 L 16 36 L 12 20" fill="none" stroke="#cdf3ff" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>
  <path d="M150 76 L 184 50 C 176 68, 176 86, 184 104 Z" fill="#f2c84b"/>
  <path d="M92 52 C 108 40, 134 46, 146 64 L 120 66 Z" fill="#f2c84b"/>
  <path d="M100 98 C 110 120, 136 116, 146 92 L 120 90 Z" fill="#f2c84b"/>
  <path d="M24 66 C 46 46, 112 42, 152 70 C 154 78, 154 80, 152 86 C 112 112, 44 106, 24 66 Z" fill="#eef3f6"/>
  <path d="M24 66 C 46 46, 112 42, 152 70 C 120 60, 70 56, 40 68 Z" fill="#d7e3b0"/>
  <g fill="#2e3a3f">
    <ellipse cx="78" cy="58" rx="7" ry="9"/><ellipse cx="102" cy="58" rx="7" ry="10"/><ellipse cx="124" cy="64" rx="6" ry="8"/><ellipse cx="144" cy="72" rx="4" ry="5"/>
  </g>
  <path d="M40 94 C 70 106, 120 102, 150 84 C 120 96, 70 98, 40 94 Z" fill="#ffffff"/>
  <path d="M86 84 C 92 96, 104 98, 108 92 C 100 90, 94 88, 90 82 Z" fill="#f2c84b"/>
  <path d="M24 66 L 18 60 L 30 62 Z" fill="#eef3f6"/>
  <circle cx="46" cy="70" r="11" fill="#fff"/>${EYE(44, 70, 6)}
  <path d="M22 66 Q 28 76 38 78" fill="none" stroke="#5a6a70" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="60" cy="86" r="5" fill="#ffb0a8" opacity="0.6"/>`;

const FANGO = `
  <path d="M0 126 C 40 114, 150 112, 200 124 V150 H0 Z" fill="#8a6a48"/>
  <ellipse cx="150" cy="132" rx="22" ry="4" fill="#a8c6d0" opacity="0.6"/>
  <path d="M96 74 C 100 44, 130 42, 142 84 Z" fill="#6f9ad8"/>
  <path d="M96 74 C 100 44, 130 42, 142 84" fill="none" stroke="#3f6fb8" stroke-width="3" stroke-linecap="round"/>
  <path d="M150 92 L 188 82 C 184 96, 186 106, 192 116 L 150 108 Z" fill="#8f7a4c"/>
  <path d="M24 98 C 22 72, 54 62, 86 70 C 120 78, 150 88, 168 100 C 150 116, 110 120, 76 118 C 44 116, 26 112, 24 98 Z" fill="#a89462"/>
  <path d="M30 108 C 60 120, 120 120, 160 104 C 130 114, 64 116, 30 108 Z" fill="#e2d6a8"/>
  <g fill="#6fb0e8"><circle cx="90" cy="88" r="3"/><circle cx="108" cy="94" r="2.5"/><circle cx="124" cy="90" r="3"/><circle cx="76" cy="98" r="2.5"/><circle cx="140" cy="100" r="2.5"/><circle cx="100" cy="104" r="2"/></g>
  <path d="M66 108 C 60 124, 46 130, 36 128 C 42 120, 48 112, 52 104 Z" fill="#8f7a4c"/>
  <circle cx="42" cy="62" r="13" fill="#a89462"/><circle cx="64" cy="58" r="13" fill="#a89462"/>
  <circle cx="42" cy="60" r="10" fill="#fff"/><circle cx="64" cy="56" r="10" fill="#fff"/>
  ${EYE(40, 61, 5)}${EYE(62, 57, 5)}
  <path d="M26 98 Q 38 108 52 100" fill="none" stroke="#5a4a2a" stroke-width="3" stroke-linecap="round"/>
  <circle cx="58" cy="92" r="5" fill="#ffb0a0" opacity="0.6"/>`;

const CARACOLA = `
  <path d="M120 42 C 132 22, 154 14, 172 18 C 166 28, 166 40, 172 52 Z" fill="#f2b679"/>
  <path d="M142 30 C 152 24, 162 24, 168 28" fill="none" stroke="#d98b52" stroke-width="3" stroke-linecap="round"/>
  <path d="M46 104 C 40 70, 78 38, 126 40 C 164 42, 186 70, 176 98 C 166 122, 84 130, 46 104 Z" fill="#f6c48a"/>
  <g fill="#fbe0b6"><circle cx="72" cy="56" r="7"/><circle cx="94" cy="44" r="7"/><circle cx="118" cy="40" r="7"/><circle cx="142" cy="44" r="7"/><circle cx="162" cy="56" r="6"/></g>
  <path d="M70 72 C 100 58, 150 60, 172 80 M64 90 C 100 76, 150 80, 176 96" fill="none" stroke="#e39a5e" stroke-width="4" stroke-linecap="round"/>
  <path d="M48 104 C 58 82, 102 84, 124 114 C 98 126, 64 122, 48 104 Z" fill="#ff9eb0"/>
  <path d="M60 104 C 72 94, 96 96, 110 112" fill="none" stroke="#ffc6d2" stroke-width="3" stroke-linecap="round"/>
  <path d="M14 122 C 14 106, 48 100, 76 114 C 74 126, 36 132, 14 122 Z" fill="#e9d0a0"/>
  <path d="M30 108 C 28 96, 24 88, 22 80 M44 106 C 46 94, 48 86, 50 78" fill="none" stroke="#e9d0a0" stroke-width="5" stroke-linecap="round"/>
  <circle cx="22" cy="76" r="9" fill="#fff"/><circle cx="50" cy="74" r="9" fill="#fff"/>
  ${EYE(21, 77, 4.5)}${EYE(49, 75, 4.5)}
  <path d="M22 116 Q 32 122 42 116" fill="none" stroke="#a5824e" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="56" cy="116" r="4" fill="#ffb0b8" opacity="0.7"/>`;

const CALAMAR = `
  <g fill="none" stroke="#d94d67" stroke-linecap="round">
    <path d="M70 70 C 50 50, 30 60, 8 40" stroke-width="5"/>
    <path d="M70 80 C 46 96, 30 84, 8 112" stroke-width="5"/>
    <path d="M68 66 C 52 54, 44 40, 30 36" stroke-width="7"/>
    <path d="M66 72 C 48 70, 36 64, 22 62" stroke-width="7"/>
    <path d="M66 78 C 48 82, 36 90, 24 92" stroke-width="7"/>
    <path d="M68 84 C 54 96, 48 108, 34 116" stroke-width="7"/>
  </g>
  <ellipse cx="8" cy="40" rx="8" ry="5" fill="#d94d67" transform="rotate(-30 8 40)"/>
  <ellipse cx="8" cy="112" rx="8" ry="5" fill="#d94d67" transform="rotate(30 8 112)"/>
  <g fill="#ffb0bd"><circle cx="36" cy="38" r="1.8"/><circle cx="28" cy="62" r="1.8"/><circle cx="30" cy="91" r="1.8"/><circle cx="40" cy="113" r="1.8"/></g>
  <path d="M160 70 L 186 40 C 194 56, 196 66, 192 76 Z" fill="#c43f5a"/>
  <path d="M160 82 L 186 112 C 194 96, 196 86, 192 76 Z" fill="#c43f5a"/>
  <path d="M86 58 C 116 46, 162 52, 194 76 C 162 100, 116 106, 86 94 Z" fill="#e65a72"/>
  <path d="M96 90 C 124 100, 160 96, 186 80 C 160 92, 124 94, 96 90 Z" fill="#f28a9c"/>
  <g fill="#ff9fb0"><circle cx="120" cy="64" r="4"/><circle cx="140" cy="70" r="3"/><circle cx="158" cy="68" r="3.5"/><circle cx="132" cy="82" r="3"/><circle cx="172" cy="76" r="2.5"/></g>
  <ellipse cx="82" cy="76" rx="22" ry="20" fill="#ef6c82"/>
  <circle cx="80" cy="70" r="13" fill="#fff"/>${EYE(78, 71, 7)}
  <circle cx="90" cy="88" r="5" fill="#ffb0bd" opacity="0.8"/>
  <path d="M68 88 Q 74 92 80 88" fill="none" stroke="#8e2a3e" stroke-width="2.5" stroke-linecap="round"/>`;

const VIBORA = `
  <circle cx="98" cy="22" r="14" fill="#7ff0d0" opacity="0.25"/>
  <path d="M74 58 C 70 34, 86 20, 98 22" fill="none" stroke="#5a73b8" stroke-width="3" stroke-linecap="round"/>
  <circle cx="98" cy="22" r="6" fill="#7ff0d0"/>
  <path d="M152 74 L 188 50 C 182 68, 182 84, 188 102 Z" fill="#4a62a8"/>
  <path d="M112 62 C 118 50, 136 52, 140 66 Z" fill="#4a62a8"/>
  <path d="M120 92 C 126 106, 142 104, 146 88 Z" fill="#4a62a8"/>
  <path d="M22 72 C 32 50, 70 46, 110 58 C 130 64, 146 68, 156 74 C 146 82, 130 88, 110 92 C 70 104, 34 98, 22 72 Z" fill="#3a4f8a"/>
  <path d="M30 88 C 60 104, 100 98, 150 80 C 104 90, 64 96, 30 88 Z" fill="#6a84c8"/>
  <g fill="#7ff0d0"><circle cx="56" cy="94" r="2.6"/><circle cx="72" cy="95" r="2.6"/><circle cx="88" cy="93" r="2.6"/><circle cx="104" cy="90" r="2.6"/><circle cx="120" cy="86" r="2.4"/><circle cx="136" cy="82" r="2.2"/></g>
  <path d="M22 76 Q 38 90 60 82" fill="#2a3a6a" stroke="#1d2a50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 82 l2 -7 l4 6.5 Z" fill="#fff"/><path d="M46 85 l2.5 -8 l4 7 Z" fill="#fff"/>
  <circle cx="48" cy="66" r="13" fill="#fff"/>${EYE(47, 67, 7)}
  <circle cx="66" cy="80" r="5" fill="#ff9fc0" opacity="0.6"/>
  <circle cx="84" cy="64" r="2.4" fill="#b48cff"/><circle cx="100" cy="66" r="2" fill="#b48cff"/>`;

export const ART = {
  cocodrilo: { facing: 'left', svg: COCODRILO, water: '#55743f', bg: 'linear-gradient(180deg, #7a9450 0%, #55743f 40%, #3c5532 75%, #2a3522 100%)' },
  manati: { facing: 'left', svg: MANATI, water: '#4e7a52', bg: 'linear-gradient(180deg, #6f9a6a 0%, #4e7a52 40%, #375c42 75%, #263f30 100%)' },
  arquero: { facing: 'left', svg: ARQUERO, water: '#637a3e', bg: 'linear-gradient(180deg, #8a9a52 0%, #637a3e 40%, #475a30 75%, #33401f 100%)' },
  fango: { facing: 'left', svg: FANGO, water: '#6b6a3e', bg: 'linear-gradient(180deg, #8f8a52 0%, #6b6a3e 40%, #4f4c2e 75%, #3a3020 100%)' },
  caracola: { facing: 'left', svg: CARACOLA, water: '#56785a', bg: 'linear-gradient(180deg, #789a72 0%, #56785a 40%, #3e5a46 75%, #2c3e30 100%)' },
  calamar: { facing: 'left', svg: CALAMAR, water: '#160d30', bg: 'linear-gradient(180deg, #24183f 0%, #160d30 40%, #0c0720 75%, #040210 100%)' },
  vibora: { facing: 'left', svg: VIBORA, water: '#0a1030', bg: 'linear-gradient(180deg, #121c44 0%, #0a1030 40%, #060a20 75%, #020410 100%)' },
};

// Raíces de mangle que bajan del techo de agua, hojas flotando arriba y fondo de fango.
function mangrove(d, { root, far, mud, mudDark }) {
  // hojas flotando en la superficie, a contraluz
  for (const [x, w] of [[30, 34], [120, 26], [250, 30], [350, 36]]) d.fill(`M${x} 10 C ${x + w * 0.3} 0, ${x + w * 0.8} 2, ${x + w} 10 C ${x + w * 0.7} 18, ${x + w * 0.3} 18, ${x} 10 Z`, '#2c3a1c', 0.55);
  // raíces lejanas, finas y claras
  for (const x of [90, 160, 230, 300]) d.stroke(`M${x} 0 C ${x - 6} 200, ${x + 10} 420, ${x - 4} 720`, far, 4, 0.35);
  // raíces cercanas en arco a los lados, que se clavan en el fango
  const arch = (x0, x1, top, w) => d.stroke(`M${x0} 0 C ${x0} ${top}, ${x1} ${top + 120}, ${x1} 720`, root, w);
  arch(0, 26, 260, 9);
  arch(30, 70, 320, 7);
  arch(44, 14, 420, 6);
  arch(62, 110, 460, 5);
  arch(390, 362, 240, 9);
  arch(356, 318, 340, 7);
  arch(372, 386, 440, 6);
  arch(330, 286, 480, 5);
  // fondo de fango con ondas
  d.fill('M0 704 C 90 690, 200 708, 290 698 S 370 692, 390 700 V844 H0Z', mud);
  d.fill('M0 762 C 110 748, 260 764, 390 752 V844 H0Z', mudDark);
  for (const x of [26, 70, 110, 286, 330, 364]) d.fill(`M${x - 10} 716 C ${x - 8} 704, ${x + 8} 704, ${x + 10} 716 Z`, root);
}

export const SCENES = {
  cocodrilo: {
    water: ['#7c9a52', '#5a7a42', '#425e36', '#30452a', '#22301e'],
    sun: 0.35,
    rays: 0.7,
    mote: '#f2f0c8',
    decor: (d) => {
      // manglar con un cocodrilo lejano en silueta y piedras en el fango
      d.fill('M200 520 C 220 508, 270 506, 300 512 L 330 504 L 324 516 C 300 526, 240 530, 200 520 Z', '#2e4426', 0.45);
      d.fill('M206 518 C 196 516, 184 518, 176 522 C 186 526, 198 524, 206 522 Z', '#2e4426', 0.45);
      mangrove(d, { root: '#3a2c1c', far: '#8a9a6a', mud: '#5a4630', mudDark: '#40321f' });
      d.fill('M150 728 C 150 712, 186 710, 190 728 Z', '#6a5a44');
      d.fill('M226 760 C 226 748, 250 746, 254 760 Z', '#5e4e3a');
    },
  },
  manati: {
    water: ['#74a070', '#52805a', '#3b6248', '#2a4636', '#1d3226'],
    sun: 0.4,
    rays: 0.8,
    mote: '#e8fbe6',
    decor: (d) => {
      // canal tranquilo: hierba marina en el fango, que es lo que come el manatí
      mangrove(d, { root: '#352a1c', far: '#8fae88', mud: '#56503a', mudDark: '#3e3a2a' });
      for (const x of [140, 160, 176, 214, 232, 250]) for (let k = -1; k <= 1; k++) d.stroke(`M${x} 720 C ${x + k * 4} 700, ${x + k * 8} 684, ${x + k * 6} 660`, '#5aa65a', 4);
      d.fill('M190 470 C 210 456, 250 456, 268 468 L 286 460 C 290 470, 290 478, 286 484 L 268 476 C 250 488, 210 488, 190 470 Z', '#2c4a36', 0.35);
    },
  },
  arquero: {
    water: ['#8e9e56', '#687e42', '#4c5e34', '#364424', '#262f19'],
    sun: 0.45,
    rays: 0.9,
    mote: '#fff6c8',
    decor: (d) => {
      // ramas con hojas que asoman por arriba y un insecto en una rama
      mangrove(d, { root: '#3a2c1a', far: '#a0aa6a', mud: '#5c4a2c', mudDark: '#42341e' });
      d.stroke('M0 40 C 80 30, 140 50, 210 36', '#3a2c1a', 6, 0.8);
      for (const [x, y] of [[40, 34], [90, 36], [150, 44], [190, 38]]) d.fill(`M${x} ${y} C ${x + 6} ${y + 14}, ${x + 18} ${y + 20}, ${x + 24} ${y + 16} C ${x + 20} ${y + 6}, ${x + 10} ${y}, ${x} ${y} Z`, '#4f7a2e', 0.85);
      d.fill('M206 30 a 4 3 0 1 0 8 0 a 4 3 0 1 0 -8 0', '#2a2a2a', 0.8);
      d.fill('M206 28 C 200 20, 208 18, 210 26 Z M214 28 C 220 20, 212 18, 210 26 Z', '#d8f0ff', 0.6);
    },
  },
  fango: {
    water: ['#948e58', '#706c42', '#545032', '#3e3824', '#2c2618'],
    sun: 0.4,
    rays: 0.75,
    mote: '#f6ecc8',
    decor: (d) => {
      // llanura de fango con charcos que brillan y agujeros de madriguera
      mangrove(d, { root: '#3a2a18', far: '#a6a070', mud: '#6a5232', mudDark: '#4a3a22' });
      d.fill('M90 740 C 110 732, 160 732, 180 740 C 160 748, 110 748, 90 740 Z', '#a8c6c0', 0.4);
      d.fill('M240 790 C 256 784, 300 784, 316 790 C 300 796, 256 796, 240 790 Z', '#a8c6c0', 0.35);
      for (const [x, y] of [[60, 786], [210, 756], [340, 780]]) d.fill(`M${x - 8} ${y} a 8 4 0 1 0 16 0 a 8 4 0 1 0 -16 0`, '#2a1e10');
    },
  },
  caracola: {
    water: ['#7c9e76', '#5a7c5e', '#425e4a', '#2f4434', '#203024'],
    sun: 0.45,
    rays: 0.85,
    mote: '#fff0f2',
    decor: (d) => {
      // charcas de marea: conchas y caracolillas sobre el fango
      mangrove(d, { root: '#382a1c', far: '#94b08e', mud: '#6a5a40', mudDark: '#4c402c' });
      d.fill('M120 740 C 116 724, 140 714, 152 726 C 148 736, 136 744, 120 740 Z', '#f3c08a');
      d.fill('M124 738 C 128 730, 138 730, 142 736 Z', '#ff9eb0');
      d.fill('M250 770 c 0 -10, 16 -10, 16 0 Z', '#f4e2c8');
      d.fill('M196 790 c 0 -8, 12 -8, 12 0 Z', '#f1d0d6');
      d.fill('M300 742 C 298 732, 312 728, 318 736 C 314 742, 306 744, 300 742 Z', '#e8b07a');
    },
  },
  calamar: {
    water: ['#1e143c', '#120a2c', '#0a061c', '#050310', '#020108'],
    sun: 0.04,
    rays: 0.1,
    mote: '#ffd0da',
    decor: (d) => {
      // la fosa helada: lucecitas, un tentáculo gigante lejano y rocas
      for (const [x, y, c] of [[50, 280, '#ff8fa3'], [330, 220, '#7ff0d0'], [270, 450, '#b48cff'], [80, 520, '#7ff0d0'], [350, 580, '#ff8fa3'], [170, 360, '#fff6a8']]) {
        d.fill(`M${x - 10} ${y} a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0`, c, 0.12);
        d.fill(`M${x - 2.5} ${y} a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0`, c, 0.7);
      }
      d.stroke('M390 380 C 330 400, 300 470, 330 530 C 350 570, 320 610, 290 600', '#3a1a3a', 14, 0.5);
      for (const [x, y] of [[352, 408], [322, 446], [312, 490], [330, 534], [334, 572]]) d.fill(`M${x - 4} ${y} a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0`, '#5a2a52', 0.5);
      d.fill('M0 620 C 40 580, 80 600, 100 660 L 110 844 L 0 844 Z', '#07051a');
      d.fill('M390 660 C 360 640, 330 660, 320 710 L 316 844 L 390 844 Z', '#07051a');
      d.fill('M0 720 C 100 704, 260 720, 390 708 V844 H0Z', '#030210');
    },
  },
  vibora: {
    water: ['#101a42', '#0a102e', '#050920', '#030512', '#010208'],
    sun: 0.04,
    rays: 0.1,
    mote: '#c9ffef',
    decor: (d) => {
      // noche eterna: hileras de lucecitas de peces lejanos y nieve marina
      const school = (x, y, n, c) => {
        for (let i = 0; i < n; i++) d.fill(`M${x + i * 9 - 2} ${y + (i % 2) * 3} a 2 2 0 1 0 4 0 a 2 2 0 1 0 -4 0`, c, 0.55);
      };
      school(40, 260, 6, '#7ff0d0');
      school(250, 340, 5, '#b48cff');
      school(90, 500, 7, '#7ff0d0');
      school(280, 580, 4, '#fff6a8');
      for (const [x, y] of [[70, 200], [320, 300], [200, 450], [340, 470]]) d.fill(`M${x - 12} ${y} a 12 12 0 1 0 24 0 a 12 12 0 1 0 -24 0`, '#7ff0d0', 0.08);
      d.fill('M0 640 C 50 610, 90 630, 110 690 L 120 844 L 0 844 Z', '#05071c');
      d.fill('M390 600 C 350 580, 330 610, 320 670 L 310 844 L 390 844 Z', '#05071c');
      d.fill('M0 724 C 100 708, 260 722, 390 710 V844 H0Z', '#020312');
    },
  },
};
