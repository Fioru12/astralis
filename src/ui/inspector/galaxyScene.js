/**
 * @file galaxyScene.js
 * @description Oggetti Three.js della mappa galattica.
 */

import * as THREE from 'three';
import { GALAXY_SIZE } from './galaxyOverlay.js';

export function createGalaxyPlane(w, h) {
  const size = Math.min(w, h) * GALAXY_SIZE;
  return new THREE.PlaneGeometry(size, size);
}

/** Disco della galassia, sfumato verso i bordi per fondersi con lo sfondo. */
export function createGalaxyMesh(texture, w, h) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      tGalaxy: { value: texture },
    },
    vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
    fragmentShader: `
        uniform sampler2D tGalaxy;
        varying vec2 vUv;
        void main() {
          vec4 texColor = texture2D(tGalaxy, vUv);
          float dist = length(vUv - vec2(0.5));
          
          // Smooth radial fade out towards edges (starts fading at 0.32, fully transparent at 0.485)
          float alpha = 1.0 - smoothstep(0.32, 0.485, dist);
          
          gl_FragColor = vec4(texColor.rgb, texColor.a * alpha);
        }
      `,
    transparent: true,
    depthWrite: false,
  });
  return new THREE.Mesh(createGalaxyPlane(w, h), material);
}

/** Stelle casuali dietro la galassia. */
export function createBackgroundStars(w, h) {
  const starCount = 600;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * w * 1.5;
    positions[i * 3 + 1] = (Math.random() - 0.5) * h * 1.5;
    positions[i * 3 + 2] = -5; // Behind galaxy plane

    const col =
      Math.random() < 0.7
        ? [1, 1, 1]
        : Math.random() < 0.85
          ? [0.65, 0.55, 0.98]
          : [0.35, 0.76, 0.81];
    colors[i * 3] = col[0];
    colors[i * 3 + 1] = col[1];
    colors[i * 3 + 2] = col[2];
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 2.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
  });
  return new THREE.Points(geometry, material);
}
