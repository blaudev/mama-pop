// El animal de la temática que, de vez en cuando, cruza el fondo nadando, por
// detrás de las perlas y sin pararse. Solo es decoración; sin DOM, se prueba
// con `node --test`.

/** Segundos entre una aparición y la siguiente (al azar dentro de este margen): de vez en cuando, sin agobiar. */
export const CAMEO_EVERY = [40, 70];
/** Primera aparición de cada nivel, contada desde que empieza a jugarse. */
export const CAMEO_FIRST = [15, 25];

/**
 * Nueva aparición: cruza la pantalla de un lado al otro (`dir` 1 = hacia la
 * derecha) en `dur` segundos. `rand` permite fijarla en los tests.
 */
export function makeCameo(width, height, rand = Math.random) {
  return {
    t: 0,
    dur: 10,
    dir: rand() < 0.5 ? 1 : -1,
    size: Math.round(width * 0.28),
    y: Math.round(height * (0.3 + rand() * 0.32)),
    width,
  };
}

/**
 * Dónde está el animal en el segundo `t` de su aparición: nada a velocidad
 * constante desde fuera de la pantalla hasta el otro lado.
 */
export function cameoPose(c, t = c.t) {
  const s = Math.min(1, Math.max(0, t / c.dur));
  const from = -c.size;
  const to = c.width + c.size;
  const x = c.dir > 0 ? from + (to - from) * s : to - (to - from) * s;
  return { x, done: t >= c.dur };
}
