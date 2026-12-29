/**
 * @file galaxyLayout.js
 * @description Dove disegnare la mappa galattica e quanto grande, perché le
 * galassie satellite restino nello spazio libero fra i pannelli.
 */

const GALAXY_RATIO = 0.34; // raggio ideale rispetto al lato corto della finestra
const MIN_RADIUS = 60;
const CLUSTER_MARGIN = 42; // ingombro di un ammasso oltre la sua orbita
const EDGE = 8;

// Le orbite dei satelliti sono disegnate da 1.06 a 1.52 raggi dal centro. Se non
// ci stanno si avvicinano fra loro, e solo dopo si rimpicciolisce la galassia.
const INNER_ORBIT = 1.06;
const OUTER_ORBIT = 1.52;
const TIGHTEST_OUTER_ORBIT = 1.25;

/** @param {{ w: number, h: number, top: number, bottom: number }} space `top` e `bottom`: bordi dei pannelli. */
export function galaxyLayout({ w, h, top, bottom }) {
  const available = Math.min(w, bottom - top) / 2 - CLUSTER_MARGIN;
  const ideal = Math.min(w, h) * GALAXY_RATIO;
  const outer = Math.min(OUTER_ORBIT, Math.max(TIGHTEST_OUTER_ORBIT, available / ideal));
  const radius = Math.max(MIN_RADIUS, Math.min(ideal, available / outer));
  const squeeze = (outer - INNER_ORBIT) / (OUTER_ORBIT - INNER_ORBIT);
  const far = 1e4;
  return {
    cx: w / 2,
    cy: (top + bottom) / 2,
    radius,
    orbitRadius: (ratio) => radius * (INNER_ORBIT + (ratio - INNER_ORBIT) * squeeze),
    bounds: { left: EDGE, right: w - EDGE },
    /** Con poco spazio: nomi brevi su una riga e segnali più piccoli. */
    compact: w < 600 || radius < 130,
    /** Zone dove una scritta non si leggerebbe: sotto i pannelli o fuori dallo schermo. */
    forbidden: [
      { left: -far, right: far, top: -far, bottom: top },
      { left: -far, right: far, top: bottom, bottom: far },
      { left: -far, right: EDGE, top: -far, bottom: far },
      { left: w - EDGE, right: far, top: -far, bottom: far },
    ],
  };
}
