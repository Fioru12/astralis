/**
 * @file orthoStage.js
 * @description Scena Three.js piatta (1 unità = 1 pixel) a tutta finestra,
 * con ridimensionamento e pulizia della memoria video.
 */

import * as THREE from 'three';

function disposeObject(obj) {
  obj.geometry?.dispose();
  obj.material?.dispose();
}

export class OrthoStage {
  constructor() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(w / -2, w / 2, h / 2, h / -2, 1, 1000);
    this.camera.position.z = 10;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this._fitRenderer(w, h);
  }

  _fitRenderer(w, h) {
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.left = w / -2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = h / -2;
    this.camera.updateProjectionMatrix();
    this._fitRenderer(w, h);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /** Svuota la scena liberando geometrie e materiali. */
  clear() {
    for (const obj of [...this.scene.children]) {
      disposeObject(obj);
      this.scene.remove(obj);
    }
  }

  dispose() {
    this.clear();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
