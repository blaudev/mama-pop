import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  findFloating,
  colorsOnBoard,
  findCluster,
  neighbors,
  bicolorValue,
  shellValue,
  starValue,
  URCHIN,
  chameleonValue,
  jellyValue,
  PLUS,
  MINUS,
  GHOST,
  STONE,
  coralValue,
  pufferValue,
  lockValue,
  keyValue,
  queenValue,
} from '../src/logic.js';
import { playLevel, mulberry32 } from '../tools/bot.js';
import { singlesRatio, MIN_ROWS, LEVEL_PLAN, LONELY_TOLERANCE, SPECIAL_WEIGHT, NEW_IN_ZONE, specialKindOf, specialsPool, specialKinds, placeSpecials } from '../tools/generate-maps.js';
import {
  BOARD,
  COLOR_KEYS,
  BICOLOR_KEYS,
  SHELL_KEYS,
  STAR_KEYS,
  URCHIN_KEY,
  CHAMELEON_KEYS,
  JELLY_KEYS,
  PLUS_KEY,
  MINUS_KEY,
  GHOST_KEY,
  STONE_KEY,
  CORAL_KEYS,
  PUFFER_KEYS,
  LOCK_KEYS,
  KEY_KEYS,
  QUEEN_KEYS,
  LEVELS,
  parseMap,
  bubbleCount,
  starsFor,
  shotsForStars,
  emptyProgress,
  loadProgress,
  serializeProgress,
  recordWin,
  CLASSIC_ORDER,
  THEMES,
  LEVELS_PER_THEME,
  themeOf,
  themeProgress,
  isDevHost,
} from '../src/levels.js';

test('parseMap convierte letras en colores y puntos en huecos', () => {
  const g = parseMap(['ry.', 'b..'], 3, 4);
  assert.deepEqual(g.cells[0], [0, 2, null]);
  assert.deepEqual(g.cells[1], [4, null, null]);
  assert.deepEqual(g.cells[2], [null, null, null]);
});

test('parseMap lee las bicolores (una letra por pareja de colores) y las de dos golpes (en mayúscula)', () => {
  assert.equal(BICOLOR_KEYS.length, 15);
  const g = parseMap([`${BICOLOR_KEYS[0]}${BICOLOR_KEYS[14]}R`, 'P..'], 3, 4);
  assert.deepEqual(g.cells[0], [bicolorValue(0, 1), bicolorValue(4, 5), shellValue(0)]);
  assert.deepEqual(g.cells[1], [shellValue(5), null, null]);
});

/** Burbujas especiales de un mapa por tipo ({ anchor: 4, star: 2 }). */
function specialsIn(map) {
  const out = {};
  for (const ch of map.join('')) {
    const kind = specialKindOf(ch);
    if (kind) out[kind] = (out[kind] ?? 0) + 1;
  }
  return out;
}
/** Cuánto pesan las especiales de un mapa: cada una por su SPECIAL_WEIGHT (las que más ayudan, más). */
const specialsWeight = (map) => Object.entries(specialsIn(map)).reduce((n, [kind, k]) => n + k * (SPECIAL_WEIGHT[kind] ?? 1), 0);

test('especiales: ninguna en los niveles 1 y 2; del 3 al 6 un solo tipo, que va rotando; del 7 al 10 se mezclan', () => {
  for (const theme of THEMES) {
    const pool = specialsPool(theme.key);
    const kindsOf = theme.maps.map((level) => Object.keys(specialsIn(level.map)).sort());
    theme.maps.forEach((level, i) => {
      const where = `${theme.name} ${i + 1}: ${kindsOf[i].join(', ')}`;
      if (i < 2) return assert.deepEqual(kindsOf[i], [], where);
      assert.ok(kindsOf[i].every((kind) => pool.includes(kind)), `${where}: no son de la temática`);
      assert.deepEqual(kindsOf[i], [...specialKinds(theme.key, i)].sort(), where);
      if (i < 6) {
        assert.equal(kindsOf[i].length, 1, where);
        if (i > 2) assert.notDeepEqual(kindsOf[i], kindsOf[i - 1], `${where}: repite el tipo del anterior`);
      } else assert.ok(kindsOf[i].length >= Math.min(LEVEL_PLAN[i].kinds, pool.length) && kindsOf[i].length >= 2, `${where}: no se mezclan`);
    });
    // cuantas más alto el nivel, más especiales (por su peso)
    assert.ok(specialsWeight(theme.maps[9].map) > specialsWeight(theme.maps[2].map), theme.name);
  }
  // y, de media entre temáticas, suben en cada nivel
  const avg = (i) => THEMES.reduce((n, theme) => n + specialsWeight(theme.maps[i].map), 0) / THEMES.length;
  for (let i = 3; i < 10; i++) assert.ok(avg(i) > avg(i - 1), `nivel ${i + 1}: ${avg(i).toFixed(1)} ≤ ${avg(i - 1).toFixed(1)}`);
});

test('especiales de cada temática: anclas, de dos golpes y bicolores, más las que estrenan su zona y las anteriores', () => {
  assert.deepEqual(specialsPool('tortuga'), ['anchor', 'shell', 'bicolor']);
  assert.deepEqual(specialsPool('payaso'), ['star', 'plus', 'anchor', 'shell', 'bicolor'], 'el mar tropical estrena la estrella y la +1, y van las primeras');
  assert.deepEqual(specialsPool('cocodrilo'), ['urchin', 'stone', 'anchor', 'shell', 'bicolor', 'star', 'plus']);
  assert.deepEqual(specialsPool('espada'), ['jelly', 'puffer', 'anchor', 'shell', 'bicolor', 'star', 'plus', 'urchin', 'stone', 'chameleon', 'ghost']);
  assert.deepEqual(specialsPool('rape').slice(0, 1), ['lock'], 'la fosa estrena el candado');
  assert.equal(specialsPool('dragon').length, 15, 'en el volcán, todas');
  // las 8 nuevas, de las más fáciles a las más difíciles, cada una en una zona a partir del mar tropical
  const debut = Object.values(NEW_IN_ZONE).flat();
  for (const [a, b] of [['plus', 'stone'], ['stone', 'ghost'], ['ghost', 'puffer'], ['puffer', 'minus'], ['minus', 'coral'], ['coral', 'lock'], ['lock', 'queen']]) {
    assert.ok(debut.indexOf(a) < debut.indexOf(b), `${a} antes que ${b}`);
  }
  // la zona que estrena alguna la pone en su primer nivel con especiales (y la segunda, en el siguiente)
  for (const key of ['payaso', 'loro', 'cocodrilo', 'nutria', 'delfin', 'espada', 'pinguino', 'rape', 'tubicola']) {
    assert.deepEqual(specialKinds(key, 2), [specialsPool(key)[0]], key);
    if (NEW_IN_ZONE[THEMES.find((t) => t.key === key).group].length > 1) assert.deepEqual(specialKinds(key, 3), [specialsPool(key)[1]], key);
  }
  // y ninguna sale antes de su zona
  const order = THEMES.map((t) => t.key);
  for (const level of LEVELS) {
    const kinds = Object.keys(specialsIn(level.map));
    assert.ok(kinds.every((kind) => specialsPool(order[level.theme]).includes(kind)), `${level.name}: ${kinds}`);
  }
});

test('parseMap lee estrellas de mar (1-6), erizos (x), camaleones (A C E F H I) y medusas (J K L M N Q)', () => {
  const g = parseMap(['1x6', 'AIJ', 'Q..'], 3, 4);
  assert.deepEqual(g.cells[0], [starValue(0), URCHIN, starValue(5)]);
  assert.deepEqual(g.cells[1], [chameleonValue(0), chameleonValue(5), jellyValue(0)]);
  assert.deepEqual(g.cells[2], [jellyValue(5), null, null]);
});

test('parseMap lee +1 (+), −1 (-), transparentes (~), piedras (#) y, de rojo a morado, corales, peces globo, candados, llaves y reinas', () => {
  assert.deepEqual([PLUS_KEY, MINUS_KEY, GHOST_KEY, STONE_KEY], ['+', '-', '~', '#']);
  const g = parseMap(['+-~#'], 4, 2);
  assert.deepEqual(g.cells[0], [PLUS, MINUS, GHOST, STONE]);
  const sets = [[CORAL_KEYS, coralValue], [PUFFER_KEYS, pufferValue], [LOCK_KEYS, lockValue], [KEY_KEYS, keyValue], [QUEEN_KEYS, queenValue]];
  for (const [keys, value] of sets) {
    assert.equal(keys.length, 6);
    assert.deepEqual(parseMap([keys], 6, 2).cells[0], [0, 1, 2, 3, 4, 5].map(value), keys);
  }
  // ninguna letra se repite entre tipos
  const all = COLOR_KEYS + BICOLOR_KEYS + SHELL_KEYS + STAR_KEYS + URCHIN_KEY + CHAMELEON_KEYS + JELLY_KEYS + 'v.' + PLUS_KEY + MINUS_KEY + GHOST_KEY + STONE_KEY + sets.map(([k]) => k).join('');
  assert.equal(new Set(all).size, all.length);
});

test('placeSpecials: el candado va con una pareja de llaves, siempre más abajo que todos los candados', () => {
  const map = Array.from({ length: 16 }, (_, r) => (r % 2 ? 'roygbygor.' : 'roygbbygor'));
  for (let seed = 1; seed <= 20; seed++) {
    const out = placeSpecials(map, mulberry32(seed), { lock: 2 });
    assert.ok(out, `semilla ${seed}`);
    const rowsOf = (keys) => out.flatMap((row, r) => [...row].filter((ch) => keys.includes(ch)).map(() => r));
    assert.equal(rowsOf(KEY_KEYS).length, 2, 'una pareja de llaves');
    assert.equal(rowsOf(LOCK_KEYS).length, 4, 'dos parejas de candados');
    assert.ok(Math.min(...rowsOf(KEY_KEYS)) > Math.max(...rowsOf(LOCK_KEYS)), `semilla ${seed}: la llave queda por debajo`);
  }
});

test('placeSpecials: erizos, −1, piedras y transparentes nunca van juntas', () => {
  const map = Array.from({ length: 16 }, (_, r) => (r % 2 ? 'roygbygor.' : 'roygbbygor'));
  const blockers = [URCHIN_KEY, MINUS_KEY, STONE_KEY, GHOST_KEY];
  for (let seed = 1; seed <= 20; seed++) {
    const out = placeSpecials(map, mulberry32(seed), { urchin: 3, minus: 3, stone: 3, ghost: 3 });
    assert.ok(out, `semilla ${seed}`);
    const g = parseMap(out);
    out.forEach((row, r) =>
      [...row].forEach((ch, c) => {
        if (!blockers.includes(ch)) return;
        for (const [nr, nc] of neighbors(g, r, c)) assert.ok(!blockers.includes(out[nr]?.[nc]), `semilla ${seed}: ${r},${c} junto a ${nr},${nc}`);
      }),
    );
  }
});

test('parseMap deja filas libres debajo del mapa para los disparos', () => {
  const g = parseMap(['rrr', 'bbb'], 3);
  assert.equal(g.rows, 2 + BOARD.extraRows);
});

test('parseMap rechaza filas de otro ancho y letras desconocidas', () => {
  assert.throws(() => parseMap(['rr'], 3, 4));
  assert.throws(() => parseMap(['rzr'], 3, 4)); // la x ya es el erizo
});

test('bubbleCount cuenta las burbujas de un mapa', () => {
  assert.equal(bubbleCount(['rr.', '.b.']), 3);
});

test('starsFor: 3 estrellas si sobra el 30 %, 2 si sobra el 10 %, si no 1', () => {
  assert.equal(starsFor(70, 100), 3);
  assert.equal(starsFor(71, 100), 2);
  assert.equal(starsFor(90, 100), 2);
  assert.equal(starsFor(91, 100), 1);
  assert.equal(starsFor(100, 100), 1);
});

test('shotsForStars coincide con starsFor', () => {
  for (const budget of [37, 100, 230]) {
    for (const stars of [1, 2, 3]) {
      const max = shotsForStars(stars, budget);
      assert.equal(starsFor(max, budget) >= stars, true);
      if (stars > 1) assert.ok(starsFor(max + 1, budget) < stars);
    }
  }
});

test('recordWin guarda la mejor marca de cada mapa', () => {
  let p = recordWin(emptyProgress(), 0, 2);
  assert.equal(p.stars[0], 2);
  p = recordWin(p, 0, 1);
  assert.equal(p.stars[0], 2, 'una peor partida no baja las estrellas');
  p = recordWin(p, 3, 3);
  assert.deepEqual(p.stars, [2, 0, 0, 3]);
});

test('loadProgress arregla datos guardados rotos', () => {
  assert.deepEqual(loadProgress(null), { stars: Array(LEVELS.length).fill(0), best: Array(LEVELS.length).fill(0), challenges: Array(THEMES.length).fill(0) });
  const p = loadProgress({ stars: { tortuga: [3, 'x', 7], nadie: [3] } });
  assert.deepEqual(p.stars.slice(0, 4), [3, 0, 3, 0]);
  assert.equal(p.stars.length, LEVELS.length);
});

test('serializeProgress y loadProgress: se guarda por animal y se recupera igual', () => {
  const i = THEMES.findIndex((t) => t.key === 'rape') * LEVELS_PER_THEME + 4;
  const p = recordWin(recordWin(emptyProgress(), 0, 3), i, 2);
  const saved = serializeProgress(p);
  assert.deepEqual(Object.keys(saved.stars), ['tortuga', 'rape']);
  assert.equal(saved.stars.rape[4], 2);
  assert.deepEqual(loadProgress(JSON.parse(JSON.stringify(saved))).stars, loadProgress({ stars: { tortuga: [3], rape: [0, 0, 0, 0, 2] } }).stars);
});

test('loadProgress: el progreso de la v3 (12 animales seguidos) pasa a cada animal aunque ahora estén en otro orden', () => {
  // así quedó guardado tras ganar los 120 niveles de los 12 primeros animales
  const legacy = { unlocked: 120, stars: Array(120).fill(3) };
  const p = loadProgress(null, legacy);
  const at = (key) => themeProgress(p, THEMES.findIndex((t) => t.key === key));
  for (const key of CLASSIC_ORDER) assert.equal(at(key).completed, true, key);
  // los nuevos que van justo después de uno completado se abren en su nivel 1
  assert.equal(at('loro').next, 0, 'después del pez globo');
  assert.equal(at('espada').next, 0, 'después del tiburón');
  assert.equal(at('calamar').next, 0, 'después del pez abisal');
  // los demás nuevos esperan a que se complete el anterior
  assert.equal(at('angel').unlocked, false);
  assert.equal(at('cocodrilo').unlocked, false);
  // lo guardado ahora tiene prioridad sobre lo de la v3
  assert.equal(loadProgress({ stars: {} }, legacy).stars[0], 0);
});

test('themeProgress: un animal con niveles ganados sigue abierto aunque el anterior no esté completado', () => {
  const t = THEMES.findIndex((th) => th.key === 'delfin');
  const p = recordWin(emptyProgress(), t * LEVELS_PER_THEME, 3);
  assert.equal(themeProgress(p, t - 1).unlocked, false);
  assert.equal(themeProgress(p, t).unlocked, true);
  assert.equal(themeProgress(p, t).next, 1);
});

test('hay 40 temáticas de 10 niveles en 8 zonas de 5, todos con nombre y límite de disparos', () => {
  assert.equal(THEMES.length, 40);
  assert.equal(LEVELS.length, 400);
  assert.equal(new Set(THEMES.map((t) => t.key)).size, 40, 'claves repetidas');
  const zones = Object.groupBy(THEMES, (t) => t.group);
  assert.deepEqual(Object.values(zones).map((z) => z.length), Array(8).fill(5));
  assert.equal(THEMES.filter((t) => t.fresh).length, 28);
  for (const theme of THEMES) {
    assert.ok(theme.name && theme.zone && theme.accent);
    assert.equal(theme.maps.length, LEVELS_PER_THEME);
    assert.equal(new Set(theme.names).size, LEVELS_PER_THEME, `${theme.name}: nombres repetidos`);
  }
  for (const level of LEVELS) {
    assert.ok(level.name);
    assert.ok(Number.isInteger(level.shots) && level.shots > 0);
  }
});

test('en cada temática la dificultad sube: los 3 últimos niveles piden más disparos que los 3 primeros', () => {
  const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  for (const theme of THEMES) {
    const shots = theme.maps.map((m) => m.shots);
    assert.ok(avg(shots.slice(-3)) > avg(shots.slice(0, 3)), `${theme.name}: ${shots.join(' ')}`);
  }
});

test('hay mapas de largos distintos: en cada temática, el más largo tiene al menos un 50 % más de filas que el más corto', () => {
  for (const theme of THEMES) {
    const rows = theme.maps.map((m) => m.map.length);
    assert.ok(Math.max(...rows) >= 1.5 * Math.min(...rows), `${theme.name}: ${rows.join(' ')}`);
  }
});

test('el plan de cada temática: 2 colores en el 1.º, 3 con muchas parejas en el 2.º, 3 con menos en el 3.º, el doble en el 4.º… y los 6 en el 10.º', () => {
  const col = (k) => LEVEL_PLAN[k].colors;
  const lonely = (k) => LEVEL_PLAN[k].lonely;
  const size = (k) => LEVEL_PLAN[k].size;
  assert.equal(LEVEL_PLAN.length, LEVELS_PER_THEME);
  assert.deepEqual([col(0), col(1), col(2), col(3)], [2, 3, 3, 3]);
  assert.ok(lonely(1) <= lonely(0) && lonely(1) < lonely(2), 'el 2.º tiene casi todas con pareja');
  assert.equal(lonely(3), lonely(2), 'el 4.º, como el 3.º…');
  assert.equal(size(3), 2 * size(2), '…pero con el doble de burbujas');
  assert.equal(col(8), 5, 'el 9.º: los colores menos uno');
  assert.equal(col(9), 6, 'el 10.º: todos los colores');
  assert.ok(size(9) >= size(8) && lonely(9) === Math.max(...LEVEL_PLAN.map((p) => p.lonely)), 'el 10.º, largo y con más sueltas');
  // del 5.º al 8.º, a medio camino entre el 4.º y el 9.º, siempre subiendo
  for (const key of ['colors', 'lonely', 'size', 'specials']) {
    for (let k = 4; k <= 8; k++) assert.ok(LEVEL_PLAN[k][key] >= LEVEL_PLAN[k - 1][key], `${key} baja en el nivel ${k + 1}`);
  }
  assert.deepEqual([LEVEL_PLAN[0].specials, LEVEL_PLAN[1].specials], [0, 0], 'sin especiales en los niveles 1 y 2');
});

test('los mapas siguen el plan: sus colores, sus perlas sin pareja y el doble de burbujas del 3.º al 4.º', () => {
  const colorsIn = (level) => colorsOnBoard(parseMap(level.map)).length;
  for (const theme of THEMES) {
    assert.deepEqual(theme.maps.map(colorsIn), LEVEL_PLAN.map((p) => p.colors), theme.name);
    theme.maps.forEach((level, i) => {
      const singles = singlesRatio(level.map);
      assert.ok(Math.abs(singles - LEVEL_PLAN[i].lonely) <= LONELY_TOLERANCE, `${theme.name} ${i + 1}: ${Math.round(singles * 100)} % sin pareja, el plan pide ${LEVEL_PLAN[i].lonely * 100} %`);
    });
    const ratio = bubbleCount(theme.maps[3].map) / bubbleCount(theme.maps[2].map);
    assert.ok(ratio >= 1.6 && ratio <= 2.4, `${theme.name}: el 4.º tiene ${ratio.toFixed(2)} veces las burbujas del 3.º`);
  }
  // de media, cada nivel tiene más burbujas que el anterior
  const avg = (i) => THEMES.reduce((n, theme) => n + bubbleCount(theme.maps[i].map), 0) / THEMES.length;
  for (let i = 1; i < 10; i++) assert.ok(avg(i) > avg(i - 1), `nivel ${i + 1}: ${avg(i).toFixed(0)} burbujas`);
});

test('themeProgress: solo se puede entrar en los niveles ganados y en el que toca', () => {
  const p = recordWin(emptyProgress(), 0, 3, LEVELS.length);
  assert.deepEqual(themeProgress(p, 0).open, [true, true, false, false, false, false, false, false, false, false]);
  assert.equal(themeProgress(p, 1).open.some(Boolean), false);
});

test('themeProgress con allOpen (en desarrollo): todas las temáticas y todos los niveles abiertos', () => {
  for (let t = 0; t < THEMES.length; t++) {
    const tp = themeProgress(emptyProgress(), t, { allOpen: true });
    assert.equal(tp.unlocked, true);
    assert.deepEqual(tp.open, Array(LEVELS_PER_THEME).fill(true));
  }
});

test('isDevHost: el ordenador y la red de casa son desarrollo; lo publicado, no', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]', '192.168.1.131', '10.0.0.5', '172.16.3.4', 'mac-de-dani.local']) {
    assert.equal(isDevHost(host), true, host);
  }
  for (const host of ['blaudev.github.io', 'mamapop.es', '172.32.0.1', '8.8.8.8']) {
    assert.equal(isDevHost(host), false, host);
  }
});

test('themeOf: 10 niveles por temática', () => {
  assert.deepEqual([0, 9, 10, 19, 49].map(themeOf), [0, 0, 1, 1, 4]);
  assert.equal(LEVELS[23].theme, 2);
  assert.equal(LEVELS[23].number, 4);
});

test('themeProgress: abierta, nivel que toca, estrellas y completada', () => {
  // ganados los 10 de la primera y 3 de la segunda
  let p = emptyProgress();
  for (let i = 0; i < 13; i++) p = recordWin(p, i, i % 3 === 0 ? 3 : 2, 50);
  const first = themeProgress(p, 0);
  assert.equal(first.completed, true);
  assert.equal(first.next, null);
  assert.equal(first.stars, 24);
  const second = themeProgress(p, 1);
  assert.equal(second.unlocked, true);
  assert.equal(second.completed, false);
  assert.equal(second.next, 3);
  assert.deepEqual(second.best.slice(0, 4), [2, 2, 3, 0]);
  const third = themeProgress(p, 2);
  assert.equal(third.unlocked, false);
  assert.equal(third.next, null);
  assert.equal(third.stars, 0);
});

test('themeProgress: al empezar solo está abierta la primera, en su nivel 1', () => {
  const p = emptyProgress();
  assert.deepEqual(
    THEMES.map((_, t) => themeProgress(p, t).unlocked),
    THEMES.map((_, t) => t === 0),
  );
  assert.equal(themeProgress(p, 0).next, 0);
});

/**
 * Racimos que caen con una sola bola: grupos de 2 o 3 del mismo color (que
 * explotan con una bola más) cuya desaparición suelta al menos 5 burbujas.
 */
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

for (const [i, level] of LEVELS.entries()) {
  test(`${THEMES[level.theme].name} ${level.number} (${level.name}) es grande, válido y se puede ganar`, () => {
    for (const row of level.map) {
      assert.equal(row.length, BOARD.cols, `fila «${row}» no mide ${BOARD.cols}`);
      for (const ch of row) assert.ok(ch === '.' || ch === 'v' || ch === URCHIN_KEY || (COLOR_KEYS + BICOLOR_KEYS + SHELL_KEYS + STAR_KEYS + CHAMELEON_KEYS + JELLY_KEYS + PLUS_KEY + MINUS_KEY + GHOST_KEY + STONE_KEY + CORAL_KEYS + PUFFER_KEYS + LOCK_KEYS + KEY_KEYS + QUEEN_KEYS).includes(ch), `letra desconocida «${ch}»`);
    }
    assert.ok(level.map.length >= MIN_ROWS, 'el mapa es pequeño');
    // las dos primeras filas son perlas normales: así todo lo que no se rompe por color (piedras, −1,
    // erizos…) cuelga de algo que sí, y siempre se puede soltar
    assert.ok(level.map.slice(0, 2).every((row) => [...row].every((ch) => ch === '.' || COLOR_KEYS.includes(ch))), 'especiales en las dos primeras filas');
    // el candado siempre con su llave, por debajo de todos los candados
    const rowsOf = (keys) => level.map.flatMap((row, r) => [...row].filter((ch) => keys.includes(ch)).map(() => r));
    if (rowsOf(LOCK_KEYS).length) assert.ok(rowsOf(KEY_KEYS).length && Math.min(...rowsOf(KEY_KEYS)) > Math.max(...rowsOf(LOCK_KEYS)), 'candados sin llave por debajo');
    // Simétrico de izquierda a derecha, forma y colores. Las filas desplazadas
    // (2.ª, 4.ª…) tienen una bola menos para que el eje caiga en el centro.
    level.map.forEach((row, r) => {
      const used = r % 2 ? row.slice(0, -1) : row;
      if (r % 2) assert.equal(row.at(-1), '.', `fila ${r}: la última casilla de una fila desplazada va vacía`);
      assert.equal(used, [...used].reverse().join(''), `fila ${r} no es simétrica: «${row}»`);
    });
    const g = parseMap(level.map);
    assert.deepEqual(findFloating(g), [], 'hay burbujas sin enganchar al techo');
    assert.ok(colorsOnBoard(g).length >= 2, 'menos de 2 colores');
    assert.ok(oneShotBunches(level.map) >= 1, 'no hay ningún racimo que caiga con una sola bola');

    // Complejo: ningún grupo del mismo color pasa de 3 burbujas y, salvo en los
    // mapas marcados como más suaves, casi todos son de 1 o 2.
    let ofThree = 0;
    g.cells.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v == null) return;
        const size = findCluster(g, r, c).length;
        assert.ok(size <= 3, `grupo de ${size} en la fila ${r}`);
        if (size === 3) ofThree++;
      }),
    );
    if ((level.maxGroup ?? 2) < 3) assert.ok(ofThree / bubbleCount(level.map) < 0.05, 'demasiados grupos de 3');

    const run = playLevel(level, { seed: 1 });
    assert.ok(run.won, `el bot pierde (${run.reason})`);
    assert.ok(run.shots <= level.shots, `el bot necesita ${run.shots} disparos de ${level.shots}`);
    // `need` es lo que necesita el bot con la semilla 1: el suelo del límite de los retos
    assert.equal(level.need, run.shots, 'need no es lo que necesita el bot');
    // justo: no sobran muchos más disparos de los que necesita el bot en una
    // partida normal (la mediana de 3, porque una sola puede salir con suerte)
    const median = [run.shots, playLevel(level, { seed: 2 }).shots, playLevel(level, { seed: 3 }).shots].sort((a, b) => a - b)[1];
    const roomy = Math.max(Math.ceil(median * 1.5), median + 10);
    assert.ok(level.shots <= roomy, `límite ${level.shots} para ${median} disparos del bot: sobran demasiados`);
  });
}
