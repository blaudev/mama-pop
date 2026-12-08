// Modo Rebote: la bola no se pega a las burbujas. Rebota en las paredes, en
// el techo (lo de arriba de la pantalla) y en las burbujas, y rompe cada una
// que toca, sea del color que sea. Se desvanece cuando, bajando, pasa la
// burbuja más baja. Lógica pura, sin DOM: el juego calcula aquí el recorrido
// entero antes de animarlo (como el cohete), así que se puede probar.

import {
  rowHeight,
  cellCenter,
  bottomY,
  findFloating,
  colorsOf,
  starBonus,
  isStone,
  isGhost,
  isShell,
  shellColor,
  isPlus,
  isMinus,
} from './logic.js';

/** Distancia de choque con una burbuja, como fracción de 2R (un poco menos que tocarse, para colarse por los huecos). */
export const BOUNCE_CONTACT = 0.9;
/** Tras rebotar en una burbuja, la bola sube o baja al menos esto (fracción de la velocidad): nunca casi horizontal. */
export const BOUNCE_MIN_DY = 0.3;
/** Tope de recorrido (px): con piedras, la bola podría rebotar sin fin. */
export const BOUNCE_MAX_LENGTH = 14000;

const EPS = 1e-9;

function remove(grid, cells, dist) {
  return cells.map(([row, col]) => {
    const color = grid.cells[row][col];
    grid.cells[row][col] = null;
    return { row, col, color, dist };
  });
}

/** Primer momento (0 < t ≤ s) en que una bola en (x, y) que va hacia (dx, dy) toca el círculo de centro c y radio `reach`. */
function hitTime(x, y, dx, dy, c, reach, s) {
  const fx = x - c.x;
  const fy = y - c.y;
  const b = fx * dx + fy * dy;
  if (b >= 0) return Infinity; // se aleja (o lo roza de lado)
  const disc = b * b - (fx * fx + fy * fy - reach * reach);
  if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc);
  return t > -EPS && t <= s ? Math.max(t, 0) : Infinity;
}

/**
 * Recorrido completo de una bola de rebote. Cambia `grid`: rompe lo que toca y
 * suelta lo que se queda colgando.
 *
 * @param angle radianes desde el eje X positivo, hacia arriba (π/2 = recto).
 * @param topY  el techo, en coordenadas del mapa (lo de arriba de la pantalla).
 * @returns {{
 *   points: {x:number,y:number,dist:number}[],   cada rebote y el final; dist = px recorridos hasta ahí
 *   popped: {row,col,color,dist}[],              las que rompe, en orden
 *   dropped: {row,col,color,dist}[],             las que caen, con el dist de la que las sujetaba
 *   uncovered: {row,col,color,dist}[],           las de dos golpes que destapa
 *   refund: number, penalty: number, bonus: number,
 *   length: number, end: 'below'|'cap'|'hit'
 * }}
 * Con `untilHit` para en la primera burbuja que toca, sin cambiar nada: es la
 * mira, que así enseña el camino hasta el primer choque tal como será.
 */
export function bounceShot(grid, start, angle, R, width, topY, { step = R * 2, maxLength = BOUNCE_MAX_LENGTH, untilHit = false } = {}) {
  let { x, y } = start;
  let dx = Math.cos(angle);
  let dy = -Math.sin(angle);
  let dist = 0;
  const points = [{ x, y, dist }];
  const popped = [];
  const dropped = [];
  const uncovered = [];
  let refund = 0;
  let penalty = 0;
  let bottom = bottomY(grid, R);
  const reach = 2 * R * BOUNCE_CONTACT;
  const rh = rowHeight(R);
  const ceiling = topY + R;
  let end = 'cap';

  const move = (t) => {
    x += dx * t;
    y += dy * t;
    dist += t;
  };
  const mark = () => points.push({ x, y, dist });

  for (let i = 0; i < 100000; i++) {
    const s = Math.min(step, maxLength - dist);
    if (s <= EPS) break;

    // el primer choque de este tramo: pared, techo o burbuja
    let t = Infinity;
    let event = null;
    if (dx < 0 && (R - x) / dx <= s) [t, event] = [Math.max(0, (R - x) / dx), 'wall'];
    if (dx > 0 && (width - R - x) / dx <= s) [t, event] = [Math.max(0, (width - R - x) / dx), 'wall'];
    if (dy < 0 && (ceiling - y) / dy <= s && (ceiling - y) / dy < t) [t, event] = [Math.max(0, (ceiling - y) / dy), 'ceiling'];
    let cell = null;
    const lo = Math.floor((Math.min(y, y + dy * s) - reach - R) / rh);
    const hi = Math.ceil((Math.max(y, y + dy * s) + reach - R) / rh);
    for (let r = Math.max(0, lo); r <= Math.min(grid.rows - 1, hi); r++) {
      for (let c = 0; c < grid.cols; c++) {
        const v = grid.cells[r][c];
        if (v == null || isGhost(v)) continue; // las transparentes se atraviesan
        const tc = hitTime(x, y, dx, dy, cellCenter(grid, r, c, R), reach, s);
        if (tc < t) [t, event, cell] = [tc, 'bubble', [r, c]];
      }
    }

    if (!event) {
      move(s);
      // bajando, ha pasado la burbuja más baja: se desvanece
      if (dy > 0 && y - R > bottom) {
        end = 'below';
        mark();
        break;
      }
      continue;
    }

    move(t);
    mark();
    if (event === 'wall') {
      dx = -dx;
    } else if (event === 'ceiling') {
      dy = -dy;
    } else if (untilHit) {
      end = 'hit';
      break;
    } else {
      const [r, c] = cell;
      const p = cellCenter(grid, r, c, R);
      const len = Math.hypot(x - p.x, y - p.y) || 1;
      const nx = (x - p.x) / len;
      const ny = (y - p.y) / len;
      const dot = dx * nx + dy * ny;
      dx -= 2 * dot * nx;
      dy -= 2 * dot * ny;
      if (Math.abs(dy) < BOUNCE_MIN_DY) {
        dy = (dy < 0 ? -1 : 1) * BOUNCE_MIN_DY;
        dx = (dx < 0 ? -1 : 1) * Math.sqrt(1 - dy * dy);
      }

      const v = grid.cells[r][c];
      if (isStone(v)) continue; // las piedras no se rompen
      if (isShell(v)) {
        grid.cells[r][c] = shellColor(v); // el primer golpe la destapa
        uncovered.push({ row: r, col: c, color: shellColor(v), dist });
        continue;
      }
      if (isPlus(v)) refund++;
      if (isMinus(v)) penalty++;
      popped.push(...remove(grid, [[r, c]], dist));
      dropped.push(...remove(grid, findFloating(grid), dist));
      bottom = bottomY(grid, R);
    }
  }
  if (end === 'cap' && points.at(-1).dist < dist) mark();

  return {
    points,
    popped,
    dropped,
    uncovered,
    refund,
    penalty,
    bonus: starBonus(popped, dropped) + refund - penalty,
    length: dist,
    end,
  };
}

/** Puntos de una bola de rebote: 10 por burbuja rota (20 si es del color de la bola) y lo que cae, como en el juego normal. */
export function bounceScore(res, ball) {
  const pops = res.popped.reduce((n, b) => n + (colorsOf(b.color).includes(ball) ? 20 : 10), 0);
  const n = res.dropped.length;
  return pops + (n ? n * 20 * Math.ceil(n / 4) : 0);
}
