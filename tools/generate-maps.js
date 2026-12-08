// Genera los mapas de todas las temáticas y los escribe en src/maps.js. Cada mapa cumple lo que exige test/levels.test.js
// (simétrico, todo enganchado al techo, grupos pequeños, algún racimo que cae
// de un disparo) y el bot lo gana; su límite de disparos sale del bot.
//
//   node tools/generate-maps.js
//
// Es determinista (semillas fijas): volver a ejecutarlo da los mismos mapas.
// Los 10 niveles de cada temática siguen LEVEL_PLAN: colores, perlas sin
// pareja, tamaño y burbujas especiales de cada nivel. Entre temáticas la
// dificultad sube con `d` (de `from` a `to`): mapas más largos, grupos más
// pequeños y menos margen de disparos.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createGrid, findFloating, findCluster, colorsOnBoard, neighbors, isColor, colorsOf, bicolorValue } from '../src/logic.js';
import {
  BOARD,
  COLOR_KEYS,
  SHELL_KEYS,
  BICOLOR_KEYS,
  BICOLOR_PAIRS,
  STAR_KEYS,
  URCHIN_KEY,
  CHAMELEON_KEYS,
  JELLY_KEYS,
  ANCHOR_KEY,
  PLUS_KEY,
  MINUS_KEY,
  GHOST_KEY,
  STONE_KEY,
  CORAL_KEYS,
  PUFFER_KEYS,
  LOCK_KEYS,
  KEY_KEYS,
  QUEEN_KEYS,
  THEMES,
  parseMap,
  bubbleCount,
  REEF_SHAPES,
} from '../src/levels.js';
import { GENERATED_MAPS } from '../src/maps.js';
import { playLevel, mulberry32 } from './bot.js';

const COLS = BOARD.cols;
const SEEDS = 8; // partidas del bot por mapa para fijar el límite

/**
 * El plan de cada temática, nivel a nivel. Es la tabla que manda:
 *
 * - `colors`: colores distintos (hay 6).
 * - `lonely`: parte de las perlas sin pareja (sin ninguna vecina de su color)
 *   que se busca; las sueltas piden dos disparos para explotar.
 * - `size`: cuántas burbujas, como múltiplo de las de un mapa normal de su
 *   dificultad (baseBubbles: 150 en la Tortuga, unas 290 al final).
 * - `specials`: parte de las burbujas que son especiales del mapa (0: ninguna).
 * - `kinds`: cuántos tipos de especiales distintos se mezclan (ver specialKinds).
 *
 * Del 5.º al 8.º van a medio camino entre el 4.º y el 9.º. Lo comprueba
 * test/levels.test.js.
 */
export const LEVEL_PLAN = [
  { colors: 2, lonely: 0.04, size: 0.45, specials: 0, kinds: 0 }, //    1: dos colores, corto y sencillo
  { colors: 3, lonely: 0.03, size: 0.55, specials: 0, kinds: 0 }, //    2: tres colores, casi todas con pareja
  { colors: 3, lonely: 0.12, size: 0.6, specials: 0.06, kinds: 1 }, //  3: tres colores con menos parejas; estrena especiales
  { colors: 3, lonely: 0.12, size: 1.2, specials: 0.07, kinds: 1 }, //  4: como el 3, pero el doble de burbujas
  { colors: 4, lonely: 0.13, size: 1.26, specials: 0.08, kinds: 1 }, // 5
  { colors: 4, lonely: 0.14, size: 1.32, specials: 0.09, kinds: 1 }, // 6
  { colors: 4, lonely: 0.16, size: 1.38, specials: 0.11, kinds: 2 }, // 7: empiezan las mezclas
  { colors: 5, lonely: 0.17, size: 1.44, specials: 0.12, kinds: 2 }, // 8
  { colors: 5, lonely: 0.18, size: 1.5, specials: 0.14, kinds: 3 }, //   9: los colores menos uno y bastantes burbujas
  { colors: 6, lonely: 0.25, size: 1.7, specials: 0.16, kinds: 4 }, //  10: los 6 colores, largo y con bastantes sueltas
];

/** Cuánto se puede apartar un mapa de su `lonely` (en test/levels.test.js, un poco más). */
export const LONELY_TOLERANCE = 0.03;

/** Mapa más corto que se genera (filas). */
export const MIN_ROWS = 10;

/** Burbujas de un mapa de tamaño 1 con dificultad `d`: más cuanto más difícil (hasta 1.15). */
export const baseBubbles = (d) => Math.round(150 + 120 * Math.min(Math.max(d, 0), 1.15));

/** Burbujas que pide el plan para el nivel `k` (0…9) con dificultad `d`. */
export const targetBubbles = (k, d) => Math.round(LEVEL_PLAN[k].size * baseBubbles(d));

/**
 * Tipos de burbujas especiales del mapa y su letra (o letras) en los mapas.
 * Las tres primeras salen desde la primera temática; las demás, desde el
 * animal que las estrena (NEW_IN_THEME). El candado va con su llave: las letras de las
 * dos cuentan como el tipo `lock`.
 */
export const SPECIAL_KEYS = {
  anchor: ANCHOR_KEY,
  shell: SHELL_KEYS,
  bicolor: BICOLOR_KEYS,
  star: STAR_KEYS,
  urchin: URCHIN_KEY,
  chameleon: CHAMELEON_KEYS,
  jelly: JELLY_KEYS,
  plus: PLUS_KEY,
  minus: MINUS_KEY,
  ghost: GHOST_KEY,
  stone: STONE_KEY,
  coral: CORAL_KEYS,
  puffer: PUFFER_KEYS,
  lock: LOCK_KEYS + KEY_KEYS,
  queen: QUEEN_KEYS,
};

/** Tipo de especial de una letra de mapa, o null si es una perla normal o un hueco. */
export const specialKindOf = (ch) => Object.keys(SPECIAL_KEYS).find((kind) => SPECIAL_KEYS[kind].includes(ch)) ?? null;

/**
 * La burbuja especial que estrena cada animal (por su clave en THEMES), del
 * 2.º al 13.º: una por animal, de las más fáciles a las más difíciles, para
 * que desde el principio se vea algo nuevo a menudo. La +1 y la estrella
 * ayudan; la medusa y la piedra cambian lo que hay que romper; el erizo, la
 * transparente y el pez globo cambian cómo se apunta; el camaleón y la −1
 * piden atención; el coral castiga; el candado pide ir antes a por la llave y
 * la reina, guardarla para el mejor momento. Algunas van con su animal (la
 * medusa, el pez globo).
 */
export const NEW_IN_THEME = {
  pulpo: 'plus',
  caballito: 'star',
  medusa: 'jelly',
  ballena: 'stone',
  payaso: 'urchin',
  cangrejo: 'ghost',
  globo: 'puffer',
  loro: 'chameleon',
  angel: 'minus',
  cocodrilo: 'coral',
  manati: 'lock',
  arquero: 'queen',
};

/**
 * Tipos de especiales que puede llevar una temática: anclas, de dos golpes y
 * bicolores, más las que han estrenado ella y las anteriores. La que estrena
 * ella va la primera.
 */
export function specialsPool(themeKey) {
  const t = THEMES.findIndex((theme) => theme.key === themeKey);
  if (t === -1) throw new Error(`No existe la temática ${themeKey}`);
  const debuts = THEMES.slice(0, t + 1).map((theme) => NEW_IN_THEME[theme.key]).filter(Boolean);
  const pool = ['anchor', 'shell', 'bicolor', ...debuts];
  const fresh = freshIn(themeKey);
  return [...fresh, ...pool.filter((kind) => !fresh.includes(kind))];
}

/** Lo que estrena la temática: su especial nueva, o nada. */
const freshIn = (themeKey) => (NEW_IN_THEME[themeKey] ? [NEW_IN_THEME[themeKey]] : []);

/**
 * Tipos de especiales del nivel `k` (0…9) de una temática. Los primeros
 * niveles con especiales llevan un solo tipo, que va rotando entre los de la
 * temática; los últimos mezclan varios (`kinds` del plan). La rotación empieza
 * en un sitio distinto en cada temática (por su orden); en la zona que estrena
 * alguna, empieza por las que estrena y sigue con las demás, también desde un
 * sitio distinto en cada temática.
 */
export function specialKinds(themeKey, k) {
  const { kinds } = LEVEL_PLAN[k];
  if (!kinds) return [];
  const pool = specialsPool(themeKey);
  const t = THEMES.findIndex((theme) => theme.key === themeKey);
  const fresh = freshIn(themeKey);
  const rest = pool.slice(fresh.length);
  const shift = rest.length ? t % rest.length : 0;
  const order = [...fresh, ...rest.slice(shift), ...rest.slice(0, shift)];
  const first = LEVEL_PLAN.findIndex((p) => p.kinds > 0);
  // cada nivel sigue la rotación donde la dejó el anterior
  const used = LEVEL_PLAN.slice(first, k).reduce((n, p) => n + Math.min(p.kinds, order.length), 0);
  return Array.from({ length: Math.min(kinds, order.length) }, (_, i) => order[(used + i) % order.length]);
}

/**
 * Lo que vale cada pareja de especiales al repartir las del plan: las que
 * ayudan mucho (el ancla y la medusa rompen una línea entera; la estrella
 * devuelve 3 disparos; la reina explota todo un color de la pantalla; el pez
 * globo rompe lo que tiene alrededor; la +1 devuelve un disparo) cuentan más,
 * para que salgan menos y no regalen el nivel. Las que estorban o no ayudan
 * (−1, piedra, coral, transparente, candado…), 1.
 */
export const SPECIAL_WEIGHT = { anchor: 3, star: 3, queen: 3, jelly: 2, puffer: 2, plus: 2 };

/**
 * Cuántas parejas (simétricas) de cada tipo de especial lleva el nivel `k`
 * de una temática con dificultad `d`: las del plan (`specials` de las burbujas
 * que pide, no de las que salen, así que nunca bajan de un nivel al
 * siguiente), a partes iguales entre sus tipos y divididas por su peso
 * (SPECIAL_WEIGHT); al menos una de cada.
 */
export function specialsPlan(themeKey, k, d) {
  const kinds = specialKinds(themeKey, k);
  if (!kinds.length) return {};
  const share = (LEVEL_PLAN[k].specials * targetBubbles(k, d)) / 2 / kinds.length;
  return Object.fromEntries(kinds.map((kind) => [kind, Math.max(1, Math.round(share / (SPECIAL_WEIGHT[kind] ?? 1)))]));
}

/**
 * Temáticas: `from`/`to` (0…1) dicen cuánto sube la dificultad en toda la
 * temática. El Pulpo conserva las formas de sus mapas hechos a mano (en
 * src/levels.js), recortadas o repetidas hasta las burbujas del plan, y se
 * vuelven a pintar con los colores que tocan.
 */
const GENERATED_THEMES = [
  { key: 'tortuga', from: 0.0, to: 0.35, seed: 101 },
  { key: 'pulpo', from: 0.2, to: 0.5, seed: 202, masks: REEF_SHAPES.map(maskOf) },
  { key: 'caballito', from: 0.35, to: 0.65, seed: 303 },
  { key: 'medusa', from: 0.5, to: 0.82, seed: 404 },
  { key: 'ballena', from: 0.65, to: 1.0, seed: 505 },
  // Los nuevos siguen subiendo poco a poco, hasta pasar algo del máximo de la Ballena.
  { key: 'payaso', from: 0.55, to: 0.85, seed: 606 },
  { key: 'cangrejo', from: 0.6, to: 0.9, seed: 707 },
  { key: 'globo', from: 0.65, to: 0.95, seed: 808 },
  { key: 'delfin', from: 0.7, to: 1.0, seed: 909 },
  { key: 'manta', from: 0.75, to: 1.05, seed: 1010 },
  { key: 'tiburon', from: 0.8, to: 1.1, seed: 1111 },
  { key: 'rape', from: 0.85, to: 1.15, seed: 1212 },
  { key: 'loro', from: 0.67, to: 0.97, seed: 1313 },
  { key: 'angel', from: 0.7, to: 1.0, seed: 1414 },
  { key: 'cocodrilo', from: 0.72, to: 1.02, seed: 1515 },
  { key: 'manati', from: 0.74, to: 1.04, seed: 1616 },
  { key: 'arquero', from: 0.76, to: 1.06, seed: 1717 },
  { key: 'fango', from: 0.78, to: 1.08, seed: 1818 },
  { key: 'caracola', from: 0.8, to: 1.1, seed: 1919 },
  { key: 'nutria', from: 0.82, to: 1.12, seed: 2021 },
  { key: 'pezluna', from: 0.84, to: 1.14, seed: 2121 },
  { key: 'langosta', from: 0.86, to: 1.16, seed: 2222 },
  { key: 'morena', from: 0.88, to: 1.18, seed: 2323 },
  { key: 'leonmarino', from: 0.9, to: 1.2, seed: 2424 },
  { key: 'espada', from: 0.92, to: 1.22, seed: 2525 },
  { key: 'volador', from: 0.94, to: 1.24, seed: 2626 },
  { key: 'pinguino', from: 0.95, to: 1.25, seed: 2727 },
  { key: 'foca', from: 0.97, to: 1.27, seed: 2828 },
  { key: 'morsa', from: 0.99, to: 1.29, seed: 2929 },
  { key: 'narval', from: 1.01, to: 1.31, seed: 3030 },
  { key: 'orca', from: 1.03, to: 1.33, seed: 3131 },
  { key: 'calamar', from: 1.05, to: 1.35, seed: 3232 },
  { key: 'vibora', from: 1.07, to: 1.37, seed: 3333 },
  { key: 'hacha', from: 1.09, to: 1.39, seed: 3434 },
  { key: 'dumbo', from: 1.11, to: 1.41, seed: 3536 },
  { key: 'tubicola', from: 1.13, to: 1.43, seed: 3636 },
  { key: 'yeti', from: 1.15, to: 1.45, seed: 3737 },
  { key: 'gamba', from: 1.17, to: 1.47, seed: 3841 },
  { key: 'caracol', from: 1.19, to: 1.49, seed: 3939 },
  { key: 'dragon', from: 1.22, to: 1.52, seed: 4040 },
];

const mirrorCol = (r, c) => (r % 2 ? 8 - c : 9 - c);
const width = (r) => (r % 2 ? 9 : 10);

/** Forma del mapa (qué casillas tienen burbuja), simétrica. */
function makeMask(rows, rand, d) {
  const style = ['torres', 'cuevas', 'panal', 'rombos'][Math.floor(rand() * 4)];
  const pillars = new Set([0, 1, 2, 3, 4].filter(() => rand() < 0.5));
  if (pillars.size < 2) pillars.add(1).add(3);
  const barEvery = 6 + Math.floor(rand() * 4);
  const holeRate = 0.12 + 0.12 * rand();
  const mask = [];
  for (let r = 0; r < rows; r++) {
    const row = Array(COLS).fill(false);
    for (let c = 0; c < Math.ceil(width(r) / 2); c++) {
      let on;
      if (r < 2) on = true;
      else if (style === 'torres') on = r % barEvery === 0 || pillars.has(c);
      else if (style === 'panal') on = !(r % 4 === 2 && c % 3 === 1) && !(r % 4 === 0 && c % 3 === 2 && r % 8 === 0);
      else if (style === 'rombos') {
        const k = r % 8;
        const dist = Math.abs(c - 2);
        on = k === 0 || dist <= (k <= 4 ? k / 2 : (8 - k) / 2);
      } else on = rand() > holeRate;
      row[c] = on;
      row[mirrorCol(r, c)] = on;
    }
    if (r % 2) row[9] = false;
    mask.push(row);
  }
  // un poco de ruido simétrico en los mapas más difíciles, para que no sean tan regulares
  for (let r = 2; r < rows; r++) {
    for (let c = 0; c < Math.ceil(width(r) / 2); c++) {
      if (rand() < 0.04 + 0.05 * d) {
        mask[r][c] = !mask[r][c];
        mask[r][mirrorCol(r, c)] = mask[r][c];
      }
    }
  }
  return mask;
}

/** Pinta la forma con colores sin pasar de `maxGroup` por grupo; simétrico. */
function paint(mask, rand, colors, maxGroup, pSame) {
  const rows = mask.length;
  const g = createGrid(COLS, rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < Math.ceil(width(r) / 2); c++) {
      if (!mask[r][c]) continue;
      const m = mirrorCol(r, c);
      const order = [...colors].sort(() => rand() - 0.5);
      // a veces se intenta primero el color de una vecina ya pintada: grupos de 2-3
      if (rand() < pSame) {
        const near = [[r, c - 1], [r - 1, c], [r - 1, c - 1], [r - 1, c + 1]]
          .filter(([nr, nc]) => nr >= 0 && nc >= 0 && nc < COLS && g.cells[nr][nc] != null)
          .map(([nr, nc]) => g.cells[nr][nc]);
        if (near.length) order.unshift(near[Math.floor(rand() * near.length)]);
      }
      let placed = false;
      for (const color of order) {
        g.cells[r][c] = color;
        g.cells[r][m] = color;
        if (findCluster(g, r, c).length <= maxGroup && findCluster(g, r, m).length <= maxGroup) {
          placed = true;
          break;
        }
      }
      if (!placed) {
        g.cells[r][c] = null;
        g.cells[r][m] = null;
      }
    }
  }
  // quita lo que haya quedado sin enganchar al techo
  for (const [r, c] of findFloating(g)) g.cells[r][c] = null;
  const map = g.cells.map((row) => row.map((v) => (v == null ? '.' : COLOR_KEYS[v])).join(''));
  while (map.length && !/[a-z]/.test(map.at(-1))) map.pop();
  return map;
}

/** Parte de las perlas de color que no tienen ninguna vecina de su color. */
export function singlesRatio(map) {
  const g = parseMap(map);
  let n = 0;
  let singles = 0;
  g.cells.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v == null || !colorsOf(v).length) return; // las que no tienen color (o lo tienen tapado) no cuentan
      n++;
      if (findCluster(g, r, c).length === 1) singles++;
    }),
  );
  return n ? singles / n : 0;
}

/** Racimos de 2-3 del mismo color que, al explotar, sueltan 5 o más (como en el test). */
function oneShotBunches(map) {
  const g = parseMap(map);
  const seen = new Set();
  let count = 0;
  g.cells.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v == null || seen.has(`${r},${c}`)) return;
      const group = findCluster(g, r, c);
      group.forEach(([gr, gc]) => seen.add(`${gr},${gc}`));
      if (group.length < 2) return;
      const copy = { ...g, cells: g.cells.map((x) => x.slice()) };
      group.forEach(([gr, gc]) => (copy.cells[gr][gc] = null));
      if (findFloating(copy).length >= 5) count++;
    }),
  );
  return count;
}

function valid(map, maxGroup) {
  if (map.length < MIN_ROWS) return false;
  const g = parseMap(map);
  if (findFloating(g).length) return false;
  if (colorsOnBoard(g).length < 2) return false;
  if (oneShotBunches(map) < 1) return false;
  let ofThree = 0;
  for (let r = 0; r < g.rows; r++) {
    for (let c = 0; c < COLS; c++) {
      if (g.cells[r][c] == null) continue;
      const size = findCluster(g, r, c).length;
      if (size > 3) return false;
      if (size === 3) ofThree++;
    }
  }
  if (maxGroup < 3 && ofThree / bubbleCount(map) >= 0.05) return false;
  return true;
}

/** Forma de un mapa ya hecho (qué casillas tienen burbuja, anclas incluidas). */
export function maskOf(map) {
  return map.map((row) => [...row].map((ch) => ch !== '.'));
}


/**
 * Acerca la parte de perlas sin pareja a `target`: si sobran sueltas, pinta
 * una (y su simétrica) del color de una vecina; si faltan, pinta una perla de
 * una pareja de un color que no tenga ninguna vecina (y su pareja también se
 * queda suelta). Solo toca perlas normales, de los colores `colors`, y nunca
 * deja un grupo de más de `maxGroup`. Devuelve el mapa nuevo.
 */
export function tuneSingles(map, rand, target, maxGroup, colors) {
  const g = parseMap(map);
  const shuffle = (xs) => xs.map((x) => [rand(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const set = (r, c, v) => {
    g.cells[r][c] = v;
    g.cells[r][mirrorCol(r, c)] = v;
  };
  const around = (r, c) => [...neighbors(g, r, c), ...neighbors(g, r, mirrorCol(r, c))];
  const fits = (r, c) =>
    [[r, c], [r, mirrorCol(r, c)], ...around(r, c)].every(([nr, nc]) => g.cells[nr][nc] == null || findCluster(g, nr, nc).length <= maxGroup);
  for (let step = 0; step < 300; step++) {
    // se cuenta como singlesRatio; se eligen solo perlas normales de la mitad izquierda
    let n = 0;
    let lonely = 0;
    const singles = [];
    const paired = [];
    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < COLS; c++) {
        const v = g.cells[r][c];
        if (v == null || !colorsOf(v).length) continue;
        n++;
        const size = findCluster(g, r, c).length;
        if (size === 1) lonely++;
        if (!isColor(v) || c >= Math.ceil(width(r) / 2)) continue;
        if (size === 1) singles.push([r, c]);
        if (size === 2) paired.push([r, c]);
      }
    }
    const ratio = n ? lonely / n : 0;
    if (Math.abs(ratio - target) <= LONELY_TOLERANCE / 2) break;
    const raise = ratio < target;
    let done = false;
    for (const [r, c] of shuffle(raise ? paired : singles).slice(0, 40)) {
      const v = g.cells[r][c];
      const near = new Set(around(r, c).flatMap(([nr, nc]) => (g.cells[nr][nc] == null ? [] : colorsOf(g.cells[nr][nc]))));
      const options = raise ? colors.filter((x) => x !== v && !near.has(x)) : colors.filter((x) => x !== v && near.has(x));
      for (const color of shuffle(options)) {
        set(r, c, color);
        if (fits(r, c) && (!raise || findCluster(g, r, c).length === 1)) {
          done = true;
          break;
        }
        set(r, c, v);
      }
      if (done) break;
    }
    if (!done) break;
  }
  return map.map((line, r) => [...line].map((ch, c) => (isColor(g.cells[r][c]) ? COLOR_KEYS[g.cells[r][c]] : ch)).join(''));
}

/**
 * Pone burbujas especiales en un mapa, en parejas simétricas de la fila 2
 * para abajo: `counts` dice cuántas parejas de cada tipo ({ anchor: 2, star: 1 }).
 * Todas van donde había una perla: las que no tienen color (ancla, erizo, +1,
 * −1, transparente y piedra) la sustituyen; la de dos golpes la tapa; la
 * bicolor le suma un segundo color de los que ya hay, sin que ningún grupo
 * pase de `maxGroup`; las demás conservan su color. El erizo, la −1, la
 * piedra y la transparente nunca van al lado de otra de ellas (juntas podrían
 * quedarse enganchadas solo entre ellas). El candado va con una pareja de
 * llaves (además de sus `n` parejas de candados), siempre más abajo que todos
 * los candados: así ninguno la tapa y se puede llegar a ella. Devuelve el
 * mapa nuevo, o null si no caben todas (puede salir un mapa no válido: lo
 * comprueba quien llama).
 */
export function placeSpecials(map, rand, counts, maxGroup = 3) {
  const rows = map.map((line) => [...line]);
  const spots = [];
  rows.forEach((row, r) => {
    if (r < 2) return;
    for (let c = 0; c < Math.floor(width(r) / 2); c++) if (COLOR_KEYS.includes(row[c])) spots.push([r, c]);
  });
  spots.sort(() => rand() - 0.5);
  const g = parseMap(map);
  const put = (r, c, ch) => {
    rows[r][c] = ch;
    rows[r][mirrorCol(r, c)] = ch;
    const v = parseMap([rows[r].join('')]).cells[0][c];
    g.cells[r][c] = v;
    g.cells[r][mirrorCol(r, c)] = v;
  };
  const BLOCKERS = [URCHIN_KEY, MINUS_KEY, STONE_KEY, GHOST_KEY];
  const nearBlocker = (r, c) => neighbors(g, r, c).some(([nr, nc]) => BLOCKERS.includes(rows[nr]?.[nc]));
  // la del centro de una fila sin desplazar toca a su simétrica
  const touchesMirror = (r, c) => neighbors(g, r, c).some(([nr, nc]) => nr === r && nc === mirrorCol(r, c));
  const isFree = (r, c) => COLOR_KEYS.includes(rows[r][c]);
  const take = (test = () => true) => {
    const at = spots.findIndex(([r, c]) => isFree(r, c) && test(r, c));
    return at === -1 ? null : spots.splice(at, 1)[0];
  };
  const colorAt = (r, c) => COLOR_KEYS.indexOf(rows[r][c]);
  // la bicolor solo junta colores que ya hay en el mapa, para no meter uno nuevo
  const present = new Set([...map.join('')].map((ch) => COLOR_KEYS.indexOf(ch)).filter((i) => i >= 0));
  const pairsWith = (a) => BICOLOR_PAIRS.map((pair, i) => [pair, i]).filter(([pair]) => pair.includes(a) && pair.every((x) => present.has(x)));
  // una bicolor junta su segundo color con las vecinas: se prueba que ningún grupo crezca de más
  const bicolorFits = (r, c, pair) => {
    const cells = [[r, c], [r, mirrorCol(r, c)]];
    const before = cells.map(([cr, cc]) => g.cells[cr][cc]);
    cells.forEach(([cr, cc]) => (g.cells[cr][cc] = bicolorValue(...pair)));
    const ok = cells.flatMap(([cr, cc]) => [[cr, cc], ...neighbors(g, cr, cc)]).every(([nr, nc]) => g.cells[nr][nc] == null || findCluster(g, nr, nc).length <= maxGroup);
    if (!ok) cells.forEach(([cr, cc], i) => (g.cells[cr][cc] = before[i]));
    return ok;
  };
  for (const [kind, n] of Object.entries(counts)) {
    if (kind === 'lock') {
      // primero la llave, en una fila con sitio para todos sus candados por encima
      const above = (row) => spots.filter(([r, c]) => r < row && isFree(r, c)).length;
      const key = take((r) => above(r) >= n);
      if (!key) return null;
      put(key[0], key[1], KEY_KEYS[colorAt(...key)]);
      for (let i = 0; i < n; i++) {
        const lock = take((r) => r < key[0]);
        if (!lock) return null;
        put(lock[0], lock[1], LOCK_KEYS[colorAt(...lock)]);
      }
      continue;
    }
    for (let i = 0; i < n; i++) {
      const spot = take((r, c) => {
        if (BLOCKERS.includes(SPECIAL_KEYS[kind])) return !touchesMirror(r, c) && !nearBlocker(r, c) && !nearBlocker(r, mirrorCol(r, c));
        if (kind === 'bicolor') return pairsWith(colorAt(r, c)).length > 0;
        return true;
      });
      if (!spot) return null;
      const [r, c] = spot;
      const color = colorAt(r, c);
      if (kind === 'bicolor') {
        const option = pairsWith(color).sort(() => rand() - 0.5).find(([pair]) => bicolorFits(r, c, pair));
        if (!option) {
          i--; // en esta no cabe: se prueba en otra
          continue;
        }
        rows[r][c] = BICOLOR_KEYS[option[1]];
        rows[r][mirrorCol(r, c)] = BICOLOR_KEYS[option[1]];
      } else if (SPECIAL_KEYS[kind].length === 1) put(r, c, SPECIAL_KEYS[kind]);
      else put(r, c, SPECIAL_KEYS[kind][color]);
    }
  }
  return rows.map((row) => row.join(''));
}

/**
 * Forma con unas `target` burbujas: se corta por abajo en cuanto llega (nunca
 * con menos de MIN_ROWS filas) y, si se queda corta, se repite su cuerpo (de
 * la fila 2 o 3 para abajo, para que las filas desplazadas sigan siéndolo).
 */
export function fitMask(mask, target) {
  const cells = (row) => row.filter(Boolean).length;
  const out = mask.slice(0, mask.findLastIndex((row) => row.some(Boolean)) + 1);
  let block = out.slice(out.length % 2 ? 3 : 2);
  if (block.length % 2) block = block.slice(0, -1);
  while (out.reduce((n, row) => n + cells(row), 0) < target && block.length) out.push(...block.map((row) => row.slice()));
  let n = 0;
  let cut = out.length;
  for (let r = 0; r < out.length; r++) {
    n += cells(out[r]);
    if (n >= target) {
      cut = r + 1;
      break;
    }
  }
  return out.slice(0, Math.max(cut, Math.min(MIN_ROWS, out.length)));
}

/**
 * Un mapa de dificultad `d` con lo que pide su fila del plan: `colors`
 * colores exactos, una parte `lonely` de perlas sin pareja, unas `target`
 * burbujas y las especiales de `specials` (parejas por tipo, ver
 * specialsPlan). `mask` usa esa forma en vez de inventar una y `bubbles`
 * ([mín, máx]), si se da, acota además las burbujas. Devuelve
 * { map, maxGroup, shots, need, median }.
 */
export function generateMap(d, seed, { colors: nColors, lonely, target, specials = {}, mask = null, bubbles = null }) {
  const rand = mulberry32(seed);
  // con pocos colores no hay forma de que todos los grupos sean de 1 o 2: se permiten los de 3
  const maxGroup = d < 0.3 || nColors <= 3 ? 3 : 2;
  const pSame = Math.max(0.35, 0.7 - 0.3 * d);
  for (let attempt = 0; attempt < 400; attempt++) {
    const colors = [0, 1, 2, 3, 4, 5].sort(() => rand() - 0.5).slice(0, nColors);
    const shape = fitMask(mask ?? makeMask(Math.ceil(target / 3) + 4, rand, d), target);
    let map = paint(shape, rand, colors, maxGroup, pSame);
    if (map.length < MIN_ROWS) continue;
    map = placeSpecials(map, rand, specials, maxGroup);
    if (!map) continue;
    map = tuneSingles(map, rand, lonely, maxGroup, colors);
    if (!valid(map, maxGroup) || colorsOnBoard(parseMap(map)).length !== nColors) continue;
    if (Math.abs(singlesRatio(map) - lonely) > LONELY_TOLERANCE) continue;
    const n = bubbleCount(map);
    if (n < 0.8 * target || n > 1.25 * target) continue;
    if (bubbles && (n < bubbles[0] || n > bubbles[1])) continue;
    const runs = Array.from({ length: SEEDS }, (_, i) => playLevel({ map }, { seed: i + 1 }));
    if (!runs.every((r) => r.won)) continue;
    const used = runs.map((r) => r.shots).sort((a, b) => a - b);
    const median = used[Math.floor(used.length / 2)];
    // Límite justo: lo que necesita el bot en una partida normal (la mediana)
    // más un margen, del 20 % en los fáciles al 5 % en los más difíciles. Quien
    // juega falla más que el bot, pero tiene cohetes, minas y perlas arcoíris,
    // que no gastan disparos. Nunca menos de lo que necesita con la semilla 1
    // (`need`), que es la partida que comprueba test/levels.test.js y el suelo
    // del límite de los retos.
    // (nunca menos del 5 %, ni en los nuevos que pasan de 1)
    const margin = Math.max(1.05, 1.2 - 0.15 * d);
    const need = runs[0].shots;
    const shots = Math.max(Math.ceil(median * margin), need);
    // el mismo tope que test/levels.test.js: con la mediana de las 3 primeras
    // partidas no pueden sobrar demasiados (pasa si la semilla 1 sale muy mala)
    const median3 = runs.slice(0, 3).map((r) => r.shots).sort((a, b) => a - b)[1];
    if (shots > Math.max(Math.ceil(median3 * 1.5), median3 + 10)) continue;
    return { map, maxGroup, shots, need, median };
  }
  throw new Error(`No sale un mapa válido con dificultad ${d}, ${nColors} colores y semilla ${seed}`);
}

/** Los 10 niveles de una temática, según LEVEL_PLAN. `masks` (opcional) da la forma de cada nivel. */
export function generateTheme({ key, from, to, seed, masks = null }) {
  const out = [];
  LEVEL_PLAN.forEach((plan, k) => {
    const d = from + ((to - from) * k) / 9;
    // el 4.º, entre 1,6 y 2,4 veces las burbujas del 3.º, como pide test/levels.test.js
    const third = k === 3 ? bubbleCount(out[2].map) : null;
    const bubbles = third ? [1.6 * third, 2.4 * third] : null;
    out.push(generateMap(d, seed * 100 + k, { ...plan, target: targetBubbles(k, d), specials: specialsPlan(key, k, d), mask: masks?.[k], bubbles }));
  });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Con nombres (node tools/generate-maps.js loro angel) solo se generan esas
  // temáticas y las demás se quedan como están en src/maps.js. Se guarda tras
  // cada temática, para no perder lo hecho si una falla.
  const only = process.argv.slice(2);
  const out = { ...GENERATED_MAPS };
  for (const theme of GENERATED_THEMES) {
    if (only.length && !only.includes(theme.key)) continue;
    out[theme.key] = generateTheme(theme).map(({ map, maxGroup, shots, need }) => ({ shots, need, maxGroup, map }));
    console.log(theme.key, out[theme.key].map((m) => `${bubbleCount(m.map)}b/${m.shots}`).join(' '));
    writeMaps(out);
  }
  console.log('Escrito src/maps.js');
}

/** Escribe src/maps.js con los mapas de `maps`, en el orden de GENERATED_THEMES. */
function writeMaps(maps) {
  const body = GENERATED_THEMES.filter((theme) => maps[theme.key])
    .map(({ key }) => {
      const items = maps[key]
        .map((m) => `    { shots: ${m.shots}, need: ${m.need}, maxGroup: ${m.maxGroup}, map: [\n${m.map.map((l) => `      '${l}',`).join('\n')}\n    ] },`)
        .join('\n');
      return `  ${key}: [\n${items}\n  ],`;
    })
    .join('\n');
  const file = `// Generado con tools/generate-maps.js: no editar a mano, volver a generar.
// Mapas de las temáticas generadas, de menos a más difíciles. \`shots\` sale del
// bot y \`need\`, los disparos que necesita con la semilla 1 (el suelo de los retos).

export const GENERATED_MAPS = {
${body}
};
`;
  writeFileSync(new URL('../src/maps.js', import.meta.url), file);
}
