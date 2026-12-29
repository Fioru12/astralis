/**
 * Suggerimento unico per tutti gli elementi [data-tooltip].
 * Sta in <body> con posizione fissa: come ::after dentro il pannello veniva
 * tagliato dal bordo e non era mai visibile. Compare anche col focus da tastiera.
 */
const MARGIN = 8;

/** Posizione sopra l'elemento (o sotto, se non c'è spazio) senza uscire dallo schermo. */
export function placeTooltip(anchor, tip, viewport) {
  const left = Math.max(
    MARGIN,
    Math.min(anchor.left + anchor.width / 2 - tip.width / 2, viewport.width - tip.width - MARGIN)
  );
  const above = anchor.top - tip.height - MARGIN;
  return { left, top: above >= MARGIN ? above : anchor.bottom + MARGIN };
}

export function initTooltips(root = document) {
  const tip = document.createElement('div');
  tip.id = 'appTooltip';
  // Decorativo per gli screen reader: i controlli hanno già testo o aria-label.
  tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);
  let current = null;

  const hide = () => {
    current = null;
    tip.classList.remove('visible');
  };
  const show = (event) => {
    const el = event.target.closest?.('[data-tooltip]');
    if (el === current) return;
    if (!el) return hide();
    current = el;
    tip.textContent = el.dataset.tooltip;
    const pos = placeTooltip(el.getBoundingClientRect(), tip.getBoundingClientRect(), {
      width: innerWidth,
      height: innerHeight,
    });
    tip.style.left = `${pos.left}px`;
    tip.style.top = `${pos.top}px`;
    tip.classList.add('visible');
  };

  root.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch') show(e);
  });
  root.addEventListener('focusin', (e) => {
    if (e.target.matches?.(':focus-visible')) show(e);
  });
  root.addEventListener('focusout', hide);
  root.addEventListener('pointerdown', hide);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
}
