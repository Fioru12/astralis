/**
 * @file systemLayout.js
 * @description Centro e scala dell'ispettore di sistemi, perché tutte le orbite
 * stiano nello spazio libero fra i pannelli.
 */

const PLANET_MARGIN = 26; // pianeta con alone, oltre la sua orbita
const MIN_SCALE = 0.25;

/** @param {{ w: number, top: number, bottom: number }} space `top` e `bottom`: bordi dei pannelli. */
export function systemLayout(system, { w, top, bottom }) {
  const outer = Math.max(system.habitableZone.outer, ...system.exoplanets.map((e) => e.dist));
  const available = Math.min(w, bottom - top) / 2 - PLANET_MARGIN;
  const scale = Math.max(MIN_SCALE, Math.min(1, available / outer));
  return {
    cx: w / 2,
    cy: (top + bottom) / 2,
    scale,
    /** I pianeti si rimpiccioliscono meno delle orbite, per restare visibili e toccabili. */
    planetScale: Math.max(0.6, scale),
    /** Con poco spazio bastano le lettere dei pianeti: nomi completi nella barra in basso. */
    compact: w < 600 || scale < 0.6,
  };
}
