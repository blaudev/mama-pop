// Burbujas especiales del mapa nuevas: estrella de mar, erizo, camaleón y medusa eléctrica.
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
