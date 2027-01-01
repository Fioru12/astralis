/**
 * @file sceneCover.js
 * @description Dice se una vista a tutto schermo copre del tutto la scena
 * principale: in quel caso disegnarla sarebbe lavoro sprecato.
 */

let cover = null;

/** Da chiamare all'apertura: conta come copertura solo a dissolvenza finita. */
export function coverScene(el, fadeMs) {
  setTimeout(() => {
    if (el.isConnected && !el.dataset.closing) cover = el;
  }, fadeMs);
}

export const isSceneCovered = () => Boolean(cover?.isConnected && !cover.dataset.closing);
