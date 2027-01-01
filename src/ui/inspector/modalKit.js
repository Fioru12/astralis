/**
 * @file modalKit.js
 * @description Parti comuni alle due viste a tutto schermo (sistemi e galassia):
 * finestre in dissolvenza, tela 2D, puntatore.
 */

import { getLang } from '../../i18n/index.js';
import { coverScene } from '../sceneCover.js';

const FADE_MS = 300;
const FONT = "'Space Grotesk', system-ui, sans-serif";

/** Testo nella lingua corrente, da una stringa o da `{ it, en }`. */
export const L = (localized) =>
  typeof localized === 'string' ? localized : (localized?.[getLang()] ?? localized?.it);

function openFading(id, html, style) {
  const el = document.createElement('div');
  el.id = id;
  Object.assign(el.style, style);
  el.innerHTML = html;
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    // Se nel frattempo è stata chiusa, non farla ricomparire
    if (!el.dataset.closing) el.style.opacity = '1';
  });
  return el;
}

/** Vista a tutto schermo. */
export function openFullscreen(id, html, background) {
  const el = openFading(id, html, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    background,
    color: '#eef2ff',
    zIndex: '100000',
    opacity: '0',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    transition: 'opacity 0.35s ease',
    fontFamily: FONT,
  });
  coverScene(el, 450);
  return el;
}

/** Scheda di dettaglio sopra una vista a tutto schermo. */
export const openDetailCard = (id, html, background = 'rgba(2, 4, 10, 0.88)') =>
  openFading(id, html, {
    position: 'fixed',
    inset: '0',
    background,
    backdropFilter: 'blur(16px)',
    zIndex: '100010',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    opacity: '0',
    transition: 'opacity 0.3s ease',
    fontFamily: FONT,
  });

export function fadeOutAndRemove(el) {
  if (!el) return;
  el.dataset.closing = 'true';
  el.style.opacity = '0';
  setTimeout(() => el.remove(), FADE_MS);
}

/** Prepara la tela alla risoluzione dello schermo e chiama `draw` in pixel CSS. */
export function withOverlayFrame(ctx, canvas, draw) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pxW = Math.floor(w * dpr);
  const pxH = Math.floor(h * dpr);
  if (canvas.width !== pxW || canvas.height !== pxH) {
    canvas.width = pxW;
    canvas.height = pxH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  draw({ w, h, cx: w / 2, cy: h / 2, time: performance.now() });
  ctx.restore();
}

/** Coordinate del puntatore relative alla tela. */
export function pointerIn(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

/** Primo oggetto disegnato (`screenX`, `screenY`, `r`) entro `margin` pixel dal puntatore. */
export const findAt = (items, { x, y }, margin) =>
  items.find((o) => Math.hypot(x - o.screenX, y - o.screenY) <= o.r + margin) ?? null;

/** Mostra il suggerimento accanto al puntatore. */
export function showTooltip(tooltip, event, { html, background, border, boxShadow }) {
  Object.assign(tooltip.style, { display: 'block', background, border, boxShadow });
  tooltip.innerHTML = html;
  tooltip.style.left = `${event.clientX}px`;
  tooltip.style.top = `${event.clientY}px`;
}
