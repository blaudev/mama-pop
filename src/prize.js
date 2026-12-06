// Premio «medalla» al ganar el cohete o el supercohete, que son el animal de
// la zona en la que se juega: el animal salta en grande en medio del tablero
// con rayos dorados girando detrás, cae su nombre («¡TORTUGA!») rebotando con
// confeti y, al final, vuela con una estela de chispas a su botón, que da un
// salto con un «+1». Va en una capa encima del tablero que no recibe toques.
// También están aquí los dibujos del animal y de la corona del súper, que usa
// el juego en el botón y en el cañón. Lo que no anima se prueba sin DOM.

const CONFETTI = ['#ff5a5f', '#ff8a2e', '#fff04a', '#4effa8', '#4fc0ff', '#c39cff', '#ffffff'];
const GOLD = '#ffd27a';

/** Corona del súper (SVG de 60 × 40). */
export const CROWN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" width="60" height="40" class="crown" aria-hidden="true"><path d="M4 36 L8 10 L20 24 L30 4 L40 24 L52 10 L56 36 Z" fill="#ffd27a" stroke="#7a3d08" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="22" r="4" fill="#ff3b45" stroke="#7a3d08" stroke-width="2"/><circle cx="16" cy="28" r="3" fill="#4fc0ff"/><circle cx="44" cy="28" r="3" fill="#4effa8"/></svg>`;

// grados que hay que girar cada dibujo para que el animal mire hacia arriba
const UP = { left: 90, right: -90, up: 0, front: 0 };

/**
 * Dibujo del animal `art` (de THEME_ART: { svg, facing }) centrado en un
 * cuadro de 200 × 200. Con `up`, girado para que mire hacia arriba, como sale
 * disparado. Lleva tamaño propio para poder pintarlo en el canvas.
 */
export function animalArt(art, { up = false } = {}) {
  const rot = up ? (UP[art.facing] ?? 0) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" aria-hidden="true"><g transform="translate(0 25) rotate(${rot} 100 75)">${art.svg}</g></svg>`;
}

/**
 * Dónde empieza el animal por arriba dentro de su cuadro de 200 (para poner
 * la corona encima): girado ocupa todo el alto; si no, deja 25 arriba.
 */
export function artTop(art, { up = false } = {}) {
  return up && (UP[art.facing] ?? 0) !== 0 ? 0 : 25;
}

/** Título del premio: «¡TORTUGA!» o, con el súper, «¡SÚPER TORTUGA!». */
export function prizeTitle(name, sup = false) {
  return `¡${sup ? 'SÚPER ' : ''}${name.toLocaleUpperCase('es')}!`;
}

/**
 * Parte un título largo en dos líneas lo más iguales posible, por un espacio,
 * para que quepa en el tablero sin que la letra quede diminuta.
 */
export function titleLines(text, max = 12) {
  if (text.length <= max) return [text];
  let best = null;
  for (let i = text.indexOf(' '); i > 0; i = text.indexOf(' ', i + 1)) {
    const longest = Math.max(i, text.length - i - 1);
    if (!best || longest < best.longest) best = { i, longest };
  }
  return best ? [text.slice(0, best.i), text.slice(best.i + 1)] : [text];
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function el(cls, html = '') {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  return e;
}

/** Lluvia de confeti y estrellas que sale de (x, y), en un canvas propio que se borra solo. */
function confetti(layer, { x, y, n = 90, power = 1 }) {
  const c = document.createElement('canvas');
  c.className = 'prize-confetti';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = layer.clientWidth;
  const H = layer.clientHeight;
  c.width = W * dpr;
  c.height = H * dpr;
  layer.append(c);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const parts = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
    const sp = (220 + Math.random() * 420) * power;
    return {
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 16,
      size: 4 + Math.random() * 5,
      color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
      star: Math.random() < 0.25,
    };
  });
  let last = performance.now();
  const start = last;
  function step(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    const age = (now - start) / 1000;
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 760 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, 2.4 - age));
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.star ? GOLD : p.color;
      if (p.star) {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? p.size * 0.45 : p.size * 1.1;
          const a = (i / 10) * Math.PI * 2;
          g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        g.fill();
      } else {
        g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      g.restore();
    }
    if (age < 2.6 && c.isConnected) requestAnimationFrame(step);
    else c.remove();
  }
  requestAnimationFrame(step);
}

/** El cohete vuela en curva desde donde está hasta el botón, dejando chispas. */
function flyToButton(layer, item, button) {
  return new Promise((resolve) => {
    const lr = layer.getBoundingClientRect();
    const from = item.getBoundingClientRect();
    const to = button.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const s = (to.width * 0.9) / from.width;
    Object.assign(item.style, {
      left: `${from.left - lr.left}px`,
      top: `${from.top - lr.top}px`,
      width: `${from.width}px`,
      transform: 'none',
    });
    item.getAnimations().forEach((a) => a.cancel());
    const anim = item.animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(0deg)' },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.1 - 60}px) scale(${0.7 + s * 0.3}) rotate(-25deg)`, offset: 0.4 },
        { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0deg)` },
      ],
      { duration: 650, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' },
    );
    const trail = setInterval(() => {
      const r = item.getBoundingClientRect();
      const sp = el('prize-spark');
      sp.style.left = `${r.left - lr.left + r.width / 2}px`;
      sp.style.top = `${r.top - lr.top + r.height * 0.8}px`;
      layer.append(sp);
      setTimeout(() => sp.remove(), 600);
    }, 30);
    anim.onfinish = () => {
      clearInterval(trail);
      item.remove();
      resolve();
    };
  });
}

/** El botón recibe el premio: «+1» que sube y unas chispas. El salto lo da la clase `gain` del juego. */
function receive(layer, button) {
  const lr = layer.getBoundingClientRect();
  const br = button.getBoundingClientRect();
  const x = br.left - lr.left + br.width / 2;
  const plus = el('prize-plus');
  plus.textContent = '+1';
  plus.style.left = `${x}px`;
  plus.style.top = `${br.top - lr.top}px`;
  layer.append(plus);
  setTimeout(() => plus.remove(), 1000);
  confetti(layer, { x, y: br.top - lr.top + br.height / 2, n: 26, power: 0.45 });
}

let queue = Promise.resolve();

/**
 * Celebra un cohete (o el supercohete, `sup`) ganado: `art` es el dibujo (HTML)
 * que salta y vuela, `title` y `subtitle` los textos. Si ya hay una
 * celebración en marcha, espera a que acabe. `onFly` se llama cuando el
 * dibujo sale volando hacia el botón y `onArrive` cuando llega.
 */
export function celebrate(layer, button, opts = {}) {
  queue = queue.then(() => show(layer, button, opts)).catch(() => {});
  return queue;
}

async function show(layer, button, { sup = false, art = '', title: text = '', subtitle = '', onStart, onFly, onArrive }) {
  layer.replaceChildren();
  const dim = el('prize-dim');
  const rays = el(`prize-rays${sup ? ' sup' : ''}`);
  const prize = el('prize-item', `<div class="prize-art">${art}</div>`);
  const lines = titleLines(text);
  const title = el(`prize-title${sup ? ' sup' : ''}${lines.length > 1 ? ' two' : ''}`);
  title.textContent = lines.join('\n');
  // la letra se ajusta a la línea más larga para que quepa en el tablero
  title.style.setProperty('--fit', String(Math.min(0.13, 1.45 / Math.max(...lines.map((l) => l.length)))));
  const sub = el('prize-sub');
  sub.textContent = subtitle;
  layer.append(dim, rays, prize, title, sub);
  onStart?.();

  dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' });
  rays.animate(
    [
      { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(40deg)', opacity: 1 },
    ],
    { duration: 500, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' },
  );
  const spin = rays.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 9000, iterations: Infinity });
  prize.animate(
    [
      { transform: 'translate(-50%,-50%) scale(0) rotate(-30deg)' },
      { transform: 'translate(-50%,-50%) scale(1.35) rotate(10deg)', offset: 0.6 },
      { transform: 'translate(-50%,-50%) scale(0.95) rotate(-4deg)', offset: 0.8 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)' },
    ],
    { duration: 600, easing: 'ease-out', fill: 'forwards' },
  );
  const wobble = prize.firstElementChild.animate(
    [{ transform: 'rotate(-6deg) translateY(0)' }, { transform: 'rotate(6deg) translateY(-6px)' }],
    { duration: 380, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' },
  );
  await wait(180);
  title.animate(
    [
      { transform: 'translate(-50%,-160px) scale(1.6)', opacity: 0 },
      { transform: 'translate(-50%,0) scale(0.9)', opacity: 1, offset: 0.7 },
      { transform: 'translate(-50%,0) scale(1)', opacity: 1 },
    ],
    { duration: 450, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' },
  );
  confetti(layer, { x: layer.clientWidth / 2, y: layer.clientHeight * 0.42, n: 110 });
  await wait(250);
  sub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
  await wait(1250);
  for (const e of [rays, title, sub, dim]) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  wobble.cancel();
  spin.cancel();
  onFly?.();
  await flyToButton(layer, prize, button);
  receive(layer, button);
  onArrive?.();
  await wait(400);
  for (const e of [rays, title, sub, dim]) e.remove();
}
