import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOARD } from '../src/levels.js';
import { RING_R, HOVER_GROW } from '../src/launcher.js';

// Disposición «A1»: el lanzador más cerca de las bolas, las especiales en un
// pie bajo el tablero y la mira láser del color de la burbuja. Lo que necesita
// el DOM se comprueba en el código, como en pwa.test.js.

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('el lanzador está cerca del frente del mapa y su aro cabe en el tablero', () => {
  assert.equal(BOARD.height, 590);
  assert.equal(BOARD.shooterY, 498);
  assert.ok(BOARD.shooterY - BOARD.frontY <= 170, 'el lanzador queda lejos de las bolas');
  assert.ok(BOARD.shooterY + 2 * (RING_R + HOVER_GROW) <= BOARD.height, 'el aro se sale por abajo');
});

test('las especiales van en un pie bajo el tablero, que con él mide 378 × 680', () => {
  assert.match(css, /#board \{\s*height: calc\(590 \/ 680 \* 100%\);/);
  const specials = css.match(/\n\.specials \{[\s\S]*?\n\}/)[0];
  assert.match(specials, /bottom: 0;/);
  assert.match(specials, /height: calc\(90 \/ 680 \* 100%\);/);
  assert.match(specials, /justify-content: center;/);
  assert.doesNotMatch(specials, /flex-direction: column/, 'ya no es una columna sobre el tablero');
  assert.equal(BOARD.height + 90, 680);
  assert.match(html, /<canvas id="board"[^>]*><\/canvas>\s*<nav class="specials"/);
});

test('la escena se pega abajo y se recorta por arriba, sin aplastarse', () => {
  assert.match(game, /const SCENE_PX_H = 680;/);
  assert.match(game, /const SY = SCENE_PX_H \/ SCENE_H;/);
  assert.match(game, /ctx\.drawImage\(sceneFor\(key\), 0, SCENE_TOP, W, SCENE_PX_H\)/);
});

test('la mira es un láser del color de la burbuja, con la punta apagada junto al aro', () => {
  const aim = game.match(/function drawAim\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(aim, /COLORS\[ghost\]\?\.glow/, 'el haz toma el color de la burbuja');
  assert.match(aim, /drawLaser\(shot\.points, glow, tip\)/);
  assert.doesNotMatch(aim, /'#fff';\s*for \(let i = 0; i < pts\.length/, 'sin los puntitos blancos de antes');
  const laser = game.match(/function drawLaser\([\s\S]*?\n\}/)[0];
  assert.match(laser, /globalCompositeOperation = 'destination-out'/, 'la punta se borra con un degradado');
  for (const c of game.match(/const COLORS = \[[\s\S]*?\];/)[0].matchAll(/\{ base[^}]*\}/g)) {
    assert.match(c[0], /glow: '#[0-9a-f]{6}'/, `color sin glow: ${c[0]}`);
  }
});

test('el aro del lanzador y el cañón brillan del color de lo que hay cargado', () => {
  const shooter = game.match(/function drawShooter\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(shooter, /const glow = aimGlow\(\);/);
  assert.match(shooter, /ctx\.shadowColor = glow;/);
  assert.match(game, /function aimGlow\(\) \{[\s\S]*?COLORS\[state\.current\]\?\.glow/);
});
