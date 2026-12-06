import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// El audio del móvil: game.js necesita el DOM y Web Audio, así que se
// comprueba en el código, como en pwa.test.js.

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');

test('el audio se desbloquea con los gestos que el móvil acepta', () => {
  // poner el dedo (pointerdown) no cuenta como gesto en el móvil: hay que escuchar al soltar
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) assert.ok(game.includes(`'${ev}'`), `falta desbloquear el audio con ${ev}`);
  assert.match(game, /for \(const ev of \[[^\]]*'touchend'[^\]]*\]\) \{\s*window\.addEventListener\(ev, \(\) => sfx\.ensure\(\)/);
});

test('el audio se reanuda aunque iOS lo haya dejado «interrupted»', () => {
  const ensure = game.match(/function ensure\(\) \{[\s\S]*?\n  \}/)[0];
  assert.match(ensure, /ctx\.state !== 'running'/, 'debe reanudar en cualquier estado que no sea running');
  assert.doesNotMatch(ensure, /=== 'suspended'/);
  assert.match(game, /visibilitychange[\s\S]{0,80}sfx\.wake\(\)/, 'al volver a la pestaña se reanuda');
});

test('los sonidos no se basan en tonos puros por debajo de 300 Hz (el móvil no los da)', () => {
  const block = game.slice(game.indexOf('const sfx = (() => {'), game.indexOf('\n})();', game.indexOf('const sfx = (() => {')));
  // ninguna nota empieza por debajo de 300 Hz: tone(123, …) o fm(123, …) con número literal
  for (const m of block.matchAll(/\b(?:tone|fm)\((\d+(?:\.\d+)?)\s*,/g)) {
    assert.ok(Number(m[1]) >= 300, `nota de ${m[1]} Hz: en el altavoz del móvil no se oye`);
  }
});
