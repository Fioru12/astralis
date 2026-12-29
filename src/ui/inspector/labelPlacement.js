/**
 * @file labelPlacement.js
 * @description Sceglie dove scrivere un'etichetta senza coprire ciò che ha intorno.
 * I riquadri sono `{ left, top, right, bottom }` in pixel.
 */

const GAP = 24; // spazio lasciato al segnale pulsante
const ASCENT = 11;
const DESCENT = 4;

export const textBox = (x, y, width) => ({
  left: x,
  top: y - ASCENT,
  right: x + width,
  bottom: y + DESCENT,
});

const overlapArea = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** Prima posizione libera fra destra, sinistra, sopra e sotto; altrimenti la meno coperta. */
export function placeLabel({ x, y }, width, obstacles) {
  const spots = [
    { x: x + 18, y: y + 5 },
    { x: x - 18 - width, y: y + 5 },
    { x: x - width / 2, y: y - GAP },
    { x: x - width / 2, y: y + GAP + ASCENT },
  ].map((spot) => {
    const box = textBox(spot.x, spot.y, width);
    return { spot, covered: obstacles.reduce((sum, o) => sum + overlapArea(box, o), 0) };
  });
  return spots.reduce((best, s) => (s.covered < best.covered ? s : best)).spot;
}
