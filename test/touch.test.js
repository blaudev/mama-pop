import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Mantener el dedo pulsado en el tablero no hace nada: ni vibra (pulsación
// larga del navegador) ni el juego mira cuánto dura para cambiar de bola.
// game.js necesita el DOM, así que se comprueba en el código, como en pwa.test.js.

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('el tablero anula la pulsación larga del navegador', () => {
  const game = read('src/game.js');
  assert.match(
    game,
    /canvas\.addEventListener\('touchstart', \(e\) => e\.preventDefault\(\), \{ passive: false \}\)/,
    'falta anular el gesto táctil del navegador en el canvas (sin passive: false no se puede)',
  );
  const canvasRule = read('styles.css').match(/\ncanvas \{([^}]*)\}/);
  assert.ok(canvasRule, 'styles.css no tiene la regla del canvas');
  assert.match(canvasRule[1], /-webkit-touch-callout: none/, 'iOS: falta quitar el menú de la pulsación larga');
});

test('tocar el lanzador cambia la bola dure lo que dure la pulsación', () => {
  const game = read('src/game.js');
  const swapLine = game.split('\n').find((l) => /g\.wasOnLauncher && onLauncher\(p\)/.test(l));
  assert.ok(swapLine, 'no se encuentra la condición del cambio de bola');
  assert.doesNotMatch(swapLine, /downAt|performance\.now/, 'el cambio de bola no debe depender del tiempo pulsado');
});
