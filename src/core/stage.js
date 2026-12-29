/**
 * @file stage.js
 * @description Scena, camera e renderer principali, con lo sfondo della Via Lattea.
 */

import * as THREE from 'three';
import { generateProceduralMilkyWay } from '../utils/proceduralTextures.js';
import { textureLoader as TL } from '../utils/textureLoader.js';

export function createStage({ onContextLost }) {
  const scene = new THREE.Scene();
  // Fix: aumenta far plane per vedere stelle lontane (Kepler-452 è a ~88M unità)
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200000000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoftShadowMap rimosso in three r18x
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0; // neutra: OutputPass ora converte correttamente in sRGB
  document.body.appendChild(renderer.domElement);

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    onContextLost();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    // Recreate GPU-backed textures and post-processing safely after a context loss.
    window.location.reload();
  });

  const mwTex = TL.load(
    './assets/textures/optimized/8k_stars_milky_way.webp',
    generateProceduralMilkyWay
  );
  mwTex.mapping = THREE.EquirectangularReflectionMapping;
  mwTex.minFilter = THREE.LinearFilter;
  mwTex.magFilter = THREE.LinearFilter;
  mwTex.generateMipmaps = false;
  scene.background = mwTex;
  // Texture molto scura: con i colori convertiti correttamente sarebbe quasi invisibile.
  scene.backgroundIntensity = 8;

  return { scene, camera, renderer };
}
