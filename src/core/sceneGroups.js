/**
 * @file sceneGroups.js
 * @description Contenitori della scena, uno per tipo di oggetto, da mostrare o nascondere insieme.
 */

import * as THREE from 'three';
import { createGalacticBeacon } from './galacticBeacon.js';
import { createNavGrid } from './navGrid.js';
import { create3DSpiralGalaxy } from './spiralGalaxy.js';

export function createSceneGroups(scene) {
  const pGroup = new THREE.Group();
  scene.add(pGroup);
  const oGroup = new THREE.Group();
  scene.add(oGroup);
  const navGrid = createNavGrid();
  scene.add(navGrid);
  const cGroup = new THREE.Group();
  scene.add(cGroup);
  const aGroup = new THREE.Group();
  scene.add(aGroup);
  const hyperlaneGroup = new THREE.Group();
  hyperlaneGroup.name = 'hyperlanes';
  scene.add(hyperlaneGroup);
  const sectorGroup = new THREE.Group();
  sectorGroup.name = 'sectors';
  scene.add(sectorGroup);
  sectorGroup.visible = false; // Hidden by default, only visible in galactic map mode
  const localBubbleGroup = new THREE.Group();
  localBubbleGroup.name = 'localBubble';
  scene.add(localBubbleGroup);

  // ═══ 3D Spiral Galaxy (Milky Way) ═══
  const spiralGalaxy = create3DSpiralGalaxy();
  scene.add(spiralGalaxy);

  const earthBeacon = createGalacticBeacon();
  scene.add(earthBeacon.group);

  return {
    pGroup,
    oGroup,
    navGrid,
    cGroup,
    aGroup,
    hyperlaneGroup,
    sectorGroup,
    localBubbleGroup,
    spiralGalaxy,
    earthBeacon,
  };
}
