// Peceras de las ayudas: cada botón se llena con sus hitos, un +1 vuela de
// las burbujas al botón y, al fallar, la del cohete se vacía con humo. Las
// reglas están en logic.test.js; aquí, lo que necesita el DOM, comprobado en
// el código como en pwa.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const fn = (name) => game.match(new RegExp(`\\nfunction ${name}\\([\\s\\S]*?\\n\\}`))[0];
const rule = (selector) => css.match(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[\\s\\S]*?\\n\\}`))[0];

test('cada botón de ayuda lleva su pecera con agua', () => {
  for (const kind of ['rocket', 'mine', 'rainbow']) {
    const button = html.match(new RegExp(`<button id="special-${kind}"[\\s\\S]*?</button>`))[0];
    assert.match(button, /<span class="bowl" aria-hidden="true"><span class="water"><\/span><\/span>/, kind);
  }
});

test('el agua sube con --fill y la pecera no se sale del botón redondo', () => {
  assert.match(rule('.special .water'), /height: calc\(var\(--fill\) \* 100%\);/);
  assert.match(rule('.special .water'), /transition: height/);
  assert.match(rule('.special .bowl'), /overflow: hidden;/);
  assert.match(rule('.special .bowl'), /border-radius: 50%;/);
  for (const kind of ['rocket', 'mine', 'rainbow']) assert.match(rule(`.special.${kind}`) + css, new RegExp(`\\.special\\.${kind} \\{\\s*--water-hi:`));
  const calm = css.match(/@media \(prefers-reduced-motion: reduce\) \{\s*\.special,[\s\S]*?\n\}/)[0];
  assert.match(calm, /\.special \.water::before/, 'la ola se para con movimiento reducido');
});

test('la pecera espera a que llegue el +1 para subir', () => {
  assert.match(fn('updateSpecials'), /if \(!ui\.specials\[kind\]\.flying\) showFill\(kind\);/);
  assert.match(fn('showFill'), /--fill/);
  assert.match(fn('showFill'), /state\.bowls\[kind\] \?\? 0\) \/ GOALS\[kind\]/);
});

test('solo los disparos normales llenan las peceras, también los que fallan (para vaciar la del cohete)', () => {
  const land = fn('land');
  assert.match(land, /\} else \{\s*sfx\.stick\(\);\s*state\.streak = 0;\s*\}\s*\/\/[^\n]*\n\s*if \(!p\.special\) fillBowls\(res, at\);/);
  assert.doesNotMatch(game, /earnedSpecials/);
});

test('fillBowls guarda lo que lleva cada pecera, lanza un +1 por hito y vacía con humo', () => {
  const fill = fn('fillBowls');
  assert.match(fill, /advanceProgress\(state\.bowls, state\.specials, res\.popped\.length, res\.dropped\.length, res\.group \?\? 0\)/);
  assert.match(fill, /\[RAINBOW\]: at \}/, 'el +1 del arcoíris sale de la bola, que es la que junta el grupo');
  // el grupo se mide antes de colocar la bola, solo con lo que junta ella
  assert.match(fn('land'), /const match = matchPreview\(state\.grid, row, col, p\.color\);\s*res = placeBubble\(.*\);\s*res\.group = match\.pops \? match\.cells\.length \+ 1 : 0;/);
  assert.match(fill, /store\.set\('bowls', state\.bowls\)/);
  assert.match(fill, /step\.drained\.forEach\(drainBowl\)/);
  assert.match(fill, /step\.filled\.forEach\(\(kind, i\) => flyPlusOne\(kind, from\[kind\], i, step\.earned\.includes\(kind\)\)\)/);
  assert.match(fill, /\[MINE\]: centroid\(res\.dropped, at\)/, 'el +1 de la mina sale del racimo que cae');
  assert.match(game, /bowls: normalizeProgress\(store\.get\('bowls', null\)\)/, 'lo que lleva se guarda entre niveles');
});

test('el +1 vuela al botón y, si llena la pecera, se gana la ayuda al llegar', () => {
  const fly = fn('flyPlusOne');
  assert.match(fly, /plus\.className = 'plus-one'/);
  assert.match(fly, /plus\.textContent = '\+1'/);
  assert.match(fly, /stageCenter\(entry\.btn\)/);
  assert.match(fly, /showFill\(kind, 1\)/);
  assert.match(fly, /award\(kind, i\)/);
  assert.match(fly, /calmMotion\(\)/, 'con movimiento reducido no vuela');
  assert.match(rule('.plus-one'), /color: var\(--c\);/);
});

test('al fallar, la pecera se vacía y sale humo de donde estaba el agua', () => {
  const drain = fn('drainBowl');
  assert.match(drain, /showFill\(kind, 0\)/);
  assert.match(drain, /puff\.className = 'smoke'/);
  assert.match(rule('.smoke'), /border-radius: 50%;/);
  assert.match(html, /<div id="fly" class="fly-layer" aria-hidden="true"><\/div>\s*<div id="prize"/);
  assert.match(rule('.fly-layer'), /pointer-events: none;/);
});

test('el cohete se celebra con su nueva meta y poner las ayudas a cero vacía también las peceras', () => {
  assert.match(game, /subtitle: `\$\{GOALS\[ROCKET\]\} disparos seguidos sin fallar`/);
  const reset = fn('resetSpecials');
  assert.match(reset, /state\.bowls = \{\};/);
  assert.match(reset, /store\.set\('bowls', state\.bowls\)/);
  assert.match(fn('confirmResetSpecials'), /Las peceras también se vaciarán/);
});

test('las peceras no pisan el progreso de los niveles (state.progress, las estrellas)', () => {
  // con las dos en `progress`, la de las peceras anulaba las estrellas y el menú no abría
  const literal = game.match(/\nconst state = \{[\s\S]*?\n\};/)[0];
  assert.equal(literal.match(/\n  progress:/g).length, 1, 'progress solo una vez en el estado');
  assert.doesNotMatch(game, /state\.progress\[kind\]|state\.progress = (step|\{\}|normalizeProgress)/);
  assert.doesNotMatch(game, /store\.(get|set)\('progress'/, 'la clave guardada de las peceras es otra');
});
