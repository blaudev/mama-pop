import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LEVELS, challengeFor } from '../src/levels.js';
import { BOUNCE_SHOTS } from '../src/bounce-shots.js';
import { bounceBudget, playBounce, HUMAN_TRIES } from '../tools/generate-bounce-shots.js';

// Disparos de cada nivel en Rebote. Los de Burbujas no sirven: aquí se juega de
// otra forma. Los calcula tools/generate-bounce-shots.js con dos bots:
// - need: uno que prueba 60 ángulos y se queda con el que más quita (lo mínimo, para el Reto);
// - shots: uno «humano», que prueba HUMAN_TRIES ángulos al azar (la mediana de 3 partidas).

const game = fs.readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');

test('cada nivel tiene sus disparos de Rebote: [shots, need], con shots ≥ need ≥ 1', () => {
  assert.equal(BOUNCE_SHOTS.length, LEVELS.length);
  for (const [shots, need] of BOUNCE_SHOTS) {
    assert.ok(Number.isInteger(shots) && Number.isInteger(need));
    assert.ok(need >= 1 && shots >= need);
  }
});

test('los disparos guardados son los que da el generador (una muestra de niveles)', () => {
  for (let i = 0; i < LEVELS.length; i += 40) {
    assert.deepEqual(BOUNCE_SHOTS[i], bounceBudget(LEVELS[i]), `nivel ${i}`);
  }
});

test('el bot «humano» necesita más que el que apunta perfecto, y el nivel da lo que necesita el humano', () => {
  const level = LEVELS[0];
  const need = playBounce(level.map, { angles: 60 });
  const human = [1, 2, 3].map((seed) => playBounce(level.map, { tries: HUMAN_TRIES, seed })).sort((a, b) => a - b)[1];
  assert.ok(human > need);
  assert.deepEqual(bounceBudget(level), [Math.max(human, need), need]);
  // el primer nivel daba 9 (los de Burbujas): no llegaba ni para el bot perfecto
  assert.ok(BOUNCE_SHOTS[0][0] > LEVELS[0].shots);
});

test('el juego usa los disparos de Rebote cuando se juega a Rebote: límite, estrellas y Reto', () => {
  assert.match(game, /import \{ BOUNCE_SHOTS \} from '\.\/bounce-shots\.js';/);
  assert.match(game, /const levelBudget = \(i\) => \(state\.bounce \? \{ shots: BOUNCE_SHOTS\[i\]\[0\], need: BOUNCE_SHOTS\[i\]\[1\] \} : LEVELS\[i\]\);/);
  assert.match(game, /const shotLimit = \(\) => state\.challenge\?\.limit \?\? levelBudget\(state\.levelIndex\)\.shots;/);
  assert.match(game, /const budget = levelBudget\(index\)\.shots;/);
  assert.doesNotMatch(game, /challengeFor\(state\.progress, t\)/, 'el Reto usa los disparos del juego que toca');
  assert.equal((game.match(/challengeFor\(state\.progress, t, levelBudget\)/g) ?? []).length, 3);
});

test('challengeFor usa los disparos que se le den', () => {
  const stars = {};
  const best = {};
  for (let i = 0; i < 10; i++) {
    stars[i] = 3;
    best[i] = 40;
  }
  const progress = { stars, best, challenges: [] };
  // con need 10 y mejor jugada 40, el reto pide 38 (5 % menos)
  const c = challengeFor(progress, 0, () => ({ shots: 60, need: 10 }));
  assert.equal(c.limit, 38);
  // si lo mínimo ya es la mejor jugada, no hay reto
  assert.equal(challengeFor(progress, 0, () => ({ shots: 60, need: 40 })), null);
});

test('la bola de Rebote va más despacio, para seguir los rebotes', () => {
  assert.match(game, /const BOUNCE_SPEED = 600;/);
});
