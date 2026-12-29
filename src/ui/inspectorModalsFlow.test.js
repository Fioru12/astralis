// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// jsdom non ha WebGL né canvas 2D: si sostituiscono solo questi due, tutto il
// resto (DOM, eventi, disegno, pulizia) è il codice vero.
vi.mock('three', async (importOriginal) => {
  const THREE = await importOriginal();
  class WebGLRenderer {
    constructor() {
      this.domElement = document.createElement('canvas');
      this.domElement.className = 'webgl';
      this.capabilities = { getMaxAnisotropy: () => 4 };
      this.setSize = vi.fn();
      this.setPixelRatio = vi.fn();
      this.render = vi.fn();
      this.dispose = vi.fn();
    }
  }
  class TextureLoader {
    load(_url, onLoad) {
      const deliver = () => onLoad(new THREE.Texture());
      if (globalThis.__slowTexture) globalThis.__slowTexture = deliver;
      else deliver();
    }
  }
  return { ...THREE, WebGLRenderer, TextureLoader };
});

import { GalaxyModal } from './galaxyModal.js';
import { SystemInspectorModal } from './systemModal.js';
import { setLang, t } from '../i18n/index.js';

let texts;
let spots;
let frames;
const $ = (sel) => document.querySelector(sel);
const click = (sel) => $(sel).click();
const nextFrame = () => {
  const pending = frames;
  frames = new Map();
  for (const cb of pending.values()) cb(0);
};
const pointer = (canvas, type, x, y) =>
  canvas.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }));

beforeEach(() => {
  vi.useFakeTimers();
  texts = [];
  spots = {};
  frames = new Map();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (cb) => (frames.set(++id, cb), id));
  vi.stubGlobal('cancelAnimationFrame', (n) => frames.delete(n));
  const gradient = { addColorStop() {} };
  const ctx = new Proxy(
    {},
    {
      get: (o, k) => {
        if (k in o) return o[k];
        if (k === 'fillText') return (text, x, y) => (texts.push(text), (spots[text] = { x, y }));
        if (k === 'measureText') {
          // Larghezza stimata per eccesso, in base alla dimensione del carattere
          return (text) => ({ width: text.length * parseInt(o.font.match(/\d+(?=px)/)[0]) * 0.65 });
        }
        if (k === 'createRadialGradient') return () => gradient;
        return () => {};
      },
    }
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  setLang('it');
});

afterEach(() => {
  vi.runAllTimers();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setLang('it');
});

describe('SystemInspectorModal - flusso completo', () => {
  const openModal = (key, options = {}) => {
    const modal = new SystemInspectorModal(options);
    modal.open(key);
    return modal;
  };

  it('mostra il sistema richiesto e ripiega su TRAPPIST-1 se è sconosciuto', () => {
    const modal = openModal('Proxima');
    expect($('#sysTitleEl').textContent).toContain(modal.systemData.name);
    expect(document.querySelectorAll('.sys-exo-bar-btn')).toHaveLength(
      modal.systemData.exoplanets.length
    );
    modal.close();
    vi.runAllTimers();

    openModal('NonEsiste');
    expect($('#sysTitleEl').textContent).toContain('TRAPPIST-1');
    expect(texts.some((s) => s.startsWith('TRAPPIST-1 e'))).toBe(true);
  });

  it('cambia sistema dal menu', () => {
    const modal = openModal('Trappist1');
    const select = $('#sysSelectorSelect');
    const other = [...select.options].map((o) => o.value).find((v) => v !== 'Trappist1');
    select.value = other;
    select.dispatchEvent(new Event('change'));
    expect(modal.currentSystemKey).toBe(other);
    expect($('#sysTitleEl').textContent).toContain(modal.systemData.name);
    expect(modal.stage.scene.children).toHaveLength(2);
  });

  it('pausa e zona abitabile agiscono sul disegno', () => {
    const modal = openModal('Trappist1');
    click('#pauseSysOrbitsBtn');
    const angle = modal.rotationAngle;
    nextFrame();
    expect(modal.rotationAngle).toBe(angle);
    expect($('#pauseSysOrbitsBtn').textContent).toBe(t('sys_resume'));
    click('#pauseSysOrbitsBtn');
    nextFrame();
    expect(modal.rotationAngle).toBeGreaterThan(angle);

    texts = [];
    nextFrame();
    expect(texts).toContain(t('sys_hz_canvas'));
    click('#toggleHabitableZoneBtn');
    texts = [];
    nextFrame();
    expect(texts).not.toContain(t('sys_hz_canvas'));
  });

  it('passaggio e clic sul pianeta aprono la sua scheda', () => {
    const modal = openModal('Trappist1');
    const exo = modal.systemData.exoplanets[3];
    pointer(modal.overlayCanvas, 'mousemove', exo.screenX, exo.screenY);
    expect($('#sysTooltip').style.display).toBe('block');
    expect($('#sysTooltip').textContent).toContain(exo.name);
    pointer(modal.overlayCanvas, 'mousemove', 0, 0);
    expect($('#sysTooltip').style.display).toBe('none');

    pointer(modal.overlayCanvas, 'click', exo.screenX, exo.screenY);
    expect($('#exoplanetDetailModal h2').textContent).toContain(exo.name);
    click('#closeExoCardBtn');
    vi.runAllTimers();
    expect($('#exoplanetDetailModal')).toBeNull();
    expect(modal.isOpen).toBe(true);
  });

  it('"vola al pianeta" chiude tutto e avvisa l\'app', () => {
    const onFlyToPlanet = vi.fn();
    const modal = openModal('Trappist1', { onFlyToPlanet });
    click('.sys-exo-bar-btn');
    click('#flyToExoBtn');
    vi.runAllTimers();
    expect(onFlyToPlanet).toHaveBeenCalledWith(modal.systemData.exoplanets[0], 'Trappist1');
    expect($('#systemInspectorModal')).toBeNull();
    expect($('#exoplanetDetailModal')).toBeNull();
  });

  it("Esc chiude prima la scheda, poi la vista, e non raggiunge il resto dell'app", () => {
    const appHandler = vi.fn();
    document.addEventListener('keydown', appHandler);
    const esc = () =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const modal = openModal('Trappist1');
    click('.sys-exo-bar-btn');
    esc();
    expect(modal.exoplanetModalEl).toBeNull();
    expect(modal.isOpen).toBe(true);
    esc();
    expect(modal.isOpen).toBe(false);
    expect(appHandler).not.toHaveBeenCalled();
    esc();
    expect(appHandler).toHaveBeenCalledOnce();
    document.removeEventListener('keydown', appHandler);
  });

  it('chiudendo libera WebGL, animazione e ridimensionamento', () => {
    const modal = openModal('Trappist1');
    const { renderer } = modal.stage;
    window.dispatchEvent(new Event('resize'));
    const calls = renderer.setSize.mock.calls.length;
    expect(calls).toBe(2);
    nextFrame();
    click('#sysModalCloseBtn');
    window.dispatchEvent(new Event('resize'));
    expect(renderer.setSize).toHaveBeenCalledTimes(calls);
    expect(renderer.dispose).toHaveBeenCalledOnce();
    expect(modal.stage).toBeNull();
    expect(frames.size).toBe(0);
  });
});

describe('GalaxyModal - flusso completo', () => {
  const openModal = (options = {}) => {
    const modal = new GalaxyModal(options);
    modal.open();
    return modal;
  };

  it('disegna le etichette dei satelliti e le nasconde a richiesta', () => {
    const modal = openModal();
    const name = modal.satelliteGalaxies[0].name.it;
    expect(texts).toContain(name);
    click('#toggleSatellitesBtn');
    texts = [];
    nextFrame();
    expect(texts).not.toContain(name);
  });

  it("mostra la galassia anche se l'immagine arriva dopo l'apertura", () => {
    globalThis.__slowTexture = true;
    try {
      const modal = openModal();
      const { tGalaxy } = modal.galaxyMesh.material.uniforms;
      expect(tGalaxy.value).toBeNull();
      globalThis.__slowTexture();
      expect(tGalaxy.value).toBe(modal.galaxyTexture);
      expect(tGalaxy.value).not.toBeNull();
    } finally {
      delete globalThis.__slowTexture;
    }
  });

  it('in inglese non restano scritte italiane', () => {
    setLang('en');
    openModal();
    click('#hudSgrBtn');
    const all = [...texts, document.body.textContent].join(' ');
    expect(all).toContain('SOLAR SYSTEM (EARTH)');
    expect(all).not.toMatch(/SISTEMA|Centro|Mercurio|Galassia|anni luce/);
  });

  it.each([
    ['it', 1024, 768],
    ['en', 1280, 720],
    ['it', 1920, 1080],
    ['it', 390, 844],
    ['en', 360, 640],
  ])(
    'le etichette dei due segnali restano libere per tutta la rotazione (%s, %ix%i)',
    (lang, w, h) => {
      vi.stubGlobal('innerWidth', w);
      vi.stubGlobal('innerHeight', h);
      setLang(lang);
      const modal = openModal();
      const compact = w < 600;
      const nameOf = (sat) => (compact ? sat.shortName : sat.name)[lang];
      const centerLabel = t(compact ? 'gal_label_sgr_short' : 'gal_label_sgr');
      const halo = compact ? 16 : 26;
      const label = t(compact ? 'gal_label_solar_short' : 'gal_label_solar');
      const width = label.length * 8.5;
      const collisions = [];
      for (let deg = 0; deg < 360; deg += 2) {
        modal.rotationAngle = (deg * Math.PI) / 180;
        nextFrame();
        const { x, y } = spots[label];
        const boxes = modal.satelliteGalaxies.map((s) => [s.screenX - 30, s.screenY - 30, 60, 60]);
        const center = spots[centerLabel];
        boxes.push([center.x, center.y - 11, centerLabel.length * 8.5, 15]);
        for (const sat of modal.satelliteGalaxies) {
          const at = spots[nameOf(sat)];
          boxes.push([at.x, at.y - 10, nameOf(sat).length * 8.5, 14]);
        }
        const hit = boxes.some(
          ([bx, by, bw, bh]) => x < bx + bw && x + width > bx && y - 11 < by + bh && y + 4 > by
        );
        const sun = modal.redDotPos;
        const sunOnCenterLabel =
          sun.x + halo > center.x &&
          sun.x - halo < center.x + centerLabel.length * 8.5 &&
          sun.y + halo > center.y - 11 &&
          sun.y - halo < center.y + 4;
        if (hit || sunOnCenterLabel) collisions.push(deg);
      }
      expect(collisions).toEqual([]);
    }
  );

  it('la pausa ferma la rotazione', () => {
    const modal = openModal();
    nextFrame();
    click('#pauseRotationBtn');
    const angle = modal.rotationAngle;
    nextFrame();
    expect(modal.rotationAngle).toBe(angle);
  });

  it('ogni satellite ha suggerimento e scheda propri', () => {
    const modal = openModal();
    for (const sat of modal.satelliteGalaxies) {
      pointer(modal.overlayCanvas, 'mousemove', sat.screenX, sat.screenY);
      expect($('#galaxyTooltip').textContent).toContain(sat.name.it);
      pointer(modal.overlayCanvas, 'click', sat.screenX, sat.screenY);
      expect($('#satelliteDetailModal h2').textContent).toContain(sat.name.it);
      click('#okSatBtn');
      vi.runAllTimers();
      expect($('#satelliteDetailModal')).toBeNull();
    }
  });

  it('il centro apre Sagittarius A, il punto rosso porta al Sistema Solare', () => {
    const onEnterSolarSystem = vi.fn();
    const modal = openModal({ onEnterSolarSystem });
    const { sagittariusPos: sgr, redDotPos: sun } = modal;
    pointer(modal.overlayCanvas, 'mousemove', sgr.x, sgr.y);
    expect($('#galaxyTooltip').innerHTML).toBe(t('gal_tip_sgr'));
    pointer(modal.overlayCanvas, 'click', sgr.x, sgr.y);
    expect($('#sagittariusDetailModal')).not.toBeNull();
    click('#okSgrBtn');

    pointer(modal.overlayCanvas, 'mousemove', sun.x, sun.y);
    expect($('#galaxyTooltip').innerHTML).toBe(t('gal_tip_solar'));
    pointer(modal.overlayCanvas, 'click', sun.x, sun.y);
    expect(onEnterSolarSystem).toHaveBeenCalledOnce();
    expect(modal.isOpen).toBe(false);
  });

  it('chiudendo con una scheda aperta non resta nulla in esecuzione', () => {
    const modal = openModal();
    const { renderer } = modal.stage;
    pointer(
      modal.overlayCanvas,
      'click',
      modal.satelliteGalaxies[1].screenX,
      modal.satelliteGalaxies[1].screenY
    );
    nextFrame();
    modal.close();
    vi.runAllTimers();
    expect(frames.size).toBe(0);
    expect(renderer.dispose).toHaveBeenCalledOnce();
    expect(document.body.children).toHaveLength(0);
  });
});

describe('riapertura immediata', () => {
  it.each([
    ['sistemi', SystemInspectorModal, '#systemInspectorModal'],
    ['galassia', GalaxyModal, '#galaxyInteractiveModal'],
  ])('%s: riaprire durante la dissolvenza non fa sparire la nuova vista', (_n, Modal, sel) => {
    const modal = new Modal();
    modal.open();
    modal.close();
    modal.open();
    vi.runAllTimers();
    expect(document.querySelectorAll(sel)).toHaveLength(1);
    expect(modal.modalEl.isConnected).toBe(true);
  });
});
