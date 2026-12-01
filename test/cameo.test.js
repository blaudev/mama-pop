import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCameo, cameoPose } from '../src/cameo.js';

const left = () => 0.9; // dir = -1
const right = () => 0.1; // dir = 1

test('cameoPose: empieza y acaba fuera de la pantalla, cruzándola', () => {
  const c = makeCameo(378, 680, right);
  assert.equal(c.dir, 1);
  assert.ok(cameoPose(c, 0).x < 0, 'empieza a la izquierda, fuera');
  assert.ok(cameoPose(c, c.dur).x > 378, 'acaba a la derecha, fuera');
  assert.equal(cameoPose(c, c.dur).done, true);
  const back = makeCameo(378, 680, left);
  assert.equal(back.dir, -1);
  assert.ok(cameoPose(back, 0).x > 378);
  assert.ok(cameoPose(back, back.dur).x < 0);
});

test('cameoPose: cruza nadando sin pararse ni saludar', () => {
  const c = makeCameo(378, 680, right);
  let prev = cameoPose(c, 0).x;
  for (let t = 0.5; t <= c.dur; t += 0.5) {
    const pose = cameoPose(c, t);
    assert.ok(pose.x > prev, `sigue avanzando en el segundo ${t}`);
    assert.equal(pose.waving, undefined, 'ya no saluda');
    prev = pose.x;
  }
});
