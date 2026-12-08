// Las burbujas especiales del mapa nuevas en el juego (+1, −1, transparente,
// piedra, coral, pez globo, candado y llave, perla reina): su dibujo, su
// tarjeta, la mira y cómo se gana. Las reglas están en specials.test.js; aquí,
// lo que necesita el DOM, comprobado en el código como en bowls.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = fs.readFileSync(path.join(root, 'src/game.js'), 'utf8');

const fn = (name) => game.match(new RegExp(`\\nfunction ${name}\\([\\s\\S]*?\\n\\}`))[0];

test('cada especial nueva tiene su tarjeta de presentación la primera vez que sale', () => {
  const intros = game.match(/const BUBBLE_INTROS = \[[\s\S]*?\n\];/)[0];
  for (const [kind, is] of [
    ['plus', 'isPlus'],
    ['minus', 'isMinus'],
    ['ghost', 'isGhost'],
    ['stone', 'isStone'],
    ['coral', 'isCoral'],
    ['puffer', 'isPuffer'],
    ['lock', 'isLock\\(v\\) \\|\\| isKey\\(v\\)'],
    ['queen', 'isQueen'],
  ]) {
    assert.match(intros, new RegExp(`\\{ kind: '${kind}', is: (\\(v\\) => )?${is}, sample: [^,]+, title: '¡[^']+!', text: '[^']+' \\}`), kind);
  }
});

test('se dibujan todas: las de color con su dibujo encima de la perla y las sin color con su sprite', () => {
  const marked = game.match(/const MARKED = \[[\s\S]*?\n\];/)[0];
  for (const [is, mark] of [['isCoral', 'drawCoralMark'], ['isPuffer', 'drawPufferMark'], ['isLock', 'drawLockMark'], ['isKey', 'drawKeyMark'], ['isQueen', 'drawCrownMark']]) {
    assert.match(marked, new RegExp(`\\{ is: ${is}, halo: ('[\\d,]+'|null), mark: \\(c, x, y, s\\) => ${mark}\\(c, x, y, s\\) \\}`), is);
    assert.match(game, new RegExp(`\\nfunction ${mark}\\(ctx, x, y, scale\\) \\{`), mark);
  }
  const draw = fn('drawBubble');
  assert.match(draw, /const marked = MARKED\.find\(\(m\) => m\.is\(color\)\);/);
  assert.match(draw, /isPlus\(color\) \? plusSprite : isMinus\(color\) \? minusSprite : isStone\(color\) \? stoneSprite : ghostSprite/);
  assert.match(game, /const plusSprite = badgeSprite\(PLUS_TONE, '\+1', /);
  assert.match(game, /const minusSprite = badgeSprite\(MINUS_TONE, '−1', /);
  // las chispas al romperse salen de su tono
  for (const tone of ['PLUS_TONE', 'MINUS_TONE', 'GHOST_TONE', 'STONE_TONE']) assert.match(fn('toneOf'), new RegExp(`return ${tone};`));
});

test('después de cada jugada pasa lo mismo que en el bot (endTurn) y los corales que crecen se ven', () => {
  const settle = fn('settle');
  assert.match(settle, /state\.turns = \(state\.turns \?\? 0\) \+ 1;\s*const \{ grown \} = endTurn\(state\.grid, state\.turns, inView\(\)\);\s*coralFeedback\(grown\);/);
  assert.doesNotMatch(settle, /rotateAnchors|rotateChameleons/);
  assert.match(fn('startLevel'), /state\.turns = 0;/);
});

test('se gana sin quitar las piedras ni las transparentes: las que quedan se desvanecen', () => {
  const settle = fn('settle');
  assert.match(settle, /if \(isCleared\(state\.grid\)\) clearLeftovers\(\);\s*if \(isCleared\(state\.grid\) && state\.challenge\)/);
  assert.doesNotMatch(game, /isEmpty\(/);
  // el contador «quedan», la barra de arriba y el aviso al perder cuentan igual (bubblesLeft)
  assert.match(fn('updateHud'), /const left = state\.grid \? bubblesLeft\(state\.grid\) : 0;/);
  assert.match(fn('startLevel'), /state\.startBubbles = bubblesLeft\(state\.grid\);/);
  assert.match(fn('checkLose'), /const left = bubblesLeft\(state\.grid\);/);
});

test('+1 y −1: lo devuelto vuela al contador y lo quitado se ve enseguida, en rojo', () => {
  const bonus = fn('starfishBonus');
  assert.match(bonus, /state\.bonus \+= res\.bonus;/);
  assert.match(bonus, /type: 'starfly', kind: 'plus', [^}]*amount: 1/);
  assert.match(bonus, /type: 'countertext', text: `−\$\{res\.penalty\}`, color: '#ff6b85'/);
  assert.match(fn('drawScreenEffects'), /if \(e\.kind === 'plus'\) drawBubble\(ctx, x, y, PLUS,/);
  assert.match(fn('land'), /starfishBonus\(res, 0, at\);/);
});

test('peces globo, reinas y llaves se ven al saltar, con la bola y con el cohete', () => {
  assert.match(fn('land'), /newSpecialsFeedback\(res\);/);
  assert.match(fn('shootRocket'), /newSpecialsFeedback\(res, lastHit\);/);
  const fx = fn('newSpecialsFeedback');
  for (const part of ['res.puffs', 'res.queens', 'res.unlocked']) assert.ok(fx.includes(part), part);
});

test('la mira prueba la jugada en una copia: marca lo que rompería en cadena, las +1 y las −1 que tocaría', () => {
  const aim = fn('drawAim');
  assert.match(aim, /placeBubble\(cloneGrid\(state\.grid\), row, col, color, \{ visible: inView\(\) \}\)/);
  assert.match(aim, /placeMine\(cloneGrid\(state\.grid\), row, col, \{ visible: inView\(\) \}\)/, 'la mina también, sin las piedras');
  assert.match(aim, /drawTargetRings\(pc\.chainTargets\.map/);
  assert.match(aim, /drawTouchMarks\(pc\.plusTargets, state\.armed \? null : '\+1', /);
  assert.match(aim, /drawTouchMarks\(pc\.minusTargets, '−1', /);
  // la transparente no hace falta tratarla aquí: aimShot usa simulateShot, que la atraviesa
  assert.match(fn('aimShot'), /simulateShot\(state\.grid,/);
});
