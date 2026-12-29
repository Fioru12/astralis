/**
 * @file systemModal.js
 * @description Ispettore a tutto schermo dei sistemi extrasolari (TRAPPIST-1,
 * Proxima Centauri...). Qui stanno solo stato ed eventi: testi, disegno e scena
 * sono in `inspector/`, i dati in `data/extrasolarSystems.js`.
 */

import { t } from '../i18n/index.js';
import { EXTRASOLAR_SYSTEMS_DATA } from '../data/extrasolarSystems.js';
import { openExoplanetCard } from './inspector/exoplanetCard.js';
import {
  fadeOutAndRemove,
  findAt,
  L,
  openFullscreen,
  pointerIn,
  showTooltip,
} from './inspector/modalKit.js';
import { OrthoStage } from './inspector/orthoStage.js';
import { systemLayout } from './inspector/systemLayout.js';
import { drawSystemOverlay } from './inspector/systemOverlay.js';
import { createCorona, createStar } from './inspector/systemScene.js';
import { exoplanetBarTemplate, systemTemplate } from './inspector/systemTemplate.js';

const DEFAULT_SYSTEM = 'Trappist1';

export class SystemInspectorModal {
  constructor(options = {}) {
    this.onFlyToPlanet = options.onFlyToPlanet || (() => {});
    this.isOpen = false;
    this.modalEl = null;
    this.exoplanetModalEl = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;
    this.stage = null;
    this.layout = null;
    this.animationFrameId = null;

    this.currentSystemKey = DEFAULT_SYSTEM;
    this.systemData = EXTRASOLAR_SYSTEMS_DATA[DEFAULT_SYSTEM];
    this.hoveredExo = null;
    this.rotationAngle = 0;
    this.showHabitableZone = true;
    this.isPaused = false;
    this._onResize = () => {
      if (!this.stage) return;
      this.stage.resize();
      this._updateLayout();
    };
    this._onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      // Chiude prima l'eventuale scheda del pianeta, poi la vista.
      if (this.exoplanetModalEl) this._closeExoplanetModal();
      else this.close();
    };
  }

  open(systemKey = DEFAULT_SYSTEM) {
    if (this.isOpen) {
      this.loadSystem(systemKey);
      return;
    }
    this.currentSystemKey = EXTRASOLAR_SYSTEMS_DATA[systemKey] ? systemKey : DEFAULT_SYSTEM;
    this.systemData = EXTRASOLAR_SYSTEMS_DATA[this.currentSystemKey];
    this.isOpen = true;
    this._buildModal();
    this._initStage();
    this._startAnimation();
    document.addEventListener('keydown', this._onKeyDown, true);
  }

  loadSystem(systemKey) {
    if (!EXTRASOLAR_SYSTEMS_DATA[systemKey]) return;
    this.currentSystemKey = systemKey;
    this.systemData = EXTRASOLAR_SYSTEMS_DATA[systemKey];
    this._updateHUDHeader();
    this._fillScene();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    cancelAnimationFrame(this.animationFrameId);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('keydown', this._onKeyDown, true);
    this._closeExoplanetModal();
    this.stage?.dispose();
    this.stage = null;
    fadeOutAndRemove(this.modalEl);
    this.modalEl = null;
  }

  toggle(systemKey) {
    this.isOpen ? this.close() : this.open(systemKey);
  }

  _buildModal() {
    this.modalEl = openFullscreen(
      'systemInspectorModal',
      systemTemplate(this.systemData, this.currentSystemKey),
      'rgb(3, 6, 14)'
    );
    this.overlayCanvas = this.modalEl.querySelector('#sys2DOverlay');
    this.overlayCtx = this.overlayCanvas.getContext('2d');
    this._bindControls();
    this._bindPointer();
    this._renderExoplanetBar();
    window.addEventListener('resize', this._onResize);
  }

  _bindControls() {
    const pauseBtn = this.modalEl.querySelector('#pauseSysOrbitsBtn');
    const hzToggleBtn = this.modalEl.querySelector('#toggleHabitableZoneBtn');

    this.modalEl.querySelector('#sysModalCloseBtn').addEventListener('click', () => this.close());
    this.modalEl
      .querySelector('#sysSelectorSelect')
      .addEventListener('change', (e) => this.loadSystem(e.target.value));

    pauseBtn.addEventListener('click', () => {
      this.isPaused = !this.isPaused;
      pauseBtn.textContent = this.isPaused ? t('sys_resume') : t('sys_pause');
    });

    hzToggleBtn.addEventListener('click', () => {
      this.showHabitableZone = !this.showHabitableZone;
      const on = this.showHabitableZone;
      hzToggleBtn.textContent = on ? t('sys_hz_on') : t('sys_hz_off');
      hzToggleBtn.style.color = on ? '#10b981' : 'rgba(238,242,255,0.5)';
      hzToggleBtn.style.borderColor = on ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.2)';
    });
  }

  _bindPointer() {
    const canvas = this.overlayCanvas;
    const tooltip = this.modalEl.querySelector('#sysTooltip');

    canvas.addEventListener('mousemove', (e) => {
      const exo = findAt(this.systemData.exoplanets, pointerIn(canvas, e), 14);
      this.hoveredExo = exo;
      canvas.style.cursor = exo ? 'pointer' : 'default';
      if (!exo) {
        tooltip.style.display = 'none';
        return;
      }
      showTooltip(tooltip, e, {
        html: `<strong>${exo.name}</strong> ${
          exo.habitable ? t('sys_habitable_badge') : ''
        } — ${t('sys_click_card')}`,
        background: 'rgba(12, 18, 34, 0.96)',
        border: `1px solid ${exo.color}`,
        boxShadow: `0 0 24px ${exo.color}99`,
      });
    });

    canvas.addEventListener('click', (e) => {
      const exo = findAt(this.systemData.exoplanets, pointerIn(canvas, e), 18);
      if (exo) this._openExoplanetModal(exo);
    });
  }

  _updateHUDHeader() {
    const { name, color, subtitle, dist } = this.systemData;
    const titleEl = this.modalEl.querySelector('#sysTitleEl');
    titleEl.textContent = `🪐 ${t('sys_star_system')}: ${name}`;
    titleEl.style.background = `linear-gradient(135deg, #ffffff, ${color})`;
    titleEl.style.webkitBackgroundClip = 'text';
    titleEl.style.webkitTextFillColor = 'transparent';
    this.modalEl.querySelector('#sysSubTitleEl').textContent = `${L(subtitle)} • ${L(dist)}`;
    this._renderExoplanetBar();
  }

  _renderExoplanetBar() {
    const { exoplanets } = this.systemData;
    const bar = this.modalEl.querySelector('#sysExoBarContainer');
    bar.innerHTML = exoplanetBarTemplate(exoplanets);
    bar.querySelectorAll('.sys-exo-bar-btn').forEach((btn, i) => {
      btn.addEventListener('click', () => this._openExoplanetModal(exoplanets[i]));
    });
  }

  _openExoplanetModal(exo) {
    this._closeExoplanetModal();
    this.exoplanetModalEl = openExoplanetCard(exo, this.systemData.name, {
      onClose: () => this._closeExoplanetModal(),
      onFly: () => {
        this.close();
        this.onFlyToPlanet(exo, this.currentSystemKey);
      },
    });
  }

  _closeExoplanetModal() {
    fadeOutAndRemove(this.exoplanetModalEl);
    this.exoplanetModalEl = null;
  }

  _initStage() {
    this.stage = new OrthoStage();
    this.overlayCanvas.before(this.stage.renderer.domElement);
    this._fillScene();
  }

  _fillScene() {
    const { color } = this.systemData;
    this.stage.clear();
    this.stage.scene.add(createStar(color), createCorona(color));
    this._updateLayout();
  }

  /** Adatta orbite e stella allo spazio lasciato libero dai pannelli. */
  _updateLayout() {
    const h = window.innerHeight;
    const top = this.modalEl.querySelector('#sysHeader').getBoundingClientRect().bottom;
    const footer = this.modalEl.querySelector('#sysFooter').getBoundingClientRect();
    this.layout = systemLayout(this.systemData, {
      w: window.innerWidth,
      top,
      bottom: footer.top || h,
    });
    const { cy, scale } = this.layout;
    for (const mesh of this.stage.scene.children) {
      mesh.scale.setScalar(scale);
      mesh.position.y = h / 2 - cy;
    }
  }

  _startAnimation() {
    const render = () => {
      if (!this.isOpen) return;
      if (!this.isPaused) this.rotationAngle += 0.005;
      this.stage.render();
      drawSystemOverlay(this.overlayCtx, this.overlayCanvas, {
        layout: this.layout,
        system: this.systemData,
        rotationAngle: this.rotationAngle,
        showHabitableZone: this.showHabitableZone,
        hoveredExo: this.hoveredExo,
      });
      this.animationFrameId = requestAnimationFrame(render);
    };
    render();
  }
}
