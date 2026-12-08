// Burbujas especiales del mapa: estrella de mar, erizo, camaleón, medusa eléctrica, +1, −1, transparente,
// piedra, coral, pez globo, candado y llave y perla reina.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGrid,
  placeBubble,
  fireRocket,
  placeMine,
  findCluster,
  colorsOf,
  anchorValue,
  starValue,
  isStar,
  STAR_BONUS,
  URCHIN,
  isUrchin,
  chameleonValue,
  isChameleon,
  rotateChameleons,
  jellyValue,
  isJelly,
  rainbowColor,
} from '../src/logic.js';

const sorted = (cells) => cells.map(([r, c]) => `${r},${c}`).sort();
const where = (list) => sorted(list.map((b) => [b.row, b.col]));

test('colorsOf: estrella, camaleón y medusa valen por su color; el erizo por ninguno', () => {
  assert.deepEqual(colorsOf(starValue(3)), [3]);
  assert.deepEqual(colorsOf(chameleonValue(4)), [4]);
  assert.deepEqual(colorsOf(jellyValue(1)), [1]);
  assert.deepEqual(colorsOf(URCHIN), []);
  assert.ok(isStar(starValue(0)) && isChameleon(chameleonValue(5)) && isJelly(jellyValue(2)) && isUrchin(URCHIN));
  assert.ok(!isStar(3) && !isChameleon(starValue(1)) && !isJelly(chameleonValue(1)) && !isUrchin(0));
});

// ── Estrella de mar ──────────────────────────────────────────────────────

test('estrella: explota con su color y devuelve STAR_BONUS disparos', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = starValue(2);
  g.cells[0][1] = 2;
  const res = placeBubble(g, 1, 0, 2);
  assert.equal(res.popped.length, 3);
  assert.equal(STAR_BONUS, 3);
  assert.equal(res.bonus, STAR_BONUS);
});

test('estrella: si cae colgando también da los disparos', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 1;
  g.cells[0][1] = 1;
  g.cells[1][0] = starValue(4); // cuelga de (0, 0)
  const res = placeBubble(g, 0, 2, 1);
  assert.equal(res.dropped.length, 1);
  assert.equal(res.bonus, STAR_BONUS);
});

test('estrella: sin estrellas no hay premio; el cohete y la mina también lo dan', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 1;
  g.cells[0][1] = 1;
  assert.equal(placeBubble(g, 0, 2, 1).bonus, 0);
  const r = createGrid(5, 8);
  r.cells[0][0] = starValue(1);
  r.cells[0][1] = starValue(1);
  assert.equal(fireRocket(r, [{ row: 0, col: 0, dist: 0 }, { row: 0, col: 1, dist: 1 }]).bonus, 2 * STAR_BONUS);
  const m = createGrid(5, 8);
  m.cells[0][0] = starValue(1);
  assert.equal(placeMine(m, 1, 0).bonus, STAR_BONUS);
});

// ── Erizo ────────────────────────────────────────────────────────────────

test('erizo: no se junta con ningún color ni explota con una bola', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 2;
  g.cells[0][1] = 2;
  g.cells[0][2] = URCHIN;
  const res = placeBubble(g, 1, 1, 2); // toca una roja y el erizo
  assert.equal(res.popped.length, 3, 'las tres del color explotan');
  assert.ok(!where(res.popped).includes('0,2'), 'el erizo sigue');
  assert.equal(g.cells[0][2], URCHIN);
  assert.deepEqual(findCluster(g, 0, 2), [[0, 2]]);
  assert.equal(rainbowColor(g, 1, 1), null, 'la arcoíris no toma color de un erizo');
});

test('erizo: cae si se queda colgando', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 3;
  g.cells[0][1] = 3;
  g.cells[1][0] = URCHIN;
  const res = placeBubble(g, 0, 2, 3);
  assert.deepEqual(where(res.dropped), ['1,0']);
});

test('erizo: el cohete y la mina lo rompen', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = URCHIN;
  assert.deepEqual(where(fireRocket(g, [{ row: 0, col: 0, dist: 0 }]).popped), ['0,0']);
  const m = createGrid(5, 8);
  m.cells[0][0] = URCHIN;
  assert.deepEqual(where(placeMine(m, 1, 0).popped), ['0,0']);
});

// ── Camaleón ─────────────────────────────────────────────────────────────

test('rotateChameleons: cada camaleón pasa al siguiente color de los que hay en el tablero', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 1;
  g.cells[0][1] = 3;
  g.cells[0][2] = 5;
  g.cells[0][3] = chameleonValue(3);
  g.cells[0][4] = chameleonValue(5);
  rotateChameleons(g);
  assert.equal(g.cells[0][3], chameleonValue(5));
  assert.equal(g.cells[0][4], chameleonValue(1), 'del último vuelve al primero');
  assert.equal(g.cells[0][0], 1, 'las perlas no cambian');
});

test('rotateChameleons: si su color es el único que queda, no cambia', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = chameleonValue(2);
  g.cells[0][1] = 2;
  rotateChameleons(g);
  assert.equal(g.cells[0][0], chameleonValue(2));
});

test('camaleón: explota con su color de ahora', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = chameleonValue(4);
  g.cells[0][1] = 4;
  assert.equal(placeBubble(g, 1, 0, 4).popped.length, 3);
});

// ── Medusa eléctrica ─────────────────────────────────────────────────────

test('medusa: al explotar rompe toda su fila', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 2, 3, 4, 5];
  g.cells[1] = [jellyValue(0), 0, 2, 3, 4];
  const res = placeBubble(g, 2, 0, 0); // junta la medusa (1, 0), (1, 1) y la bola
  const popped = where(res.popped);
  for (let c = 0; c < 5; c++) assert.ok(popped.includes(`1,${c}`), `rompe (1, ${c})`);
  assert.ok(!popped.some((p) => p.startsWith('0,')), 'la fila de arriba sigue');
  assert.deepEqual(res.zaps, [[1, 0]]);
});

test('medusa: su descarga hace saltar las anclas de la fila', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 2, 3, 4, 5];
  g.cells[1] = [jellyValue(0), 0, 2, anchorValue(0), 4]; // el ancla apunta arriba
  const res = placeBubble(g, 2, 0, 0);
  assert.equal(res.anchors.length, 1);
  assert.equal(g.cells[0][3], null, 'el ancla rompe hacia arriba');
});

test('medusa: el cohete y la mina también la hacen descargar', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 2, jellyValue(3), 4, 5];
  const res = fireRocket(g, [{ row: 0, col: 2, dist: 0 }]);
  assert.equal(res.popped.length, 5);
  assert.deepEqual(res.zaps, [[0, 2]]);
  const m = createGrid(9, 8);
  m.cells[0] = [jellyValue(1), 1, 1, 1, 1, 1, 1, 1, 1];
  assert.equal(placeMine(m, 1, 0).popped.length, 9, 'la mina alcanza la medusa y esta, toda la fila');
});

test('medusa: si solo se suelta colgando, no descarga', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, null, null, null];
  g.cells[1] = [jellyValue(2), null, null, null, null];
  g.cells[2] = [3, 3, null, null, null]; // cuelga de la medusa
  const res = placeBubble(g, 0, 2, 1);
  assert.deepEqual(res.zaps, []);
  assert.equal(res.dropped.length, 3);
});

// ── +1, −1, transparente, piedra, coral, pez globo, candado y llave, perla reina ──

import {
  simulateShot,
  nearestEmptyCell,
  cellCenter,
  findFloating,
  matchPreview,
  chainBreak,
  bubblesLeft,
  isCleared,
  placeRainbow,
  growCorals,
  endTurn,
  CORAL_EVERY,
  PLUS,
  MINUS,
  GHOST,
  STONE,
  isPlus,
  isMinus,
  isGhost,
  isStone,
  coralValue,
  isCoral,
  pufferValue,
  isPuffer,
  lockValue,
  isLock,
  keyValue,
  isKey,
  queenValue,
  isQueen,
  bicolorValue,
  countsToWin,
} from '../src/logic.js';
import { playLevel } from '../tools/bot.js';

test('colorsOf: coral, pez globo, candado, llave y reina valen por su color; +1, −1, transparente y piedra, por ninguno', () => {
  assert.deepEqual(colorsOf(coralValue(1)), [1]);
  assert.deepEqual(colorsOf(pufferValue(2)), [2]);
  assert.deepEqual(colorsOf(lockValue(3)), [3]);
  assert.deepEqual(colorsOf(keyValue(4)), [4]);
  assert.deepEqual(colorsOf(queenValue(5)), [5]);
  for (const v of [PLUS, MINUS, GHOST, STONE]) assert.deepEqual(colorsOf(v), []);
  assert.ok(isPlus(PLUS) && isMinus(MINUS) && isGhost(GHOST) && isStone(STONE));
  assert.ok(isCoral(coralValue(0)) && isPuffer(pufferValue(0)) && isLock(lockValue(0)) && isKey(keyValue(0)) && isQueen(queenValue(0)));
  assert.ok(!isCoral(pufferValue(0)) && !isLock(keyValue(0)) && !isQueen(5) && !isPlus(MINUS));
});

// ── +1 ───────────────────────────────────────────────────────────────────

test('+1: si la bola la toca, se rompe, la bola desaparece y el disparo se devuelve', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 2, 3, 4, 5];
  g.cells[1][0] = PLUS;
  const res = placeBubble(g, 2, 0, 0); // junto a la +1
  assert.deepEqual(where(res.popped), ['1,0', '2,0']);
  assert.equal(g.cells[2][0], null, 'la bola no se queda');
  assert.equal(res.refund, 1);
  assert.equal(res.bonus, 1);
});

test('+1: si cae o la rompen el cohete o la mina, no devuelve nada', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 1;
  g.cells[0][1] = 1;
  g.cells[1][0] = PLUS; // cuelga de (0, 0)
  const res = placeBubble(g, 0, 2, 1);
  assert.deepEqual(where(res.dropped), ['1,0']);
  assert.equal(res.bonus, 0);
  const r = createGrid(5, 8);
  r.cells[0][0] = PLUS;
  assert.equal(fireRocket(r, [{ row: 0, col: 0, dist: 0 }]).bonus, 0);
  const m = createGrid(5, 8);
  m.cells[0][0] = PLUS;
  const mine = placeMine(m, 1, 0);
  assert.equal(mine.popped.length, 1);
  assert.equal(mine.bonus, 0);
});

test('+1 y −1: la perla arcoíris no gasta disparo, así que ni lo devuelve ni lo quita', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, PLUS, null, null];
  const res = placeRainbow(g, 1, 1, 0);
  assert.equal(g.cells[0][2], null, 'la +1 se rompe igual');
  assert.equal(res.bonus, 0);
  const m = createGrid(5, 8);
  m.cells[0] = [1, 1, MINUS, null, null];
  assert.equal(placeRainbow(m, 1, 1, 0).bonus, 0);
});

// ── −1 ───────────────────────────────────────────────────────────────────

test('−1: si la bola la toca, se pega como siempre y cuesta un disparo más; la −1 sigue', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 2, 3, 4, 5];
  g.cells[1][0] = MINUS;
  const res = placeBubble(g, 2, 0, 0);
  assert.equal(g.cells[2][0], 0, 'la bola se queda');
  assert.equal(g.cells[1][0], MINUS, 'la −1 no se rompe');
  assert.equal(res.penalty, 1);
  assert.equal(res.bonus, -1);
  // y si además hace grupo, explota con él, pero cuesta igual
  const h = createGrid(5, 8);
  h.cells[0] = [2, 2, MINUS, null, null];
  const pop = placeBubble(h, 1, 1, 2);
  assert.equal(pop.popped.length, 3);
  assert.equal(pop.bonus, -1);
});

test('−1: si cae, o la rompen el cohete o la mina, no quita nada', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 1;
  g.cells[0][1] = 1;
  g.cells[1][0] = MINUS;
  const res = placeBubble(g, 0, 2, 1);
  assert.deepEqual(where(res.dropped), ['1,0']);
  assert.equal(res.bonus, 0);
  const r = createGrid(5, 8);
  r.cells[0][0] = MINUS;
  const rocket = fireRocket(r, [{ row: 0, col: 0, dist: 0 }]);
  assert.equal(rocket.popped.length, 1);
  assert.equal(rocket.bonus, 0);
  const m = createGrid(5, 8);
  m.cells[0][0] = MINUS;
  assert.equal(placeMine(m, 1, 0).bonus, 0);
});

// ── Transparente ─────────────────────────────────────────────────────────

test('transparente: la bola (y la mira) la atraviesan como si no estuviera', () => {
  const R = 10;
  const g = createGrid(5, 12);
  g.cells[0][2] = 3;
  g.cells[3][2] = GHOST; // justo en medio del camino
  const start = { x: cellCenter(g, 0, 2, R).x, y: 220 };
  const shot = simulateShot(g, start, Math.PI / 2, R, 5 * 2 * R + R);
  assert.equal(shot.cell.row, 1, 'llega hasta la de arriba');
  const without = createGrid(5, 12);
  without.cells[0][2] = 3;
  without.cells[3][2] = 3;
  assert.ok(simulateShot(without, start, Math.PI / 2, R, 5 * 2 * R + R).cell.row >= 4, 'una normal sí la para');
});

test('transparente: la bola no se queda enganchada solo a ella, pero sí sujeta lo que cuelga', () => {
  const R = 10;
  const g = createGrid(5, 12);
  g.cells[0][0] = 1;
  g.cells[1][0] = GHOST;
  g.cells[2][0] = 2; // cuelga de la transparente
  assert.deepEqual(findFloating(g), [], 'la transparente sujeta lo que cuelga');
  // junto a (2, 0) se engancha; junto a la transparente sola, no
  const p = cellCenter(g, 1, 1, R);
  const cell = nearestEmptyCell(g, p.x, p.y, R);
  assert.notDeepEqual(cell, { row: 1, col: 1 }, '(1, 1) solo toca la transparente: ahí no se queda');
});

test('transparente: no explota por color; el cohete y la mina la rompen y cae si se queda colgando', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, null, null, null];
  g.cells[1][0] = GHOST; // cuelga de (0, 0)
  const res = placeBubble(g, 0, 2, 1);
  assert.equal(res.popped.length, 3, 'la transparente no cuenta para el grupo');
  assert.deepEqual(where(res.dropped), ['1,0'], 'sin nada que la sujete, cae');
  const r = createGrid(5, 8);
  r.cells[0][0] = GHOST;
  assert.equal(fireRocket(r, [{ row: 0, col: 0, dist: 0 }]).popped.length, 1);
  const m = createGrid(5, 8);
  m.cells[0][0] = GHOST;
  assert.equal(placeMine(m, 1, 0).popped.length, 1);
});

// ── Piedra ───────────────────────────────────────────────────────────────

test('piedra: no la rompen el cohete, la mina, las anclas, las medusas ni los peces globo; los rayos la atraviesan', () => {
  const r = createGrid(5, 8);
  r.cells[0] = [STONE, 1, null, null, null];
  const rocket = fireRocket(r, [{ row: 0, col: 0, dist: 0 }, { row: 0, col: 1, dist: 1 }]);
  assert.deepEqual(where(rocket.popped), ['0,1']);
  assert.equal(r.cells[0][0], STONE);
  const m = createGrid(5, 8);
  m.cells[0][0] = STONE;
  assert.deepEqual(placeMine(m, 1, 0).popped, []);
  assert.equal(m.cells[0][0], STONE);
  // ancla que apunta a la derecha (dirección 2): atraviesa la piedra y rompe lo de detrás
  const a = createGrid(5, 8);
  a.cells[0] = [anchorValue(2), STONE, 3, 4, 5];
  const blast = chainBreak(a, [[0, 0]]);
  assert.deepEqual(sorted(blast.cells), ['0,0', '0,2', '0,3', '0,4']);
  // medusa y pez globo
  const j = createGrid(5, 8);
  j.cells[0] = [jellyValue(1), STONE, pufferValue(2), STONE, 3];
  assert.ok(!sorted(chainBreak(j, [[0, 0]]).cells).includes('0,1'));
  assert.ok(!sorted(chainBreak(j, [[0, 2]]).cells).includes('0,3'));
});

test('piedra: cae si se queda colgando', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = 3;
  g.cells[0][1] = 3;
  g.cells[1][0] = STONE;
  const res = placeBubble(g, 0, 2, 3);
  assert.deepEqual(where(res.dropped), ['1,0']);
});

test('piedras y transparentes no cuentan para ganar: el mapa está ganado aunque sigan', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [STONE, GHOST, null, null, null];
  assert.equal(bubblesLeft(g), 0);
  assert.ok(isCleared(g));
  g.cells[0][2] = MINUS;
  assert.equal(bubblesLeft(g), 1, 'la −1 sí cuenta');
  assert.ok(!isCleared(g));
  assert.ok(!countsToWin(STONE) && !countsToWin(GHOST) && countsToWin(MINUS) && countsToWin(lockValue(0)) && !countsToWin(null));
});

test('bot: gana cuando solo quedan piedras pegadas al techo (no intenta romperlas)', () => {
  const map = ['#rryyyyrr#', 'rryyyyrr#.', 'rr.yy.rr..', ...Array(7).fill('..........')].map((row, i) => (i % 2 ? row.slice(0, 9) + '.' : row));
  const run = playLevel({ map }, { seed: 1 });
  assert.ok(run.won, run.reason);
});

// ── Coral ────────────────────────────────────────────────────────────────

test('coral: explota con su color', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = coralValue(2);
  g.cells[0][1] = 2;
  assert.equal(placeBubble(g, 1, 0, 2).popped.length, 3);
});

test('growCorals: le crece una perla de su color al lado, primero debajo', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, coralValue(4), 1, null, null];
  const grown = growCorals(g);
  assert.deepEqual(grown, [{ row: 1, col: 0, color: 4, from: [0, 1] }], 'debajo a la izquierda');
  assert.deepEqual(growCorals(g).map((b) => [b.row, b.col]), [[1, 1]], 'luego debajo a la derecha');
  assert.equal(g.cells[1][1], 4);
  // sin sitio debajo, a un lado
  g.cells[0][2] = null;
  assert.deepEqual(growCorals(g).map((b) => [b.row, b.col]), [[0, 2]]);
  // rodeado del todo, no crece
  g.cells[0][0] = 1;
  assert.deepEqual(growCorals(g), []);
});

test('growCorals: solo crecen los corales de la parte que se ve', () => {
  const g = createGrid(5, 8);
  g.cells[0][0] = coralValue(1);
  g.cells[3][0] = coralValue(2);
  assert.deepEqual(growCorals(g, { from: 2, to: 5 }).map((b) => b.from), [[3, 0]]);
});

test('endTurn: las anclas y camaleones cambian en cada jugada y los corales crecen cada CORAL_EVERY', () => {
  assert.equal(CORAL_EVERY, 3);
  const g = createGrid(5, 8);
  g.cells[0] = [3, anchorValue(0), chameleonValue(1), null, coralValue(1)];
  for (let turn = 1; turn <= 6; turn++) {
    const { grown } = endTurn(g, turn);
    assert.equal(grown.length, turn % 3 === 0 ? 1 : 0, `jugada ${turn}`);
  }
  assert.equal(g.cells[0][1], anchorValue(6), 'la flecha ha girado 6 veces');
});

// ── Pez globo ────────────────────────────────────────────────────────────

test('pez globo: al explotar rompe todas sus vecinas, sean del color que sean, en cadena', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, pufferValue(2), pufferValue(4), 3, 5];
  g.cells[1] = [2, 2, null, null, null];
  const res = placeBubble(g, 2, 1, 2); // junta el pez globo (0, 1) con (1, 0), (1, 1) y la bola
  const popped = where(res.popped);
  assert.ok(popped.includes('0,0'), 'rompe la vecina de otro color');
  assert.ok(popped.includes('0,2') && popped.includes('0,3'), 'el otro pez globo salta también y rompe las suyas');
  assert.ok(!popped.includes('0,4'), 'lo que no toca ninguno sigue');
  assert.deepEqual(sorted(res.puffs), ['0,1', '0,2']);
});

test('pez globo: el cohete y la mina también lo hacen saltar; si solo cae, no', () => {
  const r = createGrid(5, 8);
  r.cells[0] = [1, pufferValue(2), 3, null, null];
  assert.equal(fireRocket(r, [{ row: 0, col: 1, dist: 0 }]).popped.length, 3);
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, null, null, null];
  g.cells[1] = [pufferValue(3), null, null, null, null];
  g.cells[2] = [4, 4, null, null, null];
  const res = placeBubble(g, 0, 2, 1);
  assert.deepEqual(res.puffs, []);
  assert.equal(res.dropped.length, 3);
});

// ── Candado y llave ──────────────────────────────────────────────────────

test('candado: une su grupo de color, pero no explota ni cuenta para llegar a 3', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [2, lockValue(2), 2, null, null];
  const res = placeBubble(g, 1, 1, 2); // la bola, las dos perlas (unidas por el candado) y el candado
  assert.deepEqual(where(res.popped), ['0,0', '0,2', '1,1']);
  assert.equal(g.cells[0][1], lockValue(2), 'el candado sigue');
  // con dos candados y la bola no hay 3 que puedan explotar
  const h = createGrid(5, 8);
  h.cells[0] = [lockValue(1), lockValue(1), null, null, null];
  assert.deepEqual(placeBubble(h, 1, 0, 1).popped, []);
  assert.equal(matchPreview(h, 1, 1, 1).pops, false, 'la mira tampoco lo da por bueno');
});

test('llave: al explotar abre todos los candados del tablero, que pasan a ser perlas de su color', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [keyValue(3), 3, lockValue(1), 5, lockValue(4)];
  const res = placeBubble(g, 1, 0, 3);
  assert.equal(res.popped.length, 3);
  assert.deepEqual(res.unlocked.map((b) => [b.row, b.col, b.color]), [[0, 2, 1], [0, 4, 4]]);
  assert.equal(g.cells[0][2], 1);
  assert.equal(g.cells[0][4], 4);
});

test('llave: también abre los candados si cae o la rompe el cohete; el cohete y la mina rompen los candados', () => {
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, lockValue(2), null, null];
  g.cells[1][0] = keyValue(5); // cuelga de (0, 0) y (0, 1)
  const res = placeBubble(g, 1, 1, 1);
  assert.ok(res.dropped.some((b) => isKey(b.color)));
  assert.ok(res.unlocked.length === 1 && g.cells[0][2] === 2);
  const r = createGrid(5, 8);
  r.cells[0] = [keyValue(0), lockValue(1), null, null, null];
  const rocket = fireRocket(r, [{ row: 0, col: 0, dist: 0 }]);
  assert.equal(rocket.unlocked.length, 1);
  const m = createGrid(5, 8);
  m.cells[0][0] = lockValue(0);
  assert.equal(placeMine(m, 1, 0).popped.length, 1);
});

// ── Perla reina ──────────────────────────────────────────────────────────

test('perla reina: al explotar, explotan todas las de su color que se ven (bicolores incluidas, candados no)', () => {
  const g = createGrid(5, 10);
  g.cells[0] = [2, 2, 3, 2, 4];
  g.cells[1] = [3, 2, bicolorValue(2, 5), lockValue(2), 3];
  g.cells[2] = [queenValue(2), 2, null, null, null];
  g.cells[5] = [3, 3, 2, 3, 3]; // no se ve
  const res = placeBubble(g, 3, 0, 2, { visible: { from: 0, to: 4 } });
  const popped = where(res.popped);
  for (const cell of ['0,0', '0,1', '0,3', '1,1', '1,2', '2,0', '2,1']) assert.ok(popped.includes(cell), `rompe ${cell}`);
  assert.ok(!popped.includes('1,3'), 'el candado no');
  assert.ok(!popped.includes('5,2'), 'lo que no se ve, no');
  assert.deepEqual(res.queens, [[2, 0]]);
});

test('perla reina: si la rompe el cohete también salta; si cae, no', () => {
  const r = createGrid(5, 8);
  r.cells[0] = [queenValue(1), 3, 1, 1, 4];
  assert.equal(fireRocket(r, [{ row: 0, col: 0, dist: 0 }]).popped.length, 3);
  const g = createGrid(5, 8);
  g.cells[0] = [1, 1, null, 3, 3];
  g.cells[1] = [queenValue(3), null, null, null, null]; // cuelga de (0, 0)
  const res = placeBubble(g, 0, 2, 1);
  assert.deepEqual(where(res.dropped), ['1,0']);
  assert.deepEqual(res.queens, []);
  assert.equal(g.cells[0][3], 3, 'las de su color siguen');
});

test('bot: las +1 que toca le devuelven disparos (gasta menos de los que dispara)', () => {
  const map = ['yyyyyyyyyy', '+.+.+.+.+.', ...Array(8).fill('..........')];
  const run = playLevel({ map }, { seed: 1 });
  assert.ok(run.won, run.reason);
  assert.ok(run.used < run.fired, `gasta ${run.used} de ${run.fired}`);
});
