// Arte de los animales nuevos: dos más del mar tropical (pez loro y pez ángel)
// y los del mar helado (pingüino, foca, morsa, narval y orca). Dibujos SVG de
// 200 × 150, fondos y escenas de fondo del juego (390 × 844).
import { EYE } from '../animals.js';

export const THEMES = [
  {
    key: 'loro',
    name: 'Pez loro',
    zone: 'Playa de arena blanca · mar tropical',
    accent: '#ff9ecf',
    names: ['Picotazo', 'Arena blanca', 'Escamas', 'Mordisco', 'Coral', 'Arcoíris', 'Pijama de burbuja', 'Pradera', 'Playa nueva', 'Gran pez loro'],
  },
  {
    key: 'angel',
    name: 'Pez ángel',
    zone: 'Pared del arrecife · mar tropical',
    accent: '#ffc65a',
    names: ['Aletas', 'Corona', 'Pared', 'Abanicos', 'Esponjas', 'Brillo azul', 'Paseo', 'Grietas', 'Reina del arrecife', 'Gran pez ángel'],
  },
  {
    key: 'pinguino',
    name: 'Pingüino',
    zone: 'Bancos de hielo · mar helado',
    accent: '#bfe8ff',
    names: ['Huevo', 'Plumón', 'Chapuzón', 'Tobogán', 'Colonia', 'Témpano', 'Pescadito', 'Ventisca', 'Banco de hielo', 'Gran pingüino'],
  },
  {
    key: 'foca',
    name: 'Foca',
    zone: 'Témpanos flotantes · mar helado',
    accent: '#cfe0f0',
    names: ['Bigotes', 'Bostezo', 'Aleteo', 'Agujero', 'Témpanos', 'Manchitas', 'Siestecita', 'Escarcha', 'Luna fría', 'Gran foca'],
  },
  {
    key: 'morsa',
    name: 'Morsa',
    zone: 'Roquedal helado · mar helado',
    accent: '#ffcfa8',
    names: ['Colmillos', 'Bigotazo', 'Almejas', 'Roca', 'Barriga', 'Manada', 'Ronquido', 'Playa helada', 'Siesta al sol', 'Gran morsa'],
  },
  {
    key: 'narval',
    name: 'Narval',
    zone: 'Grietas del hielo · mar helado',
    accent: '#a8ffe8',
    names: ['Cuerno', 'Espiral', 'Grieta', 'Unicornio', 'Respiro', 'Hielo azul', 'Canto', 'Aurora', 'Noche polar', 'Gran narval'],
  },
  {
    key: 'orca',
    name: 'Orca',
    zone: 'Fiordo de las auroras · mar helado',
    accent: '#e4f2ff',
    names: ['Aleta alta', 'Manchas', 'Familia', 'Salto', 'Fiordo', 'Ola', 'Silbidos', 'Juegos', 'Luces del norte', 'Gran orca'],
  },
];

// ── Dibujos ───────────────────────────────────────────────────────────────

const LORO = `
  <defs><clipPath id="clip-loro"><ellipse cx="98" cy="78" rx="64" ry="40"/></clipPath></defs>
  <path d="M150 78 L188 48 C 180 68, 180 88, 188 108 Z" fill="#ff8fbf"/>
  <path d="M160 70 L182 56 M160 86 L182 100" stroke="#e8609a" stroke-width="3" stroke-linecap="round"/>
  <path d="M58 44 C 76 20, 140 22, 154 60 Z" fill="#ff8fbf"/>
  <path d="M84 114 C 90 134, 116 136, 122 112 Z" fill="#ff8fbf"/>
  <ellipse cx="98" cy="78" rx="64" ry="40" fill="#4fd6b0"/>
  <g clip-path="url(#clip-loro)" fill="none" stroke="#2fae8e" stroke-width="2.5" stroke-linecap="round">
    <path d="M84 52 q 8 8 0 16 M100 52 q 8 8 0 16 M116 52 q 8 8 0 16 M132 52 q 8 8 0 16 M148 52 q 8 8 0 16"/>
    <path d="M92 70 q 8 8 0 16 M108 70 q 8 8 0 16 M124 70 q 8 8 0 16 M140 70 q 8 8 0 16"/>
    <path d="M84 88 q 8 8 0 16 M100 88 q 8 8 0 16 M116 88 q 8 8 0 16 M132 88 q 8 8 0 16"/>
  </g>
  <path d="M40 96 C 60 116, 120 120, 150 100 C 120 110, 64 108, 40 96 Z" fill="#b8f5e0"/>
  <path d="M50 54 C 60 62, 64 76, 60 94" fill="none" stroke="#ff8fbf" stroke-width="4" stroke-linecap="round"/>
  <path d="M68 50 C 76 62, 78 80, 72 100" fill="none" stroke="#ffd36a" stroke-width="4" stroke-linecap="round"/>
  <path d="M98 88 C 108 98, 112 108, 104 114" fill="#ff8fbf"/>
  <path d="M30 70 C 22 74, 22 90, 32 92 C 40 94, 44 88, 42 80 Z" fill="#f4f0d8" stroke="#9ec8bb" stroke-width="2"/>
  <path d="M26 82 Q 34 84 42 81" fill="none" stroke="#9ec8bb" stroke-width="2" stroke-linecap="round"/>
  <circle cx="48" cy="66" r="10" fill="#ffd36a"/>
  ${EYE(48, 66, 7)}
  <circle cx="58" cy="84" r="5" fill="#ff8fbf" opacity="0.7"/>`;

const ANGEL = `
  <defs><clipPath id="clip-angel"><path d="M28 76 C 34 44, 70 30, 98 32 C 126 34, 144 56, 146 76 C 144 98, 126 118, 98 120 C 70 122, 34 108, 28 76 Z"/></clipPath></defs>
  <path d="M138 76 L178 50 C 172 66, 172 86, 178 102 Z" fill="#ffd23f" stroke="#2a6fd0" stroke-width="3" stroke-linejoin="round"/>
  <path d="M72 36 C 94 6, 150 2, 184 28 C 160 32, 146 44, 140 62 Z" fill="#3b8ef0"/>
  <path d="M72 116 C 94 146, 150 150, 184 124 C 160 120, 146 108, 140 90 Z" fill="#3b8ef0"/>
  <path d="M86 26 C 110 12, 150 12, 176 28" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>
  <path d="M86 126 C 110 140, 150 140, 176 124" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>
  <path d="M28 76 C 34 44, 70 30, 98 32 C 126 34, 144 56, 146 76 C 144 98, 126 118, 98 120 C 70 122, 34 108, 28 76 Z" fill="#ffd23f"/>
  <g clip-path="url(#clip-angel)" fill="#3b8ef0">
    <path d="M82 20 C 74 50, 74 100, 82 130 L 94 130 C 86 100, 86 50, 94 20 Z"/>
    <path d="M110 20 C 102 50, 102 100, 110 130 L 120 130 C 112 100, 112 50, 120 20 Z"/>
    <path d="M134 20 C 128 50, 128 100, 134 130 L 142 130 C 136 100, 136 50, 142 20 Z"/>
    <path d="M20 70 L 70 50 L 72 58 L 20 80 Z" fill="#1e5fbf"/>
  </g>
  <path d="M28 76 C 34 44, 70 30, 98 32 C 126 34, 144 56, 146 76 C 144 98, 126 118, 98 120 C 70 122, 34 108, 28 76 Z" fill="none" stroke="#2a6fd0" stroke-width="3"/>
  <path d="M74 96 C 70 116, 76 134, 70 146" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="54" cy="66" r="11" fill="#fff"/>
  ${EYE(54, 67, 7)}
  <path d="M30 84 Q 37 89 44 84" fill="none" stroke="#1e5fbf" stroke-width="3" stroke-linecap="round"/>
  <circle cx="58" cy="90" r="5" fill="#ff9e6b" opacity="0.7"/>`;

const PINGUINO = `
  <path d="M76 132 C 66 136, 66 146, 80 146 L 96 144 C 98 136, 90 130, 76 132 Z" fill="#ff9f2e"/>
  <path d="M124 132 C 134 136, 134 146, 120 146 L 104 144 C 102 136, 110 130, 124 132 Z" fill="#ff9f2e"/>
  <path d="M60 70 C 40 84, 30 108, 34 118 C 46 114, 58 100, 64 88 Z" fill="#26364f"/>
  <path d="M140 70 C 160 84, 170 108, 166 118 C 154 114, 142 100, 136 88 Z" fill="#26364f"/>
  <ellipse cx="100" cy="82" rx="46" ry="58" fill="#2f4262"/>
  <path d="M100 52 C 92 40, 66 42, 66 64 C 66 76, 62 88, 64 100 C 66 126, 84 136, 100 136 C 116 136, 134 126, 136 100 C 138 88, 134 76, 134 64 C 134 42, 108 40, 100 52 Z" fill="#fff"/>
  <ellipse cx="100" cy="108" rx="24" ry="22" fill="#eef6ff"/>
  ${EYE(86, 62, 6)}${EYE(114, 62, 6)}
  <path d="M90 74 L 110 74 L 100 88 Z" fill="#ff9f2e" stroke="#e07a12" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="76" cy="80" r="6" fill="#ffadc6" opacity="0.8"/><circle cx="124" cy="80" r="6" fill="#ffadc6" opacity="0.8"/>`;

const FOCA = `
  <path d="M150 88 L 186 66 C 190 78, 186 86, 178 92 C 188 98, 192 108, 186 118 Z" fill="#8b9db0"/>
  <path d="M34 66 C 40 40, 80 36, 110 48 C 140 60, 160 76, 166 90 C 150 108, 110 116, 76 112 C 46 108, 30 92, 34 66 Z" fill="#b4c4d4"/>
  <path d="M40 92 C 60 112, 120 116, 162 94 C 130 104, 80 106, 40 92 Z" fill="#e4edf5"/>
  <circle cx="98" cy="62" r="5" fill="#8b9db0"/><circle cx="118" cy="70" r="4" fill="#8b9db0"/><circle cx="134" cy="80" r="3.5" fill="#8b9db0"/><circle cx="110" cy="54" r="3" fill="#8b9db0"/><circle cx="140" cy="68" r="3" fill="#8b9db0"/>
  <path d="M84 98 C 80 116, 88 130, 100 130 C 104 120, 104 108, 102 100 Z" fill="#8b9db0"/>
  <circle cx="58" cy="66" r="34" fill="#bccbda"/>
  <ellipse cx="44" cy="82" rx="18" ry="13" fill="#eef4f9"/>
  <circle cx="56" cy="56" r="9" fill="#fff"/><circle cx="30" cy="60" r="7" fill="#fff"/>
  ${EYE(57, 57, 7)}${EYE(31, 61, 5.5)}
  <ellipse cx="38" cy="76" rx="6" ry="4.5" fill="#3a4656"/>
  <path d="M38 80 Q 38 88 32 88 M38 80 Q 40 88 46 88" fill="none" stroke="#3a4656" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M50 82 L 68 78 M50 86 L 68 88 M24 84 L 12 82 M24 88 L 12 92" stroke="#6a7a8c" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="64" cy="72" r="5" fill="#ffb3c6" opacity="0.7"/>`;

const MORSA = `
  <path d="M46 96 C 24 104, 14 124, 20 132 C 36 132, 52 120, 60 108 Z" fill="#94603f"/>
  <path d="M154 96 C 176 104, 186 124, 180 132 C 164 132, 148 120, 140 108 Z" fill="#94603f"/>
  <path d="M40 92 C 36 50, 64 22, 100 22 C 136 22, 164 50, 160 92 C 158 126, 132 142, 100 142 C 68 142, 42 126, 40 92 Z" fill="#b97f5a"/>
  <path d="M60 116 C 72 134, 128 134, 140 116 C 124 126, 76 126, 60 116 Z" fill="#a46e4c"/>
  <circle cx="70" cy="44" r="4" fill="#a46e4c"/><circle cx="132" cy="48" r="3" fill="#a46e4c"/>
  <path d="M90 100 C 88 116, 86 128, 84 140 C 90 140, 94 130, 96 102 Z" fill="#fff8e6" stroke="#d8c8a6" stroke-width="2" stroke-linejoin="round"/>
  <path d="M110 100 C 112 116, 114 128, 116 140 C 110 140, 106 130, 104 102 Z" fill="#fff8e6" stroke="#d8c8a6" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="86" cy="88" r="17" fill="#e0b08a"/><circle cx="114" cy="88" r="17" fill="#e0b08a"/>
  <g fill="#94603f"><circle cx="78" cy="86" r="1.8"/><circle cx="86" cy="92" r="1.8"/><circle cx="76" cy="95" r="1.8"/><circle cx="94" cy="96" r="1.8"/><circle cx="122" cy="86" r="1.8"/><circle cx="114" cy="92" r="1.8"/><circle cx="124" cy="95" r="1.8"/><circle cx="106" cy="96" r="1.8"/></g>
  <path d="M70 90 L 54 86 M70 96 L 54 98 M130 90 L 146 86 M130 96 L 146 98" stroke="#7a4e32" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="100" cy="74" rx="8" ry="5.5" fill="#5a3826"/>
  ${EYE(80, 58, 5)}${EYE(120, 58, 5)}
  <circle cx="66" cy="70" r="6" fill="#ff9e94" opacity="0.6"/><circle cx="134" cy="70" r="6" fill="#ff9e94" opacity="0.6"/>`;

const NARVAL = `
  <path d="M40 74 L 2 54 L 4 50 L 42 68 Z" fill="#fff4d6" stroke="#d8c8a0" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M34 71 l3 -6 M26 67 l3 -6 M18 63 l3 -6 M10 59 l3 -6" stroke="#c9b88e" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M36 82 C 36 56, 90 46, 140 62 C 156 68, 168 64, 178 50 C 184 64, 182 76, 174 82 C 184 88, 190 100, 186 112 C 176 100, 166 94, 150 96 C 116 114, 50 116, 36 96 C 34 92, 34 86, 36 82 Z" fill="#8fa8c4"/>
  <path d="M38 96 C 56 110, 110 112, 148 96 C 110 104, 60 104, 38 96 Z" fill="#e8f0f8"/>
  <g fill="#6f88a6"><circle cx="96" cy="64" r="4"/><circle cx="112" cy="72" r="3.5"/><circle cx="126" cy="64" r="3"/><circle cx="138" cy="76" r="3"/><circle cx="104" cy="82" r="2.5"/><circle cx="154" cy="78" r="2.5"/><circle cx="82" cy="72" r="2.5"/></g>
  <path d="M82 98 C 82 114, 92 124, 104 124 C 100 114, 100 106, 104 98 Z" fill="#6f88a6"/>
  ${EYE(58, 76, 6)}
  <path d="M42 90 Q 50 95 58 92" fill="none" stroke="#4f6684" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="66" cy="88" r="5" fill="#ffb3c6" opacity="0.6"/>`;

const ORCA = `
  <path d="M92 52 C 96 26, 102 12, 112 6 C 114 24, 118 40, 126 56 Z" fill="#1c2433"/>
  <path d="M10 84 C 24 54, 110 44, 150 62 C 164 68, 170 60, 180 44 C 186 62, 184 74, 176 82 C 186 88, 190 102, 186 116 C 176 102, 166 96, 150 98 C 116 116, 34 114, 10 84 Z" fill="#1c2433"/>
  <path d="M106 58 C 118 54, 134 58, 140 66 C 128 66, 116 66, 106 58 Z" fill="#9aa8bc"/>
  <path d="M16 90 C 30 108, 80 112, 112 100 C 120 98, 134 100, 142 92 C 126 92, 116 92, 104 98 C 74 106, 36 100, 16 90 Z" fill="#fff"/>
  <path d="M84 100 C 82 118, 90 130, 102 132 C 100 118, 104 108, 110 100 Z" fill="#1c2433"/>
  <path d="M38 64 C 52 58, 72 62, 72 72 C 72 80, 56 80, 42 74 C 36 72, 34 66, 38 64 Z" fill="#fff"/>
  ${EYE(52, 70, 5)}
  <path d="M14 88 Q 26 96 42 90" fill="none" stroke="#5a6680" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="44" cy="84" r="5" fill="#ffb3c6" opacity="0.7"/>`;

export const ART = {
  loro: { facing: 'left', svg: LORO, water: '#1a9ab0', bg: 'linear-gradient(180deg, #3cd2d2 0%, #1aa4b8 40%, #137e9e 75%, #0c5a7a 100%)' },
  angel: { facing: 'left', svg: ANGEL, water: '#1786a6', bg: 'linear-gradient(180deg, #34bcd6 0%, #1a92b2 40%, #136f94 75%, #0b4e70 100%)' },
  pinguino: { facing: 'front', svg: PINGUINO, water: '#2a86a6', bg: 'linear-gradient(180deg, #8adbe4 0%, #3ea6c0 40%, #24789c 75%, #154f72 100%)' },
  foca: { facing: 'left', svg: FOCA, water: '#2a7a98', bg: 'linear-gradient(180deg, #74c8d6 0%, #3394b2 40%, #216c8e 75%, #134866 100%)' },
  morsa: { facing: 'front', svg: MORSA, water: '#236a88', bg: 'linear-gradient(180deg, #5eb4c8 0%, #2a7f9e 40%, #1c5a7c 75%, #103a58 100%)' },
  narval: { facing: 'left', svg: NARVAL, water: '#1a4f74', bg: 'linear-gradient(180deg, #2f7c9e 0%, #1c557a 40%, #123a5c 75%, #0a2440 100%)' },
  orca: { facing: 'left', svg: ORCA, water: '#164466', bg: 'linear-gradient(180deg, #2a6f92 0%, #184a6e 40%, #10324f 75%, #081d34 100%)' },
};

// ── Escenas de fondo (390 × 844; el suelo va abajo, de 690 a 844) ───────────

/** Témpano flotando en la superficie visto desde abajo: la parte de arriba asoma. */
const floe = (d, x, w, depth, a = 1) => {
  d.fill(`M${x} 18 L${x + w} 18 C ${x + w - 6} ${18 + depth * 0.6}, ${x + w * 0.7} ${18 + depth}, ${x + w * 0.45} ${18 + depth * 0.9} C ${x + w * 0.25} ${18 + depth * 1.05}, ${x + 6} ${18 + depth * 0.7}, ${x} 18 Z`, '#d8f4ff', 0.75 * a);
  d.fill(`M${x + w * 0.2} 20 L${x + w * 0.8} 20 C ${x + w * 0.7} ${18 + depth * 0.6}, ${x + w * 0.35} ${18 + depth * 0.65}, ${x + w * 0.2} 20 Z`, '#ffffff', 0.5 * a);
};

/** Aurora: cintas onduladas muy suaves arriba del todo. */
const aurora = (d, y, colors) => {
  colors.forEach((c, i) => {
    const yy = y + i * 26;
    d.stroke(`M-20 ${yy} C 60 ${yy - 40}, 120 ${yy + 30}, 200 ${yy - 10} S 330 ${yy - 50}, 410 ${yy}`, c, 34, 0.14);
    d.stroke(`M-20 ${yy} C 60 ${yy - 40}, 120 ${yy + 30}, 200 ${yy - 10} S 330 ${yy - 50}, 410 ${yy}`, c, 10, 0.18);
  });
};

/** Bloque de hielo en el fondo, con su cara iluminada. */
const iceRock = (d, x, y, w, h) => {
  d.fill(`M${x} ${y} L${x + w * 0.2} ${y - h} L${x + w * 0.6} ${y - h * 1.1} L${x + w} ${y - h * 0.4} L${x + w} ${y} Z`, '#a8dcec');
  d.fill(`M${x + w * 0.2} ${y - h} L${x + w * 0.6} ${y - h * 1.1} L${x + w * 0.5} ${y} L${x} ${y} Z`, '#e4f7ff', 0.8);
};

export const SCENES = {
  loro: {
    water: ['#44dad6', '#22b2c4', '#1888a8', '#106488', '#0a4668'],
    sun: 0.65,
    rays: 1.15,
    mote: '#fffbea',
    decor: (d) => {
      // playa de arena blanquísima (la hace el pez loro) con corales cuerno de ciervo
      d.fill('M0 698 C 100 682, 220 700, 300 690 S 370 684, 390 692 V844 H0Z', '#f2e6c4');
      d.fill('M0 752 C 120 738, 260 752, 390 740 V844 H0Z', '#e6d6aa');
      const antler = (x, y, s, color) => {
        d.stroke(`M${x} ${y} L${x} ${y - 46 * s} M${x} ${y - 16 * s} L${x - 20 * s} ${y - 40 * s} L${x - 24 * s} ${y - 58 * s} M${x} ${y - 26 * s} L${x + 18 * s} ${y - 50 * s} L${x + 26 * s} ${y - 62 * s} M${x - 20 * s} ${y - 40 * s} L${x - 34 * s} ${y - 48 * s} M${x + 18 * s} ${y - 50 * s} L${x + 30 * s} ${y - 46 * s}`, color, 7 * s);
      };
      antler(48, 712, 1.2, '#ff9a8a');
      antler(110, 724, 0.8, '#ffc36b');
      antler(330, 710, 1.1, '#c88cff');
      antler(276, 730, 0.7, '#ff9a8a');
      for (const x of [180, 196, 210]) for (let k = -1; k <= 1; k++) d.stroke(`M${x} 724 C ${x + k * 4} 704, ${x + k * 8} 690, ${x + k * 6} 668`, '#3fae6c', 4);
      d.fill('M236 774 c 0 -10, 16 -10, 16 0 Z', '#ffe9f0');
      d.fill('M70 790 l5 -12 l5 12 l12 2 l-9 8 l3 12 l-11 -7 l-11 7 l3 -12 l-9 -8 Z', '#ff8fbf');
    },
  },
  angel: {
    water: ['#3cc8da', '#1d9ebc', '#15789c', '#0e567a', '#083c5c'],
    sun: 0.55,
    rays: 1,
    mote: '#fff4d0',
    decor: (d) => {
      // pared del arrecife a los lados, con esponjas de tubo y abanicos de mar
      d.fill('M0 380 C 40 400, 70 460, 80 540 C 90 620, 110 680, 100 760 L 0 770 Z', '#1e5a78');
      d.fill('M390 420 C 350 440, 320 500, 316 580 C 312 650, 296 700, 310 770 L 390 770 Z', '#1e5a78');
      d.fill('M0 470 C 24 490, 44 540, 46 620 L 40 770 L 0 770 Z', '#174a64');
      const tube = (x, y, h, color) => {
        d.fill(`M${x - 7} ${y} L${x - 9} ${y - h} L${x + 9} ${y - h} L${x + 7} ${y} Z`, color);
        d.fill(`M${x - 9} ${y - h} a 9 3 0 1 0 18 0 a 9 3 0 1 0 -18 0`, '#00000040');
      };
      tube(330, 600, 40, '#ffb04a');
      tube(348, 604, 56, '#ff8a4a');
      tube(52, 560, 34, '#c86bff');
      tube(68, 566, 48, '#e08aff');
      const fan = (x, y, color) => {
        d.fill(`M${x} ${y} C ${x - 40} ${y - 30}, ${x - 30} ${y - 80}, ${x} ${y - 86} C ${x + 30} ${y - 80}, ${x + 40} ${y - 30}, ${x} ${y} Z`, color, 0.85);
        for (const k of [-24, -12, 0, 12, 24]) d.stroke(`M${x} ${y} L${x + k} ${y - 76}`, '#00000033', 2);
      };
      fan(90, 690, '#ff6a8a');
      fan(306, 680, '#ffd04a');
      d.fill('M0 728 C 120 712, 270 728, 390 716 V844 H0Z', '#dcc48e');
      d.fill('M0 780 C 130 766, 260 778, 390 768 V844 H0Z', '#c8ac74');
      d.fill('M190 740 C 190 722, 226 720, 230 740 Z', '#5fd39a');
    },
  },
  pinguino: {
    water: ['#86dce6', '#46aac4', '#2c82a8', '#1c5c84', '#133f62'],
    sun: 0.7,
    rays: 1.1,
    mote: '#f2fbff',
    decor: (d) => {
      // bancos de hielo arriba y el fondo de piedras con bloques de hielo
      floe(d, -10, 140, 50);
      floe(d, 170, 90, 34);
      floe(d, 300, 110, 60);
      d.fill('M0 704 C 100 690, 240 706, 390 694 V844 H0Z', '#5a7488');
      iceRock(d, 20, 716, 90, 60);
      iceRock(d, 290, 710, 80, 46);
      for (const [x, y, r] of [[150, 728, 14], [190, 736, 10], [240, 724, 16], [120, 770, 12], [320, 780, 14]]) d.fill(`M${x - r} ${y} a ${r} ${r * 0.7} 0 1 0 ${r * 2} 0 a ${r} ${r * 0.7} 0 1 0 ${-r * 2} 0`, '#41596c');
      d.fill('M0 776 C 120 762, 270 776, 390 766 V844 H0Z', '#4a6274');
      // pececitos plateados a lo lejos
      for (const [x, y] of [[80, 420], [100, 432], [86, 446], [290, 520], [308, 510]]) d.fill(`M${x} ${y} c 6 -5, 14 -5, 18 0 l 6 -4 l 0 8 l -6 -4 c -4 5, -12 5, -18 0 Z`, '#d8f0ff', 0.35);
    },
  },
  foca: {
    water: ['#7accd8', '#3a9ab6', '#257294', '#174e6e', '#0f3550'],
    sun: 0.6,
    rays: 0.95,
    mote: '#eef8ff',
    decor: (d) => {
      // témpanos flotando, con un agujero para respirar, y un bosque de algas frías
      floe(d, -20, 170, 70);
      floe(d, 240, 170, 56);
      d.fill('M150 18 h90 v4 h-90 Z', '#bff0ff', 0.4);
      d.fill('M0 708 C 110 694, 250 710, 390 698 V844 H0Z', '#4c6878');
      const kelp = (x, h, lean) => {
        d.stroke(`M${x} 720 C ${x + lean} ${720 - h * 0.4}, ${x - lean} ${720 - h * 0.7}, ${x + lean * 1.4} ${720 - h}`, '#5a8a5a', 6);
        d.fill(`M${x + lean * 1.4} ${720 - h} c 10 -4, 14 6, 4 12 Z`, '#6f9e5e');
      };
      for (const [x, h, l] of [[30, 150, 8], [52, 110, -6], [74, 170, 6], [330, 130, -8], [354, 180, 6], [372, 100, -4]]) kelp(x, h, l);
      iceRock(d, 140, 720, 110, 40);
      d.fill('M0 772 C 120 758, 270 772, 390 762 V844 H0Z', '#3c5868');
      d.fill('M110 790 c 0 -10, 16 -10, 16 0 Z', '#e8eef4');
    },
  },
  morsa: {
    water: ['#64b8cc', '#2e88a6', '#206284', '#164462', '#0d2e48'],
    sun: 0.5,
    rays: 0.85,
    mote: '#e8f6ff',
    decor: (d) => {
      // fondo de rocas con almejas (el plato favorito de la morsa) y escarcha
      floe(d, 60, 260, 46, 0.9);
      d.fill('M0 600 C 40 584, 80 600, 96 650 C 106 680, 100 700, 90 720 L 0 724 Z', '#2e4a5c');
      d.fill('M390 620 C 350 606, 316 630, 306 676 L 300 724 L 390 724 Z', '#2e4a5c');
      d.fill('M0 650 C 20 640, 44 652, 50 690 L 0 700 Z', '#d8f2ff', 0.35);
      d.fill('M390 660 C 370 652, 350 664, 346 696 L 390 700 Z', '#d8f2ff', 0.35);
      d.fill('M0 704 C 100 690, 240 706, 390 694 V844 H0Z', '#5c6e7a');
      const clam = (x, y, color) => {
        d.fill(`M${x - 12} ${y} C ${x - 12} ${y - 14}, ${x + 12} ${y - 14}, ${x + 12} ${y} Z`, color);
        d.stroke(`M${x} ${y} L${x} ${y - 10} M${x} ${y} L${x - 7} ${y - 8} M${x} ${y} L${x + 7} ${y - 8}`, '#00000033', 1.5);
      };
      clam(130, 730, '#e8d6c0');
      clam(160, 738, '#d8b8a8');
      clam(250, 726, '#eadfd0');
      clam(284, 744, '#d8c4b0');
      clam(80, 780, '#e8d6c0');
      d.fill('M190 720 C 190 700, 230 698, 236 720 Z', '#465866');
      d.fill('M0 774 C 120 760, 270 774, 390 764 V844 H0Z', '#4c5e6a');
    },
  },
  narval: {
    water: ['#357fa0', '#1f5a7e', '#163f60', '#0e2a46', '#081a30'],
    sun: 0.35,
    rays: 0.7,
    mote: '#dff6ff',
    decor: (d) => {
      // techo de hielo casi entero con grietas por donde se ve la aurora
      aurora(d, 110, ['#7fffc8', '#8ad8ff', '#c89cff']);
      d.fill('M0 0 H390 V40 C 360 48, 330 44, 300 52 L 270 60 L 250 40 L 220 56 C 190 62, 170 50, 150 58 L 130 46 L 110 64 C 80 70, 40 62, 0 72 Z', '#cfeaf6', 0.85);
      d.fill('M0 72 C 40 62, 80 70, 110 64 L 130 46 L 150 58 C 170 50, 190 62, 220 56 L 250 40 L 270 60 L 300 52 C 330 44, 360 48, 390 40 V 54 C 350 62, 320 60, 290 70 C 250 82, 200 70, 160 78 C 110 88, 50 80, 0 90 Z', '#9fd0e6', 0.6);
      d.stroke('M120 0 L 128 30 L 118 52 M260 0 L 252 24 L 262 48', '#3a7fa8', 3, 0.7);
      // narvales lejanos
      const narwhal = (x, y, s, a) => {
        d.fill(`M${x} ${y} C ${x + 20 * s} ${y - 14 * s}, ${x + 60 * s} ${y - 12 * s}, ${x + 76 * s} ${y - 2 * s} L ${x + 90 * s} ${y - 10 * s} L ${x + 86 * s} ${y + 2 * s} L ${x + 92 * s} ${y + 12 * s} L ${x + 76 * s} ${y + 4 * s} C ${x + 56 * s} ${y + 12 * s}, ${x + 18 * s} ${y + 10 * s}, ${x} ${y} Z`, '#0e3456', a);
        d.stroke(`M${x + 2 * s} ${y - 2 * s} L ${x - 34 * s} ${y - 16 * s}`, '#0e3456', 2.5 * s, a);
      };
      narwhal(60, 360, 1, 0.4);
      narwhal(250, 300, 0.7, 0.3);
      narwhal(220, 540, 0.9, 0.28);
      d.fill('M0 730 C 120 714, 270 730, 390 718 V844 H0Z', '#122c44');
      iceRock(d, 40, 744, 70, 30);
      d.fill('M0 786 C 130 772, 260 786, 390 776 V844 H0Z', '#0b1e32');
    },
  },
  orca: {
    water: ['#2e7496', '#1b4c70', '#123452', '#0b223a', '#051322'],
    sun: 0.3,
    rays: 0.6,
    mote: '#e8f4ff',
    decor: (d) => {
      // fiordo: aurora arriba, paredes de roca nevada a los lados y témpanos
      aurora(d, 60, ['#7dffb0', '#7fe0ff']);
      floe(d, 120, 150, 54, 0.9);
      d.fill('M0 120 C 40 140, 70 220, 80 320 C 90 440, 110 560, 96 700 L 0 720 Z', '#14324a');
      d.fill('M0 120 C 30 132, 50 170, 60 220 C 40 200, 20 180, 0 176 Z', '#e4f4ff', 0.55);
      d.fill('M390 180 C 350 200, 320 290, 312 400 C 304 520, 286 620, 300 720 L 390 720 Z', '#14324a');
      d.fill('M390 180 C 360 196, 340 230, 330 280 C 350 254, 370 240, 390 236 Z', '#e4f4ff', 0.55);
      // orcas lejanas
      const orca = (x, y, s, a) => {
        d.fill(`M${x} ${y} C ${x + 20 * s} ${y - 14 * s}, ${x + 60 * s} ${y - 12 * s}, ${x + 76 * s} ${y - 2 * s} L ${x + 90 * s} ${y - 10 * s} L ${x + 86 * s} ${y + 2 * s} L ${x + 92 * s} ${y + 12 * s} L ${x + 76 * s} ${y + 4 * s} C ${x + 56 * s} ${y + 12 * s}, ${x + 18 * s} ${y + 10 * s}, ${x} ${y} Z`, '#061a2c', a);
        d.fill(`M${x + 34 * s} ${y - 10 * s} L ${x + 42 * s} ${y - 34 * s} L ${x + 50 * s} ${y - 9 * s} Z`, '#061a2c', a);
      };
      orca(140, 420, 1, 0.45);
      orca(220, 560, 0.7, 0.35);
      d.fill('M0 716 C 110 700, 260 716, 390 704 V844 H0Z', '#0c2234');
      iceRock(d, 120, 730, 80, 30);
      d.fill('M0 776 C 120 762, 270 776, 390 766 V844 H0Z', '#071624');
    },
  },
};
