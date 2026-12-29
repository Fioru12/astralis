/**
 * @file updateBodies.js
 * @description Aggiorna a ogni fotogramma posizione, rotazione, bagliori e shader dei corpi.
 */

import * as THREE from 'three';
import { glowProximityFactor } from '../utils/helpers.js';

export function updateBodies(allBodies, { T, dt, camera, realScale, hovered, selected }) {
  allBodies.forEach((b) => {
    if (b.type === 'comet' || !b.pivot) return;
    // Gli esopianeti hanno pivot relativo alla stella (posizionato da updatePos).
    const pos = b.getPos && b.type !== 'exoplanet' ? b.getPos(T) : null;
    if (pos) b.pivot.position.copy(pos);
    if (b.mesh) b.mesh.rotation.y += 0.002 * dt * 60;
    if (b.glow?.quaternion) b.glow.quaternion.copy(camera.quaternion);
    if (b.atmosphereMesh?.quaternion) b.atmosphereMesh.quaternion.copy(camera.quaternion);
    const isH = hovered?.key === b.key || selected?.key === b.key;
    if (b.glow?.material) {
      // Il bagliore serve a vedere i corpi da lontano: da vicino coprirebbe
      // superficie e anelli, quindi sfuma sotto ~40 raggi di distanza.
      const k = b.scaleK ?? 1;
      const camDist = camera.position.distanceTo(b.pivot.position);
      const near = b.type === 'star' ? 1 : glowProximityFactor(camDist, b.radius * k);
      let sc = b.radius * (isH ? 7 : 5.5);
      let opacity = isH ? 0.9 : 0.42;
      if (realScale.t > 0 && b.scaleK) {
        // In scala reale fa da segnaposto: dimensione costante sullo schermo.
        // Per le lune solo da vicino, altrimenti si sovrappone al pianeta.
        const marker = b.type === 'moon' && camDist > b.dist * 25 ? 0 : 0.016 * camDist;
        sc = Math.max(sc, (marker * realScale.t) / k);
        opacity = 0.9;
      }
      b.glow.material.opacity = opacity * near;
      b.glow.scale.set(sc, sc, 1);
    }
    if (b.key === 'Earth' && b.mesh?.material?.uniforms) {
      b.mesh.material.uniforms.time.value = performance.now();
      const sunBody = allBodies.find((s) => s.key === 'Sun');
      if (sunBody) {
        const dir = new THREE.Vector3()
          .copy(sunBody.pivot.position)
          .sub(b.pivot.position)
          .normalize();
        b.mesh.material.uniforms.sunDirection.value.copy(dir);
      }
    }
    if (b.type === 'star' && b.mesh?.material?.uniforms)
      b.mesh.material.uniforms.time.value = performance.now();
    if (b.type === 'exoplanet') {
      if (b.mesh?.material?.uniforms) b.mesh.material.uniforms.time.value = performance.now();
      if (typeof b.updatePos === 'function') b.updatePos();
    }
  });
}
