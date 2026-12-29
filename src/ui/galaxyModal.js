/**
 * @file galaxyModal.js
 * @description Mappa a tutto schermo della Via Lattea con le sue galassie
 * satellite. Qui stanno solo stato ed eventi: testi, disegno e scena sono in
 * `inspector/`, i dati in `data/satelliteGalaxies.js`.
 */

import * as THREE from 'three';
import { t } from '../i18n/index.js';
import { createSatelliteGalaxies } from '../data/satelliteGalaxies.js';
import { galaxyLayout } from './inspector/galaxyLayout.js';
import { drawGalaxyOverlay } from './inspector/galaxyOverlay.js';
import { createBackgroundStars, createGalaxyMesh } from './inspector/galaxyScene.js';
import { addStarFields } from './inspector/galaxyStarFields.js';
import { galaxyTemplate } from './inspector/galaxyTemplate.js';
import {
  fadeOutAndRemove,
  findAt,
  L,
  openFullscreen,
  pointerIn,
  showTooltip,
} from './inspector/modalKit.js';
import { OrthoStage } from './inspector/orthoStage.js';
import { openSagittariusCard } from './inspector/sagittariusCard.js';
import { openSatelliteCard } from './inspector/satelliteCard.js';

const ROTATION_SPEED = 0.00012; // radianti per fotogramma

const isNear = (point, target, margin) =>
  Math.hypot(point.x - target.x, point.y - target.y) <= target.r + margin;

export class GalaxyModal {
  constructor(options = {}) {
    this.onEnterSolarSystem = options.onEnterSolarSystem || (() => {});
    this.isOpen = false;
    this.modalEl = null;
    this.sagittariusModalEl = null;
    this.closeSatelliteCard = null; // presente solo con una scheda satellite aperta
    this.overlayCanvas = null;
    this.overlayCtx = null;
    this.stage = null;
    this.galaxyMesh = null;
    this.layout = null;
    this.animationFrameId = null;

    this.rotationAngle = 0;
    this.isPaused = false;
    this.showSatellites = true;
    this.hoveredSat = null;
    this.redDotPos = { x: 0, y: 0, r: 24 };
    this.sagittariusPos = { x: 0, y: 0, r: 26 };
    this.satelliteGalaxies = createSatelliteGalaxies();
    addStarFields(this.satelliteGalaxies);

    this._onResize = () => this._handleResize();
    this._onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      // Chiude prima l'eventuale scheda di dettaglio aperta, poi la vista galattica.
      if (this.sagittariusModalEl) this._closeSagittariusModal();
      else if (this.closeSatelliteCard) this._closeSatelliteModal();
      else this.close();
    };

    this.galaxyTexture = null;
    this._loadTexture();
  }

  _loadTexture() {
    // WebP ottimizzato (~100KB) con fallback al JPG (~823KB) per browser datati.
    const loader = new THREE.TextureLoader();
    const apply = (texture) => {
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      this.galaxyTexture = texture;
      if (this.stage) {
        texture.anisotropy = this.stage.renderer.capabilities.getMaxAnisotropy();
        texture.needsUpdate = true;
        // Alla prima apertura l'immagine arriva dopo la creazione del disco
        this.galaxyMesh.material.uniforms.tGalaxy.value = texture;
      }
    };
    loader.load('./milky_way_topdown.webp', apply, undefined, () =>
      loader.load('./milky_way_topdown.jpg', apply)
    );
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this._buildModal();
    this._initStage();
    this._startAnimation();
    document.addEventListener('keydown', this._onKeyDown, true);
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    document.removeEventListener('keydown', this._onKeyDown, true);
    window.removeEventListener('resize', this._onResize);
    cancelAnimationFrame(this.animationFrameId);
    this._closeSagittariusModal();
    this._closeSatelliteModal();
    this.stage?.dispose();
    this.stage = null;
    fadeOutAndRemove(this.modalEl);
    this.modalEl = null;
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  _enterSolarSystem() {
    this.close();
    this.onEnterSolarSystem();
  }

  _buildModal() {
    this.modalEl = openFullscreen('galaxyInteractiveModal', galaxyTemplate(), 'rgb(2, 4, 10)');
    this.overlayCanvas = this.modalEl.querySelector('#galaxy2DOverlay');
    this.overlayCtx = this.overlayCanvas.getContext('2d');
    this._bindControls();
    this._bindPointer();
    window.addEventListener('resize', this._onResize);
  }

  _bindControls() {
    const onClick = (selector, handler) => {
      const btn = this.modalEl.querySelector(selector);
      btn.addEventListener('click', () => handler(btn));
    };
    onClick('#galaxyModalClose', () => this.close());
    onClick('#enterSolarSystemBtn', () => this._enterSolarSystem());
    onClick('#hudSgrBtn', () => this._openSagittariusModal());
    onClick('#pauseRotationBtn', (btn) => {
      this.isPaused = !this.isPaused;
      btn.textContent = this.isPaused ? t('gal_resume') : t('gal_pause');
    });
    onClick('#toggleSatellitesBtn', (btn) => {
      this.showSatellites = !this.showSatellites;
      btn.textContent = this.showSatellites ? t('gal_sat_on') : t('gal_sat_off');
      btn.style.color = this.showSatellites ? '#5bc4cf' : 'rgba(238,242,255,0.5)';
    });
  }

  _satelliteAt(point, margin) {
    return this.showSatellites ? findAt(this.satelliteGalaxies, point, margin) : null;
  }

  _tooltipAt(point) {
    const sat = this.hoveredSat;
    if (sat) {
      return {
        html: `<strong>${L(sat.name)}</strong> (${L(sat.dist)}) — ${t('gal_tip_sat')}`,
        background: 'rgba(12, 18, 34, 0.95)',
        border: `1px solid ${sat.color}`,
        boxShadow: `0 0 24px ${sat.color}88`,
      };
    }
    if (isNear(point, this.sagittariusPos, 14)) {
      return {
        html: t('gal_tip_sgr'),
        background: 'rgba(245, 158, 11, 0.95)',
        border: 'none',
        boxShadow: '0 0 24px rgba(245, 158, 11, 0.8)',
      };
    }
    if (isNear(point, this.redDotPos, 14)) {
      return {
        html: t('gal_tip_solar'),
        background: 'rgba(255, 34, 68, 0.95)',
        border: 'none',
        boxShadow: '0 0 24px rgba(255, 34, 68, 0.8)',
      };
    }
    return null;
  }

  _bindPointer() {
    const canvas = this.overlayCanvas;
    const tooltip = this.modalEl.querySelector('#galaxyTooltip');

    canvas.addEventListener('mousemove', (e) => {
      const point = pointerIn(canvas, e);
      this.hoveredSat = this._satelliteAt(point, 18);
      const content = this._tooltipAt(point);
      canvas.style.cursor = content ? 'pointer' : 'default';
      if (content) showTooltip(tooltip, e, content);
      else tooltip.style.display = 'none';
    });

    canvas.addEventListener('click', (e) => {
      const point = pointerIn(canvas, e);
      const sat = this._satelliteAt(point, 20);
      if (sat) this._openSatelliteModal(sat);
      else if (isNear(point, this.sagittariusPos, 20)) this._openSagittariusModal();
      else if (isNear(point, this.redDotPos, 20)) this._enterSolarSystem();
    });
  }

  _openSatelliteModal(sat) {
    this._closeSatelliteModal();
    this.closeSatelliteCard = openSatelliteCard(sat, () => this._closeSatelliteModal());
  }

  _closeSatelliteModal() {
    this.closeSatelliteCard?.();
    this.closeSatelliteCard = null;
  }

  _openSagittariusModal() {
    this._closeSagittariusModal();
    this.sagittariusModalEl = openSagittariusCard(() => this._closeSagittariusModal());
  }

  _closeSagittariusModal() {
    fadeOutAndRemove(this.sagittariusModalEl);
    this.sagittariusModalEl = null;
  }

  _initStage() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.stage = new OrthoStage();
    this.overlayCanvas.before(this.stage.renderer.domElement);
    if (this.galaxyTexture) {
      this.galaxyTexture.anisotropy = this.stage.renderer.capabilities.getMaxAnisotropy();
    }
    this.galaxyMesh = createGalaxyMesh(this.galaxyTexture);
    this.stage.scene.add(this.galaxyMesh, createBackgroundStars(w, h));
    this._updateLayout();
  }

  _handleResize() {
    if (!this.stage) return;
    this.stage.resize();
    this._updateLayout();
  }

  /** Adatta la mappa allo spazio lasciato libero dai pannelli. */
  _updateLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const top = this.modalEl.querySelector('#galaxyHeader').getBoundingClientRect().bottom;
    const footer = this.modalEl.querySelector('#galaxyFooter').getBoundingClientRect();
    this.layout = galaxyLayout({ w, h, top, bottom: footer.top || h });
    const { cy, radius } = this.layout;
    this.galaxyMesh.scale.setScalar(radius * 2);
    this.galaxyMesh.position.y = h / 2 - cy;
  }

  _startAnimation() {
    const render = () => {
      if (!this.isOpen) return;
      if (!this.isPaused) {
        this.rotationAngle += ROTATION_SPEED;
        this.galaxyMesh.rotation.z = -this.rotationAngle; // senso orario
      }
      this.stage.render();
      drawGalaxyOverlay(this.overlayCtx, this.overlayCanvas, {
        layout: this.layout,
        satellites: this.satelliteGalaxies,
        showSatellites: this.showSatellites,
        hoveredSat: this.hoveredSat,
        rotationAngle: this.rotationAngle,
        sagittariusPos: this.sagittariusPos,
        redDotPos: this.redDotPos,
      });
      this.animationFrameId = requestAnimationFrame(render);
    };
    render();
  }
}
