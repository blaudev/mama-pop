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
  assert.match(specials, /gap: calc\(var\(--icon\) \* 0\.9\);/, 'con aire entre los iconos');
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

test('los botones de las ayudas no laten sin parar ni rebotan al cargarlos', () => {
  assert.doesNotMatch(css, /\.special:not\(:disabled\) \{\s*animation/, 'el botón con ayudas no late');
  const pressed = css.match(/\.special\[aria-pressed='true'\] \{[\s\S]*?\}/)[0];
  assert.doesNotMatch(pressed, /animation/, 'cargado se queda quieto');
  assert.match(pressed, /transform: translateY\(-6px\) scale\(1\.1\);/, 'pero sigue levantado');
  assert.doesNotMatch(css, /@keyframes special-(breathe|armed)/);
});

test('el animal cargado en el cañón flota sin temblar', () => {
  const draw = game.match(/function drawRocket\([\s\S]*?\n\}/)[0];
  const idle = draw.match(/if \(mode === 'idle'\) \{([\s\S]*?)\} else/)[1];
  assert.doesNotMatch(idle, /ox =|wobble =/, 'sin tembleque de lado a lado');
  assert.match(idle, /oy = Math\.sin\(t \* 2\.4\) \* 2;/);
  assert.doesNotMatch(game, /function (hopAt|rumbleAt)\(/);
});

test('el botón ☰ abre la pantalla de menú, sin salir del nivel hasta elegir otra cosa', () => {
  assert.match(html, /<button id="maps" class="icon-btn" type="button" aria-label="Menú">☰<\/button>/);
  const hamburger = game.match(/ui\.maps\.addEventListener\('click', \(\) => \{[\s\S]*?\n\}\);/)[0];
  assert.match(hamburger, /showGameMenu\(\);/);
  assert.doesNotMatch(hamburger, /inLevel = false/, 'abrir el menú no deja el nivel');
  const menu = game.match(/function showGameMenu\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(menu, /levelInProgress\(\)\s*\?\s*`<button type="button" class="btn menu-resume" data-action="resume" data-focus>/, 'con un nivel a medias, lo primero es seguir');
  for (const action of ['theme', 'themes', 'help', 'dedication', 'reset-specials', 'reset-all']) assert.match(menu, new RegExp(`item\\('${action}'`), action);
  assert.match(menu, /state\.inLevel = false/, 'al ir a otra pantalla se deja el nivel');
  assert.match(game, /else if \(action === 'resume'\) hideOverlay\(\);/);
  assert.match(game, /else if \(action === 'reset-all'\) confirmResetAll\(\);/);
});

test('la cabecera de Animales ya no lleva botones: todo está en el menú', () => {
  const head = game.match(/function showMenu\(\) \{[\s\S]*?<\/header>/)[0];
  assert.doesNotMatch(head, /icon-btn/);
  assert.doesNotMatch(game, /RESET_ICON/);
});

test('poner las ayudas a cero pregunta antes y vuelve al menú', () => {
  assert.match(game, /else if \(action === 'reset-specials'\) confirmResetSpecials\(\);/);
  const confirm = game.match(/function confirmResetSpecials\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(confirm, /label: 'Cancelar', onClick: showGameMenu \},\s*\{\s*label: 'Sí, a cero'/, 'Cancelar va primero, con el foco');
  assert.match(confirm, /resetSpecials\(\);/);
  const reset = game.match(/function resetSpecials\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(reset, /state\.specials = \{\};/);
  assert.match(reset, /state\.armed = null;/);
  assert.match(reset, /updateSpecials\(\);/, 'y se guarda');
});

test('empezar de cero pregunta antes y borra todo lo guardado menos el sonido', () => {
  const confirm = game.match(/function confirmResetAll\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(confirm, /label: 'Cancelar', onClick: showGameMenu \},\s*\{ label: 'Sí, borrar todo', onClick: resetAll \}/);
  assert.match(game, /const KEEP_ON_RESET = \['muted'\];/);
  const reset = game.match(/function resetAll\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(reset, /k\.startsWith\('bubblepop:'\) && !KEEP_ON_RESET\.includes/);
  assert.match(reset, /localStorage\.removeItem\(k\)/);
  assert.match(reset, /location\.reload\(\)/);
  assert.match(css, /\.menu-item\.danger \{/, 'en rojo');
});

test('el camino de niveles se mide con el alto de la pantalla entera, no con el del tablero', () => {
  // con H (590) se estiraba hacia abajo y el botón de abajo tapaba los niveles 1 y 2
  assert.match(game, /const SCREEN_H = 680;/);
  assert.equal(BOARD.height + 90, 680, 'tablero + pie de las especiales');
  assert.match(game, /top:\$\{\(p\.y \/ SCREEN_H\) \* 100\}%/);
  assert.match(game, /top:\$\{\(y \/ SCREEN_H\) \* 100\}%/, 'el nodo del Reto también');
  assert.match(game, /<svg class="path" viewBox="0 0 \$\{W\} \$\{SCREEN_H\}"/);
  assert.doesNotMatch(game, /\/ H\) \* 100\}%/);
});

test('el Reto queda por debajo del nombre de la zona y no tapa los niveles', () => {
  // las zonas de nombre largo llegan casi al borde derecho: el Reto va por debajo de su etiqueta
  assert.match(game, /const CHALLENGE_SPOT = \{ x: 330, y: 266 \};/);
  assert.match(game, /y: Math\.round\(566 - i \* 33\),/);
});

test('el camino marca el último nivel jugado, también tras recargar', () => {
  // startLevel lo guarda (los Retos no cuentan) y showTheme lo marca
  const start = game.slice(game.indexOf('function startLevel('), game.indexOf('function startLevel(') + 600);
  assert.match(start, /if \(!challenge\) \{ state\.lastLevel = index; store\.set\(lastLevelKey\(\), index\); \}/);
  assert.match(game, /lastLevel: store\.get\(START_BOUNCE \? 'rebote-last-level' : 'last-level', null\)/);
  const theme = game.slice(game.indexOf('function showTheme('), game.indexOf('let foot;'));
  assert.match(theme, /const isLast = state\.lastLevel === first \+ i;/);
  assert.match(theme, /isLast && 'last'/);
  assert.match(theme, /<span class="node-last" aria-hidden="true">Último<\/span>/);
  assert.match(theme, /isLast \? ', el último que jugaste' : ''/);
  assert.match(css, /\.node\.last button \{/);
  assert.match(css, /\.node-last \{/);
  assert.match(css, /\.node\.boss \.node-last \{[^}]*left: calc\(100% \+ 8px\)/); // el 10 no pisa la zona
});
