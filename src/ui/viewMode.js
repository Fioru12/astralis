/**
 * @file viewMode.js
 * @description Modi di vista: esplora, cinema, scienza.
 */

import { t } from '../i18n/index.js';

export function createViewMode({ ui, camera, renderer, bloomPass, outlinePass, hint }) {
  return function applyViewMode(mode) {
    const cinematic = mode === 'cinema';
    const scientific = mode === 'science';
    if (ui.orbits) ui.orbits.checked = !cinematic;
    if (ui.labels) ui.labels.checked = !cinematic;
    if (ui.labelsLayer) ui.labelsLayer.style.display = cinematic ? 'none' : 'block';
    bloomPass.strength = cinematic ? 1.45 : scientific ? 0.7 : 1.2;
    outlinePass.enabled = !cinematic;
    renderer.toneMappingExposure = cinematic ? 0.88 : 1.0;
    [ui.viewExplore, ui.viewCinema, ui.viewScience].forEach((button) =>
      button?.classList.remove('active')
    );
    const activeButton = {
      explore: ui.viewExplore,
      cinema: ui.viewCinema,
      science: ui.viewScience,
    }[mode];
    activeButton?.classList.add('active');
    camera.fov = cinematic ? 48 : 55;
    camera.updateProjectionMatrix();
    hint(
      cinematic
        ? t('view_hint_cinema')
        : scientific
          ? t('view_hint_science')
          : t('view_hint_explore')
    );
  };
}
