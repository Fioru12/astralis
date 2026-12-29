// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { initTooltips, placeTooltip } from './tooltip.js';
import { applyI18nToDOM, setLang } from '../i18n/index.js';

const view = { width: 1000, height: 600 };
const tip = { width: 200, height: 30 };

describe('placeTooltip', () => {
  it('sta sopra e centrato, o sotto se manca spazio', () => {
    expect(placeTooltip({ left: 400, top: 300, bottom: 330, width: 100 }, tip, view)).toEqual({
      left: 350,
      top: 262,
    });
    expect(placeTooltip({ left: 400, top: 5, bottom: 35, width: 100 }, tip, view).top).toBe(43);
  });

  it('non esce mai dallo schermo', () => {
    expect(placeTooltip({ left: 0, top: 300, bottom: 330, width: 30 }, tip, view).left).toBe(8);
    expect(placeTooltip({ left: 980, top: 300, bottom: 330, width: 20 }, tip, view).left).toBe(792);
  });
});

describe('initTooltips', () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<button data-tooltip="x" data-i18n-tooltip="tip_now"><span>ok</span></button><p>altro</p>';
  });

  it('mostra il testo nella lingua attiva e lo nasconde uscendo', () => {
    const root = document.body;
    initTooltips(root);
    const el = document.getElementById('appTooltip');
    const over = (sel) =>
      document.querySelector(sel).dispatchEvent(new Event('pointerover', { bubbles: true }));
    setLang('en');
    applyI18nToDOM();
    over('span');
    expect(el.classList.contains('visible')).toBe(true);
    expect(el.textContent).toBe('Return to the present moment');
    over('p');
    expect(el.classList.contains('visible')).toBe(false);
  });
});
