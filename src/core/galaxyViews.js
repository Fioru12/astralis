/**
 * @file galaxyViews.js
 * @description Viste fuori dal Sistema Solare: mappa galattica, Bolla Locale e volo verso una stella.
 */

import * as THREE from 'three';
import {
  createLocalBubbleDistanceLabels,
  cleanupLocalBubbleLabels,
} from '../bodies/starsAndExoplanets.js';
import { getBodyLabel } from '../data/celestialData.js';
import { getLang, t } from '../i18n/index.js';
import { buildStarList } from '../ui/celestialMenu.js';
import { toast } from '../ui/toast.js';
import { resetOverview } from './camera.js';
import { setMilkyWayVisible } from './starfield.js';

const _labelProjVec = new THREE.Vector3(); // riusato: niente allocazioni a ogni fotogramma

export function createGalaxyViews({
  state,
  scene,
  camera,
  ui,
  CAM,
  allBodies,
  hint,
  camLabel,
  exitFly,
  setRealScale,
  spiralGalaxy,
  earthBeacon,
  hyperlaneGroup,
  sectorGroup,
  localBubbleGroup,
}) {
  function zoomToStar(starKey) {
    setRealScale(false);
    const star = allBodies.find((b) => b.key === starKey);
    if (!star) return;
    exitFly();
    CAM.zoomTarget = {
      body: star,
      finalRadius: 500,
      startTime: performance.now(),
      duration: 1500,
      startRadius: CAM.radius,
      startPivot: CAM.pivot.clone(),
    };
    CAM.mode = 'orbit';
    CAM.followBody = null;
    camLabel('star');
    hint(t('hint_star_system', { name: getBodyLabel(star, getLang()) }));
    if (state.galaxyMapMode) {
      state.galaxyMapMode = false;
      if (ui.galaxyMapBtn) ui.galaxyMapBtn.textContent = t('galaxy_map');
      if (ui.minimapContainer) ui.minimapContainer.style.display = 'none';
    }
  }

  function toggleGalaxyMap() {
    state.galaxyMapMode = !state.galaxyMapMode;
    if (state.galaxyMapMode) setRealScale(false);
    state.localBubbleMode = false; // Disable Local Bubble when switching to galaxy map
    if (state.galaxyMapMode) {
      setMilkyWayVisible(scene, true);
      spiralGalaxy.visible = true;
      earthBeacon.group.visible = true;
      exitFly();
      CAM.tRadius = 420000;
      CAM.tTheta = 0;
      CAM.tPhi = 0.15; // Vista dall'alto (Top-down view of galaxy)
      CAM.tPivot.set(0, 0, 0);
      CAM.followBody = null;
      camLabel('galaxy');
      hint(t('galaxy_hint'));
      if (ui.galaxyMapBtn) ui.galaxyMapBtn.textContent = t('galaxy_back');
      ui.galaxyMapBtn?.setAttribute('aria-pressed', 'true');
      if (ui.galaxyGuide) ui.galaxyGuide.classList.add('open');
      buildStarList(ui.starList, allBodies, '', zoomToStar);
      if (ui.minimapContainer) ui.minimapContainer.style.display = 'block';
      allBodies
        .filter((b) => b.type === 'star')
        .forEach((star) => {
          if (star.glow) {
            star.glow.scale.set(star.radius * 20, star.radius * 20, 1);
            star.glow.material.opacity = 0.9;
          }
        });
    } else {
      setMilkyWayVisible(scene, false);
      spiralGalaxy.visible = false;
      exitFly();
      resetOverview(CAM);
      earthBeacon.group.visible = false;
      camLabel('orbit');
      if (ui.galaxyMapBtn) ui.galaxyMapBtn.textContent = t('galaxy_map');
      ui.galaxyMapBtn?.setAttribute('aria-pressed', 'false');
      if (ui.galaxyGuide) ui.galaxyGuide.classList.remove('open');
      if (ui.minimapContainer) ui.minimapContainer.style.display = 'none';
      allBodies
        .filter((b) => b.type === 'star')
        .forEach((star) => {
          if (star.glow) {
            star.glow.scale.set(star.radius * 7, star.radius * 7, 1);
            star.glow.material.opacity = 0.72;
          }
        });
    }
  }

  function toggleLocalBubble() {
    state.localBubbleMode = !state.localBubbleMode;
    if (state.localBubbleMode) {
      setRealScale(false);
      setMilkyWayVisible(scene, false);
      // Disable galaxy map when switching to Local Bubble
      state.galaxyMapMode = false;

      exitFly();
      // Position camera for Local Bubble view (Sun at origin, looking at nearby stars)
      CAM.tRadius = 200000; // Closer view for Local Bubble
      CAM.tTheta = 0.5;
      CAM.tPhi = 1.2;
      CAM.tPivot.set(0, 0, 0);
      CAM.followBody = null;
      camLabel('localbubble');
      hint(t('lb_hint'));
      if (ui.localBubbleBtn) ui.localBubbleBtn.textContent = t('galaxy_back');
      if (ui.galaxyGuide) ui.galaxyGuide.classList.remove('open');
      if (ui.minimapContainer) ui.minimapContainer.style.display = 'none';
      // Show Local Bubble connections and hide hyperlanes
      if (localBubbleGroup) localBubbleGroup.visible = true;
      if (hyperlaneGroup) hyperlaneGroup.visible = false;
      if (sectorGroup) sectorGroup.visible = false;
      // Le etichette vengono rimosse all'uscita: ricrearle a ogni ingresso,
      // altrimenti dalla seconda apertura non compaiono più.
      createLocalBubbleDistanceLabels(allBodies, ui);
      // Show stars with enhanced glow for graph visualization
      allBodies
        .filter((b) => b.type === 'star')
        .forEach((star) => {
          if (star.glow) {
            star.glow.scale.set(star.radius * 15, star.radius * 15, 1);
            star.glow.material.opacity = 0.85;
          }
          // Show distance labels
          if (star.distanceLabel) star.distanceLabel.style.opacity = '1';
        });
    } else {
      setMilkyWayVisible(scene, false);
      exitFly();
      resetOverview(CAM);
      camLabel('orbit');
      if (ui.localBubbleBtn) ui.localBubbleBtn.textContent = t('btn_local_bubble');
      // Hide Local Bubble connections
      if (localBubbleGroup) localBubbleGroup.visible = false;
      if (hyperlaneGroup) hyperlaneGroup.visible = true;
      if (sectorGroup) sectorGroup.visible = true;
      allBodies
        .filter((b) => b.type === 'star')
        .forEach((star) => {
          if (star.glow) {
            star.glow.scale.set(star.radius * 7, star.radius * 7, 1);
            star.glow.material.opacity = 0.72;
          }
          // Hide distance labels
          if (star.distanceLabel) star.distanceLabel.style.opacity = '0';
        });
      // Cleanup distance labels to prevent memory leak
      cleanupLocalBubbleLabels(allBodies);
    }
  }

  // Caricata alla prima apertura: è un renderer 3D a sé (~46 KiB).
  let galaxyModalPromise = null;
  async function openGalaxyModal() {
    try {
      galaxyModalPromise ??= import('../ui/galaxyModal.js').then(
        ({ GalaxyModal }) =>
          new GalaxyModal({
            onEnterSolarSystem: () => {
              exitFly();
              resetOverview(CAM);
              state.selectedBody = allBodies.find((b) => b.key === 'Sun') || null;
              if (state.galaxyMapMode) toggleGalaxyMap();
              hint(t('welcome_sun'));
            },
          })
      );
      (await galaxyModalPromise).open();
    } catch {
      galaxyModalPromise = null; // consente di riprovare
      toast.warning(t('toast_load_failed'));
    }
  }

  if (ui.galaxyMapBtn) ui.galaxyMapBtn.onclick = () => void openGalaxyModal();
  window.openGalaxyModal = () => void openGalaxyModal();

  /** Tiene le distanze della Bolla Locale sopra le rispettive stelle. */
  function updateLocalBubbleLabels() {
    if (!state.localBubbleMode) return;
    allBodies
      .filter((b) => b.type === 'star' && b.distanceLabel)
      .forEach((star) => {
        const label = star.distanceLabel;
        const pos = _labelProjVec.copy(star.pivot.position).project(camera);

        const x = (pos.x * 0.5 + 0.5) * window.innerWidth;
        const y = (pos.y * -0.5 + 0.5) * window.innerHeight;

        // Hide if behind camera
        if (pos.z > 1) {
          label.style.display = 'none';
        } else {
          label.style.display = 'block';
          label.style.left = `${x}px`;
          label.style.top = `${y}px`;
        }
      });
  }

  if (ui.localBubbleBtn) ui.localBubbleBtn.onclick = () => toggleLocalBubble();

  return { zoomToStar, toggleGalaxyMap, toggleLocalBubble, updateLocalBubbleLabels };
}
