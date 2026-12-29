/**
 * @file loadingScreen.js
 * @description Schermata di caricamento, guidata dal LoadingManager di Three.
 */

import * as THREE from 'three';
import { t } from '../i18n/index.js';

/** @param {() => void} onReady chiamata quando le texture sono pronte. */
export function createLoadingScreen(onReady) {
  const loadingScreen = document.getElementById('loadingScreen');
  const loadingBar = document.getElementById('loadingBar');
  const loadingText = document.getElementById('loadingText');
  const loadingPct = document.getElementById('loadingPct');

  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, loaded, total) => {
    const p = Math.round((loaded / total) * 100);
    if (loadingBar) loadingBar.style.width = p + '%';
    if (loadingPct) loadingPct.textContent = p + '%';
    if (loadingText) loadingText.textContent = `${t('load_textures')} (${p}%)`;
  };
  manager.onLoad = () => {
    if (loadingBar) loadingBar.style.width = '100%';
    if (loadingPct) loadingPct.textContent = '100%';
    if (loadingText) loadingText.textContent = t('load_ready');
    setTimeout(() => {
      if (loadingScreen) {
        loadingScreen.style.transition = 'opacity 0.8s ease';
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
        }, 850);
      }
      onReady();
    }, 300);
  };
  manager.onError = () => {
    if (loadingText) loadingText.textContent = t('load_alt');
  };

  return {
    manager,
    hide() {
      if (loadingScreen) loadingScreen.style.display = 'none';
    },
    /** Contesto grafico perso: copre la scena finché la pagina si ricarica. */
    showRestoring() {
      if (loadingScreen) {
        loadingScreen.style.display = 'flex';
        loadingScreen.style.opacity = '1';
      }
      if (loadingText) loadingText.textContent = t('load_restoring');
    },
  };
}
