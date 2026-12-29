/**
 * @file sceneDetail.js
 * @description Qualità grafica e oggetti da mostrare in base a distanza e vista.
 */

import { getGraphicsPreset } from './graphicsPresets.js';

export function createSceneDetail({
  state,
  scene,
  camera,
  renderer,
  composer,
  bloomPass,
  outlinePass,
  ui,
  CAM,
  allBodies,
  sunPivot,
  realScale,
  mainBelt,
  kuiperBelt,
  cometGroup,
  asteroidGroup,
  hyperlaneGroup,
  sectorGroup,
}) {
  function applyGraphicsQuality(quality) {
    const preset = getGraphicsPreset(quality, devicePixelRatio);
    state.graphicsQuality = preset.quality;
    renderer.setPixelRatio(preset.pixelRatio);
    composer.setPixelRatio?.(preset.pixelRatio);
    renderer.shadowMap.enabled = preset.shadows;
    bloomPass.enabled = preset.bloom > 0;
    bloomPass.strength = preset.bloom;
    outlinePass.enabled = preset.outline;
    if (scene.userData.belt?.geo)
      scene.userData.belt.geo.setDrawRange(0, preset.dust ? scene.userData.belt.N : 0);
    if (scene.userData.kuiper?.geo)
      scene.userData.kuiper.geo.setDrawRange(0, preset.dust ? scene.userData.kuiper.N : 0);
    const oort = scene.getObjectByName('oortCloud');
    if (oort) oort.visible = preset.oort;
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
  }

  function updateSceneDetailVisibility() {
    // Wide-scale belts are useful for orientation, but visually overpower a
    // planet close-up. Restore them automatically as soon as the camera pulls back.
    const closeFocus =
      !!state.selectedBody && CAM.radius < 160 && !state.galaxyMapMode && !state.localBubbleMode;
    const quality = state.graphicsQuality;
    const showBelts = !closeFocus && quality !== 'low';
    const selectedIsComet = state.selectedBody?.type === 'comet';
    const selectedIsAsteroid = state.selectedBody?.type === 'asteroid';
    const closeSunFocus =
      state.selectedBody?.key === 'Sun' &&
      camera.position.distanceTo(sunPivot.position) < 260 * realScale.sunScale;
    allBodies.forEach((body) => {
      if (body.pivot)
        body.pivot.visible = !body.hiddenByScale && (!closeSunFocus || body.key === 'Sun');
    });
    // Le rocce delle fasce sono enormi rispetto al vero: via in scala reale.
    if (mainBelt) mainBelt.visible = showBelts && !realScale.active;
    if (kuiperBelt) kuiperBelt.visible = showBelts && !realScale.active;
    if (!state.localBubbleMode) {
      // Rotte e settori tra le stelle: dentro il Sistema Solare sembravano orbite
      // e tingevano di blu lo sfondo, quindi solo nella mappa o da molto lontano.
      const interstellar = state.galaxyMapMode || CAM.radius > 5000;
      hyperlaneGroup.visible = interstellar && (ui.showHyperlanes?.checked ?? true);
      sectorGroup.visible = interstellar && (ui.showSectors?.checked ?? true);
    }
    // Small moving objects are useful in the overview, but at planet scale
    // they can pass directly in front of the camera and read as large squares.
    // Keep the relevant collection visible when the user is actually exploring it.
    cometGroup.visible = !realScale.active && (!closeFocus || selectedIsComet);
    asteroidGroup.visible = !closeFocus || selectedIsAsteroid;
    const mainDust = scene.getObjectByName('mainDustBelt');
    const kuiperDust = scene.getObjectByName('kuiperDustBelt');
    const oort = scene.getObjectByName('oortCloud');
    const showDust = !closeFocus && quality !== 'low' && !realScale.active;
    if (mainDust) mainDust.visible = showDust;
    if (kuiperDust) kuiperDust.visible = showDust;
    if (oort) oort.visible = !closeFocus && quality === 'high';
    if (closeFocus) {
      allBodies.forEach((body) => {
        if ((body.type === 'comet' || body.type === 'asteroid') && body.labelEl) {
          body.labelEl.style.display = body === state.selectedBody ? 'block' : 'none';
        }
      });
    }
  }

  return { applyGraphicsQuality, updateSceneDetailVisibility };
}
