import {
  placeBubble,
  isCleared,
  cloneGrid,
  neighbors,
  colorsInView,
  bubblesLeft,
  cellCenter,
  rowHeight,
  simulateShot,
  matchPreview,
  colorsToAvoid,
  chooseColor,
  reachableColors,
  reachesLauncher,
  initialCamera,
  nextCamera,
  ROCKET,
  ROCKET_REACH,
  rocketPath,
  fireRocket,
  addSpecial,
  useSpecial,
  toggleArmed,
  normalizeSpecials,
  MINE,
  RAINBOW,
  SPECIALS,
  placeMine,
  rainbowColor,
  placeRainbow,
  advanceProgress,
  normalizeProgress,
  GOALS,
  SPECIALS_MAX,
  isAnchor,
  anchorDir,
  isBicolor,
  isShell,
  shellValue,
  colorsOf,
  visibleRows,
  isStar,
  isUrchin,
  isChameleon,
  isJelly,
  endTurn,
  STAR_BONUS,
  starValue,
  URCHIN,
  chameleonValue,
  jellyValue,
  PLUS,
  MINUS,
  GHOST,
  STONE,
  isPlus,
  isMinus,
  isGhost,
  isStone,
  isCoral,
  isPuffer,
  isLock,
  isKey,
  isQueen,
  coralValue,
  pufferValue,
  lockValue,
  keyValue,
  queenValue,
} from './logic.js';
import { launcherLayout, launcherPositions, hitsLauncher, inCancelZone, readyToShoot, CURRENT_SCALE } from './launcher.js';
import { BOARD, LEVELS, THEMES, LEVELS_PER_THEME, themeOf, themeProgress, isDevHost, parseMap, starsFor, shotsForStars, loadProgress, serializeProgress, recordWin, challengeFor, recordChallenge, ZONE_ART, ZONE_SCENES } from './levels.js';
import { THEME_ART, animalSvg } from './animals.js';
import { startDiveSea, divePos, divePath, mix } from './dive.js';
import { DEDICATION, MOM_SVG, CLOUD_SVG, HANDSOME_SVG, WINE_SVG } from './dedication.js';
import { isDeliberateShot } from './input.js';
import { bounceShot, bounceScore } from './bounce.js';
import { BOUNCE_SHOTS } from './bounce-shots.js';
import { celebrate, animalArt, prizeTitle } from './prize.js';

// los dibujos de los animales nuevos están en src/zones/
Object.assign(THEME_ART, ZONE_ART);

// ── Configuración ────────────────────────────────────────────────────────
// Todo lo del mapa se calcula en coordenadas del mapa; `state.cam` dice
// cuántos píxeles del mapa quedan por encima de la pantalla.

const { R, width: W, height: H, launcherTop: LAUNCHER_TOP, frontY: FRONT_Y, blockPx: BLOCK_PX } = BOARD;
const SHOOTER = { x: BOARD.shooterX, y: BOARD.shooterY };
const LAUNCHER = launcherLayout(SHOOTER);
const SWAP_TIME = 0.26; // s que dura el giro
const HOVER_SPEED = 7; // la transición del hover tarda ~1/7 s
const SPEED = 1150; // px/s
const ROCKET_SPEED = 820; // px/s: algo más lento que una perla, para que se vea cómo lo rompe todo
// Dos juegos, que se eligen en la pantalla de inicio: Burbujas (juntar 3 del
// mismo color) y Rebote (la bola rebota y rompe todo lo que toca, ver bounce.js).
// Con ?rebote en la dirección se empieza directamente en Rebote.
const START_BOUNCE = new URLSearchParams(location.search).has('rebote');
const GAME_NAMES = { classic: 'Burbujas', bounce: 'Rebote' };
const BOUNCE_SPEED = 600; // px/s: bastante más lenta que una perla, para poder seguir los rebotes
const MIN_ANGLE = BOARD.minAngle;
// v4: las estrellas se guardan por animal. El de la v3 (12 animales seguidos) se pasa a la v4 al abrir.
const PROGRESS_KEY = 'progress-v4';
const LEGACY_PROGRESS_KEY = 'progress-v3';
// Cada juego guarda aparte sus estrellas, sus mejores jugadas y su último nivel.
const BOUNCE_PROGRESS_KEY = 'rebote-progress';
const progressKey = () => (state.bounce ? BOUNCE_PROGRESS_KEY : PROGRESS_KEY);
const lastLevelKey = () => (state.bounce ? 'rebote-last-level' : 'last-level');
/** El progreso guardado de un juego (el de Burbujas recoge también el de la v3). */
function loadGameProgress(bounce) {
  if (bounce) return loadProgress(store.get(BOUNCE_PROGRESS_KEY, null));
  return loadProgress(store.get(PROGRESS_KEY, null), store.get(LEGACY_PROGRESS_KEY, null));
}
// En desarrollo (el ordenador o la red de casa) todos los niveles están abiertos, para probar cambios.
const DEV = isDevHost(location.hostname);
const progressOf = (t) => themeProgress(state.progress, t, { allOpen: DEV });
const SCROLL_DELAY = 1; // s entre que empiezan a caer las bolas y el mapa baja
const CAM_SPEED = 420; // px/s al bajar el mapa un bloque
const INTRO_HOLD = 1.2; // s mostrando la parte de arriba antes de bajar
const BUBBLE_GAP = 0; // px que se recorta cada burbuja al dibujarla (0: las vecinas se tocan)

// `glow`: el color, más vivo, del haz de la mira y del aro del lanzador
const COLORS = [
  { base: '#c8102e', light: '#ff6b7d', dark: '#5e0012', glow: '#ff2238' }, // rojo granate: más oscuro para no confundirse con el naranja
  { base: '#ff7417', light: '#ffc49a', dark: '#a83c00', glow: '#ff8a2e' }, // naranja intenso
  { base: '#fff23a', light: '#fffbc4', dark: '#b3a600', glow: '#fff04a' }, // amarillo limón
  { base: '#4ee59f', light: '#c4ffe3', dark: '#0e9a5c', glow: '#4effa8' }, // verde
  { base: '#4fb8ff', light: '#c7e9ff', dark: '#1468b8', glow: '#4fc0ff' }, // azul
  { base: '#b88cff', light: '#e7dbff', dark: '#6a38c9', glow: '#c39cff' }, // morado
];

// ── Almacenamiento (puede fallar en modo privado) ────────────────────────

const store = {
  get(k, fallback) {
    try {
      const v = localStorage.getItem(`bubblepop:${k}`);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(`bubblepop:${k}`, JSON.stringify(v));
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  },
};

// ── Sonido (sintetizado, sin archivos) ───────────────────────────────────
// Todo suena en una escala pentatónica (do mayor), así cualquier combinación
// de notas encaja. Pensado para que se oiga igual de bien en el altavoz del
// móvil, que casi no da nada por debajo de ~300 Hz: timbres con armónicos (FM,
// ondas triangulares, cuadradas y de sierra filtradas) y la parte importante de
// cada sonido entre 500 Hz y 5 kHz, en capas (golpe + cuerpo + brillo).
//
// En el móvil el audio solo arranca con un gesto que el navegador acepte
// (soltar el dedo, un clic o una tecla; poner el dedo no vale) y iOS lo
// interrumpe al bloquear la pantalla o cambiar de app: por eso se reanuda en
// cada uno de esos gestos y al volver a la pestaña, esté «suspended» o
// «interrupted».

const sfx = (() => {
  let ctx = null;
  let bus = null; // salida principal (con presencia y compresor)
  let wet = null; // envío a la reverberación
  let noise = null;
  let muted = store.get('muted', false);

  const PENTA = [0, 2, 4, 7, 9];
  /** n-ésima nota de la pentatónica a partir de do5 (523 Hz). */
  const note = (n) => 523.25 * 2 ** ((12 * Math.floor(n / 5) + PENTA[((n % 5) + 5) % 5]) / 12);

  function build() {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 8;
    comp.ratio.value = 3;
    comp.attack.value = 0.003;
    comp.release.value = 0.15;
    bus = ctx.createGain();
    bus.gain.value = 0.85;
    // un poco de presencia (2,5 kHz): es lo que hace que algo «salte» en un altavoz pequeño
    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2500;
    presence.Q.value = 0.8;
    presence.gain.value = 3;
    bus.connect(presence).connect(comp).connect(ctx.destination);
    // reverberación corta y brillante: respuesta al impulso hecha con ruido que se apaga
    const len = Math.floor(ctx.sampleRate * 0.9);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.5;
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    wet = ctx.createGain();
    wet.gain.value = 0.18;
    wet.connect(conv).connect(bus);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC({ latencyHint: 'interactive' });
      build();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  /** Al volver a la pestaña: reanuda el audio si ya existía (sin gesto no se puede crear). */
  function wake() {
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  const ready = () => !muted && ctx;

  function env(g, t, vol, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  function send(g, amount) {
    if (!amount) return;
    const s = ctx.createGain();
    s.gain.value = amount;
    g.connect(s).connect(wet);
  }

  /** Tono con armónicos: onda, barrido de tono opcional y filtro paso bajo. */
  function tone(freq, { type = 'triangle', vol = 0.12, attack = 0.004, decay = 0.15, to, glide = 0.05, delay = 0, lp = 6000, detune = 0, reverb = 0.4 } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.detune.value = detune;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lp;
    const g = ctx.createGain();
    env(g, t, vol, attack, decay);
    o.connect(f).connect(g).connect(bus);
    send(g, reverb);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  /**
   * Nota FM: un oscilador modula a otro. Con ratio entero suena a marimba o
   * xilófono; con ratio raro (3,5; 2,76) a campana o madera. El índice baja con
   * la nota: brillante al golpe y redonda al final.
   */
  function fm(freq, { ratio = 2, index = 3, vol = 0.12, decay = 0.35, delay = 0, reverb = 0.5, attack = 0.002 } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + delay;
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const depth = ctx.createGain();
    car.frequency.value = freq;
    mod.frequency.value = freq * ratio;
    depth.gain.setValueAtTime(freq * index, t);
    depth.gain.exponentialRampToValueAtTime(freq * 0.05 + 1, t + decay);
    mod.connect(depth).connect(car.frequency);
    const g = ctx.createGain();
    env(g, t, vol, attack, decay);
    car.connect(g).connect(bus);
    send(g, reverb);
    car.start(t);
    mod.start(t);
    car.stop(t + decay + 0.05);
    mod.stop(t + decay + 0.05);
  }

  /** Ruido filtrado con barrido: soplidos, chasquidos, chisporroteo. */
  function hiss({ from = 1000, to = 3000, dur = 0.12, vol = 0.08, delay = 0, q = 1, reverb = 0.2, type = 'bandpass' } = {}) {
    if (!ready()) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.loopStart = Math.random() * 0.5;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    env(g, t, vol, 0.004, dur);
    src.connect(f).connect(g).connect(bus);
    send(g, reverb);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /** Campanita de moneda: dos parciales agudos, el «ding» de tragaperras. */
  function coin(delay = 0, vol = 0.07, base = 1975) {
    fm(base, { ratio: 1.5, index: 1.2, vol, decay: 0.18, delay, reverb: 0.5 });
    fm(base * 1.335, { ratio: 1.5, index: 1, vol: vol * 1.1, decay: 0.45, delay: delay + 0.07, reverb: 0.6 });
  }

  /** Golpe con cuerpo que se oye en el móvil: ruido que se cierra en medios y un tono que cae desde arriba. */
  function crunch({ vol = 0.3, delay = 0, dur = 0.5 } = {}) {
    hiss({ from: 3200, to: 260, dur, vol, delay, q: 0.6, reverb: 0.7, type: 'lowpass' });
    tone(420, { type: 'square', to: 90, glide: dur * 0.6, vol: vol * 0.35, decay: dur * 0.7, delay, lp: 1800, reverb: 0.4 });
    hiss({ from: 900, to: 500, dur: dur * 0.6, vol: vol * 0.6, delay, q: 1.4, reverb: 0.3 });
  }

  return {
    ensure,
    wake,
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      store.set('muted', muted);
      return muted;
    },
    /** Disparo: «fiuuu» que sube, con soplido. */
    shoot: () => {
      tone(520, { type: 'square', to: 1500, glide: 0.08, vol: 0.05, decay: 0.1, lp: 3000, reverb: 0.2 });
      hiss({ from: 900, to: 4200, dur: 0.1, vol: 0.06, q: 1.4 });
    },
    /** Cambiar de bola: «tic-tic» de cristal. */
    swap: () => {
      fm(note(9), { ratio: 3, index: 1.5, vol: 0.07, decay: 0.07 });
      fm(note(12), { ratio: 3, index: 1.5, vol: 0.07, decay: 0.09, delay: 0.06 });
    },
    /** Se pega sin explotar nada: «toc» de madera, corto y claro. */
    stick: () => {
      fm(740, { ratio: 3.5, index: 2.2, vol: 0.14, decay: 0.09, reverb: 0.25 });
      hiss({ from: 3500, to: 2200, dur: 0.025, vol: 0.06, q: 2 });
    },
    /**
     * Una burbuja explota: gota que sube («plop») + nota de marimba de la escala
     * (sube con cada burbuja de la cadena, y la racha empieza más arriba) + chispa.
     */
    pop: (i, delay = 0, streak = 0) => {
      const n = Math.min(i + Math.min(streak, 6) * 2, 18);
      const f = note(n);
      tone(f * 0.75, { type: 'sine', to: f * 1.9, glide: 0.03, vol: 0.13, decay: 0.07, delay, lp: 8000, reverb: 0.2 });
      fm(f, { ratio: 4, index: 1.6, vol: 0.09, decay: 0.28, delay: delay + 0.01, reverb: 0.5 });
      hiss({ from: 5000, to: 8000, dur: 0.03, vol: 0.04, delay, q: 3, reverb: 0 });
    },
    /** Una bola sale en palmera: silbido que sube y campanita. */
    launch: (delay = 0) => {
      tone(600, { type: 'triangle', to: 1800, glide: 0.2, vol: 0.035, decay: 0.22, delay, reverb: 0.5 });
      fm(note(10 + Math.floor(Math.random() * 5)), { ratio: 2.76, index: 1.4, vol: 0.04, decay: 0.4, delay: delay + 0.1 });
    },
    /** Avalancha: cascada de marimba que baja y traqueteo de bolas que caen. */
    avalanche: () => {
      [14, 13, 12, 11, 10, 9, 8].forEach((n, i) => fm(note(n), { ratio: 4, index: 1.4, vol: 0.07, decay: 0.25, delay: i * 0.055 }));
      for (let i = 0; i < 9; i++) hiss({ from: 2400, to: 1500, dur: 0.03, vol: 0.05, delay: 0.05 + i * 0.045 + Math.random() * 0.02, q: 3, reverb: 0.3 });
    },
    /** Despegue del cohete: chorro que sube y chisporrotea, con un tono que acelera. */
    rocket: () => {
      hiss({ from: 400, to: 2800, dur: 1.2, vol: 0.2, q: 0.6, reverb: 0.5 });
      hiss({ from: 3000, to: 6000, dur: 1.1, vol: 0.05, q: 4, reverb: 0.2 });
      tone(300, { type: 'sawtooth', to: 900, glide: 1, vol: 0.05, attack: 0.15, decay: 1, lp: 1800, reverb: 0.5 });
      for (let i = 0; i < 16; i++) hiss({ from: 5000, to: 3000, dur: 0.02, vol: 0.04, delay: 0.1 + i * 0.06 + Math.random() * 0.03, q: 5, reverb: 0 });
    },
    /** Mina: estallido con cuerpo en medios (se oye en el móvil) y burbujeo al final. */
    boom: () => {
      hiss({ from: 5000, to: 1500, dur: 0.05, vol: 0.12, q: 0.5, reverb: 0 });
      crunch({ vol: 0.36, dur: 0.9 });
      for (let i = 0; i < 8; i++) {
        const f = 500 + Math.random() * 700;
        tone(f, { type: 'sine', to: f * 2, glide: 0.04, vol: 0.05, decay: 0.06, delay: 0.3 + i * 0.07 + Math.random() * 0.04, reverb: 0.4 });
      }
    },
    /** Perla arcoíris: glissando de campanitas que sube. */
    sparkle: () => [10, 11, 12, 13, 14, 15, 16, 17, 19].forEach((n, i) => fm(note(n), { ratio: 3.01, index: 1.2, vol: 0.05, decay: 0.5, delay: i * 0.035 })),
    /** Una estrella de mar llega al contador: tres campanas que suben y un brillo. */
    bonus: () => {
      [12, 16, 19].forEach((n, i) => fm(note(n), { ratio: 2.76, index: 1.8, vol: 0.08, decay: 0.6, delay: i * 0.08 }));
      hiss({ from: 6000, to: 9000, dur: 0.4, vol: 0.03, delay: 0.16, q: 0.8, reverb: 0.8 });
    },
    /** Un ancla salta: zumbido eléctrico que sube y chisporrotea. */
    zap: (delay = 0) => {
      tone(320, { type: 'sawtooth', to: 1800, glide: 0.1, vol: 0.06, decay: 0.16, delay, lp: 3500, reverb: 0.6 });
      for (let i = 0; i < 5; i++) hiss({ from: 4500, to: 2500, dur: 0.02, vol: 0.05, delay: delay + i * 0.03, q: 4, reverb: 0 });
    },
    /** Clic al cargar o descargar una bola especial. */
    arm: (on) => {
      fm(on ? note(5) : note(9), { ratio: 3.5, index: 2, vol: 0.09, decay: 0.07 });
      fm(on ? note(9) : note(5), { ratio: 3.5, index: 2, vol: 0.08, decay: 0.1, delay: 0.07 });
    },
    /** Al ganar una mina o una perla arcoíris: arpegio corto y moneda. */
    gain: () => {
      [7, 9, 12].forEach((n, i) => fm(note(n), { ratio: 2, index: 1.4, vol: 0.06, decay: 0.3, delay: 0.1 + i * 0.07 }));
      coin(0.32, 0.06);
    },
    /**
     * ¡Premio de cohete! Arpegio rapidísimo que sube, acorde de «ta-chán» con
     * coro y lluvia de monedas.
     */
    prize: () => {
      const steps = [0, 2, 4, 5, 7, 9, 10];
      steps.forEach((n, i) => tone(note(n), { type: 'square', vol: 0.045, decay: 0.08, delay: i * 0.04, lp: 4200, reverb: 0.3 }));
      const at = steps.length * 0.04 + 0.02;
      [5, 7, 9, 10].forEach((n) => {
        for (const d of [-9, 9]) tone(note(n) / 2, { type: 'sawtooth', vol: 0.03, attack: 0.02, decay: 0.9, delay: at, lp: 3200, detune: d, reverb: 0.7 });
        fm(note(n), { ratio: 2, index: 1.5, vol: 0.05, decay: 0.8, delay: at });
      });
      hiss({ from: 6000, to: 9000, dur: 0.6, vol: 0.035, delay: at, q: 0.7, reverb: 0.8 });
      for (let i = 0; i < 7; i++) coin(at + 0.12 + i * 0.09, 0.05 + Math.random() * 0.02, 1975 * 2 ** ((i % 3) / 12));
    },
    /** El premio entra en su botón: «shlup» y moneda. */
    store: () => {
      hiss({ from: 3000, to: 700, dur: 0.12, vol: 0.06, q: 1.2 });
      coin(0.05, 0.08, 2349);
    },
    /** Soplido cuando el mapa baja un bloque. */
    scroll: () => hiss({ from: 500, to: 1600, dur: 0.35, vol: 0.05, q: 0.8 }),
    /** Victoria: fanfarria de metal (sierra filtrada), acorde y campanas. */
    win: () => {
      const brass = (n, delay, dur, vol = 0.07) => {
        for (const d of [-7, 7]) tone(note(n) / 2, { type: 'sawtooth', vol, attack: 0.03, decay: dur, delay, lp: 2600, detune: d, reverb: 0.6 });
      };
      brass(0, 0, 0.16);
      brass(2, 0.15, 0.16);
      brass(4, 0.3, 0.16);
      [5, 7, 9].forEach((n) => brass(n, 0.48, 1.2, 0.05));
      hiss({ from: 2000, to: 600, dur: 0.3, vol: 0.08, delay: 0.48, q: 0.6 });
      [10, 12, 14, 15, 17, 19, 20].forEach((n, i) => fm(note(n), { ratio: 2.76, index: 1.5, vol: 0.05, decay: 0.8, delay: 0.6 + i * 0.07 }));
    },
    /** Derrota: «wa-wa-waaa» de trombón con sordina, simpático, no triste. */
    lose: () => {
      [7, 6, 5].forEach((n, i) => tone(note(n) / 2, { type: 'sawtooth', vol: 0.07, attack: 0.03, decay: 0.32, delay: i * 0.3, lp: 1400, reverb: 0.4 }));
      tone(note(4) / 2, { type: 'sawtooth', to: note(2) / 2, glide: 0.8, vol: 0.07, attack: 0.03, decay: 0.9, delay: 0.9, lp: 1300, reverb: 0.5 });
      tone((note(4) / 2) * 1.01, { type: 'sawtooth', to: note(2) / 2, glide: 0.8, vol: 0.04, attack: 0.03, decay: 0.9, delay: 0.9, lp: 900, reverb: 0.5 });
    },
  };
})();

// Gestos que sí desbloquean el audio en el móvil, y vuelta a la pestaña.
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(ev, () => sfx.ensure(), { capture: true, passive: true });
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sfx.wake();
});

// ── Sprites de burbuja pre-renderizados ──────────────────────────────────

const DPR = Math.min(window.devicePixelRatio || 1, 2);

// Burbuja «caramelo»: color liso y saturado, un brillo blanco nítido en media
// luna arriba a la izquierda, una sombra suave abajo y un borde fino de su tono
// oscuro, para que se distingan bien unas de otras (antes eran perlas de
// nácar, con degradado redondo y reflejos).
const sprites = COLORS.map(({ base, dark }) => {
  const size = Math.ceil((R * 2 + 4) * DPR);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  const cx = R + 2;
  const r = R - BUBBLE_GAP;
  const body = g.createLinearGradient(0, cx - r, 0, cx + r);
  body.addColorStop(0, base);
  body.addColorStop(0.7, base);
  body.addColorStop(1, dark);
  g.save();
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fillStyle = body;
  g.fill();
  g.clip();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.beginPath();
  g.ellipse(cx - r * 0.28, cx - r * 0.42, r * 0.42, r * 0.2, -0.5, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(cx + r * 0.22, cx - r * 0.55, r * 0.09, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.lineWidth = 1.4;
  g.strokeStyle = dark;
  g.beginPath();
  g.arc(cx, cx, r - 0.7, 0, Math.PI * 2);
  g.stroke();
  return c;
});

/** '#rrggbb' → 'rgba(r,g,b,a)' */
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}

// Tonos del ancla para los efectos (explosión, chispas, estela).
const ANCHOR_TONE = { base: '#9fb4c8', light: '#e6f3ff', dark: '#3c4f63' };
// Humo del despegue del cohete.
const SMOKE_TONE = { base: '#d9e4ef', light: '#ffffff', dark: '#7d8fa3' };
// Burbujas de dos golpes, mientras siguen tapadas: perla misteriosa de nácar.
const SHELL_TONE = { base: '#7c6bb8', light: '#efe6ff', dark: '#2f2560' };
// Erizo: morado oscuro con pinchos.
const URCHIN_TONE = { base: '#5a2f6e', light: '#c79be0', dark: '#24102e' };
// +1: verde esmeralda, más hondo que la perla verde; −1: rojo vino, más oscuro que la roja.
const PLUS_TONE = { base: '#15a85a', light: '#a8ffc8', dark: '#05502a' };
const MINUS_TONE = { base: '#b0122e', light: '#ff9aa8', dark: '#4a0010' };
// Transparente: cristal casi invisible; piedra: gris roca.
const GHOST_TONE = { base: '#cfefff', light: '#ffffff', dark: '#7fb4d6' };
const STONE_TONE = { base: '#8a8f98', light: '#d8dbe0', dark: '#3c4048' };
function toneOf(v) {
  if (isAnchor(v)) return ANCHOR_TONE;
  if (isShell(v)) return SHELL_TONE;
  if (isUrchin(v)) return URCHIN_TONE;
  if (isPlus(v)) return PLUS_TONE;
  if (isMinus(v)) return MINUS_TONE;
  if (isGhost(v)) return GHOST_TONE;
  if (isStone(v)) return STONE_TONE;
  return COLORS[colorsOf(v)[0]];
}

/**
 * Burbuja de dos golpes tapada: una perla de nácar morada con reflejos de
 * colores y un «?» en el centro, sin pista de su color.
 */
const shellSprite = (() => {
  const size = Math.ceil((R * 2 + 4) * DPR);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  const cx = R + 2;
  const r = R - BUBBLE_GAP;
  const body = g.createRadialGradient(cx - r * 0.2, cx - r * 0.25, r * 0.05, cx, cx, r);
  body.addColorStop(0, SHELL_TONE.light);
  body.addColorStop(0.45, SHELL_TONE.base);
  body.addColorStop(1, SHELL_TONE.dark);
  g.save();
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fillStyle = body;
  g.fill();
  g.clip();
  // reflejos de nácar: tres arcos suaves de colores que rodean la perla
  g.lineWidth = r * 0.22;
  g.lineCap = 'round';
  [
    ['rgba(255,150,220,0.45)', -2.6, -1.4],
    ['rgba(120,230,255,0.4)', -0.9, 0.5],
    ['rgba(255,236,150,0.35)', 1.1, 2.3],
  ].forEach(([color, a0, a1]) => {
    g.strokeStyle = color;
    g.beginPath();
    g.arc(cx, cx, r * 0.78, a0, a1);
    g.stroke();
  });
  // sombra abajo y brillo arriba a la izquierda, como las demás
  const shade = g.createLinearGradient(0, cx - r, 0, cx + r);
  shade.addColorStop(0.55, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = shade;
  g.fillRect(0, 0, cx * 2, cx * 2);
  const hx = cx - r * 0.32;
  const hy = cx - r * 0.4;
  const halo = g.createRadialGradient(hx, hy, 0, hx, hy, r * 0.5);
  halo.addColorStop(0, 'rgba(255,255,255,0.85)');
  halo.addColorStop(0.4, 'rgba(255,255,255,0.25)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, cx * 2, cx * 2);
  g.restore();
  // el «?»: blanco con un borde oscuro, para que se lea bien
  g.font = `800 ${Math.round(r * 1.25)}px "Baloo 2", system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(40,24,90,0.85)';
  g.strokeText('?', cx, cx + r * 0.08);
  g.fillStyle = '#ffffff';
  g.fillText('?', cx, cx + r * 0.08);
  // contorno fino brillante
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cx, r - 0.5, 0, Math.PI * 2);
  g.stroke();
  return c;
})();

/** Ancla del mapa: burbuja de metal; la flecha se dibuja encima, girada hacia donde apunta. */
const anchorSprite = (() => {
  const size = Math.ceil((R * 2 + 4) * DPR);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  const cx = R + 2;
  const r = R - BUBBLE_GAP;
  const body = g.createRadialGradient(cx - r * 0.3, cx - r * 0.35, r * 0.1, cx, cx, r);
  body.addColorStop(0, '#f2f7fb');
  body.addColorStop(0.5, '#9fb4c8');
  body.addColorStop(1, '#3c4f63');
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#c9953c';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.beginPath();
  g.ellipse(cx - r * 0.45, cx - r * 0.5, r * 0.18, r * 0.1, -0.6, 0, Math.PI * 2);
  g.fill();
  return c;
})();

/** Flecha dorada de un ancla. Justo después de un disparo gira desde la dirección anterior. */
function drawAnchorArrow(ctx, x, y, dir, scale = 1) {
  let a1 = ANCHOR_ANGLES[dir];
  let a0 = ANCHOR_ANGLES[(dir + 7) % 8];
  if (a1 < a0) a1 += Math.PI * 2;
  const k = Math.min(1, (state.time - (state.anchorTurnAt ?? -9)) / ANCHOR_TURN);
  const ease = 1 - (1 - k) ** 3;
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a0 + (a1 - a0) * ease);
  ctx.fillStyle = '#ffd27a';
  ctx.strokeStyle = '#7a5418';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(r * 0.85, 0);
  ctx.lineTo(r * 0.2, -r * 0.5);
  ctx.lineTo(r * 0.2, -r * 0.2);
  ctx.lineTo(-r * 0.6, -r * 0.2);
  ctx.lineTo(-r * 0.6, r * 0.2);
  ctx.lineTo(r * 0.2, r * 0.2);
  ctx.lineTo(r * 0.2, r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Erizo: bola morada oscura con pinchos alrededor y dos ojitos. */
const urchinSprite = (() => {
  const size = Math.ceil((R * 2 + 4) * DPR);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  const cx = R + 2;
  const r = R - BUBBLE_GAP;
  // pinchos: triángulos finos que salen del cuerpo hasta el borde de la casilla
  // con un borde claro, para que se vean sobre el agua oscura
  g.fillStyle = '#7a3f96';
  g.strokeStyle = '#e6c8ff';
  g.lineWidth = 1;
  g.lineJoin = 'round';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const w = 0.2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a - w) * r * 0.6, cx + Math.sin(a - w) * r * 0.6);
    g.lineTo(cx + Math.cos(a) * (r + 1), cx + Math.sin(a) * (r + 1));
    g.lineTo(cx + Math.cos(a + w) * r * 0.6, cx + Math.sin(a + w) * r * 0.6);
    g.fill();
    g.stroke();
  }
  const body = g.createRadialGradient(cx - r * 0.2, cx - r * 0.25, r * 0.05, cx, cx, r * 0.72);
  body.addColorStop(0, URCHIN_TONE.light);
  body.addColorStop(0.5, URCHIN_TONE.base);
  body.addColorStop(1, URCHIN_TONE.dark);
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cx, r * 0.68, 0, Math.PI * 2);
  g.fill();
  for (const dx of [-0.24, 0.24]) {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(cx + dx * r, cx - r * 0.05, r * 0.15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a0a22';
    g.beginPath();
    g.arc(cx + dx * r + r * 0.03, cx - r * 0.03, r * 0.08, 0, Math.PI * 2);
    g.fill();
  }
  return c;
})();

/** Lienzo para un sprite de burbuja: devuelve { c, g, cx, r } (g ya escalado a DPR). */
function spriteCanvas() {
  const size = Math.ceil((R * 2 + 4) * DPR);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  return { c, g, cx: R + 2, r: R - BUBBLE_GAP };
}

/**
 * +1 y −1: caramelo liso de su tono (como las perlas, con su brillo en media
 * luna y su sombra) con el número en blanco y un borde dorado (+1) u oscuro (−1).
 */
function badgeSprite(tone, text, rim) {
  const { c, g, cx, r } = spriteCanvas();
  const body = g.createLinearGradient(0, cx - r, 0, cx + r);
  body.addColorStop(0, tone.base);
  body.addColorStop(0.7, tone.base);
  body.addColorStop(1, tone.dark);
  g.save();
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fillStyle = body;
  g.fill();
  g.clip();
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.beginPath();
  g.ellipse(cx - r * 0.3, cx - r * 0.5, r * 0.38, r * 0.16, -0.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.lineWidth = 2.2;
  g.strokeStyle = rim;
  g.beginPath();
  g.arc(cx, cx, r - 1.1, 0, Math.PI * 2);
  g.stroke();
  g.font = `800 ${Math.round(r * 1.05)}px "Baloo 2", system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3.4;
  g.strokeStyle = hexA(tone.dark, 0.95);
  g.strokeText(text, cx, cx + r * 0.1);
  g.fillStyle = '#ffffff';
  g.fillText(text, cx, cx + r * 0.1);
  return c;
}
const plusSprite = badgeSprite(PLUS_TONE, '+1', '#ffd27a');
const minusSprite = badgeSprite(MINUS_TONE, '−1', '#2a0008');

/** Transparente: pompa de cristal casi invisible, con un borde fino, un brillo y un reflejo de colores. */
const ghostSprite = (() => {
  const { c, g, cx, r } = spriteCanvas();
  const body = g.createRadialGradient(cx, cx, r * 0.55, cx, cx, r);
  body.addColorStop(0, 'rgba(220,245,255,0.04)');
  body.addColorStop(1, 'rgba(220,245,255,0.28)');
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.stroke();
  g.lineWidth = 2;
  g.lineCap = 'round';
  [['rgba(255,170,230,0.5)', 0.4, 1.2], ['rgba(140,240,255,0.5)', 1.3, 2.1]].forEach(([color, a0, a1]) => {
    g.strokeStyle = color;
    g.beginPath();
    g.arc(cx, cx, r * 0.8, a0, a1);
    g.stroke();
  });
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.beginPath();
  g.ellipse(cx - r * 0.35, cx - r * 0.45, r * 0.25, r * 0.11, -0.6, 0, Math.PI * 2);
  g.fill();
  return c;
})();

/** Piedra: canto rodado gris con motas, una grieta y su brillo, que se lee como algo que no se rompe. */
const stoneSprite = (() => {
  const { c, g, cx, r } = spriteCanvas();
  const body = g.createRadialGradient(cx - r * 0.3, cx - r * 0.35, r * 0.1, cx, cx, r);
  body.addColorStop(0, STONE_TONE.light);
  body.addColorStop(0.55, STONE_TONE.base);
  body.addColorStop(1, STONE_TONE.dark);
  g.save();
  g.beginPath();
  g.arc(cx, cx, r, 0, Math.PI * 2);
  g.fillStyle = body;
  g.fill();
  g.clip();
  // motas (siempre las mismas, para que no parpadeen)
  [[-0.4, 0.2, 0.12], [0.3, 0.35, 0.1], [0.45, -0.2, 0.08], [-0.1, 0.55, 0.07], [0.05, -0.05, 0.06]].forEach(([dx, dy, k]) => {
    g.fillStyle = 'rgba(40,44,52,0.45)';
    g.beginPath();
    g.arc(cx + dx * r, cx + dy * r, k * r, 0, Math.PI * 2);
    g.fill();
  });
  g.strokeStyle = 'rgba(30,32,38,0.7)';
  g.lineWidth = 1.4;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx + r * 0.15, cx - r * 0.95);
  g.lineTo(cx + r * 0.05, cx - r * 0.45);
  g.lineTo(cx + r * 0.3, cx - r * 0.1);
  g.lineTo(cx + r * 0.12, cx + r * 0.25);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath();
  g.ellipse(cx - r * 0.38, cx - r * 0.45, r * 0.22, r * 0.1, -0.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.lineWidth = 1.6;
  g.strokeStyle = '#2b2e35';
  g.beginPath();
  g.arc(cx, cx, r - 0.8, 0, Math.PI * 2);
  g.stroke();
  return c;
})();

/** Coral: ramitas de coral blanco rosado que salen de abajo, encima de la perla de su color. */
function drawCoralMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  const sway = Math.sin(state.time * 1.8 + x * 0.1) * 0.06; // se mece con el agua
  ctx.save();
  ctx.translate(x, y + r * 0.62);
  ctx.rotate(sway);
  const branch = new Path2D();
  branch.moveTo(0, 0);
  branch.lineTo(0, -r * 0.55);
  branch.lineTo(-r * 0.32, -r * 0.95);
  branch.moveTo(0, -r * 0.55);
  branch.lineTo(r * 0.3, -r * 1.0);
  branch.moveTo(0, -r * 0.3);
  branch.lineTo(-r * 0.45, -r * 0.5);
  branch.moveTo(0, -r * 0.2);
  branch.lineTo(r * 0.45, -r * 0.42);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(90,20,40,0.7)';
  ctx.lineWidth = 4.6 * scale;
  ctx.stroke(branch);
  ctx.strokeStyle = '#ffd6e0';
  ctx.lineWidth = 2.6 * scale;
  ctx.stroke(branch);
  ctx.fillStyle = '#ffffff';
  for (const [bx, by] of [[-0.32, -0.95], [0.3, -1.0], [-0.45, -0.5], [0.45, -0.42]]) {
    ctx.beginPath();
    ctx.arc(bx * r, by * r, 1.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Pez globo: pinchitos blancos alrededor, dos ojos grandes y una boquita, encima de la perla de su color. */
function drawPufferMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  const puff = 1 + 0.05 * Math.sin(state.time * 4 + x); // respira
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(puff, puff);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(20,20,40,0.55)';
  ctx.lineWidth = 0.8 * scale;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.14) * r * 0.86, Math.sin(a - 0.14) * r * 0.86);
    ctx.lineTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12);
    ctx.lineTo(Math.cos(a + 0.14) * r * 0.86, Math.sin(a + 0.14) * r * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const dx of [-0.3, 0.3]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dx * r, -r * 0.12, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#14122a';
    ctx.beginPath();
    ctx.arc(dx * r + r * 0.05, -r * 0.1, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#14122a';
  ctx.lineWidth = 1.6 * scale;
  ctx.beginPath();
  ctx.arc(0, r * 0.32, r * 0.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Candado: la perla de su color, un poco más oscura, con un candado dorado encima. */
function drawLockMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(10,16,40,0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'round';
  // arco del candado: borde oscuro y dorado encima
  for (const [w, color] of [[4.6, 'rgba(60,36,0,0.85)'], [2.6, '#ffd27a']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w * scale;
    ctx.beginPath();
    ctx.arc(0, -r * 0.12, r * 0.3, Math.PI, 0);
    ctx.lineTo(r * 0.3, r * 0.05);
    ctx.moveTo(-r * 0.3, -r * 0.12);
    ctx.lineTo(-r * 0.3, r * 0.05);
    ctx.stroke();
  }
  const body = ctx.createLinearGradient(0, 0, 0, r * 0.7);
  body.addColorStop(0, '#ffe7a3');
  body.addColorStop(1, '#c9953c');
  ctx.fillStyle = body;
  ctx.strokeStyle = 'rgba(60,36,0,0.9)';
  ctx.lineWidth = 1.4 * scale;
  ctx.beginPath();
  ctx.roundRect(-r * 0.46, -r * 0.02, r * 0.92, r * 0.68, r * 0.12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(60,36,0,0.9)';
  ctx.beginPath();
  ctx.arc(0, r * 0.26, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-r * 0.04, r * 0.26, r * 0.08, r * 0.2);
  ctx.restore();
}

/** Llave: una llave dorada en diagonal encima de la perla de su color, con un destello. */
function drawKeyMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 4 + Math.sin(state.time * 2.4 + x) * 0.12);
  const key = new Path2D();
  key.arc(-r * 0.4, 0, r * 0.26, 0, Math.PI * 2);
  key.moveTo(-r * 0.14, 0);
  key.lineTo(r * 0.72, 0);
  key.moveTo(r * 0.5, 0);
  key.lineTo(r * 0.5, r * 0.22);
  key.moveTo(r * 0.68, 0);
  key.lineTo(r * 0.68, r * 0.26);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(60,36,0,0.85)';
  ctx.lineWidth = 4.8 * scale;
  ctx.stroke(key);
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2.6 * scale;
  ctx.stroke(key);
  const glint = 0.5 + 0.5 * Math.sin(state.time * 5 + x);
  ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * glint})`;
  ctx.beginPath();
  ctx.arc(-r * 0.48, -r * 0.1, 1.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Perla reina: una corona dorada con tres joyitas encima de la perla de su color. */
function drawCrownMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y - r * 0.05);
  const crown = new Path2D();
  crown.moveTo(-r * 0.6, r * 0.35);
  crown.lineTo(-r * 0.66, -r * 0.3);
  crown.lineTo(-r * 0.3, r * 0.0);
  crown.lineTo(0, -r * 0.52);
  crown.lineTo(r * 0.3, r * 0.0);
  crown.lineTo(r * 0.66, -r * 0.3);
  crown.lineTo(r * 0.6, r * 0.35);
  crown.closePath();
  const gold = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.35);
  gold.addColorStop(0, '#fff3b0');
  gold.addColorStop(1, '#e0a530');
  ctx.shadowColor = 'rgba(255,220,120,0.9)';
  ctx.shadowBlur = 6 + 3 * Math.sin(state.time * 3);
  ctx.fillStyle = gold;
  ctx.fill(crown);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(80,44,0,0.9)';
  ctx.lineWidth = 1.6 * scale;
  ctx.lineJoin = 'round';
  ctx.stroke(crown);
  ctx.fillStyle = '#ffffff';
  for (const [jx, jy] of [[-0.66, -0.3], [0, -0.52], [0.66, -0.3]]) {
    ctx.beginPath();
    ctx.arc(jx * r, jy * r, 2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Las especiales del mapa que son una perla de su color con un dibujo encima:
 * su halo (un 'r,g,b'; null = el del camaleón, que da la vuelta a los
 * colores) y su dibujo.
 */
const MARKED = [
  { is: isStar, halo: '255,214,90', mark: (c, x, y, s) => drawStarfish(c, x, y, s) },
  { is: isChameleon, halo: null, mark: (c, x, y, s) => drawChameleonMark(c, x, y, s) },
  { is: isJelly, halo: '110,230,255', mark: (c, x, y, s) => drawJellyMark(c, x, y, s) },
  { is: isCoral, halo: '255,150,180', mark: (c, x, y, s) => drawCoralMark(c, x, y, s) },
  { is: isPuffer, halo: '255,236,160', mark: (c, x, y, s) => drawPufferMark(c, x, y, s) },
  { is: isLock, halo: '201,149,60', mark: (c, x, y, s) => drawLockMark(c, x, y, s) },
  { is: isKey, halo: '255,214,90', mark: (c, x, y, s) => drawKeyMark(c, x, y, s) },
  { is: isQueen, halo: '255,244,170', mark: (c, x, y, s) => drawCrownMark(c, x, y, s) },
];

/** Estrella de mar encima de una perla: cinco brazos de color crema con puntitos. */
function drawStarfish(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  const spin = Math.sin(state.time * 1.6) * 0.12; // se mece un poco, para que se vea
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.4 : r * 0.95;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff1b8';
  ctx.strokeStyle = '#6e2f08';
  ctx.lineWidth = 2.2 * scale;
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(255,230,150,0.9)';
  ctx.shadowBlur = 5 + 3 * Math.sin(state.time * 3);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.fillStyle = '#e08a3c';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, 1.7 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Camaleón: aro arcoíris y la cola enroscada en blanco encima de su color. */
function drawChameleonMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  const ring = ctx.createConicGradient(state.time * 1.5, 0, 0);
  COLORS.forEach((c, i) => ring.addColorStop(i / COLORS.length, c.base));
  ring.addColorStop(1, COLORS[0].base);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 4.2 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2 * scale, 0, Math.PI * 2);
  ctx.stroke();
  // cola en espiral: blanca con un borde oscuro, para que se lea sobre cualquier color
  const spiral = new Path2D();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 3.2;
    const d = r * 0.66 * (1 - i / 48);
    spiral.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,20,40,0.6)';
  ctx.lineWidth = 4.6 * scale;
  ctx.stroke(spiral);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4 * scale;
  ctx.stroke(spiral);
  ctx.restore();
}

/** Medusa eléctrica: silueta blanca de medusa y un brillo azul eléctrico que parpadea. */
function drawJellyMark(ctx, x, y, scale) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  const flick = 0.55 + 0.45 * Math.abs(Math.sin(state.time * 5 + x));
  ctx.shadowColor = `rgba(140,240,255,${flick})`;
  ctx.shadowBlur = 8;
  const dome = new Path2D();
  dome.moveTo(-r * 0.66, r * 0.06);
  dome.bezierCurveTo(-r * 0.66, -r * 0.8, r * 0.66, -r * 0.8, r * 0.66, r * 0.06);
  dome.closePath();
  const legs = new Path2D();
  for (const k of [-0.4, 0, 0.4]) {
    legs.moveTo(k * r, r * 0.08);
    legs.quadraticCurveTo(k * r - r * 0.18, r * 0.34, k * r, r * 0.5);
    legs.quadraticCurveTo(k * r + r * 0.18, r * 0.66, k * r, r * 0.82);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // borde oscuro debajo y la medusa blanca encima
  ctx.strokeStyle = 'rgba(10,30,60,0.65)';
  ctx.lineWidth = 3.2 * scale;
  ctx.stroke(dome);
  ctx.lineWidth = 4.4 * scale;
  ctx.stroke(legs);
  ctx.fillStyle = '#ffffff';
  ctx.fill(dome);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2 * scale;
  ctx.stroke(legs);
  // rayito
  ctx.fillStyle = `rgba(255,214,40,${0.7 + 0.3 * flick})`;
  ctx.beginPath();
  ctx.moveTo(r * 0.12, -r * 0.56);
  ctx.lineTo(-r * 0.18, -r * 0.18);
  ctx.lineTo(r * 0.03, -r * 0.18);
  ctx.lineTo(-r * 0.12, r * 0.02);
  ctx.lineTo(r * 0.24, -r * 0.32);
  ctx.lineTo(r * 0.03, -r * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Halo que late alrededor de las burbujas especiales del mapa, para que se
 * distingan de lejos de una perla normal. `color` es un 'r,g,b'; el del
 * camaleón (null) va dando la vuelta a los colores.
 */
function drawHalo(ctx, x, y, scale, color, alpha) {
  const r = (R - BUBBLE_GAP) * scale;
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 3.2 + x * 0.05);
  const rgb = color ?? (() => {
    const n = parseInt(COLORS[Math.floor(state.time * 1.5) % COLORS.length].base.slice(1), 16);
    return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
  })();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = `rgba(${rgb},${0.55 + 0.4 * pulse})`;
  ctx.lineWidth = 2.5 * scale;
  ctx.shadowColor = `rgba(${rgb},1)`;
  ctx.shadowBlur = (6 + 8 * pulse) * scale;
  ctx.beginPath();
  ctx.arc(x, y, r + 1.5 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBubble(ctx, x, y, color, scale = 1, alpha = 1) {
  const s = (R + 2) * scale;
  if (isUrchin(color)) {
    drawHalo(ctx, x, y, scale, '214,170,255', alpha * 0.8);
    ctx.globalAlpha = alpha;
    ctx.drawImage(urchinSprite, x - s, y - s, s * 2, s * 2);
    ctx.globalAlpha = 1;
    return;
  }
  const marked = MARKED.find((m) => m.is(color));
  if (marked) {
    // perla de su color con su dibujo encima; el camaleón da un saltito al cambiar de color
    const k = isChameleon(color) ? Math.min(1, (state.time - (state.anchorTurnAt ?? -9)) / ANCHOR_TURN) : 1;
    const sc = scale * (1 + 0.18 * Math.sin(Math.PI * k));
    const ss = (R + 2) * sc;
    drawHalo(ctx, x, y, sc, marked.halo, alpha);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprites[colorsOf(color)[0]], x - ss, y - ss, ss * 2, ss * 2);
    marked.mark(ctx, x, y, sc);
    ctx.restore();
    return;
  }
  if (isPlus(color) || isMinus(color) || isStone(color) || isGhost(color)) {
    // sin color: +1 y −1 con un halo que late (verde y rojo), la piedra tal cual y
    // la transparente casi invisible, con un brillo que la recorre
    const sprite = isPlus(color) ? plusSprite : isMinus(color) ? minusSprite : isStone(color) ? stoneSprite : ghostSprite;
    if (isPlus(color)) drawHalo(ctx, x, y, scale, '90,255,150', alpha);
    if (isMinus(color)) drawHalo(ctx, x, y, scale, '255,70,90', alpha);
    ctx.save();
    ctx.globalAlpha = alpha * (isGhost(color) ? 0.7 + 0.2 * Math.sin(state.time * 2 + x * 0.07) : 1);
    ctx.drawImage(sprite, x - s, y - s, s * 2, s * 2);
    ctx.restore();
    return;
  }
  if (isAnchor(color)) {
    // brilla con un pulso suave para que se vea que es especial
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(255,210,122,0.9)';
    ctx.shadowBlur = 6 + 5 * Math.sin(state.time * 4);
    ctx.drawImage(anchorSprite, x - s, y - s, s * 2, s * 2);
    ctx.shadowBlur = 0;
    drawAnchorArrow(ctx, x, y, anchorDir(color), scale);
    ctx.restore();
    return;
  }
  ctx.globalAlpha = alpha;
  if (isShell(color)) {
    ctx.drawImage(shellSprite, x - s, y - s, s * 2, s * 2);
  } else if (isBicolor(color)) {
    // mitad y mitad en diagonal: un color arriba a la izquierda, el otro abajo a
    // la derecha, con una raya blanca en medio
    const [a, b] = colorsOf(color);
    const halves = [
      [a, [[-s, -s], [s, -s], [-s, s]]],
      [b, [[s, -s], [s, s], [-s, s]]],
    ];
    for (const [tone, pts] of halves) {
      ctx.save();
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)));
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(sprites[tone], x - s, y - s, s * 2, s * 2);
      ctx.restore();
    }
    const d = (R - BUBBLE_GAP) * scale * Math.SQRT1_2;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(x + d, y - d);
    ctx.lineTo(x - d, y + d);
    ctx.stroke();
  } else {
    ctx.drawImage(sprites[color], x - s, y - s, s * 2, s * 2);
  }
  ctx.globalAlpha = 1;
}

// ── DOM ──────────────────────────────────────────────────────────────────

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
canvas.width = W * DPR;
canvas.height = H * DPR;
ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

const ui = {
  tank: document.getElementById('tank'),
  tankWater: document.getElementById('tank-water'),
  swimmer: document.getElementById('tank-swimmer'),
  left: document.getElementById('left'),
  mute: document.getElementById('mute'),
  maps: document.getElementById('maps'),
  // un botón por bola especial, en la fila de iconos bajo el lanzador
  specials: {
    [ROCKET]: { btn: document.getElementById('special-rocket'), count: document.getElementById('rocket-count') },
    [MINE]: { name: 'Mina', btn: document.getElementById('special-mine'), count: document.getElementById('mine-count') },
    [RAINBOW]: { name: 'Perla arcoíris', btn: document.getElementById('special-rainbow'), count: document.getElementById('rainbow-count') },
  },
  rocketArt: document.getElementById('rocket-art'), // el animal de la zona, que hace de cohete
  overlay: document.getElementById('overlay'),
  title: document.getElementById('overlay-title'),
  text: document.getElementById('overlay-text'),
  help: document.getElementById('overlay-help'),
  levels: document.getElementById('overlay-levels'),
  actions: document.getElementById('overlay-actions'),
  card: document.querySelector('#overlay .card'),
  screen: document.getElementById('overlay-screen'),
  prize: document.getElementById('prize'), // capa del premio al ganar un cohete
  fly: document.getElementById('fly'), // capa de los +1 que vuelan a las peceras y del humo al vaciarse
  stage: document.querySelector('.stage'),
};

// ── Estado ───────────────────────────────────────────────────────────────

const state = {
  mode: 'menu', // menu | intro | playing | flying | scrolling | over | cleared
  grid: parseMap(LEVELS[0].map),
  levelIndex: 0,
  score: 0,
  shots: 0, // disparos usados en el mapa actual
  bounce: START_BOUNCE, // a qué se juega: Rebote (true) o Burbujas
  progress: loadGameProgress(START_BOUNCE),
  challenge: null, // el reto que se juega (ver challengeFor) o null
  current: 0,
  next: 0,
  angle: Math.PI / 2,
  projectile: null,
  effects: [],
  cam: 0, // cámara que se ve ahora (se anima hacia camTarget)
  camTarget: 0, // cámara de juego
  camStart: 0, // cámara al empezar a jugar (para la barra de progreso)
  intro: null, // { t, from, to, duration } durante el recorrido inicial
  shake: 0,
  celebrating: false, // se está celebrando un cohete ganado: no se dispara hasta que sale volando
  streak: 0, // disparos seguidos que explotan algo
  history: [], // últimos disparos { color, popped }, para no repetir colores sin sentido
  specials: normalizeSpecials(store.get('specials', null)), // bolas especiales guardadas: { rocket: 2 }; pasan de un mapa a otro
  lastLevel: store.get(START_BOUNCE ? 'rebote-last-level' : 'last-level', null), // el último nivel jugado (sin contar Retos): se marca en su camino
  bowls: normalizeProgress(store.get('bowls', null)), // lo que lleva cada pecera para la siguiente ayuda: { rocket: 7 } (no confundir con progress: las estrellas)
  armed: null, // especial cargada en el cañón (ROCKET, MINE, RAINBOW) o null
  hover: false, // ratón (o dedo) sobre el lanzador
  hoverK: 0, // transición del hover, de 0 a 1
  aimCache: null,
  time: 0,
};

const rand = (n) => Math.floor(Math.random() * n);

/** Colores que se verán en pantalla después de la jugada (ver colorsInView). */
function colorsInPlay() {
  const cam = nextCamera(state.pendingCam ?? state.camTarget, state.grid, R, FRONT_Y, BLOCK_PX);
  return colorsInView(state.grid, visibleRows(cam, H, R));
}

/**
 * Nueva bola: un color de los que se ven en pantalla (ver colorsInPlay), sin repetir sin sentido (ver
 * colorsToAvoid) y casi siempre de los que pueden explotar algo desde el
 * lanzador, con el mapa donde va a quedar la cámara (ver reachableColors).
 */
function pickColor(queue = []) {
  const onBoard = colorsInPlay();
  if (!onBoard.length) return rand(COLORS.length);
  const cam = nextCamera(state.pendingCam ?? state.camTarget, state.grid, R, FRONT_Y, BLOCK_PX);
  const useful = reachableColors(state.grid, { x: SHOOTER.x, y: SHOOTER.y + cam }, R, W, { minAngle: MIN_ANGLE });
  return chooseColor(onBoard, colorsToAvoid(state.history, queue), Math.random, useful);
}

/**
 * Tras cada disparo: las bolas que esperan tienen que ser de colores que
 * sigan en el tablero, y si se acaban de fallar dos del mismo color, la del
 * cañón no puede ser otra igual. Si hay que cambiar alguna, se ve un «pop».
 */
function ensureColorsValid() {
  const onBoard = colorsInPlay();
  if (!onBoard.length) return;
  const avoid = colorsToAvoid(state.history);
  const canAvoid = onBoard.some((c) => !avoid.includes(c));
  if (!onBoard.includes(state.current) || (canAvoid && avoid.includes(state.current))) {
    state.current = pickColor();
    state.effects.push({ type: 'refill', slot: 'current', t: 0, life: 0.25 });
  }
  if (!onBoard.includes(state.next) || (canAvoid && avoid.includes(state.next))) {
    state.next = pickColor([state.current]);
    state.effects.push({ type: 'refill', slot: 'next', t: 0, life: 0.25 });
  }
}

/**
 * Empieza el nivel `index`. Con `challenge` (ver challengeFor) se juega como
 * reto: con su límite de disparos y sin tocar las estrellas.
 */
function startLevel(index, { challenge = null } = {}) {
  state.levelIndex = index;
  state.challenge = challenge;
  if (!challenge) { state.lastLevel = index; store.set(lastLevelKey(), index); }
  heroImage(heroKey()); // el animal que hace de cohete, cargado antes de que haga falta
  state.grid = parseMap(LEVELS[index].map);
  state.startBubbles = bubblesLeft(state.grid);
  state.gridVersion = (state.gridVersion || 0) + 1;
  state.score = 0;
  state.shots = 0;
  state.bonus = 0; // disparos devueltos por las estrellas de mar y las +1, menos los que quitan las −1
  state.turns = 0; // jugadas hechas (los corales crecen cada CORAL_EVERY)
  state.effects = [];
  state.history = [];
  state.streak = 0;
  state.projectile = null;
  state.aimCache = null;
  state.armed = null; // las guardadas se conservan: pasan de un mapa a otro
  state.inLevel = true; // hasta terminarlo, perderlo o salir a los niveles

  state.pendingCam = null;
  state.lastLandAt = -Infinity;
  state.cancelAim = false;

  // Recorrido inicial: se ve el techo del mapa y baja hasta la zona de juego.
  const play = initialCamera(state.grid, R, FRONT_Y, BLOCK_PX);
  state.camTarget = play;
  state.camStart = play;
  state.cam = 0;
  // las primeras bolas, ya con la cámara de juego (ver pickColor)
  state.current = pickColor();
  state.next = pickColor([state.current]);
  state.intro = { t: 0, from: 0, to: play, duration: Math.min(5, Math.max(1.8, play / 320)) };
  state.mode = play > 0 ? 'intro' : 'playing';
  if (play > 0) {
    state.effects.push({ type: 'banner', text: LEVELS[index].name, t: 0, life: INTRO_HOLD + state.intro.duration });
  }
  hideOverlay();
  updateHud();
  introduceNewBubbles();
}

// Burbujas especiales nuevas: la primera vez que salen en un mapa, una tarjeta
// explica qué hacen. Se recuerda cuáles se han visto.
const BUBBLE_INTROS = [
  { kind: 'star', is: isStar, sample: starValue(4), title: '¡Estrella de mar!', text: 'Explota con las de su color. Cuando sale del mapa, explotando o cayendo, te devuelve <strong>3 disparos</strong>.' },
  { kind: 'urchin', is: isUrchin, sample: URCHIN, title: '¡Erizo!', text: 'No tiene color: no explota con nada. Rompe lo que lo sujeta para que <strong>caiga</strong>. El animal lanzado y la mina también lo rompen.' },
  { kind: 'chameleon', is: isChameleon, sample: chameleonValue(3), title: '¡Camaleón!', text: 'Después de cada disparo <strong>cambia de color</strong>. Explota con las del color que tenga en ese momento.' },
  { kind: 'jelly', is: isJelly, sample: jellyValue(5), title: '¡Medusa eléctrica!', text: 'Explota con las de su color y su descarga rompe <strong>toda su fila</strong> de lado a lado.' },
  { kind: 'plus', is: isPlus, sample: PLUS, title: '¡Burbuja +1!', text: 'No tiene color. Si tu bola la toca, se rompe y la bola desaparece, pero <strong>no gastas ese disparo</strong>. Si cae, no da nada.' },
  { kind: 'stone', is: isStone, sample: STONE, title: '¡Piedra!', text: '<strong>No se rompe nunca</strong>, ni con el animal ni con la mina. Solo cae si se queda colgando, y para ganar no hace falta quitarla.' },
  { kind: 'ghost', is: isGhost, sample: GHOST, title: '¡Burbuja transparente!', text: 'Tu bola y la mira <strong>la atraviesan</strong> como si no estuviera. Solo sujeta lo que cuelga de ella, y para ganar no hace falta quitarla.' },
  { kind: 'puffer', is: isPuffer, sample: pufferValue(1), title: '¡Pez globo!', text: 'Explota con las de su color y, al reventar, rompe <strong>todas las que tiene al lado</strong>, sean del color que sean.' },
  { kind: 'minus', is: isMinus, sample: MINUS, title: '¡Burbuja −1!', text: '¡Cuidado! Si tu bola la toca, se queda pegada y <strong>pierdes un disparo más</strong>. Apunta por otro sitio o haz que caiga.' },
  { kind: 'coral', is: isCoral, sample: coralValue(3), title: '¡Coral!', text: 'Explota con las de su color, pero si lo dejas, <strong>cada 3 disparos le crece</strong> una burbuja de su color al lado.' },
  { kind: 'lock', is: (v) => isLock(v) || isKey(v), sample: lockValue(4), title: '¡Candado y llave!', text: 'Los candados no explotan hasta que rompes <strong>la llave</strong>: entonces se abren todos y son burbujas normales.' },
  { kind: 'queen', is: isQueen, sample: queenValue(2), title: '¡Perla reina!', text: 'Cuando explota, explotan también <strong>todas las de su color</strong> que se ven en la pantalla.' },
];
const SEEN_KEY = 'seen-bubbles';

function introduceNewBubbles() {
  const seen = new Set(store.get(SEEN_KEY, []));
  const cells = state.grid.cells.flat();
  const fresh = BUBBLE_INTROS.filter((b) => !seen.has(b.kind) && cells.some(b.is));
  if (!fresh.length) return;
  fresh.forEach((b) => seen.add(b.kind));
  store.set(SEEN_KEY, [...seen]);
  const index = state.levelIndex;
  const show = (i) => {
    if (state.levelIndex !== index || !state.inLevel) return;
    const b = fresh[i];
    showOverlay({
      title: b.title,
      text: `<img class="bubble-intro" src="${bubbleImage(b.sample)}" alt="" width="84" height="84"><br>${b.text}`,
      actions: [{ label: i + 1 < fresh.length ? 'Siguiente' : '¡A jugar!', onClick: () => (i + 1 < fresh.length ? show(i + 1) : hideOverlay()) }],
    });
  };
  show(0);
}

/** Dibujo de una burbuja en grande, como imagen, para las tarjetas. */
function bubbleImage(value) {
  const size = 84;
  const c = document.createElement('canvas');
  c.width = c.height = size * DPR;
  const g = c.getContext('2d');
  g.scale(DPR, DPR);
  drawBubble(g, size / 2, size / 2, value, size / (2 * (R + 2)));
  return c.toDataURL();
}

function finishIntro() {
  if (state.mode !== 'intro') return;
  state.cam = state.camTarget;
  state.intro = null;
  state.effects = state.effects.filter((e) => e.type !== 'banner');
  state.mode = 'playing';
}

/** Límite de disparos del mapa que se juega: el del nivel o, en un reto, el del reto. */
/** Disparos que da el nivel `i` y los que necesita el bot, en el juego que toca (Rebote tiene los suyos). */
const levelBudget = (i) => (state.bounce ? { shots: BOUNCE_SHOTS[i][0], need: BOUNCE_SHOTS[i][1] } : LEVELS[i]);
const shotLimit = () => state.challenge?.limit ?? levelBudget(state.levelIndex).shots;
const shotsLeft = () => shotLimit() + state.bonus - state.shots;
/** Disparos gastados de verdad (los devueltos por las estrellas de mar y las +1 no cuentan; los de las −1, sí): los que dan las estrellas del final. */
const shotsUsed = () => state.shots - state.bonus;

/**
 * La pecera de arriba: el animal de la temática nada hacia la bandera según
 * las burbujas rotas, y a la derecha se ven las que quedan.
 */
function updateHud() {
  const left = state.grid ? bubblesLeft(state.grid) : 0;
  const total = state.startBubbles || left || 1;
  const done = Math.min(1, Math.max(0, 1 - left / total));
  const key = THEMES[themeOf(state.levelIndex)].key;
  if (ui.swimmer.dataset.key !== key) {
    ui.swimmer.dataset.key = key;
    ui.swimmer.innerHTML = animalSvg(key, THEMES[themeOf(state.levelIndex)].name);
    ui.swimmer.className = `tank-swimmer face-${THEME_ART[key].facing}`;
  }
  // el agua llena el tubo y el animal va por delante, hasta la bandera
  ui.tankWater.style.width = `calc(${done} * (100% - 6px))`;
  ui.swimmer.style.left = `min(calc(100% - 62px), max(4px, calc(${done} * (100% - 6px) - 34px)))`;
  ui.tank.setAttribute('aria-valuenow', String(Math.round(done * 100)));
  if (ui.left.textContent !== String(left)) {
    ui.left.textContent = left;
    ui.left.classList.remove('bump');
    void ui.left.offsetWidth; // reinicia la animación
    ui.left.classList.add('bump');
  }
  updateSpecials();
  ui.mute.textContent = sfx.muted ? '🔇' : '🔊';
  ui.mute.setAttribute('aria-label', sfx.muted ? 'Activar sonido' : 'Silenciar');
}

/** Fila de bolas especiales: contadores, cuáles se pueden usar y cuál está cargada. `gained` hace saltar ese icono. */
function updateSpecials(gained = null) {
  store.set('specials', state.specials);
  // el cohete es el animal de la zona en la que se juega
  const hero = heroKey();
  if (ui.rocketArt.dataset.key !== hero) {
    ui.rocketArt.dataset.key = hero;
    ui.rocketArt.innerHTML = animalArt(THEME_ART[hero]);
  }
  for (const kind of SPECIALS) {
    const { btn, count } = ui.specials[kind];
    const name = kind === ROCKET ? heroName() : ui.specials[kind].name;
    const total = state.specials[kind] ?? 0;
    const pressed = state.armed === kind;
    count.textContent = total;
    btn.disabled = total === 0 && !pressed;
    btn.setAttribute('aria-pressed', String(pressed));
    const label = `${name}: ${total === 1 ? 'queda 1' : `quedan ${total}`}`;
    const toNext = total < SPECIALS_MAX ? `, lleva ${state.bowls[kind] ?? 0} de ${GOALS[kind]} para otra` : '';
    btn.setAttribute('aria-label', `${label}${toNext}${pressed ? ', cargado' : ''}`);
    // mientras un +1 vuela hacia ella, la pecera espera a que llegue para subir
    if (!ui.specials[kind].flying) showFill(kind);
    if (gained === kind) {
      btn.classList.remove('gain');
      void btn.offsetWidth; // reinicia la animación
      btn.classList.add('gain');
    }
  }
}

/** Carga en el cañón la especial `kind` (o la descarga si ya estaba cargada). Solo una a la vez. */
function toggleSpecial(kind) {
  if (!['playing', 'flying', 'scrolling'].includes(state.mode)) return;
  const before = state.armed;
  state.armed = toggleArmed(state.armed, state.specials, kind);
  if (state.armed !== before) sfx.arm(state.armed != null);
  updateSpecials();
}

const AWARD_TEXT = { [MINE]: '¡Mina!', [RAINBOW]: '¡Perla arcoíris!' };
const isRocket = (kind) => kind === ROCKET;
/** El animal de la zona del nivel, que hace de cohete. */
const heroKey = () => THEMES[themeOf(state.levelIndex)].key;
const heroName = () => THEMES[themeOf(state.levelIndex)].name;

/** Suma una especial ganada a la fila de iconos, con su aviso. `i` separa los avisos si se ganan varias a la vez. */
function award(kind, i = 0) {
  const before = state.specials[kind] ?? 0;
  state.specials = addSpecial(state.specials, kind);
  if ((state.specials[kind] ?? 0) === before) return; // ya tiene el máximo: no hay premio
  if (isRocket(kind)) {
    // el cohete (el animal) se celebra en grande y vuela a su botón; mientras se ve, no se dispara
    const button = ui.specials[ROCKET].btn;
    celebrate(ui.prize, button, {
      art: animalArt(THEME_ART[heroKey()]),
      title: prizeTitle(heroName()),
      subtitle: `${GOALS[ROCKET]} disparos seguidos sin fallar`,
      onStart: () => {
        state.celebrating = true;
        sfx.prize();
      },
      onFly: () => (state.celebrating = false),
      onArrive: () => {
        sfx.store();
        updateSpecials(kind);
      },
    });
    updateSpecials();
    return;
  }
  state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * (0.6 + 0.07 * i), text: AWARD_TEXT[kind], t: 0, life: 1.2, big: true });
  updateSpecials(kind);
  sfx.gain();
}

// ── Peceras de las ayudas ────────────────────────────────────────────────
// Cada botón de ayuda se llena como una pecera con sus hitos (GOALS en
// logic.js). Cada hito lanza un +1 desde las burbujas hasta su botón; al
// llegar sube el agua y, si se llena, se gana la ayuda. Fallar vacía la del
// cohete con una nube de humo.

const SPECIAL_TONE = { [ROCKET]: '#19c3f5', [MINE]: '#ff9a1f', [RAINBOW]: '#e04cff' };
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Altura del agua de la pecera de `kind` (de 0 a 1; por defecto, lo que lleva). */
function showFill(kind, frac = (state.bowls[kind] ?? 0) / GOALS[kind]) {
  const { btn } = ui.specials[kind];
  btn.style.setProperty('--fill', String(frac));
  btn.classList.toggle('empty', frac <= 0);
}

/** Punto del tablero (coordenadas del mapa) en píxeles de la capa .stage. */
function boardToStage(x, y) {
  const b = canvas.getBoundingClientRect();
  const s = ui.stage.getBoundingClientRect();
  return { x: b.left - s.left + (x * b.width) / W, y: b.top - s.top + ((y - state.cam) * b.height) / H };
}

/** Centro de un elemento en píxeles de la capa .stage. */
function stageCenter(el) {
  const r = el.getBoundingClientRect();
  const s = ui.stage.getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
}

/** Centro de unas burbujas (las rotas o las que caen); `fallback` si no hay ninguna. */
function centroid(cells, fallback) {
  if (!cells.length) return fallback;
  const pts = cells.map((b) => cellCenter(state.grid, b.row, b.col, R));
  return { x: pts.reduce((a, q) => a + q.x, 0) / pts.length, y: pts.reduce((a, q) => a + q.y, 0) / pts.length };
}

/** Tras un disparo normal: suma a las peceras, gana las que se llenan y vacía la del cohete si ha fallado. */
function fillBowls(res, at) {
  const step = advanceProgress(state.bowls, state.specials, res.popped.length, res.dropped.length, res.group ?? 0);
  state.bowls = step.progress;
  store.set('bowls', state.bowls);
  step.drained.forEach(drainBowl);
  // de dónde sale cada +1: el cohete y el arcoíris, de la bola; la mina, del racimo que cae
  const from = { [ROCKET]: at, [MINE]: centroid(res.dropped, at), [RAINBOW]: at };
  step.filled.forEach((kind, i) => flyPlusOne(kind, from[kind], i, step.earned.includes(kind)));
  updateSpecials();
}

/** Un +1 vuela de las burbujas a la pecera de `kind`; al llegar sube el agua (y, si se llena, se gana). */
function flyPlusOne(kind, at, i, earned) {
  const entry = ui.specials[kind];
  const arrive = () => {
    if (!earned) {
      entry.flying--;
      showFill(kind);
      return;
    }
    showFill(kind, 1); // llena hasta arriba un momento y se convierte en la ayuda
    setTimeout(() => {
      entry.flying--;
      award(kind, i); // updateSpecials la deja vacía otra vez
    }, calmMotion() ? 0 : 420);
  };
  entry.flying = (entry.flying ?? 0) + 1;
  if (calmMotion()) {
    arrive();
    return;
  }
  const from = boardToStage(at.x, at.y);
  const to = stageCenter(entry.btn);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const bend = (to.x < from.x ? -1 : 1) * 40; // se curva un poco hacia el lado del botón
  const plus = document.createElement('span');
  plus.className = 'plus-one';
  plus.textContent = '+1';
  plus.style.setProperty('--c', SPECIAL_TONE[kind]);
  plus.style.left = `${from.x}px`;
  plus.style.top = `${from.y}px`;
  ui.fly.append(plus);
  const move = (x, y, k) => `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${k})`;
  plus
    .animate(
      [
        { transform: move(0, 0, 0.3), opacity: 0 },
        { transform: move(0, -30, 1.3), opacity: 1, offset: 0.25 },
        { transform: move(dx * 0.45 + bend, dy * 0.4 - 30, 1.05), opacity: 1, offset: 0.6 },
        { transform: move(dx, dy, 0.6), opacity: 0.9 },
      ],
      { duration: 950, delay: i * 160, easing: 'ease-in-out', fill: 'forwards' },
    )
    .finished.then(() => {
      plus.remove();
      entry.btn.animate([{ scale: '1' }, { scale: '1.14' }, { scale: '1' }], { duration: 260, easing: 'ease-out' });
      arrive();
    });
}

/** Se ha vaciado la pecera de `kind` por fallar: el agua baja y sale humo de ella. */
function drainBowl(kind) {
  const { btn } = ui.specials[kind];
  const was = Number(btn.style.getPropertyValue('--fill')) || 0;
  showFill(kind, 0);
  if (calmMotion()) return;
  const c = stageCenter(btn);
  const r = btn.getBoundingClientRect().width / 2;
  const surface = c.y + r - 2 * r * was; // el humo sale de donde estaba el agua
  for (let n = 0; n < 13; n++) {
    const puff = document.createElement('span');
    puff.className = 'smoke';
    const x = c.x + (Math.random() - 0.5) * r * 1.2;
    puff.style.left = `${x}px`;
    puff.style.top = `${surface}px`;
    ui.fly.append(puff);
    const drift = (Math.random() - 0.5) * 50;
    const rise = 70 + Math.random() * 60;
    puff
      .animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
          { transform: `translate(-50%, -50%) translate(${drift * 0.3}px, ${-rise * 0.25}px) scale(1.1)`, opacity: 1, offset: 0.2 },
          { transform: `translate(-50%, -50%) translate(${drift}px, ${-rise}px) scale(${2.2 + Math.random()})`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 600, delay: n * 45, easing: 'ease-out', fill: 'forwards' },
      )
      .finished.then(() => puff.remove());
  }
}

function addScore(n) {
  state.score += n;
  updateHud();
}

// ── Pantallas ────────────────────────────────────────────────────────────

const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

/** Tarjeta sobre el juego. `challenge` la viste de dorado, para los retos. */
function showOverlay({ title, text = '', help = false, levels = false, actions = [], challenge = false }) {
  ui.card.hidden = false;
  ui.card.classList.toggle('challenge', challenge);
  ui.screen.hidden = true;
  ui.overlay.classList.remove('full');
  ui.overlay.style.background = '';
  ui.title.textContent = title;
  ui.text.innerHTML = text;
  ui.text.style.display = text ? '' : 'none';
  ui.help.style.display = help ? '' : 'none';
  ui.levels.style.display = levels ? '' : 'none';
  ui.actions.replaceChildren(
    ...actions.map((a, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = i === 0 ? 'btn' : 'btn btn-secondary';
      b.textContent = a.label;
      b.addEventListener('click', () => {
        sfx.ensure();
        a.onClick();
      });
      return b;
    }),
  );
  ui.overlay.classList.remove('hidden');
  const first = ui.overlay.querySelector('.level:not(:disabled), .btn');
  setTimeout(() => first?.focus(), 50);
}

function hideOverlay() {
  ui.overlay.classList.add('hidden');
}

// ── Pantallas de temáticas y niveles ─────────────────────────────────────

const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const CHECK = '<svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

// ── Menú (botón ☰) ───────────────────────────────────────────────────────
// Una pantalla con todo lo que no es jugar: seguir con el nivel, ir a los
// niveles o a los animales, cómo se juega, la dedicatoria y, aparte, poner a
// cero las ayudas o empezar de cero.

const MENU_ICONS = {
  resume: '<path d="M8 5.5v13l10.5-6.5z"/>',
  theme: '<circle cx="6" cy="18" r="2.2"/><circle cx="12" cy="10" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M7.6 16.4l2.8-4.8M13.8 8.8l2.5-2.4"/>',
  themes: '<path d="M3 12c3-4.5 7-6 11-4l4-3v14l-4-3c-4 2-8 .5-11-4z"/><circle cx="8" cy="11" r="1" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  dedication: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  specials: '<path d="M5.5 9.5A7 7 0 1 1 5 14"/><path d="M5 4.5v5h5"/>',
  all: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
};
const menuIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${MENU_ICONS[k]}</svg>`;

/** Hay un nivel a medias que se puede retomar. */
const levelInProgress = () => state.inLevel && ['playing', 'flying', 'scrolling', 'intro'].includes(state.mode);

/** Pantalla del menú, al tocar ☰. Si hay un nivel a medias, lo primero es seguir con él. */
function showGameMenu() {
  const t = themeOf(state.levelIndex);
  const item = (action, icon, label, arg = '') =>
    `<button type="button" class="menu-item${action === 'reset-all' ? ' danger' : ''}" data-action="${action}"${arg !== '' ? ` data-arg="${arg}"` : ''}>${menuIcon(icon)}<span>${label}</span></button>`;
  const resume = levelInProgress()
    ? `<button type="button" class="btn menu-resume" data-action="resume" data-focus>${menuIcon('resume')}Seguir jugando</button>`
    : '';
  showScreen(
    `<div class="menu-screen">
      <header class="screen-head"><h1>Menú</h1><span class="pill menu-game">${GAME_NAMES[state.bounce ? 'bounce' : 'classic']}</span></header>
      ${resume}
      <nav class="menu-list" aria-label="Menú">
        ${item('theme', 'theme', `Niveles de ${esc(THEMES[t].name)}`, t)}
        ${item('themes', 'themes', 'Animales')}
        ${item('help', 'help', 'Cómo se juega')}
        ${item('dedication', 'dedication', 'Elegir juego')}
      </nav>
      <section class="menu-list menu-reset" aria-label="Borrar">
        ${item('reset-specials', 'specials', 'Poner las ayudas a cero')}
        ${item('reset-all', 'all', 'Empezar de cero')}
      </section>
    </div>`,
    '#0a3d6c',
  );
  // al irse a otra pantalla, el nivel a medias se deja (como antes con ☰)
  ui.screen.querySelectorAll('.menu-item').forEach((el) => {
    if (!el.dataset.action.startsWith('reset')) el.addEventListener('click', () => (state.inLevel = false), { capture: true });
  });
}

/** Tarjeta sobre fondo opaco, como el del mapa: detrás no hay ningún nivel en juego que enseñar. */
function askOpaque(opts) {
  showOverlay(opts);
  ui.overlay.style.background = '#0a3d6c';
}

/** Claves guardadas que «Empezar de cero» no borra: el sonido es una preferencia, no partida. */
const KEEP_ON_RESET = ['muted'];

/** Pregunta antes de borrar todo lo jugado, con cuántas estrellas se pierden. */
function confirmResetAll() {
  const stars = THEMES.reduce((n, _, t) => n + themeProgress(state.progress, t).stars, 0);
  askOpaque({
    title: '¿Empezar de cero?',
    text: `Se borra todo lo jugado: <strong>${stars} ${stars === 1 ? 'estrella' : 'estrellas'}</strong>, los Retos, las ayudas guardadas y sus peceras. El juego vuelve a empezar desde la tortuga.<br>No se puede deshacer.`,
    actions: [
      { label: 'Cancelar', onClick: showGameMenu },
      { label: 'Sí, borrar todo', onClick: resetAll },
    ],
  });
}

/** Borra todo lo guardado del juego (menos KEEP_ON_RESET) y lo vuelve a abrir, como la primera vez. */
function resetAll() {
  try {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith('bubblepop:') && !KEEP_ON_RESET.includes(k.slice('bubblepop:'.length))) localStorage.removeItem(k);
    }
  } catch {
    /* sin almacenamiento: no hay nada que borrar */
  }
  location.reload();
}

/**
 * Pregunta antes de poner a cero las ayudas guardadas (el animal, la mina y
 * la perla arcoíris), con cuántas hay de cada una. Desde el mapa de animales.
 */
function confirmResetSpecials() {
  const ask = askOpaque;
  const kept = SPECIALS.filter((kind) => state.specials[kind] > 0).map(
    (kind) => `${esc(kind === ROCKET ? heroName() : ui.specials[kind].name)} ×${state.specials[kind]}`,
  );
  const filling = SPECIALS.some((kind) => state.bowls[kind] > 0);
  if (!kept.length && !filling) {
    ask({ title: 'Ayudas a cero', text: 'No tienes ninguna ayuda guardada.', actions: [{ label: 'Volver', onClick: showGameMenu }] });
    return;
  }
  ask({
    title: '¿Ayudas a cero?',
    text: `${kept.length ? `Tienes guardadas: <strong>${kept.join(', ')}</strong>.<br>` : ''}${filling ? 'Las peceras también se vaciarán. ' : ''}Se quedarán a cero y no se puede deshacer.`,
    actions: [
      { label: 'Cancelar', onClick: showGameMenu },
      {
        label: 'Sí, a cero',
        onClick: () => {
          resetSpecials();
          showGameMenu();
        },
      },
    ],
  });
}

/** Vacía las ayudas guardadas y sus peceras (y descarga la del cañón, si había una). */
function resetSpecials() {
  state.specials = {};
  state.bowls = {};
  store.set('bowls', state.bowls);
  state.armed = null;
  updateSpecials(); // también lo guarda
}

/** Enseña una pantalla completa (mapa de animales o camino de niveles) en el overlay. */
function showScreen(html, background) {
  ui.card.hidden = true;
  ui.screen.hidden = false;
  ui.screen.innerHTML = html;
  ui.overlay.classList.add('full');
  ui.overlay.style.background = background;
  ui.overlay.classList.remove('hidden');
  ui.screen.querySelectorAll('[data-action]').forEach((el) =>
    el.addEventListener('click', () => {
      sfx.ensure();
      const { action, arg } = el.dataset;
      if (action === 'theme') showTheme(Number(arg));
      else if (action === 'level') startLevel(Number(arg));
      else if (action === 'challenge') startChallenge(Number(arg));
      else if (action === 'themes') showMenu();
      else if (action === 'help') showIntro();
      else if (action === 'reset-specials') confirmResetSpecials();
      else if (action === 'reset-all') confirmResetAll();
      else if (action === 'dedication') showDedication();
      else if (action === 'resume') hideOverlay();
      else if (action === 'menu') showGameMenu();
      else if (action === 'play') chooseGame(arg === 'bounce');
    }),
  );
  // primero el marcado con data-focus, esté donde esté; si no hay, el primer botón
  setTimeout(() => (ui.screen.querySelector('[data-focus]') ?? ui.screen.querySelector('button:not(:disabled)'))?.focus(), 50);
}

/** Temática que toca: la primera sin completar que esté abierta. */
function currentTheme() {
  const t = THEMES.findIndex((_, i) => progressOf(i).next != null);
  return t === -1 ? THEMES.length - 1 : t;
}

// Mapa de animales («Inmersión»): un camino que baja hacia lo hondo con una
// parada por animal. Grupos de animales, con un cartel donde empieza cada uno.
/** Carteles del mapa de animales: dónde empieza cada zona (menos la primera), con su nombre. */
const DIVE_GROUPS = THEMES.flatMap((theme, t) => (t > 0 && theme.group !== THEMES[t - 1].group ? [[t, theme.group]] : []));

/** Mapa de los animales. */
function showMenu() {
  state.mode = 'menu';
  state.projectile = null;
  const cur = currentTheme();
  const total = THEMES.reduce((n, _, t) => n + progressOf(t).stars, 0);
  const focus = state.menuTheme ?? cur;
  const curTheme = THEMES[cur];
  const curTp = progressOf(cur);
  // El foco va al botón de abajo, que no se mueve: si fuera a un animal, el scroll saltaría hasta él.
  const play = curTp.next == null
    ? `<button type="button" class="btn" data-action="theme" data-arg="${cur}" data-focus>Ver ${esc(curTheme.name)}</button>`
    : `<button type="button" class="btn" data-action="level" data-arg="${cur * LEVELS_PER_THEME + curTp.next}" data-focus>Seguir: ${esc(curTheme.name)}<small>Nivel ${curTp.next + 1} de ${LEVELS_PER_THEME}</small></button>`;
  showScreen(
    `<div class="dive">
      <canvas class="dive-sea" aria-hidden="true"></canvas>
      <div class="dive-scroll"><div class="dive-world"></div></div>
      <header class="screen-head dive-head">
        <h1>Animales</h1>
        <span class="pill">★ ${total}/${THEMES.length * 30}</span>
      </header>
      <div class="dive-foot">
        <button type="button" class="icon-btn dive-here" aria-label="Ir al animal de ahora">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>
        </button>
        ${play}
      </div>
    </div>`,
    '#0a3d6c',
  );

  const root = ui.screen.querySelector('.dive');
  const scroller = root.querySelector('.dive-scroll');
  const world = root.querySelector('.dive-world');
  // Un solo objeto, que se actualiza al cambiar el ancho: el fondo animado lo lee en cada fotograma.
  const layout = { gap: 0, top: 0, height: 0 };
  const render = () => {
    const w = scroller.clientWidth;
    const gap = Math.round(w * 0.62);
    const top = Math.round(gap * 0.95);
    Object.assign(layout, { gap, top, height: top + (THEMES.length - 1) * gap + Math.round(gap * 1.4) });
    world.style.height = `${layout.height}px`;
    const stops = THEMES.map((theme, t) => {
      const tp = progressOf(t);
      const status = !tp.unlocked ? 'locked' : t === cur && !tp.completed ? 'current' : tp.completed ? 'done' : 'open';
      const p = divePos(t, layout);
      const water = THEME_ART[theme.key].water;
      const label = !tp.unlocked ? `Animal ${t + 1}: bloqueado` : `${theme.name}: ${tp.best.filter(Boolean).length} de ${LEVELS_PER_THEME} niveles, ${tp.stars} estrellas`;
      const isNew = theme.fresh && tp.unlocked && !tp.completed; // los nuevos llevan «¡NUEVO!» hasta completarlos
      return `<div class="dive-stop ${status}" style="left:${p.x * 100}%; top:${p.y}px; --water:${water}; --water-light:${mix(water, '#ffffff', 0.35)}">
        <button type="button" class="medal" data-action="theme" data-arg="${t}" ${tp.unlocked ? '' : 'disabled'} aria-label="${esc(label)}">
          ${isNew ? '<span class="new-tag">¡NUEVO!</span>' : ''}
          ${animalSvg(theme.key, tp.unlocked ? theme.name : 'Animal sorpresa')}
          <span class="num">${t + 1}</span>
          ${status === 'current' ? '' : `<span class="badge">${status === 'done' ? CHECK : status === 'locked' ? LOCK : ''}</span>`}
        </button>
        <span class="dive-label"><span class="name">${tp.unlocked ? esc(theme.name) : '???'}</span>${tp.unlocked ? `<span class="stars">★ ${tp.stars}/30</span>` : ''}</span>
      </div>`;
    }).join('');
    const signs = DIVE_GROUPS.filter(([t]) => t < THEMES.length).map(([t, name]) => {
      const mid = (divePos(t - 1, layout).x + divePos(t, layout).x) / 2;
      return `<span class="dive-sign" style="left:${mid > 0.5 ? 26 : 74}%; top:${layout.top + (t - 0.5) * gap}px">· ${esc(name)} ·</span>`;
    }).join('');
    world.innerHTML = `<svg class="dive-route" viewBox="0 0 ${w} ${layout.height}" preserveAspectRatio="none" aria-hidden="true">
        <path class="path-all" d="${divePath(THEMES.length, w, layout)}"/>
        ${cur > 0 ? `<path class="path-done" d="${divePath(cur + 1, w, layout)}"/>` : ''}
      </svg>${signs}${stops}`;
    world.querySelectorAll('[data-action="theme"]').forEach((el) =>
      el.addEventListener('click', () => {
        sfx.ensure();
        showTheme(Number(el.dataset.arg));
      }),
    );
  };
  const goTo = (t, smooth) => scroller.scrollTo({ top: divePos(t, layout).y - scroller.clientHeight * 0.45, behavior: smooth ? 'smooth' : 'auto' });
  root.querySelector('.dive-here').addEventListener('click', () => goTo(cur, true));
  // La pantalla aún puede no tener tamaño: se pinta (y se baja hasta el animal) cuando lo tenga.
  let placed = false;
  new ResizeObserver(() => {
    if (!scroller.clientWidth) return;
    const k = scroller.scrollTop / Math.max(1, layout.height);
    render();
    if (placed) scroller.scrollTop = k * layout.height;
    else goTo(focus, false);
    placed = true;
  }).observe(scroller);
  startDiveSea(root.querySelector('.dive-sea'), scroller, THEMES.map((th) => THEME_ART[th.key].water), layout);
}

// Camino de los 10 niveles: posiciones en coordenadas de la pantalla entera
// (378 × 680: el tablero, de H = 590, más el pie de las especiales). Se miden
// con SCREEN_H y no con H: con H el camino se estiraba hacia abajo y los
// primeros niveles quedaban tapados por el botón de abajo.
const SCREEN_H = 680;
const PATH = Array.from({ length: LEVELS_PER_THEME }, (_, i) => ({
  x: Math.round(200 + 105 * Math.sin(i * 1.1 + 0.3)),
  y: Math.round(566 - i * 33),
}));
// El Reto, después del nivel 10: a la derecha, por debajo del nombre de la
// zona (que en las zonas de nombre largo llega casi al borde), a la derecha
// del nivel 9 y encima del 8.
const CHALLENGE_SPOT = { x: 330, y: 266 };
const TROPHY =
  '<svg class="trophy" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4"/><path d="M12 13v4M8.5 20h7l-.8-3h-5.4z"/></svg>';

/** Nodo del Reto en el camino de la temática `t` (si ya tiene reto; ver challengeFor). */
function challengeNode(t) {
  const challenge = challengeFor(state.progress, t, levelBudget);
  if (!challenge) return '';
  const { x, y } = CHALLENGE_SPOT;
  const won = challenge.won ? `, ${challenge.won} ${challenge.won === 1 ? 'superado' : 'superados'}` : '';
  const label = `Reto: repite tu mejor jugada, ${LEVELS[challenge.index].name}, con ${challenge.limit} disparos${won}`;
  return `<div class="node challenge" style="left:${(x / W) * 100}%; top:${(y / SCREEN_H) * 100}%">
      <button type="button" data-action="challenge" data-arg="${t}" aria-label="${esc(label)}">${TROPHY}<span class="challenge-word" aria-hidden="true">Reto</span></button>
      ${challenge.won ? `<span class="challenge-medal" aria-hidden="true">${challenge.won}</span>` : ''}
    </div>`;
}

/**
 * Juega el Reto de la temática `t`: su mejor jugada otra vez, con menos
 * disparos (ver challengeFor). Lo explica una tarjeta dorada.
 */
function startChallenge(t) {
  const challenge = challengeFor(state.progress, t, levelBudget);
  if (!challenge) return showTheme(t);
  startLevel(challenge.index, { challenge });
  showOverlay({
    challenge: true,
    title: 'Reto',
    text:
      `<span class="challenge-badge">${TROPHY}</span>` +
      `Tu mejor jugada fue en «<strong>${esc(LEVELS[challenge.index].name)}</strong>»: lo pasaste con <strong>${challenge.best}</strong> disparos${challenge.estimated ? ' o menos' : ''}.` +
      ` Supérala con <strong>${challenge.limit}</strong>.`,
    actions: [{ label: '¡A por ello!', onClick: hideOverlay }],
  });
}

/** Camino de niveles de una temática. */
function showTheme(t) {
  state.mode = 'menu';
  state.projectile = null;
  state.menuTheme = t;
  const theme = THEMES[t];
  const tp = progressOf(t);
  const first = t * LEVELS_PER_THEME;
  const reached = tp.completed ? LEVELS_PER_THEME : tp.next == null ? 0 : tp.next + 1;
  const pts = (n) => PATH.slice(0, n).map((p) => `${p.x},${p.y}`).join(' ');
  const challenge = challengeNode(t);
  const nodes = PATH.map((p, i) => {
    const level = LEVELS[first + i];
    const isDone = tp.best[i] > 0;
    const isNext = tp.next === i;
    const locked = !tp.open[i];
    const boss = i === LEVELS_PER_THEME - 1;
    const isLast = state.lastLevel === first + i;
    const cls = ['node', isDone && 'done', isNext && 'next', locked && 'locked', boss && 'boss', isLast && 'last'].filter(Boolean).join(' ');
    const label = `Nivel ${i + 1}: ${level.name}, ${locked ? 'bloqueado' : isDone ? `${tp.best[i]} de 3 estrellas` : 'siguiente'}${isLast ? ', el último que jugaste' : ''}`;
    return `<div class="${cls}" style="left:${(p.x / W) * 100}%; top:${(p.y / SCREEN_H) * 100}%">
      <button type="button" data-action="level" data-arg="${first + i}" ${locked ? 'disabled' : ''} ${isNext ? 'data-focus' : ''} aria-label="${esc(label)}">${locked ? LOCK : i + 1}</button>
      ${isDone ? `<span class="node-stars">${starText(tp.best[i])}</span>` : ''}
      ${isLast ? `<span class="node-last" aria-hidden="true">Último</span>` : ''}
    </div>`;
  }).join('');

  let foot;
  if (tp.completed && t < THEMES.length - 1) {
    foot = `<button type="button" class="btn" data-action="theme" data-arg="${t + 1}">¡Completada! Siguiente: ${esc(THEMES[t + 1].name)} →</button>`;
  } else if (tp.completed) {
    foot = `<button type="button" class="btn" data-action="themes">¡Todos completados! Ver animales</button>`;
  } else if (tp.next != null) {
    const level = LEVELS[first + tp.next];
    foot = `<button type="button" class="btn" data-action="level" data-arg="${first + tp.next}">Jugar nivel ${tp.next + 1} · ${esc(level.name)}</button>`;
  } else if (DEV) {
    foot = `<div class="locked-foot">En desarrollo: todos los niveles abiertos</div>`;
  } else {
    foot = `<div class="locked-foot">${LOCK} Completa ${esc(THEMES[t - 1].name)} para desbloquearla</div>`;
  }

  showScreen(
    `<div class="theme-screen" style="--accent:${theme.accent}">
      <header class="screen-head">
        <button type="button" class="icon-btn back" data-action="themes" aria-label="Volver a los animales">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        </button>
        <span class="title"><span class="kicker">ANIMAL ${t + 1} DE ${THEMES.length}</span><span class="name">${esc(theme.name)}</span></span>
        <span class="pill">★ ${tp.stars}/30</span>
      </header>
      <div class="hero${tp.unlocked ? '' : ' dim'}">${animalSvg(theme.key, theme.name)}</div>
      <span class="zone-chip">${esc(theme.zone)}</span>
      <div class="difficulty" aria-hidden="true"><span>DIFÍCIL</span><span>FÁCIL</span></div>
      <svg class="path" viewBox="0 0 ${W} ${SCREEN_H}" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="${pts(LEVELS_PER_THEME)}" class="path-all"/>
        ${reached > 1 ? `<polyline points="${pts(reached)}" class="path-done"/>` : ''}
        ${challenge ? `<polyline points="${pts(LEVELS_PER_THEME).split(' ').at(-1)} ${CHALLENGE_SPOT.x},${CHALLENGE_SPOT.y}" class="path-challenge"/>` : ''}
      </svg>
      ${nodes}
      ${challenge}
      <div class="theme-foot">${foot}</div>
    </div>`,
    THEME_ART[theme.key].bg,
  );
}



/**
 * Pantalla de inicio, dedicada a mamá: su retrato en el centro, pensando en
 * un guapo y una copa de vino, rodeada de los animales de las temáticas.
 */
function showDedication() {
  state.mode = 'menu';
  const spots = ['tortuga', 'ballena', 'pulpo', 'medusa', 'caballito'];
  const animals = spots
    .map((key) => {
      const theme = THEMES.find((t) => t.key === key);
      return `<span class="ded-animal ded-${key}" style="background:${THEME_ART[key].bg}">${animalSvg(key, theme.name)}</span>`;
    })
    .join('');
  showScreen(
    `<div class="dedication">
      <header class="ded-title"><h1>Mama Pop</h1><p>${esc(DEDICATION)}</p></header>
      <div class="ded-thought">
        ${CLOUD_SVG}
        <span class="ded-handsome">${HANDSOME_SVG}</span>
        <span class="ded-wine">${WINE_SVG}</span>
        <span class="ded-heart h1" aria-hidden="true">♥</span><span class="ded-heart h2" aria-hidden="true">♥</span>
      </div>
      <span class="ded-dot d1" aria-hidden="true"></span><span class="ded-dot d2" aria-hidden="true"></span>
      <div class="ded-mom">${MOM_SVG}</div>
      ${animals}
      <div class="ded-foot">
        <div class="ded-games">
          <button type="button" class="btn" data-action="play" data-arg="classic" ${state.bounce ? '' : 'data-focus'}>Burbujas<small>Junta 3 del mismo color</small></button>
          <button type="button" class="btn" data-action="play" data-arg="bounce" ${state.bounce ? 'data-focus' : ''}>Rebote<small>Rompe todo lo que toca</small></button>
        </div>
        <button type="button" class="ded-link" data-action="help">Cómo se juega</button>
      </div>
    </div>`,
    'linear-gradient(180deg, #2cc3d1 0%, #1592b0 28%, #0d5d86 55%, #0a3d6c 78%, #072852 100%)',
  );
}

/** Elige juego en la pantalla de inicio: carga su progreso y va a los animales. */
function chooseGame(bounce) {
  if (bounce !== state.bounce) {
    state.bounce = bounce;
    state.progress = loadGameProgress(bounce);
    state.lastLevel = store.get(lastLevelKey(), null);
    state.menuTheme = null; // el mapa enseña el animal que toca en este juego
    state.inLevel = false;
  }
  showMenu();
}

function showIntro() {
  showOverlay({
    title: state.bounce ? 'Rebote' : 'Mama Pop',
    text: state.bounce
      ? '<span class="tagline">En busca del tesoro hundido</span>' +
        'Apunta y dispara. La bola <strong>rebota</strong> en las paredes, en el techo y en las burbujas, y rompe todas las que toca; lo que se quede colgando, cae.' +
        '<br>Se va cuando, bajando, pasa la última burbuja: cuélala por los huecos para que rompa muchas. Las del color de la bola dan el doble de puntos. Vacía el mapa antes de quedarte sin disparos.'
      : '<span class="tagline">En busca del tesoro hundido</span>' +
      'Apunta y dispara. Junta <strong>3 o más</strong> burbujas del mismo color para explotarlas; lo que se quede colgando, cae.' +
      '<br>Los mapas son más grandes que la pantalla: al romperlos, bajan y enseñan lo que hay arriba. Vacíalo antes de quedarte sin disparos; cuantos más te sobren, más estrellas.',
    help: true,
    actions: [{ label: 'Jugar', onClick: showMenu }],
  });
}

// ── Disparo ──────────────────────────────────────────────────────────────

function aimShot() {
  const key = `${state.angle}|${state.cam}`;
  if (state.aimCache?.key === key && state.aimCache.grid === state.gridVersion) return state.aimCache.shot;
  const shot = simulateShot(state.grid, { x: SHOOTER.x, y: SHOOTER.y + state.cam }, state.angle, R, W);
  state.aimCache = { key, grid: state.gridVersion, shot };
  return shot;
}

/**
 * Recorrido del cohete con el ángulo actual. Solo rompe lo que se ve en
 * pantalla (aunque él siga hasta salir por arriba). Lo usan la mira y el
 * disparo, así que la mira nunca miente.
 */
function rocketShot() {
  const key = `${state.angle}|${state.cam}|${state.gridVersion}`;
  if (state.rocketCache?.key === key) return state.rocketCache.shot;
  const start = { x: SHOOTER.x, y: SHOOTER.y + state.cam };
  const path = rocketPath(state.grid, start, state.angle, R, W, state.cam - 3 * R, ROCKET_REACH * R);
  const shot = { ...path, cells: path.cells.filter((c) => cellCenter(state.grid, c.row, c.col, R).y >= state.cam) };
  state.rocketCache = { key, shot };
  return shot;
}

function shootRocket() {
  const used = useSpecial(state.specials, ROCKET);
  if (!used.ok) return;
  state.specials = used.inv;
  state.armed = null;
  const shot = rocketShot();
  const res = fireRocket(state.grid, shot.cells, { visible: inView() });
  state.gridVersion = (state.gridVersion || 0) + 1;

  // Cada burbuja explota cuando el cohete llega a ella; hasta entonces se sigue dibujando.
  const delays = shot.cells.map((c) => c.dist / ROCKET_SPEED);
  const lastHit = delays.at(-1) ?? 0;
  // lo que rompen las anclas que toca el cohete va después de lo que rompe él
  const delayOf = (i) => delays[i] ?? lastHit + 0.1 + (i - delays.length) * 0.02;
  res.popped.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    state.effects.push({ type: 'pop', x: c.x, y: c.y, color: b.color, t: -delayOf(i), life: 0.22 });
    if (i < 12) sfx.pop(i, delayOf(i), 0);
  });
  anchorBeams(res.anchors ?? [], lastHit);
  jellyZaps(res.zaps ?? [], lastHit);
  urchinFeedback(res, lastHit);
  newSpecialsFeedback(res, lastHit);
  // Lo que se queda colgando sale en palmera cuando el cohete ha pasado.
  const after = (res.popped.length ? delayOf(res.popped.length - 1) : 0) + 0.05;
  res.dropped.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const speed = 560 + Math.random() * 380;
    state.effects.push({
      type: 'fall',
      x: c.x,
      y: c.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      color: b.color,
      t: -(after + Math.min(i * 0.012, 0.35)),
      trail: [],
    });
    if (i < 6) sfx.launch(after + i * 0.04);
  });

  state.projectile = {
    rocket: true,
    angle: state.angle,
    path: shot.points,
    seg: 0,
    along: 0,
    x: shot.points[0].x,
    y: shot.points[0].y,
    trail: [],
    result: res,
  };
  sfx.rocket();
  flash(0.25, '255,220,160');
  state.shake = Math.max(state.shake, 0.25);
  burst(SHOOTER.x, SHOOTER.y + state.cam, SMOKE_TONE, { n: 26, speed: 220, size: 6, life: 0.8, gravity: -80 });
  // El cohete es un premio: no gasta aire ni cambia las perlas que esperan.
  state.mode = 'flying';
  updateHud();
}

/** El cohete ha salido de la pantalla: puntúa y sigue la partida. */
function finishRocket(p) {
  state.projectile = null;
  const { popped, dropped } = p.result;
  starfishBonus(p.result);
  if (popped.length) state.streak++; // cuenta para la racha como cualquier disparo que explota algo
  const gained = popped.length * 10 + (dropped.length ? dropped.length * 20 * Math.ceil(dropped.length / 4) : 0);
  if (gained) {
    addScore(gained);
    state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.4, text: `+${gained}`, t: 0, life: 0.9, big: true });
  }
  if (dropped.length >= 4) {
    state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.48, text: '¡Avalancha!', t: 0, life: 1.1, big: true });
    sfx.avalanche();
  }
  settle();
}

function shoot() {
  if (state.mode !== 'playing' || shotsLeft() <= 0 || state.celebrating) return;
  if (!readyToShoot(state.time, state.lastLandAt)) return; // pausa corta: evita dobles toques
  if (isRocket(state.armed)) {
    shootRocket();
    return;
  }
  if (state.bounce && !state.armed) {
    shootBounce();
    return;
  }
  const shot = aimShot();
  if (!shot.cell) return;
  // mina o perla arcoíris cargada: vuela como una perla (rebota igual), pero es un premio
  const special = state.armed;
  if (special) {
    const used = useSpecial(state.specials, special);
    if (!used.ok) return;
    state.specials = used.inv;
    state.armed = null;
  }
  const target = cellCenter(state.grid, shot.cell.row, shot.cell.col, R);
  state.projectile = {
    color: special ? null : state.current,
    special,
    path: [...shot.points, target],
    cell: shot.cell,
    seg: 0,
    along: 0,
    x: SHOOTER.x,
    y: SHOOTER.y + state.cam,
  };
  if (!special) {
    // sin tres seguidas del mismo color: la que sale, la que queda en el cañón y la nueva
    const fired = state.current;
    state.current = state.next;
    state.next = pickColor([fired, state.current]);
    state.shots++; // las especiales no gastan aire
  }
  state.mode = 'flying';
  updateHud();
  sfx.shoot();
}

/** Camino de la mira en el modo Rebote: hasta la primera burbuja que tocará, calculado como el disparo. */
function bounceAim() {
  const key = `${state.angle}|${state.cam}|${state.gridVersion}`;
  if (state.bounceAimCache?.key === key) return state.bounceAimCache.points;
  const start = { x: SHOOTER.x, y: SHOOTER.y + state.cam };
  const { points } = bounceShot(state.grid, start, state.angle, R, W, state.cam, { untilHit: true });
  state.bounceAimCache = { key, points };
  return points;
}

/**
 * Disparo del modo Rebote: el recorrido entero se calcula ya (como el del
 * cohete) y luego se anima; cada burbuja explota cuando la bola llega a ella
 * y lo que se queda colgando cae en ese momento.
 */
function shootBounce() {
  const res = bounceShot(state.grid, { x: SHOOTER.x, y: SHOOTER.y + state.cam }, state.angle, R, W, state.cam);
  state.gridVersion = (state.gridVersion || 0) + 1;
  res.popped.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    state.effects.push({ type: 'pop', x: c.x, y: c.y, color: b.color, t: -b.dist / BOUNCE_SPEED, life: 0.22 });
    if (i < 12) sfx.pop(i, b.dist / BOUNCE_SPEED, i);
  });
  // las de dos golpes: la concha salta cuando la bola llega
  res.uncovered.forEach((b) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    state.effects.push({ type: 'pop', x: c.x, y: c.y, color: shellValue(b.color), t: -b.dist / BOUNCE_SPEED, life: 0.3 });
  });
  res.dropped.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const speed = 560 + Math.random() * 380;
    state.effects.push({
      type: 'fall',
      x: c.x,
      y: c.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      color: b.color,
      t: -(b.dist / BOUNCE_SPEED + Math.min(i * 0.012, 0.35)),
      trail: [],
    });
  });
  state.projectile = { bounce: true, color: state.current, path: res.points, seg: 0, along: 0, x: res.points[0].x, y: res.points[0].y, result: res };
  const fired = state.current;
  state.current = state.next;
  state.next = pickColor([fired, state.current]);
  state.shots++;
  state.mode = 'flying';
  updateHud();
  sfx.shoot();
}

/** La bola de rebote ha bajado de la última burbuja: se desvanece, puntúa y sigue la partida. */
function finishBounce(p) {
  state.projectile = null;
  const res = p.result;
  const end = p.path.at(-1);
  burst(end.x, end.y, COLORS[p.color], { n: 12, speed: 150, size: 3, life: 0.45, gravity: 0 });
  starfishBonus(res, 0, end);
  if (res.popped.length) state.streak++;
  else state.streak = 0;
  const gained = bounceScore(res, p.color);
  if (gained) {
    addScore(gained);
    state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.4, text: `+${gained}`, t: 0, life: 0.9, big: res.popped.length >= 4 });
  }
  if (res.dropped.length >= 4) {
    state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.48, text: '¡Avalancha!', t: 0, life: 1.1, big: true });
    sfx.avalanche();
  }
  // las peceras de las ayudas no cuentan en el prototipo: aquí casi todos los tiros rompen algo
  settle();
}

function swap() {
  if (!['playing', 'flying', 'scrolling'].includes(state.mode)) return;
  if (state.armed) {
    toggleSpecial(state.armed); // con una especial cargada, tocar el lanzador la devuelve a la fila
    return;
  }
  [state.current, state.next] = [state.next, state.current];
  state.effects = state.effects.filter((e) => e.type !== 'swap');
  state.effects.push({ type: 'swap', t: 0, life: SWAP_TIME });
  sfx.swap();
}

function advanceProjectile(p, dist) {
  while (dist > 0 && p.seg < p.path.length - 1) {
    const a = p.path[p.seg];
    const b = p.path[p.seg + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const remain = len - p.along;
    if (dist < remain) {
      p.along += dist;
      dist = 0;
    } else {
      dist -= remain;
      p.seg++;
      p.along = 0;
    }
  }
  if (p.seg >= p.path.length - 1) {
    const last = p.path[p.path.length - 1];
    p.x = last.x;
    p.y = last.y;
    return true;
  }
  const a = p.path[p.seg];
  const b = p.path[p.seg + 1];
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  p.x = a.x + ((b.x - a.x) * p.along) / len;
  p.y = a.y + ((b.y - a.y) * p.along) / len;
  return false;
}

/** Filas que se ven ahora en pantalla: las anclas solo rompen ahí. */
const inView = () => visibleRows(state.cam, H, R);

// Ángulo (en pantalla) de cada dirección de ancla, en el sentido del reloj desde
// arriba. Las oblicuas siguen la diagonal de la rejilla hexagonal: sube R√3 por
// cada R de lado, 60° respecto a la horizontal.
const ANCHOR_ANGLES = [-90, -60, 0, 60, 90, 120, 180, 240].map((d) => (d * Math.PI) / 180);
const ANCHOR_TURN = 0.3; // s que tarda la flecha en girar tras cada disparo

/** Haz de luz por cada ancla que salta, hacia donde apunta, uno tras otro si van en cadena. */
function anchorBeams(anchors, delay = 0) {
  anchors.forEach(([r, c, dir], i) => {
    const { x, y } = cellCenter(state.grid, r, c, R);
    state.effects.push({ type: 'beam', x, y, angle: ANCHOR_ANGLES[dir], t: -(delay + i * 0.09), life: 0.5 });
    sfx.zap(delay + i * 0.09);
  });
  if (anchors.length) state.shake = Math.max(state.shake, 0.15);
}

/** Descarga de cada medusa eléctrica que se rompe: un rayo que cruza toda su fila. */
function jellyZaps(zaps, delay = 0) {
  zaps.forEach(([r, c], i) => {
    const { x, y } = cellCenter(state.grid, r, c, R);
    const points = [];
    for (let px = 0; px <= W; px += 14) points.push([px, (Math.random() - 0.5) * R * 0.9]);
    const wait = delay + i * 0.08;
    state.effects.push({ type: 'zap', x, y, points, t: -wait, life: 0.5 });
    for (let px = R; px < W; px += R * 2) burst(px, y, { base: '#6ee6ff', light: '#e8fbff' }, { n: 3, speed: 200, size: 2.6, life: 0.45, delay: wait + Math.abs(px - x) / 1400 });
    sfx.zap(wait);
  });
  // un solo letrero por disparo, sobre la primera medusa
  if (zaps.length) {
    const [r, c] = zaps[0];
    const { y } = cellCenter(state.grid, r, c, R);
    const text = zaps.length === 1 ? '¡Descarga!' : zaps.length === 2 ? '¡Doble descarga!' : `¡Descarga ×${zaps.length}!`;
    state.effects.push({ type: 'text', x: W / 2, y: y - R * 2.4, text, color: '#9ff0ff', t: -delay, life: 1.1, big: true });
  }
  if (zaps.length) {
    state.shake = Math.max(state.shake, 0.2);
    flash(0.2, '160,240,255');
  }
}

const STAR_TONE = { base: '#ffcf4a', light: '#fff4c0' };
const URCHIN_SPIKES = { base: '#9a5ac0', light: '#e6c8ff' };

/**
 * Las estrellas de mar que salen del tablero y las +1 que toca la bola
 * devuelven disparos, y las −1 que toca quitan uno. Se cuentan ya, pero el
 * contador no enseña lo devuelto hasta que cada estrella o +1 llega volando
 * hasta él (ver 'starfly' y drawShooter), para que se vea de dónde salen; lo
 * que quitan las −1 se ve enseguida, en rojo.
 */
function starfishBonus(res, delay = 0, at = null) {
  if (!res.bonus && !res.refund && !res.penalty) return;
  state.bonus += res.bonus;
  const stars = [...res.popped, ...res.dropped].filter((b) => isStar(b.color));
  stars.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    const wait = delay + i * 0.16;
    burst(c.x, c.y, STAR_TONE, { n: 16, speed: 260, size: 3.6, life: 0.7, delay: wait });
    state.effects.push({ type: 'text', x: c.x, y: c.y - R, text: '+3', color: '#ffd75e', t: -wait, life: 0.8, big: true });
    state.effects.push({ type: 'starfly', x0: c.x, y0: c.y - state.cam, amount: STAR_BONUS, t: -(wait + 0.3), life: 0.75 });
  });
  if (stars.length) sfx.sparkle();
  // las +1 que ha tocado la bola: sale un «+1» verde que vuela al contador
  const pluses = res.popped.filter((b) => isPlus(b.color)).slice(0, res.refund ?? 0);
  pluses.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    const wait = delay + i * 0.16;
    burst(c.x, c.y, PLUS_TONE, { n: 14, speed: 240, size: 3.2, life: 0.6, delay: wait });
    state.effects.push({ type: 'text', x: c.x, y: c.y - R, text: '+1', color: '#7dffb0', t: -wait, life: 0.8, big: true });
    state.effects.push({ type: 'starfly', kind: 'plus', x0: c.x, y0: c.y - state.cam, amount: 1, t: -(wait + 0.3), life: 0.75 });
  });
  if (pluses.length) sfx.sparkle();
  // las −1: un «−1» rojo junto a la bola y el contador baja y tiembla en rojo
  if (res.penalty) {
    const c = at ?? { x: SHOOTER.x, y: SHOOTER.y + state.cam };
    state.effects.push({ type: 'text', x: c.x, y: c.y - R * 1.6, text: `−${res.penalty}`, color: '#ff6b85', t: -delay, life: 1, big: true });
    state.effects.push({ type: 'countertext', text: `−${res.penalty}`, color: '#ff6b85', t: -delay, life: 1.1 });
    state.counterPulseAt = state.time;
    state.counterPulseBad = true;
    state.shake = Math.max(state.shake, 0.12);
    sfx.stick();
  }
}

/** Disparos de estrellas de mar que aún van volando hacia el contador. */
const bonusInFlight = () => state.effects.reduce((n, e) => n + (e.type === 'starfly' && !e.arrived ? e.amount : 0), 0);

/** Erizos que salen del tablero (rotos o caídos): estallido de pinchos y un letrero. */
function urchinFeedback(res, delay = 0) {
  const gone = [...res.popped, ...(res.dropped ?? [])].filter((b) => isUrchin(b.color));
  gone.forEach((b, i) => {
    const c = cellCenter(state.grid, b.row, b.col, R);
    burst(c.x, c.y, URCHIN_SPIKES, { n: 14, speed: 300, size: 3, life: 0.6, delay: delay + i * 0.1 });
  });
  if (gone.length) {
    const c = cellCenter(state.grid, gone[0].row, gone[0].col, R);
    state.effects.push({ type: 'text', x: c.x, y: c.y - R * 2, text: gone.length > 1 ? `¡${gone.length} erizos fuera!` : '¡Erizo fuera!', color: '#e6c8ff', t: -delay, life: 1.1, big: true });
  }
}

/**
 * Lo que hacen al romperse los peces globo (revientan con pinchos), las
 * perlas reina (corona que brilla y un destello de su color) y la llave (los
 * candados saltan y se abren). `delay`: cuándo empieza, en s.
 */
function newSpecialsFeedback(res, delay = 0) {
  (res.puffs ?? []).forEach(([r, c], i) => {
    const { x, y } = cellCenter(state.grid, r, c, R);
    const wait = delay + i * 0.08;
    state.effects.push({ type: 'blast', x, y, t: -wait, life: 0.4 });
    burst(x, y, { base: '#fff3c4', light: '#ffffff' }, { n: 18, speed: 340, size: 2.8, life: 0.5, delay: wait });
    sfx.pop(4, wait, 0);
  });
  if (res.puffs?.length) {
    const { x, y } = cellCenter(state.grid, ...res.puffs[0], R);
    state.effects.push({ type: 'text', x, y: y - R * 2, text: '¡Pum!', color: '#fff3a0', t: -delay, life: 1, big: true });
    state.shake = Math.max(state.shake, 0.18);
  }
  (res.queens ?? []).forEach(([r, c], i) => {
    const { x, y } = cellCenter(state.grid, r, c, R);
    const wait = delay + i * 0.1;
    burst(x, y, { base: '#ffe27a', light: '#fffbe0' }, { n: 26, speed: 380, size: 3.6, life: 0.8, delay: wait });
    state.effects.push({ type: 'text', x, y: y - R * 2, text: '¡Reina!', color: '#ffe27a', t: -wait, life: 1.2, big: true });
  });
  if (res.queens?.length) flash(0.28, '255,236,160');
  if (res.queens?.length) sfx.sparkle();
  (res.unlocked ?? []).forEach(({ row, col, color }, i) => {
    const { x, y } = cellCenter(state.grid, row, col, R);
    burst(x, y, { base: '#ffd27a', light: '#fff4c0' }, { n: 10, speed: 200, size: 2.6, life: 0.5, delay: delay + i * 0.05 });
    state.effects.push({ type: 'pop', x, y, color: lockValue(color), t: -(delay + i * 0.05), life: 0.3 });
  });
  if (res.unlocked?.length) {
    const { y } = cellCenter(state.grid, res.unlocked[0].row, res.unlocked[0].col, R);
    state.effects.push({ type: 'text', x: W / 2, y: y - R * 2, text: '¡Candados abiertos!', color: '#ffd27a', t: -delay, life: 1.2, big: true });
    sfx.bonus();
  }
}

/** Las piedras y transparentes que quedan al ganar se desvanecen. */
function clearLeftovers() {
  state.grid.cells.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v == null) return;
      const { x, y } = cellCenter(state.grid, r, c, R);
      state.effects.push({ type: 'pop', x, y, color: v, t: -0.1 - Math.random() * 0.3, life: 0.5 });
      state.grid.cells[r][c] = null;
    }),
  );
  state.gridVersion = (state.gridVersion || 0) + 1;
}

/** Los corales a los que les ha crecido una perla: unas burbujitas de su color donde ha salido. */
function coralFeedback(grown) {
  grown.forEach(({ row, col, color, from }, i) => {
    const { x, y } = cellCenter(state.grid, row, col, R);
    const o = cellCenter(state.grid, from[0], from[1], R);
    burst((x + o.x) / 2, (y + o.y) / 2, COLORS[color], { n: 10, speed: 140, size: 2.8, life: 0.5, gravity: -120, delay: i * 0.06 });
    state.effects.push({ type: 'grow', x, y, color, t: -i * 0.06, life: 0.35 });
  });
  if (grown.length) {
    const { x, y } = cellCenter(state.grid, grown[0].row, grown[0].col, R);
    state.effects.push({ type: 'text', x, y: y + R * 1.8, text: grown.length > 1 ? '¡Crecen los corales!' : '¡Crece el coral!', color: '#ffc2d2', t: 0, life: 1.1 });
  }
}

function land(p) {
  const { row, col } = p.cell;
  const at = cellCenter(state.grid, row, col, R);
  let res;
  if (p.special === MINE) {
    res = placeMine(state.grid, row, col, { visible: inView() });
    state.effects.push({ type: 'blast', x: at.x, y: at.y, t: 0, life: 0.55 });
    burst(at.x, at.y, { base: '#ff8c3a', light: '#ffe08a' }, { n: 44, speed: 480, size: 4.5, life: 0.75 });
    smoke(at.x, at.y);
    flash(0.45, '255,200,140');
    state.shake = Math.max(state.shake, 0.35);
    sfx.boom();
  } else if (p.special === RAINBOW) {
    res = placeRainbow(state.grid, row, col, pickColor(), { visible: inView() });
    sfx.sparkle();
  } else {
    // el grupo al que se une la bola (contando ella), antes de que explote: la pecera del arcoíris solo cuenta eso
    const match = matchPreview(state.grid, row, col, p.color);
    res = placeBubble(state.grid, row, col, p.color, { visible: inView() });
    res.group = match.pops ? match.cells.length + 1 : 0;
    state.history = [...state.history.slice(-3), { color: p.color, popped: res.popped.length > 0 }];
  }
  state.gridVersion = (state.gridVersion || 0) + 1;
  state.projectile = null;
  anchorBeams(res.anchors ?? []);
  jellyZaps(res.zaps ?? []);
  starfishBonus(res, 0, at);
  urchinFeedback(res);
  newSpecialsFeedback(res);
  // las de dos golpes que se destapan: la concha salta y se ve su color
  (res.uncovered ?? []).forEach(({ row: r, col: c, color }, i) => {
    const { x, y } = cellCenter(state.grid, r, c, R);
    state.effects.push({ type: 'pop', x, y, color: shellValue(color), t: -i * 0.04, life: 0.3 });
  });

  if (res.popped.length) {
    state.streak++;
    // Explosiones en cadena, de la más cercana a la más lejana.
    const ordered = res.popped
      .map((b) => ({ ...b, ...cellCenter(state.grid, b.row, b.col, R) }))
      .sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
    ordered.forEach((b, i) => {
      const delay = i * 0.04;
      state.effects.push({ type: 'pop', x: b.x, y: b.y, color: b.color, t: -delay, life: 0.22 });
      sfx.pop(i, delay, state.streak);
    });
    // Las que se sueltan salen disparadas hacia arriba en abanico, como una
    // palmera de fuegos artificiales, y caen describiendo un arco.
    res.dropped.forEach((b, i) => {
      const c = cellCenter(state.grid, b.row, b.col, R);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7; // ±49° alrededor de la vertical
      const speed = 560 + Math.random() * 380;
      state.effects.push({
        type: 'fall',
        x: c.x,
        y: c.y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        color: b.color,
        t: -Math.min(i * 0.012, 0.35), // salen en cadena, no todas a la vez
        trail: [],
      });
      if (i < 6) sfx.launch(i * 0.04);
    });

    const popPts = res.popped.length * 10;
    const dropPts = res.dropped.length ? res.dropped.length * 20 * Math.ceil(res.dropped.length / 4) : 0;
    const gained = popPts + dropPts;
    addScore(gained);
    state.effects.push({ type: 'text', x: at.x, y: at.y, text: `+${gained}`, t: 0, life: 0.9, big: res.dropped.length > 0 });
    if (res.popped.length + res.dropped.length >= 8) state.shake = Math.max(state.shake, 0.18);
    if (res.dropped.length >= 4) {
      state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.45, text: '¡Avalancha!', t: 0, life: 1.1, big: true });
      flash(0.22);
      sfx.avalanche();
    } else if (state.streak >= 3) {
      state.effects.push({ type: 'text', x: W / 2, y: state.cam + H * 0.5, text: `¡Racha ×${state.streak}!`, t: 0, life: 0.9, big: true });
    }
  } else {
    sfx.stick();
    state.streak = 0;
  }
  // Peceras de las ayudas (solo con perlas normales, para que una especial no dé otra)
  if (!p.special) fillBowls(res, at);

  settle();
}

/** Tras cada jugada: ¿mapa completado o perdido? Si no, sigue (y quizá baja el mapa). */
function settle() {
  // después de cada jugada, todas las flechas de las anclas giran un paso, los
  // camaleones cambian de color (con unas chispas del color nuevo) y, cada
  // CORAL_EVERY, crecen los corales que se ven: lo mismo que hace el bot
  state.turns = (state.turns ?? 0) + 1;
  const { grown } = endTurn(state.grid, state.turns, inView());
  coralFeedback(grown);
  const rows = inView();
  for (let r = rows.from; r <= rows.to; r++) {
    state.grid.cells[r].forEach((v, c) => {
      if (!isChameleon(v)) return;
      const p = cellCenter(state.grid, r, c, R);
      burst(p.x, p.y, COLORS[colorsOf(v)[0]], { n: 8, speed: 160, size: 2.6, life: 0.45, gravity: 200 });
    });
  }
  state.gridVersion = (state.gridVersion || 0) + 1;
  state.anchorTurnAt = state.time;
  // se gana sin quitar las piedras ni las transparentes: las que queden se desvanecen
  if (isCleared(state.grid)) clearLeftovers();
  if (isCleared(state.grid) && state.challenge) {
    winChallenge();
    return;
  }
  if (isCleared(state.grid)) {
    const index = state.levelIndex;
    const budget = levelBudget(index).shots;
    const stars = starsFor(shotsUsed(), budget);
    // se apuntan también los disparos: la mejor jugada de cada nivel es la que repite el Reto
    state.progress = recordWin(state.progress, index, stars, { shots: shotsUsed() });
    store.set(progressKey(), serializeProgress(state.progress));
    state.mode = 'cleared';
    state.inLevel = false;
    sfx.win();
    confetti();
    flash(0.35, '255,240,200', 0.6);
    const isLast = index === LEVELS.length - 1;
    const t = themeOf(index);
    const endsTheme = LEVELS[index].number === LEVELS_PER_THEME;
    // al acabar el animal (el nivel 10), si tiene Reto, se ofrece antes de pasar al siguiente
    const challenge = endsTheme ? challengeFor(state.progress, t, levelBudget) : null;
    setTimeout(() => {
      if (state.mode !== 'cleared' || state.levelIndex !== index) return; // ya se ha ido a otra pantalla
      showOverlay({
        title: isLast ? '¡Todos los animales completados!' : endsTheme ? `¡${THEMES[t].name} completada!` : '¡Nivel completado!',
        text:
          `<span class="big-stars" aria-label="${stars} de 3 estrellas">${starText(stars)}</span>` +
          `<strong>${Math.max(0, shotsUsed())}</strong> ${shotsUsed() === 1 ? 'disparo' : 'disparos'} · <strong>${state.score}</strong> puntos` +
          `<br><span class="muted">3 estrellas con ${shotsForStars(3, budget)} disparos o menos</span>` +
          (challenge ? `<br><span class="challenge-note">${TROPHY} Reto: repite «${esc(LEVELS[challenge.index].name)}» con ${challenge.limit} disparos, menos que tu mejor jugada</span>` : ''),
        actions: [
          ...(challenge ? [{ label: 'Jugar el Reto', onClick: () => startChallenge(t) }] : []),
          ...(isLast
            ? []
            : endsTheme
              ? [{ label: `Siguiente: ${THEMES[t + 1].name}`, onClick: () => showTheme(t + 1) }]
              : [{ label: 'Siguiente nivel', onClick: () => startLevel(index + 1) }]),
          { label: 'Repetir', onClick: () => startLevel(index) },
          { label: 'Niveles', onClick: () => showTheme(t) },
        ],
      });
    }, 600);
    return;
  }

  if (checkLose()) return;

  ensureColorsValid();
  // Si se ha liberado al menos un bloque, el mapa baja para enseñar lo de
  // arriba, pero no enseguida: SCROLL_DELAY después de que empiecen a caer
  // las bolas, caigan o no todavía (ver applyPendingCamera).
  const cam = nextCamera(state.pendingCam ?? state.camTarget, state.grid, R, FRONT_Y, BLOCK_PX);
  if (cam !== state.camTarget) {
    if (state.pendingCam == null) state.pendingCamAt = state.time + SCROLL_DELAY;
    state.pendingCam = cam;
  }
  state.lastLandAt = state.time;
  state.mode = 'playing';
}

/** Baja el mapa que quedó pendiente, un momento después de la jugada (sin esperar a que acaben de caer las bolas). */
function applyPendingCamera() {
  if (state.pendingCam == null || state.mode !== 'playing') return;
  if (state.time < state.pendingCamAt) return;
  state.camTarget = state.pendingCam;
  state.pendingCam = null;
  state.mode = 'scrolling';
  sfx.scroll();
}

/**
 * Reto superado: la nueva mejor jugada (así el siguiente pide menos) y un
 * reto más en la temática. Las estrellas y el progreso no cambian.
 */
function winChallenge() {
  const { index, theme: t, best, estimated } = state.challenge;
  const used = Math.max(0, shotsUsed());
  state.progress = recordChallenge(state.progress, index, used);
  store.set(progressKey(), serializeProgress(state.progress));
  const won = state.progress.challenges[t];
  state.mode = 'cleared';
  state.inLevel = false;
  sfx.win();
  confetti();
  flash(0.35, '255,240,200', 0.6);
  setTimeout(() => {
    if (state.mode !== 'cleared' || state.levelIndex !== index) return;
    showOverlay({
      challenge: true,
      title: '¡Reto superado!',
      text:
        `<span class="challenge-badge">${TROPHY}</span>` +
        `Lo has pasado con <strong>${used}</strong> ${used === 1 ? 'disparo' : 'disparos'} (antes, ${best}${estimated ? ' o menos' : ''}). Es tu nueva mejor jugada: el próximo Reto será más difícil.` +
        `<br><span class="muted">Retos superados en ${esc(THEMES[t].name)}: ${won}</span>`,
      actions: [
        { label: 'Volver al camino', onClick: () => showTheme(t) },
        { label: 'Otro Reto', onClick: () => startChallenge(t) },
      ],
    });
  }, 600);
}

function checkLose() {
  const crossed = reachesLauncher(state.grid, state.camTarget, R, LAUNCHER_TOP);
  if (!crossed && shotsLeft() > 0) return false;
  state.inLevel = false;
  state.mode = 'over';
  state.shake = 0.4;
  sfx.lose();
  const index = state.levelIndex;
  const left = bubblesLeft(state.grid);
  const challenge = state.challenge;
  setTimeout(() => {
    if (state.mode !== 'over' || state.levelIndex !== index) return;
    // un reto perdido no quita nada: la mejor jugada sigue siendo la misma
    if (challenge) {
      showOverlay({
        challenge: true,
        title: 'Reto no superado',
        text: `${crossed ? 'Las burbujas han llegado al lanzador' : `Te has quedado sin disparos. Quedaban <strong>${left}</strong> burbujas`}. No pasa nada: tu mejor jugada sigue siendo de <strong>${challenge.best}</strong> disparos.`,
        actions: [
          { label: 'Reintentar el Reto', onClick: () => startChallenge(challenge.theme) },
          { label: 'Volver al camino', onClick: () => showTheme(challenge.theme) },
        ],
      });
      return;
    }
    showOverlay({
      title: crossed ? '¡Sin sitio!' : '¡Sin disparos!',
      text: crossed
        ? `Las burbujas han llegado al lanzador en <strong>${LEVELS[index].name}</strong>.`
        : `Te has quedado sin disparos en <strong>${LEVELS[index].name}</strong>. Quedaban <strong>${left}</strong> burbujas.`,
      actions: [
        { label: 'Reintentar', onClick: () => startLevel(index) },
        { label: 'Niveles', onClick: () => showTheme(themeOf(index)) },
      ],
    });
  }, 700);
  return true;
}

// ── Bucle ────────────────────────────────────────────────────────────────

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function updateCamera(dt) {
  if (state.mode === 'intro' && state.intro) {
    const it = state.intro;
    it.t += dt;
    const k = Math.min(1, Math.max(0, (it.t - INTRO_HOLD) / it.duration));
    state.cam = it.from + (it.to - it.from) * easeInOut(k);
    if (k >= 1) finishIntro();
    return;
  }
  const d = state.camTarget - state.cam;
  if (d !== 0) {
    const step = Math.max(CAM_SPEED * dt, Math.abs(d) * 5 * dt);
    state.cam = Math.abs(d) <= step ? state.camTarget : state.cam + Math.sign(d) * step;
  }
  if (state.mode === 'scrolling' && state.cam === state.camTarget) state.mode = 'playing';
}

// ── Partículas ───────────────────────────────────────────────────────────
// Chispas que salen de cada burbuja que explota, la llama del cohete y el
// confeti de la victoria. Viven en state.effects como los demás efectos.

const MAX_SPARKS = 500; // tope para que un cohete o una avalancha no ralenticen el juego
const countSparks = () => state.effects.reduce((n, e) => n + (e.type === 'spark' || e.type === 'confetti' ? 1 : 0), 0);

/** Chispas en todas direcciones desde (x, y), del tono `tone` y algunas blancas. */
function burst(x, y, tone, { n = 9, speed = 260, size = 3.2, life = 0.55, gravity = 700, delay = 0 } = {}) {
  const room = MAX_SPARKS - countSparks();
  for (let i = 0; i < Math.min(n, room); i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.75);
    state.effects.push({
      type: 'spark',
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - speed * 0.25,
      color: i % 4 === 3 ? '#ffffff' : i % 2 ? tone.light : tone.base,
      size: size * (0.6 + Math.random() * 0.7),
      gravity,
      t: -delay,
      life: life * (0.7 + Math.random() * 0.6),
    });
  }
}

/**
 * Humo de una explosión: bocanadas grises que salen del centro, se hinchan,
 * suben despacio y se desvanecen.
 */
function smoke(x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const v = 40 + Math.random() * 90;
    state.effects.push({
      type: 'smoke',
      x: x + Math.cos(a) * R * 0.8,
      y: y + Math.sin(a) * R * 0.8,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 30,
      size: R * (0.7 + Math.random() * 0.6),
      grow: R * (1.6 + Math.random() * 1.2),
      shade: 170 + Math.floor(Math.random() * 60),
      t: -Math.random() * 0.08,
      life: 1.1 + Math.random() * 0.6,
    });
  }
}

/** Destello de toda la pantalla (`strength` de 0 a 1). */
function flash(strength = 0.3, color = '255,255,255', life = 0.35) {
  state.effects.push({ type: 'flash', strength, color, t: 0, life });
}

/** Confeti que cae desde arriba de la pantalla, de los colores de las perlas. */
function confetti(n = 140) {
  for (let i = 0; i < n; i++) {
    const tone = COLORS[i % COLORS.length];
    state.effects.push({
      type: 'confetti',
      x: Math.random() * W,
      y: state.cam - 10 - Math.random() * H * 0.25,
      vx: (Math.random() - 0.5) * 120,
      vy: 200 + Math.random() * 180,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 12,
      w: 6 + Math.random() * 5,
      h: 3 + Math.random() * 3,
      color: i % 3 ? tone.base : tone.light,
      t: -Math.random() * 0.6,
      life: 3.2,
    });
  }
}

function update(dt) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt);
  const hoverTo = state.hover ? 1 : 0;
  state.hoverK += Math.sign(hoverTo - state.hoverK) * Math.min(Math.abs(hoverTo - state.hoverK), HOVER_SPEED * dt);
  applyPendingCamera();
  updateCamera(dt);

  if (state.mode === 'flying' && state.projectile) {
    const p = state.projectile;
    if (p.rocket) {
      p.trail.unshift({ x: p.x, y: p.y });
      if (p.trail.length > 16) p.trail.pop();
      // llama: chispas naranjas y amarillas que salen hacia atrás
      const back = p.angle + Math.PI;
      for (let i = 0; i < 3 && countSparks() < MAX_SPARKS; i++) {
        const a = -back + (Math.random() - 0.5) * 0.7;
        const v = 120 + Math.random() * 180;
        state.effects.push({
          type: 'spark',
          x: p.x - Math.cos(p.angle) * R,
          y: p.y + Math.sin(p.angle) * R,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          color: ['#fff3b0', '#ffc44d', '#ff7417'][i % 3],
          size: 2.5 + Math.random() * 3,
          gravity: -60,
          t: 0,
          life: 0.25 + Math.random() * 0.25,
        });
      }
      if (advanceProjectile(p, ROCKET_SPEED * dt)) finishRocket(p);
    } else if (p.bounce) {
      if (advanceProjectile(p, BOUNCE_SPEED * dt)) finishBounce(p);
    } else if (advanceProjectile(p, SPEED * dt)) land(p);
  }

  for (const e of state.effects) {
    e.t += dt;
    // una estrella de mar llega al contador: el número se agranda y sube un «+3»
    if (e.type === 'starfly' && !e.arrived && e.t >= e.life) {
      e.arrived = true;
      state.counterPulseAt = state.time;
      state.counterPulseBad = false;
      state.effects.push({ type: 'countertext', text: `+${e.amount}`, t: 0, life: 1.1 });
      sfx.bonus();
    }
    // cada burbuja que explota suelta sus chispas al llegarle el turno
    if (e.type === 'pop' && e.t >= 0 && !e.burst) {
      e.burst = true;
      burst(e.x, e.y, toneOf(e.color));
    }
    if (e.type === 'spark' && e.t > 0) {
      e.vx *= 1 - 1.5 * dt;
      e.vy += e.gravity * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    if (e.type === 'smoke' && e.t > 0) {
      e.vx *= 1 - 2.2 * dt; // el agua lo frena
      e.vy = e.vy * (1 - 2.2 * dt) - 26 * dt; // y sube despacio
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    if (e.type === 'confetti' && e.t > 0) {
      e.vx += Math.sin(state.time * 3 + e.rot) * 40 * dt; // se mece al caer
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.rot += e.vr * dt;
    }
    if (e.type === 'fall' && e.t > 0) {
      e.trail.unshift({ x: e.x, y: e.y });
      if (e.trail.length > 7) e.trail.pop();
      e.vy += 1500 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      // rebota en las paredes para no salirse del tablero
      if (e.x < R || e.x > W - R) {
        e.x = Math.min(W - R, Math.max(R, e.x));
        e.vx *= -0.6;
      }
    }
  }
  state.effects = state.effects.filter((e) =>
    e.type === 'fall' ? e.vy < 0 || e.y - state.cam < H + R * 2 : e.t < e.life,
  );
}

// ── Fondo: escena submarina ──────────────────────────────────────────────
// La parte fija se pinta una vez en un canvas aparte, en las coordenadas del
// diseño (390 × 844), escalada a 378 × 680. El tablero es más bajo (el pie
// de las especiales va debajo), así que la escena se pega abajo, con la
// arena y el lanzador, y se le recorta lo que sobra de agua por arriba. Los
// rayos de luz y las partículas se animan en cada fotograma.

const SCENE_W = 390;
const SCENE_H = 844;
const SCENE_PX_H = 680; // alto al que se pinta la escena
const SCENE_TOP = H - SCENE_PX_H; // negativo: lo que queda por encima del tablero
const SX = W / SCENE_W;
const SY = SCENE_PX_H / SCENE_H;

// Cada temática tiene su escena: el agua (más oscura cuanto más profunda), lo
// que hay en el fondo, cuánta luz entra y el color de las partículas.
const SCENES = {
  tortuga: {
    water: ['#3fd0dc', '#1aa5c2', '#0f7aa6', '#0a5683', '#073e66'],
    sun: 0.65,
    rays: 1.2,
    mote: '#e6fdff',
    decor: (d) => {
      // fondo de arena clara con matas de hierba marina, rocas, una estrella y conchas
      d.fill('M0 700 C 80 680, 160 694, 230 688 S 340 676, 390 690 V844 H0Z', '#d9bd7e');
      d.fill('M0 740 C 100 724, 240 738, 390 728 V844 H0Z', '#c4a466');
      for (const x of [30, 62, 300, 342, 366]) {
        for (let k = -2; k <= 2; k++) d.stroke(`M${x} 712 C ${x + k * 4} 690, ${x + k * 8} 676, ${x + k * 6} 650`, '#3f9e5c', 4);
      }
      d.fill('M110 712 C 110 690, 160 688, 166 712 Z', '#9a8c74');
      d.fill('M250 716 C 252 700, 280 698, 284 716 Z', '#8a7c66');
      d.fill('M200 760 l6 -14 l6 14 l14 2 l-11 9 l4 14 l-13 -8 l-13 8 l4 -14 l-11 -9 Z', '#f08a5d');
      d.fill('M80 770 c 0 -10, 16 -10, 16 0 Z', '#f4e2c8');
      d.fill('M320 780 c 0 -9, 14 -9, 14 0 Z', '#f1d9be');
    },
  },
  pulpo: {
    water: ['#1fa2b8', '#13729a', '#1b5288', '#253a76', '#1c2658'],
    sun: 0.5,
    rays: 1,
    mote: '#ffe3dc',
    decor: (d) => {
      // arrecife: siluetas lejanas, roca y corales de colores
      d.fill('M0 600 C 40 560, 70 590, 100 570 C 130 550, 150 590, 190 600 L190 844 L0 844 Z', '#1f4a80', 0.8);
      d.fill('M220 610 C 260 570, 300 600, 330 580 C 360 565, 380 590, 390 600 L390 844 L220 844 Z', '#1f4a80', 0.8);
      d.fill('M0 700 C 60 676, 130 690, 190 700 C 250 710, 320 684, 390 692 V844 H0Z', '#2a2f62');
      const branch = (x, y, color) => {
        d.stroke(`M${x} ${y} L${x} ${y - 40} M${x} ${y - 20} L${x - 16} ${y - 44} M${x} ${y - 28} L${x + 14} ${y - 52} M${x - 16} ${y - 44} L${x - 22} ${y - 58}`, color, 6);
      };
      branch(40, 720, '#ff8a7a');
      branch(350, 716, '#ffb36b');
      branch(130, 730, '#c86bff');
      d.fill('M250 724 C 250 700, 296 700, 296 724 Z', '#e0679a');
      d.stroke('M256 716 C 266 708, 280 708, 290 716 M258 722 C 268 714, 280 714, 288 722', '#b8487a', 2);
      d.fill('M78 760 C 70 730, 96 726, 100 744 C 104 726, 126 732, 118 760 Z', '#ff9e85', 0.9);
    },
  },
  caballito: {
    water: ['#1c9a8e', '#127076', '#0d5460', '#09394a', '#062634'],
    sun: 0.4,
    rays: 0.8,
    mote: '#d9fff2',
    decor: (d) => {
      // pradera de algas: muchas hojas altas que se mecen (pintadas quietas), lejos más oscuras
      d.fill('M0 690 C 100 676, 260 694, 390 684 V844 H0Z', '#0b3b3a');
      const blade = (x, h, lean, color, w) => d.stroke(`M${x} 760 C ${x + lean} ${760 - h * 0.4}, ${x - lean} ${760 - h * 0.7}, ${x + lean * 1.5} ${760 - h}`, color, w);
      for (let i = 0; i < 26; i++) blade(8 + i * 15, 120 + ((i * 37) % 90), ((i * 13) % 11) - 5, '#11594f', 5);
      for (let i = 0; i < 18; i++) blade(4 + i * 22, 70 + ((i * 29) % 70), ((i * 7) % 9) - 4, '#1f8a62', 6);
      d.fill('M0 770 C 120 756, 270 772, 390 762 V844 H0Z', '#082c2c');
    },
  },
  medusa: {
    water: ['#3550a4', '#2b3384', '#211f63', '#170f44', '#0c0828'],
    sun: 0.2,
    rays: 0.45,
    mote: '#b9f2ff',
    decor: (d) => {
      // mar abierto: casi sin fondo, medusas lejanas y brillos
      const jelly = (x, y, s, a) => {
        d.fill(`M${x - 14 * s} ${y} C ${x - 14 * s} ${y - 18 * s}, ${x + 14 * s} ${y - 18 * s}, ${x + 14 * s} ${y} Z`, '#b48cff', a);
        for (const k of [-8, -3, 3, 8]) d.stroke(`M${x + k * s} ${y} C ${x + (k - 3) * s} ${y + 10 * s}, ${x + (k + 3) * s} ${y + 18 * s}, ${x + k * s} ${y + 28 * s}`, '#b48cff', 1.5, a);
      };
      jelly(70, 420, 1, 0.25);
      jelly(320, 360, 0.8, 0.2);
      jelly(260, 560, 1.2, 0.18);
      jelly(110, 620, 0.7, 0.2);
      d.fill('M0 740 C 120 728, 260 744, 390 734 V844 H0Z', '#100a30');
    },
  },
  ballena: {
    water: ['#17406f', '#0d2a52', '#081c3d', '#050f27', '#020713'],
    sun: 0.1,
    rays: 0.3,
    mote: '#9fd8ff',
    decor: (d) => {
      // gran profundidad: el barco hundido, rocas de la fosa y casi nada de luz
      d.fill('M0 520 C 30 470, 60 480, 80 440 C 96 410, 120 430, 130 470 C 140 500, 160 520, 170 560 L 170 844 L 0 844 Z', '#0a2140', 0.9);
      d.g.save();
      d.g.translate(210, 430);
      d.g.rotate((-14 * Math.PI) / 180);
      const hull = '#071a33';
      d.fill('M0 120 C 20 150, 150 160, 210 128 L 220 80 L 30 70 Z', hull);
      d.fill('M150 80 L 210 70 L 226 40 L 200 36 L 196 74 Z', hull);
      d.fill('M88 -120h7v200h-7Z', hull);
      d.fill('M58 -80h70v5h-70Z', hull);
      d.stroke('M92 -118 L 30 74 M 95 -118 L 190 70', hull, 1.5);
      d.g.restore();
      d.fill('M0 690 C 50 664, 110 676, 160 690 C 220 706, 280 680, 330 672 C 360 668, 380 676, 390 682 L 390 844 L 0 844 Z', '#040e22');
      d.fill('M0 760 C 40 740, 70 750, 96 772 L 96 844 L 0 844 Z', '#02081a');
      d.fill('M390 740 C 350 724, 320 740, 300 770 L 300 844 L 390 844 Z', '#02081a');
    },
  },
  payaso: {
    water: ['#3fd6d8', '#1fb0c4', '#1586aa', '#0f6288', '#0a4466'],
    sun: 0.6,
    rays: 1.1,
    mote: '#fff2e0',
    decor: (d) => {
      // jardín de anémonas sobre arena clara, con abanicos de coral
      d.fill('M0 704 C 90 688, 200 702, 280 694 S 360 688, 390 696 V844 H0Z', '#e2c98e');
      d.fill('M0 750 C 110 736, 250 748, 390 738 V844 H0Z', '#ceb177');
      const anemone = (x, y, s, color, dark) => {
        for (let k = -4; k <= 4; k++) d.stroke(`M${x + k * 4 * s} ${y} C ${x + k * 5 * s} ${y - 14 * s}, ${x + k * 7 * s} ${y - 22 * s}, ${x + k * 6 * s} ${y - (30 - Math.abs(k) * 2) * s}`, color, 5 * s);
        d.fill(`M${x - 22 * s} ${y + 4} C ${x - 20 * s} ${y - 8 * s}, ${x + 20 * s} ${y - 8 * s}, ${x + 22 * s} ${y + 4} Z`, dark);
      };
      anemone(70, 716, 1.2, '#ff8fbd', '#b84a7c');
      anemone(318, 712, 1, '#ffa6cc', '#b84a7c');
      anemone(190, 742, 0.8, '#ff9e6b', '#b8583a');
      const fan = (x, y, color) => {
        d.fill(`M${x} ${y} C ${x - 40} ${y - 30}, ${x - 30} ${y - 80}, ${x} ${y - 86} C ${x + 30} ${y - 80}, ${x + 40} ${y - 30}, ${x} ${y} Z`, color, 0.85);
        for (const k of [-24, -12, 0, 12, 24]) d.stroke(`M${x} ${y} L${x + k} ${y - 76}`, '#00000033', 2);
      };
      fan(24, 700, '#e86a6a');
      fan(370, 696, '#f3a14a');
      d.fill('M250 770 c 0 -10, 16 -10, 16 0 Z', '#f6e6cc');
    },
  },
  cangrejo: {
    water: ['#46cfd2', '#25a6b4', '#1a7f94', '#135d74', '#0c4054'],
    sun: 0.7,
    rays: 1.2,
    mote: '#f2fffd',
    decor: (d) => {
      // rocas de la orilla a los lados, arena con conchas y una estrella
      d.fill('M0 712 C 100 698, 260 714, 390 702 V844 H0Z', '#dcc08a');
      d.fill('M0 560 C 40 540, 90 560, 110 610 C 130 650, 120 700, 100 730 L0 740 Z', '#2c5560');
      d.fill('M0 620 C 30 610, 60 630, 66 680 L 60 744 L0 748 Z', '#1f4049');
      d.fill('M390 580 C 340 566, 300 600, 292 650 C 286 690, 300 720, 320 736 L390 740 Z', '#2c5560');
      d.fill('M390 650 C 360 646, 340 670, 344 712 L 350 746 L390 748 Z', '#1f4049');
      d.fill('M150 730 C 150 712, 190 708, 196 730 Z', '#7a8a86');
      d.fill('M226 758 l6 -14 l6 14 l14 2 l-11 9 l4 14 l-13 -8 l-13 8 l4 -14 l-11 -9 Z', '#ff7a5c');
      d.fill('M120 780 c 0 -10, 16 -10, 16 0 Z', '#f6e2c6');
      d.fill('M290 790 c 0 -9, 14 -9, 14 0 Z', '#f1d6b8');
      d.stroke('M20 600 L 40 596 M 330 620 L 350 616', '#9fd8c8', 3, 0.5);
    },
  },
  globo: {
    water: ['#3cc4d4', '#1c98b4', '#137396', '#0d5276', '#083858'],
    sun: 0.55,
    rays: 1,
    mote: '#fff7d6',
    decor: (d) => {
      // laguna de coral: corales cerebro de colores y hierba marina
      d.fill('M0 700 C 120 684, 250 700, 390 690 V844 H0Z', '#d6bd84');
      const brain = (x, y, r, color, line) => {
        d.fill(`M${x - r} ${y} A ${r} ${r * 0.8} 0 0 1 ${x + r} ${y} Z`, color);
        for (let k = r * 0.3; k < r; k += r * 0.25) d.stroke(`M${x - k} ${y} A ${k} ${k * 0.8} 0 0 1 ${x + k} ${y}`, line, 2);
      };
      brain(60, 716, 40, '#f0a35a', '#c27a36');
      brain(130, 724, 24, '#e86aa0', '#b2457a');
      brain(320, 712, 46, '#b98cff', '#8a5fd0');
      brain(250, 730, 22, '#5fd39a', '#3a9e6c');
      for (const x of [180, 200, 214, 372]) for (let k = -1; k <= 1; k++) d.stroke(`M${x} 720 C ${x + k * 4} 700, ${x + k * 8} 686, ${x + k * 6} 664`, '#3f9e5c', 4);
      d.fill('M0 770 C 130 756, 260 768, 390 758 V844 H0Z', '#c2a56c');
    },
  },
  delfin: {
    water: ['#3aa8e0', '#1f80c0', '#16609c', '#0f4478', '#0a2e56'],
    sun: 0.55,
    rays: 1.1,
    mote: '#e8f7ff',
    decor: (d) => {
      // alta mar: delfines lejanos en silueta y el fondo muy abajo
      const dolphin = (x, y, s, a) => {
        d.fill(`M${x} ${y} C ${x + 20 * s} ${y - 14 * s}, ${x + 60 * s} ${y - 12 * s}, ${x + 76 * s} ${y - 2 * s} L ${x + 90 * s} ${y - 10 * s} L ${x + 86 * s} ${y + 2 * s} L ${x + 92 * s} ${y + 12 * s} L ${x + 76 * s} ${y + 4 * s} C ${x + 56 * s} ${y + 12 * s}, ${x + 18 * s} ${y + 10 * s}, ${x} ${y} Z`, '#0e4a7c', a);
        d.fill(`M${x + 36 * s} ${y - 10 * s} L ${x + 46 * s} ${y - 24 * s} L ${x + 50 * s} ${y - 9 * s} Z`, '#0e4a7c', a);
      };
      dolphin(40, 380, 1, 0.35);
      dolphin(250, 300, 0.7, 0.3);
      dolphin(200, 560, 0.9, 0.25);
      d.fill('M0 770 C 120 754, 270 770, 390 760 V844 H0Z', '#0b3460');
    },
  },
  manta: {
    water: ['#2f7ac0', '#1d5a9c', '#15427c', '#0e2e5e', '#081e42'],
    sun: 0.35,
    rays: 0.75,
    mote: '#d6e6ff',
    decor: (d) => {
      // llanura de arena con ondas y una manta lejana planeando
      d.fill('M60 420 C 100 400, 150 396, 195 412 C 240 396, 290 400, 330 420 C 290 432, 240 446, 195 452 C 150 446, 100 432, 60 420 Z', '#0f3a6c', 0.45);
      d.stroke('M195 452 C 196 470, 192 486, 198 500', '#0f3a6c', 3, 0.45);
      d.fill('M0 706 C 120 694, 260 708, 390 698 V844 H0Z', '#5c6f8a');
      for (let y = 724; y < 830; y += 18) d.stroke(`M0 ${y} C 60 ${y - 6}, 120 ${y + 6}, 195 ${y} S 330 ${y - 6}, 390 ${y}`, '#7a8ca6', 2, 0.6);
      d.fill('M90 716 C 90 700, 124 698, 128 716 Z', '#3e4e68');
      d.fill('M290 720 C 292 706, 318 704, 322 720 Z', '#3e4e68');
    },
  },
  tiburon: {
    water: ['#245e96', '#173f70', '#0f2c54', '#091c3a', '#040e22'],
    sun: 0.22,
    rays: 0.5,
    mote: '#cfe6f5',
    decor: (d) => {
      // barco hundido de lado, con ojos de buey y una cadena
      const hull = '#0a2340';
      d.fill('M20 690 C 30 640, 60 610, 120 604 L 330 600 C 360 610, 376 640, 380 690 Z', hull);
      d.fill('M120 604 L 130 570 L 250 568 L 260 602 Z', hull);
      d.fill('M186 568 h8 v-200 h-8 Z', hull);
      d.fill('M150 420 h80 v6 h-80 Z', hull);
      d.stroke('M190 372 L 120 604 M 194 372 L 300 600', hull, 1.5);
      for (const x of [90, 140, 190, 240, 290, 340]) d.fill(`M${x - 8} 640 a 8 8 0 1 0 16 0 a 8 8 0 1 0 -16 0`, '#ffe6a0', 0.18);
      d.stroke('M60 620 C 50 660, 70 690, 54 730', '#06182e', 4);
      d.fill('M0 700 C 90 684, 200 700, 300 690 S 370 686, 390 692 V844 H0Z', '#061830');
      d.fill('M0 770 C 120 756, 270 772, 390 762 V844 H0Z', '#030d1e');
    },
  },
  rape: {
    water: ['#121a46', '#0a1032', '#060a22', '#030514', '#010208'],
    sun: 0.04,
    rays: 0.12,
    mote: '#c9ffef',
    decor: (d) => {
      // la fosa: casi a oscuras, chimeneas y lucecitas de animales que brillan
      for (const [x, y, c] of [[60, 300, '#7ff0d0'], [320, 240, '#b48cff'], [250, 470, '#7ff0d0'], [90, 560, '#fff6a8'], [340, 600, '#7ff0d0'], [180, 380, '#b48cff']]) {
        d.fill(`M${x - 10} ${y} a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0`, c, 0.12);
        d.fill(`M${x - 2.5} ${y} a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0`, c, 0.7);
      }
      d.fill('M0 600 C 30 560, 70 580, 90 640 L 110 844 L 0 844 Z', '#05071a');
      d.fill('M390 620 C 350 590, 320 620, 310 680 L 300 844 L 390 844 Z', '#05071a');
      d.fill('M150 720 L 170 650 L 190 650 L 210 720 Z', '#090b22');
      d.fill('M230 730 L 244 680 L 258 680 L 272 730 Z', '#090b22');
      d.fill('M170 640 C 160 600, 200 590, 190 550 C 210 580, 196 620, 190 640 Z', '#4a4e7a', 0.25);
      d.fill('M0 716 C 100 700, 260 716, 390 704 V844 H0Z', '#030414');
    },
  },
};

// las escenas de los animales nuevos están en src/zones/
Object.assign(SCENES, ZONE_SCENES);

const sceneCache = {};

/** Escena fija de una temática, pintada una vez en un canvas aparte. */
function sceneFor(key) {
  if (sceneCache[key]) return sceneCache[key];
  const look = SCENES[key];
  const c = document.createElement('canvas');
  c.width = Math.round(W * DPR);
  c.height = Math.round(SCENE_PX_H * DPR);
  const g = c.getContext('2d');
  g.setTransform(SX * DPR, 0, 0, SY * DPR, 0, 0);
  g.lineCap = 'round';
  const d = {
    g,
    fill(path, style, alpha = 1) {
      g.globalAlpha = alpha;
      g.fillStyle = style;
      g.fill(new Path2D(path));
      g.globalAlpha = 1;
    },
    stroke(path, style, width, alpha = 1) {
      g.globalAlpha = alpha;
      g.strokeStyle = style;
      g.lineWidth = width;
      g.stroke(new Path2D(path));
      g.globalAlpha = 1;
    },
  };
  const radial = (x, y, r, stops) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    return gr;
  };

  const water = g.createLinearGradient(0, 0, 0, SCENE_H);
  look.water.forEach((col, i) => water.addColorStop(i / (look.water.length - 1), col));
  g.fillStyle = water;
  g.fillRect(0, 0, SCENE_W, SCENE_H);
  g.fillStyle = radial(195, 0, 330, [[0, `rgba(191,243,255,${look.sun})`], [1, 'rgba(191,243,255,0)']]);
  g.fillRect(0, 0, SCENE_W, 360);
  d.stroke('M0 14 Q 24 6 48 14 T 96 14 T 144 14 T 192 14 T 240 14 T 288 14 T 336 14 T 384 14 T 432 14', '#d8fbff', 2, look.sun * 0.6);

  look.decor(d);

  // resplandor bajo el lanzador y viñeta, iguales en todas
  const glowY = (BOARD.shooterY + 32 - SCENE_TOP) / SY;
  g.save();
  g.translate(195, glowY);
  g.scale(1, 44 / 130);
  g.fillStyle = radial(0, 0, 130, [[0, 'rgba(127,231,255,0.4)'], [1, 'rgba(127,231,255,0)']]);
  g.fillRect(-130, -130, 260, 260);
  g.restore();
  g.fillStyle = radial(195, 380, 560, [[0.55, 'rgba(2,12,34,0)'], [1, 'rgba(2,12,34,0.7)']]);
  g.fillRect(0, 0, SCENE_W, SCENE_H);
  sceneCache[key] = c;
  return c;
}

// Rayos de luz (coordenadas del diseño): [x arriba izq., x arriba der., x abajo der., x abajo izq., largo, opacidad]
const RAYS = [
  [70, 120, 40, -30, 640, 1],
  [170, 196, 176, 120, 600, 0.7],
  [250, 300, 380, 300, 620, 0.8],
  [330, 350, 430, 400, 560, 0.5],
];

// Partículas en suspensión: posición fija pseudoaleatoria, suben muy despacio.
const MOTES = Array.from({ length: 34 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * W, y: r(2) * H, size: 0.6 + r(3) * 1.4, alpha: 0.15 + r(4) * 0.45, speed: 3 + r(5) * 6, phase: r(6) * 6.28 };
});

let rayGradient = null;

function drawBackground() {
  const key = THEMES[LEVELS[state.levelIndex].theme].key;
  const look = SCENES[key];
  ctx.drawImage(sceneFor(key), 0, SCENE_TOP, W, SCENE_PX_H);

  // rayos que respiran (menos cuanto más profunda es la temática)
  ctx.save();
  ctx.scale(SX, SY);
  if (!rayGradient) {
    rayGradient = ctx.createLinearGradient(0, 0, 0, 640);
    rayGradient.addColorStop(0, 'rgba(200,246,255,0.32)');
    rayGradient.addColorStop(1, 'rgba(200,246,255,0)');
  }
  ctx.fillStyle = rayGradient;
  RAYS.forEach(([a, b, c, d, len, alpha], i) => {
    ctx.globalAlpha = Math.min(1, alpha * look.rays * (0.7 + 0.3 * Math.sin(state.time * 0.5 + i * 1.7)));
    ctx.beginPath();
    ctx.moveTo(a, 0);
    ctx.lineTo(b, 0);
    ctx.lineTo(c, len);
    ctx.lineTo(d, len);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();


  // partículas
  ctx.fillStyle = look.mote;
  for (const m of MOTES) {
    const y = (((m.y - state.time * m.speed) % H) + H) % H;
    const x = m.x + Math.sin(state.time * 0.6 + m.phase) * 4;
    ctx.globalAlpha = m.alpha;
    ctx.beginPath();
    ctx.arc(x, y, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Dibuja solo las filas que caen dentro de la pantalla (coordenadas del mapa). */
function drawGrid() {
  const { grid } = state;
  const rh = rowHeight(R);
  const first = Math.max(0, Math.floor((state.cam - 2 * R) / rh));
  const last = Math.min(grid.rows - 1, Math.ceil((state.cam + H) / rh));
  for (let r = first; r <= last; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const color = grid.cells[r][c];
      if (color == null) continue;
      const p = cellCenter(grid, r, c, R);
      drawBubble(ctx, p.x, p.y, color);
    }
  }
}

/** Barra a la derecha: cuánto mapa queda por bajar. */
function drawProgress() {
  if (state.camStart <= 0) return;
  const top = 14;
  const bottom = 486;
  const done = 1 - state.cam / state.camStart;
  const x = W - 7;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(201,149,60,0.75)';
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(4,24,52,0.85)';
  ctx.stroke();
  ctx.strokeStyle = '#7fe7ff';
  ctx.beginPath();
  ctx.moveTo(x, bottom);
  ctx.lineTo(x, bottom - (bottom - top) * done);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawBanner() {
  const e = state.effects.find((fx) => fx.type === 'banner');
  if (!e) return;
  const fade = Math.min(1, e.t / 0.3, (e.life - e.t) / 0.4);
  ctx.globalAlpha = Math.max(0, fade);
  ctx.fillStyle = 'rgba(4,24,52,0.78)';
  ctx.fillRect(0, H * 0.42 - 42, W, 96);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = '500 14px "Baloo 2", system-ui, sans-serif';
  const lv = LEVELS[state.levelIndex];
  const top = state.challenge ? `RETO · ${THEMES[lv.theme].name.toUpperCase()}` : `${THEMES[lv.theme].name.toUpperCase()} · NIVEL ${lv.number}`;
  ctx.fillText(`${top} · ${shotLimit()} DISPAROS`, W / 2, H * 0.42 - 12);
  ctx.fillStyle = '#fff';
  ctx.font = '700 34px "Baloo 2", system-ui, sans-serif';
  ctx.fillText(e.text, W / 2, H * 0.42 + 26);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 12px "Baloo 2", system-ui, sans-serif';
  ctx.fillText('Toca para saltar', W / 2, H * 0.42 + 46);
  ctx.globalAlpha = 1;
}

/**
 * Mira del cohete: el mismo láser que la de las perlas, en naranja, por el
 * centro de su recorrido, y encima, bien visibles, las burbujas que va a
 * romper, teñidas y con un aro que parpadea. Sin cono ni franja que las tape.
 */
function drawRocketAim() {
  const shot = rocketShot();
  drawLaser(shot.points, ROCKET_GLOW, null);
  drawTargetRings(shot.cells, { fill: true });
}

const ROCKET_GLOW = '#ff8c28';

/** Anillos naranjas que parpadean sobre las burbujas que va a romper una especial (`fill`: además, las tiñe). */
function drawTargetRings(cells, { fill = false } = {}) {
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 9);
  for (const c of cells) {
    const p = cellCenter(state.grid, c.row, c.col, R);
    if (fill) {
      ctx.fillStyle = `rgba(255,140,40,${0.28 + 0.22 * pulse})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.shadowColor = '#ff8c28';
    ctx.shadowBlur = 8 + 8 * pulse;
    ctx.strokeStyle = `rgba(255,${180 + 40 * pulse},${80 + 60 * pulse},${0.75 + 0.25 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, R + 1 + 1.5 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * La guía (puntos, destino y resaltado de colores) solo se ve mientras se
 * apunta: con el dedo pulsado y arrastrando, con el ratón sobre el tablero,
 * o un momento después de apuntar con las flechas del teclado.
 */
const KEY_AIM_SHOW = 1.5; // s que sigue viéndose la guía tras usar las flechas
function isAiming() {
  return aiming || state.mouseAim || state.time - (state.keyAimAt ?? -Infinity) < KEY_AIM_SHOW;
}

function drawAim() {
  if (state.mode !== 'playing' || state.cancelAim || !isAiming()) return;
  if (isRocket(state.armed)) {
    drawRocketAim();
    return;
  }
  if (state.bounce && !state.armed) {
    drawLaser(bounceAim(), aimGlow(), null);
    return;
  }
  const shot = aimShot();

  // Qué pasaría: con una perla (o la arcoíris, con el color que tomaría), el grupo al
  // que se uniría brilla con un pulso; con la mina, lo que va a romper. Lo demás
  // que se rompería (anclas, medusas, peces globo, reinas, +1…) se prueba en una
  // copia del tablero y se marca con un aro; las −1 que tocaría, en rojo.
  let ghost = state.current;
  let pc = null;
  if (shot.cell) {
    const { row, col } = shot.cell;
    const key = `${row},${col},${state.current},${state.armed},${state.gridVersion}`;
    if (state.previewCache?.key !== key) {
      const cells = (list) => list.map((b) => [b.row, b.col]);
      if (state.armed === MINE) {
        state.previewCache = { key, targets: cells(placeMine(cloneGrid(state.grid), row, col, { visible: inView() }).popped) };
      } else {
        const color = state.armed === RAINBOW ? rainbowColor(state.grid, row, col) : state.current;
        const preview = color == null ? { cells: [], pops: false } : matchPreview(state.grid, row, col, color);
        const touched = neighbors(state.grid, row, col);
        const minusTargets = touched.filter(([r, c]) => isMinus(state.grid.cells[r][c]));
        const plusTargets = touched.filter(([r, c]) => isPlus(state.grid.cells[r][c]));
        let chainTargets = null;
        if (color != null) {
          const res = placeBubble(cloneGrid(state.grid), row, col, color, { visible: inView() });
          const group = new Set([...(preview.pops ? preview.cells : []), [row, col]].map(([r, c]) => `${r},${c}`));
          chainTargets = cells(res.popped).filter(([r, c]) => !group.has(`${r},${c}`) && !isPlus(state.grid.cells[r][c]));
        }
        state.previewCache = { key, color, chainTargets, plusTargets, minusTargets, ...preview };
      }
    }
    pc = state.previewCache;
    if (state.armed === RAINBOW) ghost = pc.color;
  }
  const glow = state.armed === MINE ? MINE_GLOW : (COLORS[ghost]?.glow ?? '#ffffff');
  const tip = shot.cell ? cellCenter(state.grid, shot.cell.row, shot.cell.col, R) : null;

  drawLaser(shot.points, glow, tip);
  if (pc) {
    // lo que rompe la mina se marca como lo del cohete: teñido y con aro
    if (pc.targets) drawTargetRings(pc.targets.map(([r, c]) => ({ row: r, col: c })), { fill: true });
    else drawMatchHighlight(pc, pc.color);
    if (pc.chainTargets?.length) drawTargetRings(pc.chainTargets.map(([r, c]) => ({ row: r, col: c })));
    // la +1 que se rompería (y devuelve el disparo, si no es la arcoíris) y la −1 que lo costaría
    if (pc.plusTargets?.length) drawTouchMarks(pc.plusTargets, state.armed ? null : '+1', '90,255,150');
    if (pc.minusTargets?.length && !state.armed) drawTouchMarks(pc.minusTargets, '−1', '255,70,90');
  }

  // dónde se quedará: la burbuja medio transparente, con un aro de luz que gira
  if (tip) {
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 6);
    if (state.armed !== MINE && ghost != null) drawBubble(ctx, tip.x, tip.y, ghost, 0.9, 0.4 + 0.15 * pulse);
    ctx.save();
    ctx.globalAlpha = 0.75 + 0.25 * pulse;
    ctx.strokeStyle = '#fff';
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10 + 8 * pulse;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -state.time * 12;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, R - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

const MINE_GLOW = '#ff8c5a';

/**
 * Aviso en la mira sobre las +1 o −1 que tocaría la bola: un aro de su color
 * (`rgb`) que parpadea y, si hay `text`, el «+1» o «−1» encima.
 */
function drawTouchMarks(cells, text, rgb) {
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 9);
  for (const [r, c] of cells) {
    const p = cellCenter(state.grid, r, c, R);
    ctx.save();
    ctx.shadowColor = `rgb(${rgb})`;
    ctx.shadowBlur = 8 + 8 * pulse;
    ctx.strokeStyle = `rgba(${rgb},${0.7 + 0.3 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, R + 2 + 1.5 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    if (text) {
      ctx.shadowBlur = 0;
      ctx.font = '800 16px "Baloo 2", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(4,24,52,0.85)';
      ctx.strokeText(text, p.x, p.y - R - 6);
      ctx.fillStyle = `rgb(${rgb})`;
      ctx.fillText(text, p.x, p.y - R - 6);
    }
    ctx.restore();
  }
}

/** Color del aro y de la mira: el de la perla del cañón o el de la especial cargada. */
function aimGlow() {
  if (isRocket(state.armed)) return '#bff3ff';
  if (state.armed === MINE) return MINE_GLOW;
  if (state.armed === RAINBOW) return '#ffffff';
  return COLORS[state.current]?.glow ?? '#bff3ff';
}

// El haz se pinta en un canvas aparte para poder borrarle la punta: se apaga
// en los últimos ~110 px alrededor de donde se quedará la burbuja, para que
// se vea bien el aro que lo marca.
const beamCanvas = document.createElement('canvas');
const beamCtx = beamCanvas.getContext('2d');
const BEAM_FADE = 110;

/** Punto a la distancia `d` a lo largo de la trayectoria `pts`. */
function pointAlong(pts, d) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= len || i === pts.length - 2) {
      const t = len ? Math.min(1, d / len) : 0;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    d -= len;
  }
  return pts[0];
}

/**
 * Mira láser del color `glow`: halo ancho, cuerpo del color y núcleo blanco
 * que parpadea un poco, con destellos que viajan por él hacia arriba. Si hay
 * `tip`, la punta se apaga alrededor de ese punto.
 */
function drawLaser(pts, glow, tip) {
  if (pts.length < 2) return;
  if (beamCanvas.width !== canvas.width || beamCanvas.height !== canvas.height) {
    beamCanvas.width = canvas.width;
    beamCanvas.height = canvas.height;
  }
  const g = beamCtx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, beamCanvas.width, beamCanvas.height);
  g.setTransform(ctx.getTransform()); // la misma cámara que el tablero
  const flick = 0.85 + 0.15 * Math.sin(state.time * 22) * Math.sin(state.time * 13);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.shadowColor = glow;
  g.shadowBlur = 24;
  g.strokeStyle = hexA(glow, 0.28 * flick);
  g.lineWidth = 20;
  g.stroke();
  g.shadowBlur = 12;
  g.strokeStyle = hexA(glow, 0.85);
  g.lineWidth = 6;
  g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = `rgba(255,255,255,${0.85 * flick})`;
  g.lineWidth = 2;
  g.stroke();
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  for (let k = 0; k < 4; k++) {
    const p = pointAlong(pts, (state.time * 380 + (k * total) / 4) % total);
    const sp = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10);
    sp.addColorStop(0, 'rgba(255,255,255,0.95)');
    sp.addColorStop(0.4, hexA(glow, 0.7));
    sp.addColorStop(1, hexA(glow, 0));
    g.fillStyle = sp;
    g.fillRect(p.x - 10, p.y - 10, 20, 20);
  }
  if (tip) {
    const fade = g.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, BEAM_FADE);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(R / BEAM_FADE, 'rgba(0,0,0,0.92)');
    fade.addColorStop(0.55, 'rgba(0,0,0,0.55)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = fade;
    g.fillRect(tip.x - BEAM_FADE, tip.y - BEAM_FADE, BEAM_FADE * 2, BEAM_FADE * 2);
    g.globalCompositeOperation = 'source-over';
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(beamCanvas, 0, 0);
  ctx.restore();
}

function drawMatchHighlight({ cells, pops }, colorIndex = state.current) {
  if (!cells.length) return;
  const pulse = 0.5 + 0.5 * Math.sin(state.time * (pops ? 9 : 6));
  const color = COLORS[colorIndex];
  for (const [r, c] of cells) {
    const p = cellCenter(state.grid, r, c, R);
    ctx.save();
    ctx.shadowColor = pops ? '#fff' : color.light;
    ctx.shadowBlur = (pops ? 16 : 9) * (0.5 + pulse);
    // se dibuja la burbuja que hay (especial o bicolor incluida), no una perla lisa del color del disparo
    drawBubble(ctx, p.x, p.y, state.grid.cells[r][c] ?? colorIndex, 1 + (pops ? 0.08 : 0.04) * pulse);
    ctx.restore();
    ctx.strokeStyle = pops ? `rgba(255,255,255,${0.55 + 0.45 * pulse})` : color.light;
    ctx.globalAlpha = pops ? 1 : 0.35 + 0.4 * pulse;
    ctx.lineWidth = pops ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, R + 1 + 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// ── Mina y perla arcoíris ────────────────────────────────────────────────

function drawMine(x, y, scale = 1) {
  const r = (R - BUBBLE_GAP) * scale * 0.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(state.time * 2) * 0.15); // se mece en el agua
  ctx.strokeStyle = '#c9953c';
  ctx.lineWidth = 3.2 * scale;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    ctx.lineTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#4a6a8c');
  g.addColorStop(1, '#13243a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0b1a2c';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.15);
  ctx.lineTo(r, r * 0.15);
  ctx.stroke();
  // luz roja que parpadea
  const blink = 0.3 + 0.7 * Math.max(0, Math.sin(state.time * 6));
  ctx.shadowColor = '#ff4a4a';
  ctx.shadowBlur = 8 * blink;
  ctx.fillStyle = `rgba(255,74,74,${blink})`;
  ctx.beginPath();
  ctx.arc(0, -r * 0.35, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRainbow(x, y, scale = 1) {
  const r = (R - BUBBLE_GAP) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(255,255,255,0.8)';
  ctx.shadowBlur = 8 + 6 * Math.sin(state.time * 4);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (ctx.createConicGradient) {
    // los colores giran
    const g = ctx.createConicGradient(state.time * 2, 0, 0);
    COLORS.forEach((c, i) => g.addColorStop(i / COLORS.length, c.base));
    g.addColorStop(1, COLORS[0].base);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = COLORS[Math.floor(state.time * 4) % COLORS.length].base;
  }
  ctx.fill();
  ctx.shadowBlur = 0;
  const hx = -r * 0.32;
  const hy = -r * 0.4;
  const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.6);
  halo.addColorStop(0, 'rgba(255,255,255,0.85)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(hx, hy, r * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Mina o perla arcoíris, en el cañón o volando. */
function drawSpecialBall(kind, x, y, scale = 1) {
  if (kind === MINE) drawMine(x, y, scale);
  else if (kind === RAINBOW) drawRainbow(x, y, scale);
}

// ── Cohete ───────────────────────────────────────────────────────────────
// El cohete es el animal de la zona, girado para que mire hacia donde sale.
// Los dibujos son SVG pasados a imagen para pintarlos en el canvas.

const svgImages = {};
function svgImage(svg) {
  if (!svgImages[svg]) {
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    svgImages[svg] = img;
  }
  return svgImages[svg];
}
const ready = (img) => img.complete && img.naturalWidth > 0;
const heroImage = (key) => svgImage(animalArt(THEME_ART[key], { up: true }));


/**
 * El animal que hace de cohete. mode: 'idle' en el cañón (flota despacio,
 * sin temblar), 'calm' esperando, 'flight' volando.
 */
function drawRocket(x, y, rot, scale, mode) {
  const t = state.time;
  const img = heroImage(heroKey());
  const size = R * 3.6 * scale; // el animal ocupa su cuadro de lado a lado
  let oy = 0;
  let wobble = 0;
  let boost = 0;
  if (mode === 'idle') {
    oy = Math.sin(t * 2.4) * 2; // flota en el agua, despacio
  } else if (mode === 'calm') {
    oy = Math.sin(t * 2.4) * 1.5;
  } else {
    boost = 1;
    wobble = Math.sin(t * 22) * 0.08; // aletea al nadar
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // halo que late
  if (mode !== 'calm') {
    const gr = R * 2.2 * scale;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, gr);
    g.addColorStop(0, `rgba(190,240,255,${0.3 + 0.15 * Math.sin(t * 4.8) + 0.25 * boost})`);
    g.addColorStop(1, 'rgba(190,240,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // burbujas que suelta por detrás
  if (mode !== 'flight') {
    ctx.strokeStyle = '#d6faff';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const ph = (t * (mode === 'idle' ? 1.1 : 0.6) + i / 4) % 1;
      const side = i % 2 ? 1 : -1;
      ctx.globalAlpha = (1 - ph) * 0.8;
      ctx.beginPath();
      ctx.arc(side * (3 + i * 3) * ph * scale, size * 0.38 + ph * 28 * scale, (1.5 + ph * 2.5) * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  ctx.translate(0, oy);
  ctx.rotate(wobble);
  if (ready(img)) {
    // contorno blanco suave para que se lea sobre el fondo y las burbujas
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 6;
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

/** El cohete en vuelo, con su estela de burbujas. */
function drawRocketFlight(p) {
  ctx.strokeStyle = '#d6faff';
  ctx.lineWidth = 1.5;
  p.trail.forEach((q, i) => {
    if (i % 2) return;
    const k = 1 - i / p.trail.length;
    ctx.globalAlpha = 0.7 * k;
    ctx.beginPath();
    ctx.arc(q.x + Math.sin(i * 1.7) * 5, q.y + 10, 2 + (1 - k) * 4, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  drawRocket(p.x, p.y, -p.angle + Math.PI / 2, 1, 'flight');
}

/** Arrastrando hasta el lanzador: el aro se pone rojo con una ✕ y un aviso. */
function drawCancelHint() {
  if (!state.cancelAim || state.mode !== 'playing') return;
  const L = LAUNCHER;
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 10);
  ctx.save();
  ctx.strokeStyle = `rgba(255,90,110,${pulse})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(L.cx, L.cy, L.r + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineCap = 'round';
  const k = 9;
  ctx.beginPath();
  ctx.moveTo(L.cx - k, L.top - 34 - k);
  ctx.lineTo(L.cx + k, L.top - 34 + k);
  ctx.moveTo(L.cx + k, L.top - 34 - k);
  ctx.lineTo(L.cx - k, L.top - 34 + k);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(20,12,50,0.7)';
  ctx.lineWidth = 4;
  ctx.textAlign = 'center';
  ctx.font = '700 15px Fredoka, system-ui, sans-serif';
  ctx.strokeText('Suelta para anular', L.cx, L.top - 56);
  ctx.fillText('Suelta para anular', L.cx, L.top - 56);
  ctx.restore();
}

function drawShooter() {
  const { x, y } = SHOOTER;
  const h = state.hoverK < 1 ? easeOut(state.hoverK) : 1;
  const L = launcherLayout(SHOOTER, h);

  // aro de cristal que brilla del color de lo que hay en el cañón, con un
  // segundo aro de luz y tres lucecitas que dan vueltas; más con el hover
  const glow = aimGlow();
  const beat = 0.5 + 0.5 * Math.sin(state.time * 3);
  ctx.save();
  const inner = ctx.createRadialGradient(L.cx, L.cy - 8, 4, L.cx, L.cy, L.r);
  inner.addColorStop(0, hexA(glow, 0.28 + 0.1 * h));
  inner.addColorStop(1, 'rgba(6,30,60,0.55)');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.arc(L.cx, L.cy, L.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = glow;
  ctx.shadowBlur = 14 + 8 * beat + 6 * h;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = hexA(glow, 0.5 + 0.3 * beat);
  ctx.beginPath();
  ctx.arc(L.cx, L.cy, L.r + 7, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const a = state.time * 1.2 + (k * Math.PI * 2) / 3;
    const lx = L.cx + Math.cos(a) * (L.r + 7);
    const ly = L.cy + Math.sin(a) * (L.r + 7);
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 6);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, hexA(glow, 0));
    ctx.fillStyle = g;
    ctx.fillRect(lx - 6, ly - 6, 12, 12);
  }
  ctx.restore();

  // disparos que quedan, en el centro del aro
  // (los de las estrellas de mar que aún vuelan hacia aquí no se cuentan todavía)
  const left = shotsLeft() - bonusInFlight();
  // al llegar una estrella de mar, el número se agranda, palpita y brilla en dorado
  const pk = (state.time - (state.counterPulseAt ?? -9)) / 0.7;
  const pulse = pk < 1 ? Math.sin(Math.PI * pk) * (1 + 0.5 * Math.sin(pk * Math.PI * 4)) : 0;
  ctx.save();
  ctx.translate(L.cx, L.cy + 3);
  ctx.scale(1 + 0.55 * pulse, 1 + 0.55 * pulse);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${left >= 100 ? 22 : 26}px "Baloo 2", system-ui, sans-serif`;
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(4,24,52,0.6)';
  ctx.strokeText(String(left), 0, 0);
  // (al quitar una −1, en rojo)
  const pulseTone = state.counterPulseBad ? '#ff6b85' : '#ffd75e';
  if (pulse > 0) {
    ctx.shadowColor = hexA(pulseTone, 1);
    ctx.shadowBlur = 16 * pulse;
  }
  ctx.fillStyle = pulse > 0.05 ? pulseTone : left <= 5 ? '#ff6b85' : '#fff';
  ctx.fillText(String(left), 0, 0);
  ctx.restore();
  ctx.textBaseline = 'alphabetic';

  // cañón: punta de flecha del mismo color, con borde blanco
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-state.angle + Math.PI / 2);
  const base = R * CURRENT_SCALE + 6;
  ctx.beginPath();
  ctx.moveTo(-8.75, -base);
  ctx.lineTo(0, -base - 17.5);
  ctx.lineTo(8.75, -base);
  ctx.closePath();
  ctx.shadowColor = glow;
  ctx.shadowBlur = 10;
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  if (['playing', 'flying', 'scrolling', 'intro'].includes(state.mode)) {
    const swapFx = state.effects.find((e) => e.type === 'swap');
    const { current, next } = launcherPositions(LAUNCHER, swapFx ? swapFx.t / swapFx.life : 1, h);
    // la siguiente debajo, para que la actual quede siempre por encima
    const refill = (slot) => {
      const fx = state.effects.find((e) => e.type === 'refill' && e.slot === slot);
      return fx ? 0.3 + 0.7 * easeOut(fx.t / fx.life) : 1;
    };
    drawBubble(ctx, next.x, next.y, state.next, next.scale * (1 + 0.06 * h) * refill('next'));
    // con el cohete cargado, ocupa el sitio de la perla actual y apunta hacia donde se dispara
    if (isRocket(state.armed)) drawRocket(current.x, current.y - 4, -state.angle + Math.PI / 2, current.scale / CURRENT_SCALE, 'idle');
    else if (state.armed) drawSpecialBall(state.armed, current.x, current.y, current.scale);
    else drawBubble(ctx, current.x, current.y, state.current, current.scale * refill('current'));
  }
}

const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * Efectos de la capa fija de la pantalla: las estrellas de mar que vuelan al
 * contador de disparos y el «+3» que sube desde él al llegar.
 */
function drawScreenEffects() {
  const L = launcherLayout(SHOOTER, 1);
  for (const e of state.effects) {
    if (e.t < 0) continue;
    if (e.type === 'starfly' && !e.arrived) {
      // curva hacia arriba y luego baja hasta el centro del lanzador
      const k = Math.min(1, e.t / e.life);
      const ease = k * k * (3 - 2 * k);
      const cx = (e.x0 + L.cx) / 2;
      const cy = Math.min(e.y0, L.cy) - 120;
      const x = (1 - ease) ** 2 * e.x0 + 2 * (1 - ease) * ease * cx + ease ** 2 * L.cx;
      const y = (1 - ease) ** 2 * e.y0 + 2 * (1 - ease) * ease * cy + ease ** 2 * L.cy;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,215,90,0.35)';
      ctx.beginPath();
      ctx.arc(x, y, R * 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (e.kind === 'plus') drawBubble(ctx, x, y, PLUS, 0.9 - 0.3 * k);
      else drawStarfish(ctx, x, y, 1.1 - 0.3 * k);
      ctx.save();
      ctx.font = '800 20px "Baloo 2", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(60,30,0,0.75)';
      ctx.strokeText(`+${e.amount}`, x + R * 0.9, y - R * 0.6);
      ctx.fillStyle = '#ffd75e';
      ctx.fillText(`+${e.amount}`, x + R * 0.9, y - R * 0.6);
      ctx.restore();
    } else if (e.type === 'countertext') {
      const k = e.t / e.life;
      ctx.save();
      ctx.globalAlpha = 1 - k * k;
      ctx.font = `800 ${28 + 10 * (1 - k)}px "Baloo 2", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(60,30,0,0.8)';
      const y = L.cy - L.r - 10 - 70 * k;
      ctx.strokeText(e.text, L.cx, y);
      ctx.fillStyle = e.color ?? '#ffd75e';
      ctx.shadowColor = e.color ? hexA(e.color, 0.9) : 'rgba(255,210,80,0.9)';
      ctx.shadowBlur = 12;
      ctx.fillText(e.text, L.cx, y);
      ctx.restore();
    }
  }
}

function drawEffects() {
  for (const e of state.effects) {
    if (e.type === 'pop') {
      if (e.t < 0) {
        drawBubble(ctx, e.x, e.y, e.color); // aún esperando su turno en la cadena
        continue;
      }
      const k = e.t / e.life;
      drawBubble(ctx, e.x, e.y, e.color, 1 + k * 0.5, 1 - k);
      ctx.strokeStyle = toneOf(e.color).light;
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = 3 * (1 - k);
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * (1 + k * 1.2), 0, Math.PI * 2);
      ctx.stroke();
      // chispas
      ctx.fillStyle = toneOf(e.color).base;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + e.x;
        const d = R * (0.8 + k * 1.8);
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 3 * (1 - k), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (e.type === 'grow') {
      // perla nueva de un coral: un aro de su color que se cierra sobre ella
      if (e.t < 0) continue;
      const k = e.t / e.life;
      ctx.strokeStyle = hexA(COLORS[e.color].light, 1 - k);
      ctx.lineWidth = 3 * (1 - k);
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * (1.8 - 0.8 * k), 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.type === 'fall') {
      if (e.t < 0) {
        drawBubble(ctx, e.x, e.y, e.color); // aún esperando su turno en la cadena
        continue;
      }
      // estela de chispas del color de la burbuja
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      e.trail.forEach((p, i) => {
        const k = 1 - i / e.trail.length;
        ctx.fillStyle = hexA(toneOf(e.color).light, 0.45 * k);
        ctx.beginPath();
        ctx.arc(p.x, p.y, R * 0.55 * k, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      // se encoge un poco mientras cae
      const scale = e.vy > 0 ? Math.max(0.7, 1 - e.vy / 3000) : 1;
      drawBubble(ctx, e.x, e.y, e.color, scale);
    } else if (e.type === 'zap') {
      // rayo de la medusa: cruza su fila de lado a lado, en zigzag, y se apaga
      if (e.t < 0) continue;
      const k = e.t / e.life;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [w, color] of [[10, `rgba(90,210,255,${0.35 * (1 - k)})`], [3, `rgba(230,250,255,${1 - k})`]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        e.points.forEach(([px, py], i) => (i ? ctx.lineTo(px, e.y + py * (1 - k * 0.5)) : ctx.moveTo(px, e.y + py)));
        ctx.stroke();
      }
      ctx.restore();
    } else if (e.type === 'beam') {
      // rayo del ancla: sale de ella hacia donde apuntaba, hasta salir de la pantalla
      if (e.t < 0) continue;
      const k = e.t / e.life;
      const len = H + W;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      const g = ctx.createLinearGradient(0, -R * 1.4, 0, R * 1.4);
      g.addColorStop(0, 'rgba(255,230,160,0)');
      g.addColorStop(0.5, `rgba(255,240,200,${0.85 * (1 - k)})`);
      g.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, -R * 1.4, len, R * 2.8);
      ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - k)})`;
      ctx.fillRect(0, -1.5, len, 3);
      ctx.restore();
    } else if (e.type === 'smoke') {
      if (e.t < 0) continue;
      const k = e.t / e.life;
      const r = e.size + e.grow * (1 - (1 - k) ** 2);
      const a = 0.75 * (1 - k) * Math.min(1, e.t * 8);
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      g.addColorStop(0, `rgba(${e.shade},${e.shade},${e.shade + 10},${a})`);
      g.addColorStop(0.6, `rgba(${e.shade},${e.shade},${e.shade + 10},${a * 0.5})`);
      g.addColorStop(1, `rgba(${e.shade},${e.shade},${e.shade + 10},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'blast') {
      // onda expansiva de la mina: bola de fuego, destello y anillo que se abre
      const k = e.t / e.life;
      const fire = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, R * (1.5 + 2.5 * k));
      fire.addColorStop(0, `rgba(255,250,220,${0.95 * (1 - k)})`);
      fire.addColorStop(0.4, `rgba(255,170,60,${0.8 * (1 - k)})`);
      fire.addColorStop(1, 'rgba(200,60,20,0)');
      ctx.fillStyle = fire;
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * (1.5 + 2.5 * k), 0, Math.PI * 2);
      ctx.fill();
      const flash = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, R * 5);
      flash.addColorStop(0, `rgba(255,230,170,${0.7 * (1 - k)})`);
      flash.addColorStop(1, 'rgba(255,160,80,0)');
      ctx.fillStyle = flash;
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,210,140,${1 - k})`;
      ctx.lineWidth = 6 * (1 - k);
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * (1 + k * 4.5), 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.type === 'spark') {
      if (e.t < 0) continue;
      const k = e.t / e.life;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * (1 - 0.6 * k), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.type === 'confetti') {
      if (e.t < 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (e.life - e.t) * 2);
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.scale(1, Math.cos(e.rot * 1.7)); // gira sobre sí mismo
      ctx.fillStyle = e.color;
      ctx.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
      ctx.restore();
    } else if (e.type === 'text') {
      if (e.t < 0) continue;
      const k = e.t / e.life;
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = e.color ?? '#fff';
      ctx.strokeStyle = 'rgba(4,24,52,0.8)';
      ctx.lineWidth = 4;
      ctx.font = `700 ${e.big ? 30 : 20}px "Baloo 2", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      const y = e.y - k * 40;
      // entra grande y se asienta, como un sello
      const pop = k < 0.12 ? 0.5 + (k / 0.12) * 0.75 : 1.25 - Math.min(1, (k - 0.12) / 0.12) * 0.25;
      ctx.save();
      ctx.translate(e.x, y);
      ctx.scale(pop, pop);
      ctx.strokeText(e.text, 0, 0);
      ctx.fillText(e.text, 0, 0);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    const m = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawBackground();

  // Capa del mapa: se desplaza con la cámara.
  ctx.save();
  ctx.translate(0, -state.cam);
  drawGrid();
  drawAim();
  drawEffects();
  if (state.projectile?.rocket) drawRocketFlight(state.projectile);
  else if (state.projectile?.special) drawSpecialBall(state.projectile.special, state.projectile.x, state.projectile.y);
  else if (state.projectile) drawBubble(ctx, state.projectile.x, state.projectile.y, state.projectile.color);
  ctx.restore();

  // Destellos de toda la pantalla.
  for (const e of state.effects) {
    if (e.type !== 'flash') continue;
    ctx.fillStyle = `rgba(${e.color},${e.strength * (1 - e.t / e.life)})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Capa fija de la pantalla.
  drawProgress();
  drawShooter();
  drawScreenEffects();
  drawCancelHint();
  drawBanner();
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// ── Controles ────────────────────────────────────────────────────────────

function toBoard(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

function aimAt(p) {
  let a = Math.atan2(SHOOTER.y - p.y, p.x - SHOOTER.x);
  if (a < 0) a = p.x < SHOOTER.x ? Math.PI - MIN_ANGLE : MIN_ANGLE; // por debajo del cañón
  state.angle = Math.min(Math.PI - MIN_ANGLE, Math.max(MIN_ANGLE, a));
}

// Tocar el lanzador (pulsar y soltar sobre él) gira las burbujas; en
// cualquier otro sitio se apunta y, al soltar, se dispara.
//
// Para anular un tiro mientras se apunta, basta con volver con el dedo al
// lanzador y soltar ahí. Y si hay dos dedos en la pantalla a la vez (un toque
// sin querer), ese gesto no dispara.
const onLauncher = (p) => hitsLauncher(LAUNCHER, p, R);
let downOnLauncher = false;
let downAt = 0;
let downPos = null; // dónde empezó el gesto, para saber cuánto se ha arrastrado
let movedPx = 0; // lo más lejos que se ha ido el dedo desde downPos (px del tablero)
let aiming = false; // pulsado fuera del lanzador: arrastrando para apuntar
const pointers = new Set(); // dedos (o botones) pulsados ahora mismo
let multiTouch = false; // en este gesto ha habido dos dedos o más

function setHover(on) {
  state.hover = on;
  canvas.style.cursor = on ? 'pointer' : '';
}

canvas.addEventListener('pointermove', (e) => {
  const p = toBoard(e);
  const over = onLauncher(p);
  // con ratón, el hover sigue al cursor; con el dedo, solo mientras se pulsa sobre el lanzador
  if (e.pointerType === 'mouse') {
    setHover(over && !aiming);
    state.mouseAim = !over; // con ratón, la guía se ve mientras el cursor está sobre el tablero
  }
  else if (downOnLauncher && !over) setHover(false);
  if (multiTouch) return;
  if (downPos) movedPx = Math.max(movedPx, Math.hypot(p.x - downPos.x, p.y - downPos.y));
  if (aiming) {
    // arrastrando: cerca del lanzador se anula; lejos, se apunta
    state.cancelAim = inCancelZone(LAUNCHER, p, R);
    if (!state.cancelAim) aimAt(p);
  } else if (!over) {
    aimAt(p);
  }
});

canvas.addEventListener('pointerleave', () => {
  setHover(false);
  state.mouseAim = false;
});

canvas.addEventListener('pointerdown', (e) => {
  sfx.ensure();
  if (e.button === 2) return;
  pointers.add(e.pointerId);
  if (pointers.size > 1) {
    // segundo dedo: se anula todo el gesto, no se dispara ni se cambia de bola
    multiTouch = true;
    aiming = false;
    downOnLauncher = false;
    state.cancelAim = false;
    setHover(false);
    return;
  }
  const p = toBoard(e);
  downOnLauncher = onLauncher(p);
  downAt = performance.now();
  downPos = p;
  movedPx = 0;
  aiming = !downOnLauncher;
  state.cancelAim = false;
  if (downOnLauncher) setHover(true);
  else aimAt(p);
  try {
    canvas.setPointerCapture?.(e.pointerId);
  } catch {
    /* puntero ya liberado: no pasa nada */
  }
});

function endGesture(e) {
  pointers.delete(e.pointerId);
  const wasMulti = multiTouch;
  if (pointers.size === 0) multiTouch = false;
  const cancelled = state.cancelAim;
  state.cancelAim = false;
  const wasAiming = aiming;
  aiming = false;
  const wasOnLauncher = downOnLauncher;
  downOnLauncher = false;
  if (e.pointerType !== 'mouse') setHover(false);
  return { wasMulti, cancelled, wasAiming, wasOnLauncher };
}

canvas.addEventListener('pointerup', (e) => {
  if (e.button === 2) return;
  const g = endGesture(e);
  if (g.wasMulti) return; // hubo dos dedos: no se dispara
  if (state.mode === 'intro') return finishIntro();
  const p = toBoard(e);
  const deliberate = isDeliberateShot({ pointerType: e.pointerType, durationMs: performance.now() - downAt, movedPx });
  downPos = null;
  if (g.wasAiming) {
    if (!g.cancelled && !onLauncher(p)) {
      aimAt(p);
      // un toque rápido y quieto solo apunta: evita disparos al rozar la pantalla sin querer
      if (deliberate) shoot();
    }
  } else if (g.wasOnLauncher && onLauncher(p)) {
    swap();
  } else if (!g.wasOnLauncher && !onLauncher(p) && e.pointerType === 'mouse') {
    // sin pulsación previa registrada (ratón que entra pulsado): disparo normal
    aimAt(p);
    shoot();
  }
});

// Si el sistema corta el gesto (llamada, gesto del navegador…), no se dispara.
canvas.addEventListener('pointercancel', (e) => endGesture(e));

// Mantener el dedo pulsado no debe hacer nada: sin esto, el navegador del
// móvil detecta una pulsación larga (para el menú contextual o seleccionar) y
// vibra. Se anula el gesto táctil del navegador; los eventos `pointer*` con los
// que se juega siguen llegando igual.
canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (!ui.overlay.classList.contains('hidden')) return;
  if (state.mode === 'intro' && (e.key === ' ' || e.key === 'Enter')) {
    finishIntro();
    e.preventDefault();
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') state.keyAimAt = state.time;
  if (e.key === 'ArrowLeft') state.angle = Math.min(Math.PI - MIN_ANGLE, state.angle + 0.04);
  else if (e.key === 'ArrowRight') state.angle = Math.max(MIN_ANGLE, state.angle - 0.04);
  else if (e.key === ' ' || e.key === 'ArrowUp') shoot();
  else if (e.key === 'c' || e.key === 'C') swap();
  else if (e.key === 'r' || e.key === 'R') toggleSpecial(ROCKET);
  else if (e.key === 'm' || e.key === 'M') toggleSpecial(MINE);
  else if (e.key === 'a' || e.key === 'A') toggleSpecial(RAINBOW);
  else return;
  sfx.ensure();
  e.preventDefault();
});

for (const kind of SPECIALS) {
  ui.specials[kind].btn.addEventListener('click', () => {
    sfx.ensure();
    toggleSpecial(kind);
  });
}

ui.maps.addEventListener('click', () => {
  sfx.ensure();
  showGameMenu();
});

ui.mute.addEventListener('click', () => {
  sfx.toggle();
  sfx.ensure();
  updateHud();
});

// Con ?debug en la URL se puede tocar el estado desde la consola del navegador.
if (new URLSearchParams(location.search).has('debug')) window.bubblePop = { state, startLevel, startChallenge, showMenu, award, giveSpecial: (kind = ROCKET) => {
    state.specials = addSpecial(state.specials, kind);
    updateSpecials(kind);
  }, setProgress: (kind, n) => {
    state.bowls = normalizeProgress({ ...state.bowls, [kind]: n });
    updateSpecials();
  } };

// Primera visita: cómo se juega. Si ya ha jugado: directo a los mapas.
updateHud();
// Al abrir el juego, la dedicatoria; las instrucciones quedan en «Cómo se juega».
showDedication();
requestAnimationFrame(frame);
