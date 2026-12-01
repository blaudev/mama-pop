// Arte de la fosa (pez hacha y pulpo dumbo) y del volcán submarino, la zona más profunda:
// dibujos, fondos de escena y nombres de nivel.
import { EYE } from '../animals.js';

export const THEMES = [
  {
    key: 'hacha',
    name: 'Pez hacha',
    zone: 'Cortina de luces · la fosa',
    accent: '#c9e4ff',
    names: ['Lucecitas', 'Plateado', 'Espejo', 'Brillo azul', 'Linterna', 'Subida', 'Cardumen', 'Medianoche', 'Cortina de luz', 'Gran pez hacha'],
  },
  {
    key: 'dumbo',
    name: 'Pulpo dumbo',
    zone: 'Llanura del abismo · la fosa',
    accent: '#ffb6c8',
    names: ['Orejitas', 'Aleteo', 'Flotar', 'Paraguas', 'Saltito', 'Fondo blando', 'Rosita', 'Planeo', 'Abismo', 'Gran pulpo dumbo'],
  },
  {
    key: 'tubicola',
    name: 'Gusano tubícola',
    zone: 'Jardín de chimeneas · volcán submarino',
    accent: '#ff9a8a',
    names: ['Penacho', 'Tubo blanco', 'Pluma roja', 'Agua tibia', 'Colonia', 'Chimenea', 'Burbujeo', 'Bosque blanco', 'Jardín de humo', 'Gran gusano'],
  },
  {
    key: 'yeti',
    name: 'Cangrejo yeti',
    zone: 'Fuentes termales · volcán submarino',
    accent: '#f4ecdc',
    names: ['Pelusa', 'Patas peludas', 'Bailoteo', 'Fuente tibia', 'Manada', 'Grieta', 'Abrazo', 'Nieve de mar', 'Fuente termal', 'Gran yeti'],
  },
  {
    key: 'gamba',
    name: 'Gamba ciega',
    zone: 'Humo negro · volcán submarino',
    accent: '#ffc09a',
    names: ['Cosquillas', 'Enjambre', 'A tientas', 'Humareda', 'Calorcito', 'Antenas', 'Hilera', 'Columna', 'Fumarola', 'Gran gamba ciega'],
  },
  {
    key: 'caracol',
    name: 'Caracol de escamas',
    zone: 'Rocas de hierro · volcán submarino',
    accent: '#ffd27a',
    names: ['Escamas', 'Concha', 'Hierro', 'Despacito', 'Armadura', 'Espiral', 'Brillo metálico', 'Rocas negras', 'Azufre', 'Gran caracol'],
  },
  {
    key: 'dragon',
    name: 'Pez dragón',
    zone: 'Corazón del volcán · volcán submarino',
    accent: '#d2b8ff',
    names: ['Barbilla', 'Farolito', 'Lava', 'Ascuas', 'Luz roja', 'Magma', 'Erupción', 'Cráter', 'Corazón de fuego', 'Gran pez dragón'],
  },
];

// ── Dibujos (viewBox 200 × 150) ──────────────────────────────────────────

const HACHA = `
  <path d="M150 64 L184 46 C 178 62, 178 78, 186 94 L150 78 Z" fill="#8a9bc9"/>
  <path d="M120 44 C 128 32, 138 30, 146 34 C 142 44, 142 52, 144 60 Z" fill="#8a9bc9"/>
  <path d="M30 66 C 38 40, 96 30, 128 44 C 142 50, 150 58, 154 66 L 154 76 C 140 80, 126 90, 118 114 C 108 138, 62 142, 46 124 C 32 108, 26 84, 30 66 Z" fill="#c3cfe8"/>
  <path d="M30 66 C 38 40, 96 30, 128 44 C 142 50, 150 58, 154 66 C 120 54, 70 52, 30 66 Z" fill="#8a9bc9"/>
  <path d="M46 124 C 64 136, 104 134, 118 114 C 102 124, 66 126, 46 112 Z" fill="#eef3ff"/>
  <path d="M78 74 C 74 92, 80 104, 92 110 C 92 98, 92 86, 96 76 Z" fill="#a9b8de"/>
  <g fill="#7ff0d0">
    <circle cx="54" cy="120" r="3"/><circle cx="65" cy="126" r="3"/><circle cx="77" cy="128" r="3"/><circle cx="89" cy="127" r="3"/><circle cx="100" cy="123" r="3"/><circle cx="110" cy="116" r="3"/>
  </g>
  <g fill="#7ff0d0" opacity="0.3">
    <circle cx="54" cy="120" r="7"/><circle cx="65" cy="126" r="7"/><circle cx="77" cy="128" r="7"/><circle cx="89" cy="127" r="7"/><circle cx="100" cy="123" r="7"/><circle cx="110" cy="116" r="7"/>
  </g>
  <circle cx="58" cy="64" r="15" fill="#fff"/>${EYE(60, 62, 9)}
  <path d="M33 82 Q 40 89 49 84" fill="none" stroke="#4d5c8c" stroke-width="3" stroke-linecap="round"/>
  <circle cx="70" cy="88" r="5" fill="#ffb3c8" opacity="0.7"/>`;

const DUMBO = `
  <ellipse cx="50" cy="50" rx="24" ry="14" transform="rotate(-25 50 50)" fill="#ffb6c8"/>
  <ellipse cx="150" cy="50" rx="24" ry="14" transform="rotate(25 150 50)" fill="#ffb6c8"/>
  <ellipse cx="50" cy="50" rx="13" ry="6" transform="rotate(-25 50 50)" fill="#ff9fb6"/>
  <ellipse cx="150" cy="50" rx="13" ry="6" transform="rotate(25 150 50)" fill="#ff9fb6"/>
  <path d="M58 80 C 50 110, 42 126, 56 134 C 64 138, 70 128, 78 132 C 86 138, 92 130, 100 134 C 108 130, 114 138, 122 132 C 130 128, 136 138, 144 134 C 158 126, 150 110, 142 80 Z" fill="#f58aa6"/>
  <path d="M70 96 L 64 130 M86 100 L 84 132 M100 100 L 100 132 M114 100 L 116 132 M130 96 L 136 130" stroke="#e0708f" stroke-width="2.5" stroke-linecap="round"/>
  <ellipse cx="100" cy="66" rx="46" ry="40" fill="#ffa9be"/>
  <ellipse cx="100" cy="44" rx="26" ry="12" fill="#ffc6d4" opacity="0.8"/>
  <circle cx="72" cy="46" r="3.5" fill="#ff8fab"/><circle cx="128" cy="44" r="4" fill="#ff8fab"/><circle cx="116" cy="34" r="2.5" fill="#ff8fab"/>
  <circle cx="84" cy="70" r="12" fill="#fff"/><circle cx="116" cy="70" r="12" fill="#fff"/>
  ${EYE(85, 71, 7)}${EYE(117, 71, 7)}
  <circle cx="72" cy="86" r="6" fill="#ff7f9e" opacity="0.6"/><circle cx="128" cy="86" r="6" fill="#ff7f9e" opacity="0.6"/>
  <path d="M92 88 Q 100 95 108 88" fill="none" stroke="#a8405e" stroke-width="3" stroke-linecap="round"/>`;

// penacho rojo de plumitas alrededor de un centro
const plume = (cx, cy, r, n, dark, light) => {
  const lobes = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.85).toFixed(1)}" r="${(r * 0.36).toFixed(1)}"/>`;
  }).join('');
  return `<g fill="${dark}">${lobes}</g><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.82}" fill="${light}"/>`;
};

const TUBICOLA = `
  <path d="M28 150 L32 104 C 32 98, 50 98, 50 104 L54 150 Z" fill="#e8e2d0"/>
  <path d="M148 150 L151 116 C 151 110, 167 110, 167 116 L170 150 Z" fill="#e8e2d0"/>
  ${plume(41, 96, 16, 6, '#d8403a', '#ff5a4e')}
  ${plume(159, 108, 13, 6, '#d8403a', '#ff5a4e')}
  <path d="M82 150 L86 86 C 86 78, 114 78, 114 86 L118 150 Z" fill="#f6f2e4"/>
  <path d="M85 100 Q 100 106 115 100 M84 116 Q 100 122 116 116 M83 132 Q 100 138 117 132" fill="none" stroke="#d6ccb2" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M30 118 Q 41 122 52 118 M31 134 Q 41 138 53 134 M150 128 Q 159 131 168 128" fill="none" stroke="#cfc6ae" stroke-width="2" stroke-linecap="round"/>
  ${plume(100, 58, 36, 9, '#d8403a', '#ff5a4e')}
  <ellipse cx="100" cy="44" rx="20" ry="8" fill="#ff8a7e" opacity="0.7"/>
  <circle cx="87" cy="58" r="10" fill="#fff"/><circle cx="113" cy="58" r="10" fill="#fff"/>
  ${EYE(88, 59, 6)}${EYE(114, 59, 6)}
  <circle cx="76" cy="72" r="5" fill="#ff9e94"/><circle cx="124" cy="72" r="5" fill="#ff9e94"/>
  <path d="M92 74 Q 100 81 108 74" fill="none" stroke="#8e1f1a" stroke-width="3" stroke-linecap="round"/>`;

// pelusa: bolitas a lo largo de un tramo
const fuzz = (x1, y1, x2, y2, n, r, color) =>
  `<g fill="${color}">${Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const off = (i % 2 ? 1 : -1) * r * 0.45;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    return `<circle cx="${(x1 + (x2 - x1) * t + nx * off).toFixed(1)}" cy="${(y1 + (y2 - y1) * t + ny * off).toFixed(1)}" r="${r}"/>`;
  }).join('')}</g>`;

const bodyFuzz = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  return `<circle cx="${(100 + Math.cos(a) * 46).toFixed(1)}" cy="${(96 + Math.sin(a) * 31).toFixed(1)}" r="7"/>`;
}).join('');

const YETI = `
  <g stroke="#e3d8c2" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M66 104 L42 118 L34 140"/><path d="M72 114 L54 132 L50 148"/>
    <path d="M134 104 L158 118 L166 140"/><path d="M128 114 L146 132 L150 148"/>
  </g>
  ${fuzz(74, 86, 36, 56, 7, 8, '#f6efe2')}
  ${fuzz(126, 86, 164, 56, 7, 8, '#f6efe2')}
  <path d="M38 58 C 16 60, 10 32, 26 24 L 32 38 L 40 28 C 50 38, 50 54, 38 58 Z" fill="#fff6e8" stroke="#e3d8c2" stroke-width="3" stroke-linejoin="round"/>
  <path d="M162 58 C 184 60, 190 32, 174 24 L 168 38 L 160 28 C 150 38, 150 54, 162 58 Z" fill="#fff6e8" stroke="#e3d8c2" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 66 l-6 6 M58 74 l-6 6 M150 66 l6 6 M142 74 l6 6" stroke="#e3d8c2" stroke-width="2" stroke-linecap="round"/>
  <path d="M92 68 C 88 56, 80 50, 72 48 M108 68 C 112 56, 120 50, 128 48" fill="none" stroke="#e3d8c2" stroke-width="3" stroke-linecap="round"/>
  <g fill="#f6efe2">${bodyFuzz}</g>
  <ellipse cx="100" cy="96" rx="46" ry="31" fill="#fbf6ec"/>
  <ellipse cx="100" cy="86" rx="30" ry="12" fill="#ffffff" opacity="0.8"/>
  <circle cx="86" cy="88" r="10" fill="#fff"/><circle cx="114" cy="88" r="10" fill="#fff"/>
  ${EYE(87, 89, 6)}${EYE(115, 89, 6)}
  <circle cx="72" cy="102" r="6" fill="#ffc2b4"/><circle cx="128" cy="102" r="6" fill="#ffc2b4"/>
  <path d="M91 104 Q 100 112 109 104" fill="none" stroke="#9a7f62" stroke-width="3" stroke-linecap="round"/>`;

const GAMBA = `
  <path d="M34 66 C 10 50, 8 22, 28 8 M40 62 C 32 40, 46 20, 68 14" fill="none" stroke="#f08b66" stroke-width="2.5" stroke-linecap="round"/>
  <g stroke="#f08b66" stroke-width="3.5" stroke-linecap="round">
    <path d="M62 94 l-4 14 M76 94 l-3 15 M90 92 l-2 15 M104 91 l0 14 M118 92 l2 12"/>
  </g>
  <path d="M150 104 C 160 116, 176 120, 186 114 C 186 130, 170 142, 154 138 C 150 128, 146 116, 150 104 Z" fill="#f08b66"/>
  <path d="M154 112 L 172 128 M152 118 L 160 136" stroke="#ffb894" stroke-width="2" stroke-linecap="round"/>
  <path d="M28 76 C 32 56, 70 46, 110 50 C 142 53, 164 68, 166 92 C 167 104, 160 112, 152 114 L 146 102 C 140 94, 120 90, 100 91 C 72 93, 40 96, 28 76 Z" fill="#ffb894"/>
  <path d="M30 70 C 36 54, 70 46, 104 50 C 70 54, 44 62, 30 70 Z" fill="#ffd2b8"/>
  <path d="M28 72 L 10 70 L 28 78" fill="#f08b66"/>
  <path d="M86 50 C 84 64, 86 80, 90 92 M106 51 C 106 66, 108 80, 112 91 M126 55 C 128 68, 132 82, 136 93 M144 62 C 148 74, 150 86, 152 98" fill="none" stroke="#f08b66" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M44 66 Q 51 58 58 66" fill="none" stroke="#5a2a1a" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="58" cy="78" r="6" fill="#ff8f8f" opacity="0.6"/>
  <path d="M34 82 Q 40 87 47 83" fill="none" stroke="#8a3e26" stroke-width="2.5" stroke-linecap="round"/>`;

const scales = Array.from({ length: 9 }, (_, i) => {
  const x = 64 + i * 12;
  return `<path d="M${x} 130 a 6.5 7 0 0 1 13 0 Z"/><path d="M${x + 6} 120 a 6.5 7 0 0 1 13 0 Z"/>`;
}).join('');

const CARACOL = `
  <path d="M30 118 C 30 104, 46 98, 64 100 L 150 102 C 170 104, 182 114, 182 122 C 182 130, 166 132, 146 132 L 44 132 C 34 132, 30 126, 30 118 Z" fill="#3d3f52"/>
  <g fill="#26283a" stroke="#8a90b0" stroke-width="1.5">${scales}</g>
  <circle cx="118" cy="68" r="42" fill="#4b5068"/>
  <path d="M118 68 m -4 0 a 4 4 0 0 1 8 0 a 9 9 0 0 1 -18 0 a 15 15 0 0 1 30 0 a 22 22 0 0 1 -44 0 a 30 30 0 0 1 60 0" fill="none" stroke="#9aa2c6" stroke-width="4" stroke-linecap="round"/>
  <path d="M90 42 C 100 30, 120 28, 134 34" fill="none" stroke="#d4dbf5" stroke-width="5" stroke-linecap="round" opacity="0.6"/>
  <circle cx="140" cy="94" r="3" fill="#ffd27a"/><circle cx="152" cy="56" r="2.5" fill="#ffd27a"/><circle cx="96" cy="92" r="2" fill="#ffd27a"/>
  <path d="M38 92 C 32 80, 26 70, 24 62 M54 88 C 56 76, 58 66, 60 58" fill="none" stroke="#f08a72" stroke-width="6" stroke-linecap="round"/>
  <circle cx="24" cy="61" r="4" fill="#ffa892"/><circle cx="60" cy="57" r="4" fill="#ffa892"/>
  <ellipse cx="46" cy="106" rx="26" ry="20" fill="#f59a82"/>
  <circle cx="38" cy="102" r="8" fill="#fff"/><circle cx="56" cy="101" r="8" fill="#fff"/>
  ${EYE(38, 103, 5)}${EYE(56, 102, 5)}
  <circle cx="30" cy="114" r="4" fill="#ff7f7f" opacity="0.5"/>
  <path d="M40 115 Q 47 120 54 114" fill="none" stroke="#9a3a2a" stroke-width="2.5" stroke-linecap="round"/>`;

const DRAGON = `
  <path d="M34 92 C 38 108, 28 118, 40 128" fill="none" stroke="#8d92e0" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="41" cy="131" r="14" fill="#ff8fb8" opacity="0.3"/>
  <circle cx="41" cy="131" r="6" fill="#ffb3cf"/>
  <path d="M170 72 L 194 56 C 188 70, 188 84, 194 98 L 170 84 Z" fill="#4a4ea6"/>
  <path d="M136 66 C 146 50, 158 52, 166 68 Z M136 88 C 146 104, 158 102, 166 84 Z" fill="#4a4ea6"/>
  <path d="M16 74 C 22 54, 60 52, 100 60 C 136 66, 158 70, 174 74 L 174 82 C 150 86, 124 92, 92 95 C 56 98, 22 94, 16 74 Z" fill="#5f63c4"/>
  <path d="M22 86 C 50 96, 100 94, 150 84 C 110 86, 60 88, 22 86 Z" fill="#8a8ee0"/>
  <g fill="#ff9ad5"><circle cx="66" cy="92" r="2.5"/><circle cx="80" cy="92" r="2.5"/><circle cx="94" cy="91" r="2.5"/><circle cx="108" cy="89" r="2.5"/><circle cx="122" cy="87" r="2.5"/><circle cx="136" cy="85" r="2.5"/><circle cx="150" cy="83" r="2.5"/></g>
  <ellipse cx="60" cy="74" rx="6" ry="4" fill="#ff7a8a"/>
  <circle cx="38" cy="70" r="13" fill="#fff"/>${EYE(39, 70, 8)}
  <path d="M18 82 Q 26 88 36 84" fill="none" stroke="#2a2d6a" stroke-width="3" stroke-linecap="round"/>`;

export const ART = {
  hacha: { facing: 'left', svg: HACHA, water: '#0e1539', bg: 'linear-gradient(180deg, #18224f 0%, #0e1539 40%, #070b25 75%, #030411 100%)' },
  dumbo: { facing: 'front', svg: DUMBO, water: '#110f36', bg: 'linear-gradient(180deg, #1c1a4e 0%, #110f36 40%, #090824 75%, #040310 100%)' },
  tubicola: { facing: 'front', svg: TUBICOLA, water: '#140d2a', bg: 'linear-gradient(180deg, #1d1438 0%, #140d2a 40%, #2a0f1a 75%, #5a1e0c 100%)' },
  yeti: { facing: 'front', svg: YETI, water: '#130c26', bg: 'linear-gradient(180deg, #1b1234 0%, #130c26 40%, #2c1018 75%, #60200c 100%)' },
  gamba: { facing: 'left', svg: GAMBA, water: '#120a22', bg: 'linear-gradient(180deg, #1a1030 0%, #120a22 40%, #2e0f16 75%, #66220c 100%)' },
  caracol: { facing: 'left', svg: CARACOL, water: '#110920', bg: 'linear-gradient(180deg, #19102e 0%, #110920 40%, #301014 75%, #6c240a 100%)' },
  dragon: { facing: 'left', svg: DRAGON, water: '#10071c', bg: 'linear-gradient(180deg, #1a0d2c 0%, #10071c 40%, #3a1010 75%, #7a2a0a 100%)' },
};

// ── Escenas (390 × 844) ──────────────────────────────────────────────────

const circle = (x, y, r) => `M${x - r} ${y} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`;

// lucecita de un animal que brilla a lo lejos
const light = (d, x, y, c, s = 1) => {
  d.fill(circle(x, y, 10 * s), c, 0.12);
  d.fill(circle(x, y, 2.5 * s), c, 0.7);
};

// resplandor cálido de lava
const glow = (d, x, y, r, a) => {
  const gr = d.g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,140,50,${a})`);
  gr.addColorStop(0.5, `rgba(255,90,30,${a * 0.4})`);
  gr.addColorStop(1, 'rgba(255,70,20,0)');
  d.fill(circle(x, y, r), gr);
};

// chimenea hidrotermal con su boca encendida
const chimney = (d, x, base, w, h, color = '#1a1016') => {
  const top = base - h;
  d.fill(`M${x - w} ${base} C ${x - w * 0.8} ${base - h * 0.5}, ${x - w * 0.5} ${top + h * 0.2}, ${x - w * 0.42} ${top} L ${x + w * 0.42} ${top} C ${x + w * 0.5} ${top + h * 0.2}, ${x + w * 0.8} ${base - h * 0.5}, ${x + w} ${base} Z`, color);
  d.fill(`M${x - w * 0.7} ${base - h * 0.35} h ${w * 0.3} v 6 h ${-w * 0.3} Z M${x + w * 0.25} ${base - h * 0.6} h ${w * 0.3} v 5 h ${-w * 0.3} Z`, '#2a1a20');
  d.stroke(`M${x - w * 0.38} ${top + 1} L ${x + w * 0.38} ${top + 1}`, '#ff8a3a', 3, 0.9);
  glow(d, x, top, w * 1.4, 0.35);
};

// humo negro que sube de una chimenea
const smoke = (d, x, y, s, a = 0.55) => {
  for (let k = 0; k < 7; k++) {
    const cx = x + Math.sin(k * 1.3) * 7 * s + k * 5 * s;
    const cy = y - k * 30 * s;
    d.fill(circle(cx, cy, (10 + k * 5) * s), '#2c2434', a * (1 - k * 0.11));
  }
};

// grietas de lava en el suelo
const crack = (d, path) => {
  d.stroke(path, '#ff6a20', 8, 0.2);
  d.stroke(path, '#ffa040', 2.5, 0.9);
};

export const SCENES = {
  hacha: {
    water: ['#18224f', '#0e1539', '#080c28', '#040617', '#01020a'],
    sun: 0.05,
    rays: 0.15,
    mote: '#c9e4ff',
    decor: (d) => {
      // cortina de luces: cardúmenes lejanos de pececillos que brillan en fila
      for (const [x0, y0, n] of [[40, 260, 6], [230, 330, 5], [90, 470, 7], [260, 560, 5]]) {
        for (let i = 0; i < n; i++) light(d, x0 + i * 16, y0 + Math.sin(i) * 6, '#7ff0d0', 0.6);
      }
      light(d, 330, 200, '#b48cff');
      light(d, 50, 620, '#fff6a8');
      d.fill('M0 640 C 40 610, 80 630, 100 690 L 110 844 L 0 844 Z', '#05071a');
      d.fill('M390 600 C 350 580, 320 620, 300 690 L 290 844 L 390 844 Z', '#05071a');
      d.fill('M0 720 C 110 704, 260 722, 390 710 V844 H0Z', '#030414');
    },
  },
  dumbo: {
    water: ['#1c1a4e', '#110f36', '#090824', '#040314', '#010108'],
    sun: 0.04,
    rays: 0.1,
    mote: '#ffd6e2',
    decor: (d) => {
      // llanura del abismo: fondo blando de cieno, piedrecitas y lucecitas rosas
      for (const [x, y, c] of [[70, 280, '#ff9fd0'], [310, 330, '#7ff0d0'], [200, 450, '#ff9fd0'], [60, 560, '#b48cff'], [330, 520, '#ff9fd0']]) light(d, x, y, c);
      d.fill('M0 690 C 90 676, 200 692, 290 684 S 370 680, 390 686 V844 H0Z', '#0d0b26');
      d.fill('M0 740 C 120 728, 260 744, 390 732 V844 H0Z', '#080616');
      for (const [x, y, r] of [[60, 716, 10], [140, 706, 6], [250, 722, 9], [330, 712, 7]]) d.fill(`M${x - r} ${y} C ${x - r} ${y - r}, ${x + r} ${y - r}, ${x + r} ${y} Z`, '#1a1840');
      d.stroke('M90 760 c 6 -10, 14 -10, 20 0 M280 776 c 6 -10, 14 -10, 20 0', '#3a2f6a', 2, 0.6);
    },
  },
  tubicola: {
    water: ['#1d1438', '#140d2a', '#120a1e', '#2a0f18', '#5a1e0c'],
    sun: 0.03,
    rays: 0.08,
    mote: '#ffb070',
    decor: (d) => {
      // jardín de chimeneas: humo negro, matas de gusanos de penacho rojo
      smoke(d, 300, 540, 1.1);
      smoke(d, 80, 590, 0.8);
      chimney(d, 300, 720, 30, 150);
      chimney(d, 80, 724, 22, 110);
      glow(d, 195, 844, 260, 0.5);
      d.fill('M0 700 C 80 686, 160 704, 230 696 S 340 684, 390 694 V844 H0Z', '#1e1018');
      const worm = (x, y, h) => {
        d.stroke(`M${x} ${y} L ${x} ${y - h}`, '#efe8d6', 6);
        d.fill(circle(x, y - h - 4, 7), '#ff5a4e');
      };
      for (const [x, h] of [[150, 40], [162, 56], [174, 34], [186, 48], [230, 38], [242, 52], [20, 30], [32, 44], [360, 40], [372, 30]]) worm(x, 716, h);
      d.fill('M0 750 C 120 736, 260 752, 390 740 V844 H0Z', '#140a10');
      crack(d, 'M40 790 L 90 780 L 120 796 L 170 788');
      crack(d, 'M240 800 L 290 786 L 340 796');
    },
  },
  yeti: {
    water: ['#1b1234', '#130c26', '#120a1c', '#2c1018', '#60200c'],
    sun: 0.03,
    rays: 0.08,
    mote: '#ffc890',
    decor: (d) => {
      // fuentes termales: rocas en grada con agua caliente que tiembla y cangrejitos blancos
      glow(d, 195, 844, 280, 0.5);
      smoke(d, 200, 560, 0.9, 0.45);
      chimney(d, 200, 700, 26, 120);
      d.fill('M0 620 C 40 600, 80 620, 100 680 L 110 844 L 0 844 Z', '#170c16');
      d.fill('M390 640 C 350 620, 320 650, 300 700 L 290 844 L 390 844 Z', '#170c16');
      d.stroke('M150 560 c 6 -10, -6 -20, 0 -30 M250 540 c 6 -10, -6 -20, 0 -30', '#ffb070', 2, 0.25);
      d.fill('M0 704 C 100 690, 260 708, 390 696 V844 H0Z', '#1e1018');
      for (const [x, y] of [[60, 690], [130, 712], [270, 708], [340, 690], [200, 724]]) {
        d.fill(`M${x - 8} ${y} C ${x - 8} ${y - 9}, ${x + 8} ${y - 9}, ${x + 8} ${y} Z`, '#efe6d6', 0.8);
        d.stroke(`M${x - 6} ${y - 4} l -6 -6 M${x + 6} ${y - 4} l 6 -6`, '#efe6d6', 2.5, 0.8);
      }
      d.fill('M0 760 C 110 748, 260 762, 390 750 V844 H0Z', '#140a10');
      crack(d, 'M60 800 L 110 788 L 150 804');
      crack(d, 'M230 790 L 280 804 L 330 790 L 370 800');
    },
  },
  gamba: {
    water: ['#1a1030', '#120a22', '#140a1a', '#2e0f16', '#66220c'],
    sun: 0.02,
    rays: 0.06,
    mote: '#ffa060',
    decor: (d) => {
      // humo negro: chimeneas altas, columnas de humo y gambitas alrededor
      smoke(d, 110, 470, 1.3, 0.6);
      smoke(d, 290, 520, 1, 0.5);
      chimney(d, 110, 720, 34, 210);
      chimney(d, 290, 720, 26, 160);
      glow(d, 195, 844, 280, 0.55);
      for (const [x, y] of [[150, 600], [168, 630], [70, 640], [250, 650], [330, 610], [140, 680]]) {
        d.fill(`M${x - 7} ${y} C ${x - 4} ${y - 5}, ${x + 6} ${y - 5}, ${x + 8} ${y + 2} L ${x + 4} ${y + 3} C ${x} ${y + 1}, ${x - 4} ${y + 2}, ${x - 7} ${y} Z`, '#ffb894', 0.7);
      }
      d.fill('M0 704 C 100 692, 250 710, 390 698 V844 H0Z', '#1e1018');
      d.fill('M0 760 C 120 746, 260 762, 390 750 V844 H0Z', '#140a10');
      crack(d, 'M30 796 L 80 784 L 130 798 L 180 786');
      crack(d, 'M250 806 L 300 792 L 360 802');
    },
  },
  caracol: {
    water: ['#19102e', '#110920', '#140918', '#301014', '#6c240a'],
    sun: 0.02,
    rays: 0.05,
    mote: '#ffb060',
    decor: (d) => {
      // rocas de hierro: piedras negras con brillo metálico y vetas doradas de azufre
      glow(d, 195, 844, 300, 0.55);
      smoke(d, 330, 560, 0.9, 0.5);
      chimney(d, 330, 716, 24, 130);
      const rock = (x, y, w, h) => {
        d.fill(`M${x - w} ${y} C ${x - w} ${y - h}, ${x - w * 0.3} ${y - h * 1.2}, ${x + w * 0.2} ${y - h} C ${x + w} ${y - h * 0.9}, ${x + w} ${y - h * 0.3}, ${x + w} ${y} Z`, '#1c1622');
        d.stroke(`M${x - w * 0.6} ${y - h * 0.8} C ${x - w * 0.2} ${y - h * 1.05}, ${x + w * 0.2} ${y - h * 1}, ${x + w * 0.5} ${y - h * 0.8}`, '#6a7090', 2, 0.5);
      };
      rock(60, 712, 50, 60);
      rock(190, 720, 40, 40);
      rock(260, 716, 28, 30);
      d.fill('M0 706 C 100 694, 250 712, 390 700 V844 H0Z', '#1e1018');
      for (const [x, y] of [[40, 730], [120, 740], [210, 734], [300, 744], [360, 728]]) d.fill(circle(x, y, 3), '#ffd27a', 0.6);
      d.fill('M0 762 C 120 748, 260 764, 390 752 V844 H0Z', '#140a10');
      crack(d, 'M50 800 L 100 788 L 140 802 L 190 790');
      crack(d, 'M240 796 L 290 808 L 340 794');
    },
  },
  dragon: {
    water: ['#1a0d2c', '#10071c', '#1a0a18', '#3a1010', '#7a2a0a'],
    sun: 0.02,
    rays: 0.05,
    mote: '#ff9a50',
    decor: (d) => {
      // corazón del volcán: cráter con lava, ríos de fuego y chispas rojas que brillan
      for (const [x, y] of [[80, 300], [300, 260], [200, 420], [340, 480], [50, 500]]) light(d, x, y, '#ff8fb8');
      smoke(d, 60, 540, 1, 0.5);
      smoke(d, 340, 520, 1, 0.5);
      chimney(d, 60, 710, 26, 140);
      chimney(d, 340, 704, 28, 150);
      glow(d, 195, 720, 220, 0.6);
      d.fill('M0 700 C 70 690, 120 640, 160 660 L 230 660 C 270 640, 320 690, 390 700 V844 H0Z', '#24101a');
      d.fill('M160 664 C 180 680, 210 680, 230 664 Z', '#ff8a3a');
      d.fill(circle(195, 668, 30), '#ffb060', 0.25);
      d.fill('M0 760 C 120 746, 260 762, 390 750 V844 H0Z', '#160a10');
      crack(d, 'M195 676 L 180 720 L 196 760 L 170 810');
      crack(d, 'M195 676 L 230 726 L 260 770 L 300 800');
      crack(d, 'M40 790 L 90 782 L 130 796');
    },
  },
};
