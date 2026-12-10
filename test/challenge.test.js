// Reto: al ganar los 10 niveles de una temática, su camino tiene un nodo de oro
// que repite la mejor jugada con menos disparos. Las reglas, en src/levels.js;
// lo que necesita el DOM se comprueba en el código, como en bowls.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LEVELS,
  THEMES,
  LEVELS_PER_THEME,
  emptyProgress,
  loadProgress,
  serializeProgress,
  recordWin,
  recordChallenge,
  challengeLimit,
  challengeFor,
  shotsForStars,
} from '../src/levels.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

const fn = (name) => game.match(new RegExp(`\\nfunction ${name}\\([\\s\\S]*?\\n\\}`))[0];
const rule = (selector) => css.match(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[\\s\\S]*?\\n\\}`))[0];

/** Progreso con los 10 niveles de la temática `t` ganados con 1 estrella y los disparos de `shots` (uno por nivel). */
function wonTheme(t, shots, progress = emptyProgress()) {
  return shots.reduce((p, n, i) => recordWin(p, t * LEVELS_PER_THEME + i, 1, { shots: n }), progress);
}

test('challengeLimit: un 5 % menos que la mejor jugada, al menos uno menos y nunca por debajo de lo que necesita el bot', () => {
  assert.equal(challengeLimit(10, 40), 38);
  assert.equal(challengeLimit(10, 100), 95);
  assert.equal(challengeLimit(5, 12), 11, 'con pocos disparos, al menos uno menos');
  assert.equal(challengeLimit(39, 40), 39, 'el suelo es lo que necesita el bot');
  assert.equal(challengeLimit(40, 40), 40);
});

test('recordWin apunta la mejor jugada: los menos disparos con los que se ha ganado cada nivel', () => {
  let p = recordWin(emptyProgress(), 3, 2, { shots: 30 });
  assert.equal(p.best[3], 30);
  p = recordWin(p, 3, 1, { shots: 34 });
  assert.equal(p.best[3], 30, 'una peor partida no la cambia');
  p = recordWin(p, 3, 3, { shots: 21 });
  assert.equal(p.best[3], 21);
  assert.deepEqual(p.best.slice(0, 3), [0, 0, 0]);
  assert.equal(recordWin(p, 3, 3).best[3], 21, 'sin disparos, no la toca');
});

test('challengeFor: solo con los 10 niveles ganados, y el de la mejor jugada (la de más margen sobre su límite)', () => {
  const t = 2;
  const first = t * LEVELS_PER_THEME;
  const levels = LEVELS.slice(first, first + LEVELS_PER_THEME);
  // todos justos menos uno, que se pasó con un disparo más de lo que necesita el bot
  const room = levels.map((l) => l.shots - l.need);
  const k = room.indexOf(Math.max(...room));
  assert.ok(room[k] >= 2);
  const shots = levels.map((l, i) => (i === k ? l.need + 1 : l.shots));
  const almost = wonTheme(t, shots.slice(0, 9));
  assert.equal(challengeFor(almost, t), null, 'con 9 de 10 aún no hay reto');
  const p = wonTheme(t, shots);
  const c = challengeFor(p, t);
  assert.equal(c.index, first + k);
  assert.equal(c.best, shots[k]);
  assert.equal(c.limit, levels[k].need, 'un 5 % menos, pero no menos de lo que necesita el bot');
  assert.equal(c.estimated, false);
  assert.equal(c.won, 0);
  assert.equal(challengeFor(p, t + 1), null, 'las demás temáticas, sin reto');
});

test('challengeFor: una temática ganada en un progreso de antes (sin disparos apuntados) ya tiene reto, con lo que dan sus estrellas', () => {
  const t = THEMES.findIndex((th) => th.key === 'pulpo');
  const first = t * LEVELS_PER_THEME;
  // con 1 estrella en todos, la mejor marca que se sabe es el límite de cada uno: empatan y va el más difícil
  const p = loadProgress({ stars: { pulpo: Array(LEVELS_PER_THEME).fill(1) } });
  const c = challengeFor(p, t);
  const last = LEVELS.slice(first, first + LEVELS_PER_THEME).findLastIndex((l) => l.need < l.shots);
  assert.equal(c.index, first + last);
  assert.equal(c.estimated, true);
  assert.equal(c.best, LEVELS[first + last].shots);
  assert.equal(c.limit, challengeLimit(LEVELS[first + last].need, LEVELS[first + last].shots));
  // con más estrellas en uno, se toman los disparos más que dan sus estrellas
  const stars = Array(LEVELS_PER_THEME).fill(1);
  stars[3] = 2;
  const level = LEVELS[first + 3];
  const best = shotsForStars(2, level.shots);
  const c2 = challengeFor(loadProgress({ stars: { pulpo: stars } }), t);
  if (challengeLimit(level.need, best) < best) assert.deepEqual([c2.index, c2.best], [first + 3, best]);
  else assert.notEqual(c2.index, first + 3, 'ya está en lo que necesita el bot: no se puede apretar más');
});

test('recordChallenge: un reto superado es la nueva mejor jugada (el siguiente pide menos) y suma uno a la temática, sin tocar las estrellas', () => {
  const t = 0;
  const p = wonTheme(t, LEVELS.slice(0, LEVELS_PER_THEME).map((l) => l.shots - 1));
  const before = challengeFor(p, t);
  const after = recordChallenge(p, before.index, before.limit);
  assert.deepEqual(after.stars, p.stars);
  assert.equal(after.best[before.index], before.limit);
  assert.equal(after.challenges[t], 1);
  const next = challengeFor(after, t);
  assert.equal(next.won, 1);
  if (next.index === before.index) assert.ok(next.limit < before.limit, 'el siguiente reto del mismo nivel pide menos');
});

test('la mejor jugada y los retos superados se guardan por animal y se recuperan igual', () => {
  const p = recordChallenge(recordWin(emptyProgress(), 12, 2, { shots: 40 }), 12, 37);
  const saved = JSON.parse(JSON.stringify(serializeProgress(p)));
  assert.equal(saved.best.pulpo[2], 37);
  assert.equal(saved.challenges.pulpo, 1);
  const back = loadProgress(saved);
  assert.equal(back.best[12], 37);
  assert.equal(back.challenges[1], 1);
  assert.equal(back.stars[12], 2);
  // lo roto se descarta
  const broken = loadProgress({ stars: {}, best: { pulpo: ['x', -3, 2.5] }, challenges: { pulpo: 'mucho' } });
  assert.deepEqual(broken.best.slice(10, 13), [0, 0, 0]);
  assert.equal(broken.challenges[1], 0);
});

test('el camino de la temática lleva el nodo del Reto después del nivel 10, de oro, más grande y con trofeo', () => {
  const node = fn('challengeNode');
  assert.match(node, /challengeFor\(state\.progress, t, levelBudget\)/);
  assert.match(node, /class="node challenge"/);
  assert.match(node, /data-action="challenge" data-arg="\$\{t\}"/);
  assert.match(node, /\$\{TROPHY\}/);
  assert.match(node, /\$\{TROPHY\}<span class="challenge-word" aria-hidden="true">Reto<\/span><\/button>/, '«Reto» va dentro del círculo');
  assert.match(node, /class="challenge-medal"[^>]*>\$\{challenge\.won\}/, 'cuántos retos superados');
  assert.match(fn('showTheme'), /const challenge = challengeNode\(t\);[\s\S]*\$\{challenge\}/);
  assert.match(game, /else if \(action === 'challenge'\) startChallenge\(Number\(arg\)\);/);
  assert.match(rule('.node.challenge'), /--size: 18cqw;/, 'más grande que los niveles (12cqw) y que el 10.º (15.5cqw)');
  assert.match(rule('.node.challenge button'), /#f0b43c/);
  assert.match(rule('.challenge-word'), /text-transform: uppercase;/);
});

test('el Reto se juega con su límite, con una tarjeta dorada que cuenta la mejor jugada', () => {
  assert.match(game, /const shotLimit = \(\) => state\.challenge\?\.limit \?\? levelBudget\(state\.levelIndex\)\.shots;/);
  assert.match(game, /const shotsLeft = \(\) => shotLimit\(\) \+ state\.bonus - state\.shots;/);
  assert.match(fn('startLevel'), /state\.challenge = challenge;/, 'un nivel normal borra el reto');
  const start = fn('startChallenge');
  assert.match(start, /startLevel\(challenge\.index, \{ challenge \}\)/);
  assert.match(start, /challenge: true,\s*title: 'Reto'/);
  assert.match(start, /Tu mejor jugada fue en «<strong>\$\{esc\(LEVELS\[challenge\.index\]\.name\)\}<\/strong>»: lo pasaste con <strong>\$\{challenge\.best\}<\/strong> disparos/);
  assert.match(start, /Supérala con <strong>\$\{challenge\.limit\}<\/strong>/);
  assert.match(fn('showOverlay'), /ui\.card\.classList\.toggle\('challenge', challenge\)/);
  assert.match(rule('.card.challenge'), /var\(--gold\)/);
  assert.match(game, /RETO · \$\{THEMES\[lv\.theme\]\.name\.toUpperCase\(\)\}/, 'el cartel del principio dice que es un reto');
});

test('ganar un Reto apunta la mejor jugada sin tocar las estrellas; perderlo no quita nada', () => {
  assert.match(game, /if \(isCleared\(state\.grid\) && state\.challenge\) \{\s*winChallenge\(\);\s*return;\s*\}/);
  const win = fn('winChallenge');
  assert.match(win, /recordChallenge\(state\.progress, index, used\)/);
  assert.doesNotMatch(win, /recordWin/);
  assert.match(win, /store\.set\(progressKey\(\), serializeProgress\(state\.progress\)\)/);
  assert.match(win, /title: '¡Reto superado!'/);
  assert.match(game, /recordWin\(state\.progress, index, stars, \{ shots: shotsUsed\(\) \}\)/, 'cada nivel ganado apunta sus disparos');
  const lose = fn('checkLose');
  assert.match(lose, /title: 'Reto no superado'/);
  assert.match(lose, /startChallenge\(challenge\.theme\)/);
});

test('al ganar el nivel 10, lo primero que se ofrece es jugar el Reto, antes de pasar de animal', () => {
  const settle = fn('settle');
  // en cuanto se gana el último nivel de la temática, si tiene Reto (siempre, no solo la primera vez)
  assert.match(settle, /const challenge = endsTheme \? challengeFor\(state\.progress, t, levelBudget\) : null;/);
  assert.match(settle, /\.\.\.\(challenge \? \[\{ label: 'Jugar el Reto', onClick: \(\) => startChallenge\(t\) \}\] : \[\]\),\s*\.\.\.\(isLast/, 'el Reto va el primero, con el foco');
  assert.match(settle, /class="challenge-note">\$\{TROPHY\} Reto: repite «\$\{esc\(LEVELS\[challenge\.index\]\.name\)\}» con \$\{challenge\.limit\} disparos/);
  assert.doesNotMatch(settle, /newChallenge/);
});
