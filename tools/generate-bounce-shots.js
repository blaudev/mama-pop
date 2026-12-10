// Calcula cuántos disparos da cada nivel en el juego Rebote y los escribe en
// src/bounce-shots.js. Los de Burbujas (src/maps.js) no sirven: en Rebote se
// juega de otra forma.
//
//   node tools/generate-bounce-shots.js      (unos 2 minutos)
//
// Dos bots, que juegan como el juego (cámara, techo en lo alto de la pantalla,
// anclas y camaleones que giran tras cada jugada):
// - need: prueba 60 ángulos y dispara el que más quita. Es lo mínimo, el suelo del Reto.
// - shots: uno «humano», que prueba HUMAN_TRIES ángulos al azar y dispara el
//   mejor. El nivel da la mediana de 3 partidas suyas (y nunca menos que need).

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEVELS, BOARD, parseMap } from '../src/levels.js';
import { bounceShot } from '../src/bounce.js';
import { cloneGrid, isCleared, initialCamera, nextCamera, endTurn, visibleRows } from '../src/logic.js';

export const HUMAN_TRIES = 3;
const MAX_SHOTS = 400;
// una persona no tira casi en horizontal: el bot «humano» apunta entre estos ángulos
const HUMAN_MIN_ANGLE = 0.35;

/**
 * Juega un mapa en Rebote y devuelve los disparos gastados (menos los que devuelven +1 y estrellas).
 * Con `angles`, prueba ese número de ángulos repartidos; con `tries`, ese número al azar (con `seed`).
 */
export function playBounce(map, { angles = 60, tries = null, seed = 1 } = {}) {
  const { R, width: W, height: H, frontY, blockPx, shooterX, shooterY, minAngle } = BOARD;
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const grid = parseMap(map);
  let cam = initialCamera(grid, R, frontY, blockPx);
  let shots = 0;
  let bonus = 0;
  while (!isCleared(grid) && shots - bonus < MAX_SHOTS) {
    const start = { x: shooterX, y: shooterY + cam };
    const n = tries ?? angles;
    let best = null;
    for (let i = 0; i < n; i++) {
      const a = tries ? HUMAN_MIN_ANGLE + (Math.PI - 2 * HUMAN_MIN_ANGLE) * rand() : minAngle + ((Math.PI - 2 * minAngle) * (i + 0.5)) / n;
      const r = bounceShot(cloneGrid(grid), start, a, R, W, cam);
      const value = r.popped.length + r.dropped.length + 2 * r.bonus;
      if (!best || value > best.value) best = { a, value };
    }
    const r = bounceShot(grid, start, best.a, R, W, cam);
    shots++;
    bonus += r.bonus;
    endTurn(grid, shots, visibleRows(cam, H, R));
    cam = nextCamera(cam, grid, R, frontY, blockPx);
  }
  return Math.max(1, shots - bonus);
}

/** [shots, need] de un nivel en Rebote. */
export function bounceBudget(level) {
  const need = playBounce(level.map, { angles: 60 });
  const human = [1, 2, 3].map((seed) => playBounce(level.map, { tries: HUMAN_TRIES, seed })).sort((a, b) => a - b)[1];
  return [Math.max(human, need), need];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now();
  const rows = LEVELS.map((level, i) => {
    const row = bounceBudget(level);
    if (i % 40 === 39) console.log(`${i + 1}/${LEVELS.length} (${Math.round((Date.now() - t0) / 1000)} s)`);
    return row;
  });
  const file =
    '// Generado por tools/generate-bounce-shots.js: no se edita a mano.\n' +
    '// Disparos de cada nivel (en el orden de LEVELS) en el juego Rebote: [los que da, los que necesita el bot].\n' +
    `export const BOUNCE_SHOTS = [\n${rows.map(([s, n]) => `  [${s}, ${n}],`).join('\n')}\n];\n`;
  writeFileSync(new URL('../src/bounce-shots.js', import.meta.url), file);
  console.log(`Escrito src/bounce-shots.js en ${Math.round((Date.now() - t0) / 1000)} s`);
}
