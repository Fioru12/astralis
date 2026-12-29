/**
 * @file labelPlacement.js
 * @description Sceglie dove scrivere un'etichetta senza coprire ciò che ha intorno.
 * I riquadri sono `{ left, top, right, bottom }` in pixel.
 */

/** Distanza dal centro del segnale: il suo alone arriva a 26 px, il fondino sporge di 5. */
const LABEL_GAP = 33;
const PAD_X = 5;
const PAD_Y = 3;
const ASCENT = 11;
const DESCENT = 4;

/** Riquadro del fondino di un testo. */
export const textBox = (x, y, width) => ({
  left: x - PAD_X,
  top: y - ASCENT - PAD_Y,
  right: x + width + PAD_X,
  bottom: y + DESCENT + PAD_Y,
});

const overlapArea = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/**
 * Prima posizione libera fra destra, sinistra, sopra, sotto e gli angoli; altrimenti
 * la meno coperta. `below` è lo spazio per eventuali righe sotto la prima, `bounds`
 * i limiti orizzontali entro cui far scorrere le scritte sopra e sotto.
 * @param {{ x: number, y: number }} anchor
 * @param {number} width
 * @param {any[]} obstacles
 * @param {{ gapX?: number, gapY?: number, below?: number, bounds?: any }} [options]
 */
export function placeLabel(
  { x, y },
  width,
  obstacles,
  { gapX = LABEL_GAP, gapY = LABEL_GAP, below = 0, bounds } = {}
) {
  const slide = (left) =>
    bounds ? Math.max(bounds.left + PAD_X, Math.min(left, bounds.right - PAD_X - width)) : left;
  const above = y - gapY - below;
  const under = y + gapY + ASCENT;
  const spots = [
    { x: x + gapX, y: y + 5 },
    { x: x - gapX - width, y: y + 5 },
    { x: slide(x - width / 2), y: above },
    { x: slide(x - width / 2), y: under },
    { x: slide(x), y: above },
    { x: slide(x), y: under },
    { x: slide(x - width), y: above },
    { x: slide(x - width), y: under },
  ].map((spot) => {
    const box = textBox(spot.x, spot.y, width);
    box.bottom += below;
    return { ...spot, box, covered: obstacles.reduce((sum, o) => sum + overlapArea(box, o), 0) };
  });
  return spots.reduce((best, s) => (s.covered < best.covered ? s : best));
}
