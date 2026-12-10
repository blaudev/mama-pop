import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGrid, cellCenter, shellValue, STONE, GHOST, PLUS, MINUS } from '../src/logic.js';
import { bounceShot, bounceScore, BOUNCE_MIN_DY } from '../src/bounce.js';

// Modo Rebote: la bola no se pega, rebota en paredes, techo y burbujas, y rompe
// cada burbuja que toca (opción A: el color no importa para romper). Se
// desvanece cuando baja y pasa la burbuja más baja.

const R = 18;
const WIDTH = 378;
const UP = Math.PI / 2;

function grid(rows, cells, parity = 0) {
  const g = createGrid(10, rows, parity);
  for (const [r, c, v] of cells) g.cells[r][c] = v;
  return g;
}

test('rompe la burbuja que toca, rebota hacia abajo y se desvanece al pasar la más baja', () => {
  const g = grid(4, [[0, 5, 0]]);
  const res = bounceShot(g, { x: 189, y: 400 }, UP, R, WIDTH, 0);
  assert.deepEqual(res.popped.map(({ row, col, color }) => [row, col, color]), [[0, 5, 0]]);
  assert.equal(g.cells[0][5], null);
  assert.equal(res.end, 'below');
  const last = res.points.at(-1);
  assert.ok(res.points.at(-2).y < last.y, 'acaba bajando');
});

test('rebota en el techo (topY) y en las paredes', () => {
  // una burbuja lejos, a la izquierda: la bola sube recta, rebota en el techo y baja
  const g = grid(6, [[3, 0, 1]]);
  const res = bounceShot(g, { x: 189, y: 400 }, UP, R, WIDTH, 40);
  assert.ok(res.points.some((p) => Math.abs(p.y - (40 + R)) < 1e-6), 'toca el techo a topY + R');
  assert.equal(res.popped.length, 0);
  assert.equal(res.end, 'below');
  assert.ok(res.points.at(-1).y - R > cellCenter(g, 3, 0, R).y + R, 'se desvanece por debajo de la más baja');

  const side = bounceShot(grid(6, [[3, 9, 1]]), { x: 189, y: 400 }, UP + 0.6, R, WIDTH, 0);
  assert.ok(side.points.some((p) => Math.abs(p.x - R) < 1e-6), 'rebota en la pared izquierda');
});

test('lo que se queda colgando cae en el momento en que se rompe lo que lo sujetaba', () => {
  // fila 0: el soporte (col 2); fila 1 (desplazada): col 2 cuelga de él y 3, 4 y 5 cuelgan de la 2
  const g = grid(4, [[0, 2, 0], [1, 2, 1], [1, 3, 2], [1, 4, 3], [1, 5, 4]]);
  const start = { x: cellCenter(g, 1, 2, R).x, y: 400 };
  const res = bounceShot(g, start, UP, R, WIDTH, 0);
  assert.deepEqual(res.popped.map(({ row, col }) => [row, col]), [[1, 2]]);
  assert.deepEqual(res.dropped.map(({ row, col }) => [row, col]).sort(), [[1, 3], [1, 4], [1, 5]]);
  assert.ok(res.dropped.every((b) => b.dist === res.popped[0].dist), 'caen a la vez que la que las sujetaba');
  assert.equal(g.cells[0][2], 0, 'el soporte sigue');
});

test('las piedras no se rompen, las transparentes se atraviesan y las de dos golpes se destapan', () => {
  const stone = grid(4, [[0, 5, STONE]]);
  const s = bounceShot(stone, { x: 189, y: 400 }, UP, R, WIDTH, 0);
  assert.equal(s.popped.length, 0);
  assert.equal(stone.cells[0][5], STONE);
  assert.ok(s.points.length >= 3, 'rebota en la piedra');

  const ghost = grid(4, [[1, 4, GHOST], [0, 5, 2]]);
  const gh = bounceShot(ghost, { x: 189, y: 400 }, UP, R, WIDTH, 0);
  // la atraviesa sin romperla; luego cae, porque colgaba de la que sí rompe
  assert.deepEqual(gh.popped.map(({ row, col }) => [row, col]), [[0, 5]]);
  assert.deepEqual(gh.dropped.map(({ row, col, color }) => [row, col, color]), [[1, 4, GHOST]]);

  const shell = grid(4, [[0, 5, shellValue(3)]]);
  const sh = bounceShot(shell, { x: 189, y: 400 }, UP, R, WIDTH, 0);
  assert.equal(sh.popped.length, 0);
  assert.equal(shell.cells[0][5], 3, 'el primer golpe la destapa');
  assert.deepEqual(sh.uncovered.map(({ row, col, color }) => [row, col, color]), [[0, 5, 3]]);
});

test('las +1 devuelven un disparo y las −1 lo quitan', () => {
  const plus = bounceShot(grid(4, [[0, 5, PLUS]]), { x: 189, y: 400 }, UP, R, WIDTH, 0);
  assert.equal(plus.refund, 1);
  assert.equal(plus.bonus, 1);
  const minus = bounceShot(grid(4, [[0, 5, MINUS]]), { x: 189, y: 400 }, UP, R, WIDTH, 0);
  assert.equal(minus.penalty, 1);
  assert.equal(minus.bonus, -1);
});

test('tras rebotar en una burbuja nunca sale casi horizontal, y el recorrido se mide bien', () => {
  // un tablero lleno con huecos: muchas formas de rebotar
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let a = 0.5; a <= Math.PI - 0.5; a += 0.07) {
    const g = createGrid(10, 12, 0);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 10; c++) if (rand() < 0.7) g.cells[r][c] = Math.floor(rand() * 4);
    const res = bounceShot(g, { x: 189, y: 600 }, a, R, WIDTH, 0);
    let dist = 0;
    for (let i = 1; i < res.points.length; i++) {
      const p = res.points[i - 1];
      const q = res.points[i];
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      dist += len;
      assert.ok(Math.abs(q.dist - dist) < 1e-6, 'dist es lo recorrido hasta cada punto');
      if (len > 1e-6) assert.ok(Math.abs(q.y - p.y) / len >= BOUNCE_MIN_DY - 1e-9, `tramo casi horizontal con ángulo ${a}`);
    }
    assert.ok(Math.abs(res.length - dist) < 1e-6);
    const hits = res.popped.map((b) => b.dist);
    assert.deepEqual(hits, [...hits].sort((x, y) => x - y), 'las rotas van en orden');
  }
});

test('tiene un tope de recorrido para no rebotar sin fin', () => {
  // una caja de piedras: no se rompe nada y la bola nunca baja de la última
  const g = grid(4, [[3, 0, STONE]]);
  const res = bounceShot(g, { x: 189, y: 60 }, UP, R, WIDTH, 0, { maxLength: 100 });
  assert.equal(res.end, 'cap');
  assert.ok(Math.abs(res.length - 100) < 1e-6);
});

test('los puntos: 10 por burbuja (el doble si es del color de la bola) y lo que cae, como siempre', () => {
  const res = { popped: [{ color: 0 }, { color: 1 }, { color: 0 }], dropped: [] };
  assert.equal(bounceScore(res, 0), 20 + 10 + 20);
  assert.equal(bounceScore({ popped: [{ color: 2 }], dropped: [{}, {}, {}, {}, {}] }, 0), 10 + 5 * 20 * 2);
  // una bicolor vale si uno de sus colores es el de la bola
  assert.equal(bounceScore({ popped: [{ color: 20 + 6 * 0 + 3 }], dropped: [] }, 3), 20);
});

test('la mira (untilHit) para en la primera burbuja, en el mismo punto que el disparo, sin tocar el tablero', () => {
  const g = grid(4, [[0, 5, 0], [0, 6, 1]]);
  const aim = bounceShot(g, { x: 189, y: 400 }, UP - 0.1, R, WIDTH, 0, { untilHit: true });
  assert.equal(aim.end, 'hit');
  assert.equal(g.cells[0][5], 0);
  assert.equal(g.cells[0][6], 1);
  const shot = bounceShot(g, { x: 189, y: 400 }, UP - 0.1, R, WIDTH, 0);
  assert.deepEqual(aim.points, shot.points.slice(0, aim.points.length));
});

// En el juego: se elige en la pantalla de inicio (o con ?rebote). Como en layout.test.js, se comprueba en el código.
import fs from 'node:fs';
const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const body = (name) => game.slice(game.indexOf(`function ${name}(`), game.indexOf('\n}\n', game.indexOf(`function ${name}(`)));

test('en el juego Rebote: dispara, anima el recorrido y puntúa al desvanecerse', () => {
  assert.match(game, /import \{ bounceShot, bounceScore \} from '\.\/bounce\.js';/);
  // con una perla normal (no una especial cargada), el disparo es de rebote
  assert.match(body('shoot'), /if \(state\.bounce && !state\.armed\) \{\s*shootBounce\(\);\s*return;\s*\}/);
  const shootB = body('shootBounce');
  assert.match(shootB, /bounceShot\(state\.grid, \{ x: SHOOTER\.x, y: SHOOTER\.y \+ state\.cam \}, state\.angle, R, W, state\.cam\)/);
  assert.match(shootB, /state\.shots\+\+/);
  // cada burbuja explota cuando la bola llega a ella
  assert.match(shootB, /t: -b\.dist \/ BOUNCE_SPEED/);
  assert.match(game, /else if \(p\.bounce\) \{\s*if \(advanceProjectile\(p, BOUNCE_SPEED \* dt\)\) finishBounce\(p\);/);
  const finish = body('finishBounce');
  assert.match(finish, /bounceScore\(res, p\.color\)/);
  assert.match(finish, /starfishBonus\(res/);
  assert.match(finish, /settle\(\);/);
  // la mira: el camino hasta el primer choque, sin la burbuja fantasma de dónde se pegaría
  assert.match(body('drawAim'), /if \(state\.bounce && !state\.armed\) \{\s*drawLaser\(bounceAim\(\), aimGlow\(\), null\);\s*return;\s*\}/);
  assert.match(body('bounceAim'), /untilHit: true/);
});

test('la pantalla de inicio deja elegir entre Burbujas y Rebote, y cada juego guarda su progreso', () => {
  const start = body('showDedication');
  assert.match(start, /data-action="play" data-arg="classic"[^>]*>Burbujas<small>/);
  assert.match(start, /data-action="play" data-arg="bounce"[^>]*>Rebote<small>/);
  assert.doesNotMatch(start, />Jugar</, 'ya no hay un solo «Jugar»');
  assert.match(game, /else if \(action === 'play'\) chooseGame\(arg === 'bounce'\);/);
  // con ?rebote se sigue entrando directo en Rebote
  assert.match(game, /const START_BOUNCE = new URLSearchParams\(location\.search\)\.has\('rebote'\);/);
  assert.match(game, /bounce: START_BOUNCE,/);
  assert.match(game, /progress: loadGameProgress\(START_BOUNCE\),/);
  // progreso y último nivel, aparte para cada juego
  assert.match(game, /const progressKey = \(\) => \(state\.bounce \? BOUNCE_PROGRESS_KEY : PROGRESS_KEY\);/);
  assert.match(game, /const BOUNCE_PROGRESS_KEY = 'rebote-progress';/);
  assert.match(game, /const lastLevelKey = \(\) => \(state\.bounce \? 'rebote-last-level' : 'last-level'\);/);
  assert.doesNotMatch(game, /store\.set\(PROGRESS_KEY/, 'se guarda con progressKey()');
  assert.equal((game.match(/store\.set\(progressKey\(\), serializeProgress\(state\.progress\)\)/g) ?? []).length, 2);
  const choose = body('chooseGame');
  assert.match(choose, /state\.bounce = bounce;/);
  assert.match(choose, /state\.progress = loadGameProgress\(bounce\);/);
  assert.match(choose, /state\.lastLevel = store\.get\(lastLevelKey\(\), null\);/);
  assert.match(choose, /showMenu\(\);/);
  // el menú dice a qué se juega y lleva de vuelta a elegir
  const menu = body('showGameMenu');
  assert.match(menu, /<span class="pill menu-game">\$\{GAME_NAMES\[state\.bounce \? 'bounce' : 'classic'\]\}<\/span>/);
  assert.match(menu, /item\('dedication', 'dedication', 'Elegir juego'\)/);
  // «Cómo se juega» explica el juego que toca
  assert.match(body('showIntro'), /state\.bounce\s*\?/);
});
