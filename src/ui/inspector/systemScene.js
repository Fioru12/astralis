/**
 * @file systemScene.js
 * @description Oggetti Three.js dell'ispettore di sistemi: stella e corona.
 */

import * as THREE from 'three';

export function createStar(color) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(26, 32, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color) })
  );
}

export function createCorona(color) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(36, 32, 32),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.35,
      side: THREE.BackSide,
    })
  );
}
