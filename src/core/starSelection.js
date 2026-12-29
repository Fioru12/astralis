/**
 * @file starSelection.js
 * @description Selezione delle stelle con il mouse: clic per volarci, Ctrl+clic per sceglierne più di una.
 */

import * as THREE from 'three';
import { t } from '../i18n/index.js';

export function createStarSelection({ state, allBodies }) {
  const selectedStars = new Set();
  const pointer = new THREE.Vector2();

  function updateStarSelectionVisuals() {
    allBodies.forEach((body) => {
      if (body.type === 'star' && body.glow) {
        if (selectedStars.has(body.key)) {
          // Highlight selected stars with brighter glow
          body.glow.material.opacity = 1.0;
          body.glow.scale.set(body.radius * 25, body.radius * 25, 1);
        } else {
          // Normal glow for unselected stars
          body.glow.material.opacity = state.galaxyMapMode ? 0.9 : 0.72;
          body.glow.scale.set(
            body.radius * (state.galaxyMapMode ? 20 : 7),
            body.radius * (state.galaxyMapMode ? 20 : 7),
            1
          );
        }
      }
    });
  }

  function onPointerDown(e, { CAM, camera, raycaster, targets, hint, zoomToStar }) {
    if (CAM.pointerLocked) return;
    // Star zoom raycast (orbit mode only — controls.js handles drag & body clicks)
    pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(targets).filter((h) => h.object.userData.isStar);
    if (hits.length > 0 && hits[0].object.userData.starKey) {
      const starKey = hits[0].object.userData.starKey;

      // Multi-selection with Ctrl+Click
      if (e.ctrlKey || e.metaKey) {
        if (selectedStars.has(starKey)) {
          selectedStars.delete(starKey);
        } else {
          selectedStars.add(starKey);
        }
        updateStarSelectionVisuals();
        hint(t('sel_count', { n: selectedStars.size }));
      } else {
        // Single selection - clear multi-selection and zoom
        selectedStars.clear();
        zoomToStar(starKey);
      }
    }
  }

  return {
    onPointerDown,
    /** Annulla la selezione multipla; restituisce false se era già vuota. */
    clear() {
      if (selectedStars.size === 0) return false;
      selectedStars.clear();
      updateStarSelectionVisuals();
      return true;
    },
  };
}
