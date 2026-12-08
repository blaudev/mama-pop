import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { animalArt, prizeTitle, titleLines } from '../src/prize.js';
import { THEME_ART } from '../src/animals.js';

// El cohete es el animal de la zona, y su premio lo celebra.
// La animación necesita el DOM; aquí se comprueban los dibujos, los textos y
// cómo los usa game.js.

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('animalArt: el animal en un cuadro de 200, girado hacia arriba si nada de lado', () => {
  const side = THEME_ART.caballito; // mira a la izquierda
  assert.match(animalArt(side), /viewBox="0 0 200 200"/);
  assert.match(animalArt(side), /rotate\(0 100 75\)/, 'en el botón se ve de perfil');
  assert.match(animalArt(side, { up: true }), /rotate\(90 100 75\)/, 'en el cañón mira hacia arriba');
  assert.match(animalArt(THEME_ART.tortuga, { up: true }), /rotate\(0 100 75\)/, 'la tortuga ya está vista desde arriba');
  assert.ok(animalArt(side).includes(side.svg));
});

test('prizeTitle y titleLines: el nombre del animal, en dos líneas si es largo', () => {
  assert.equal(prizeTitle('Tortuga'), '¡TORTUGA!');
  assert.equal(prizeTitle('Pez ángel'), '¡PEZ ÁNGEL!');
  assert.deepEqual(titleLines('¡TORTUGA!'), ['¡TORTUGA!']);
  assert.deepEqual(titleLines('¡CARACOL DE ESCAMAS!'), ['¡CARACOL', 'DE ESCAMAS!']);
  assert.deepEqual(titleLines('¡CABALLITODEMARLARGO!'), ['¡CABALLITODEMARLARGO!'], 'sin espacios no se parte');
});

test('el botón del cohete enseña el animal de la zona', () => {
  assert.doesNotMatch(html, /class="hull"|class="fins"/, 'ya no hay dibujo de cohete en el botón');
  assert.match(html, /id="rocket-art"/);
  const update = game.match(/function updateSpecials\(gained = null\) \{[\s\S]*?\n\}/)[0];
  assert.match(update, /ui\.rocketArt\.innerHTML = animalArt\(THEME_ART\[hero\]\);/);
  assert.match(update, /kind === ROCKET \? heroName\(\)/, 'el botón se llama como el animal');
  assert.match(game, /const heroKey = \(\) => THEMES\[themeOf\(state\.levelIndex\)\]\.key/);
});

test('en el cañón y en vuelo se pinta el animal mirando hacia arriba', () => {
  const draw = game.match(/function drawRocket\([\s\S]*?\n\}/)[0];
  assert.match(draw, /heroImage\(heroKey\(\)\)/);
  assert.match(game, /const heroImage = \(key\) => svgImage\(animalArt\(THEME_ART\[key\], \{ up: true \}\)\)/);
});

test('al ganar el cohete se celebra con el animal y vuela a su botón', () => {
  const award = game.match(/function award\(kind, i = 0\) \{[\s\S]*?\n\}/)[0];
  assert.match(award, /if \(isRocket\(kind\)\) \{[\s\S]*celebrate\(ui\.prize, button/);
  assert.match(award, /art: animalArt\(THEME_ART\[heroKey\(\)\]\),/, 'salta el animal');
  assert.match(award, /title: prizeTitle\(heroName\(\)\),/, 'con su nombre');
  assert.match(award, /sfx\.prize\(\)/, 'suena el premio');
  assert.match(award, /onArrive[\s\S]*sfx\.store\(\)/, 'suena al guardarse en el botón');
});

test('mientras se celebra no se dispara', () => {
  const shoot = game.match(/function shoot\(\) \{\n.*\n/)[0];
  assert.match(shoot, /state\.celebrating\) return;/);
  assert.match(game, /onFly: \(\) => \(state\.celebrating = false\)/, 'se puede volver a disparar cuando sale volando');
});

test('ya no hay supercohete: ni carga en el botón, ni corona, ni mejora', () => {
  assert.doesNotMatch(html, /rocket-charge|class="fill"/, 'el botón ya no lleva la carga');
  assert.doesNotMatch(game, /SUPER_ROCKET|superRocket|rocketCharge|forfeitSuper|CROWN_SVG/);
  assert.doesNotMatch(css, /\.special\.rocket\.super|\.special \.charge|\.crown/);
});

test('la mira del cohete no tapa las burbujas: láser fino y encima las que rompe', () => {
  const aim = game.match(/function drawRocketAim\(\) \{[\s\S]*?\n\}/)[0];
  assert.doesNotMatch(aim, /ctx\.fill\(\)/, 'sin cono relleno');
  assert.match(aim, /drawLaser\(shot\.points, ROCKET_GLOW, null\);\s*drawTargetRings\(shot\.cells, \{ fill: true \}\);/, 'las marcas van encima del láser');
});

test('la mina marca lo que va a romper igual que el cohete: teñido y con aro', () => {
  const aim = game.match(/function drawAim\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(aim, /if \(pc\.targets\) drawTargetRings\(pc\.targets\.map\(\(\[r, c\]\) => \(\{ row: r, col: c \}\)\), \{ fill: true \}\);/);
});
