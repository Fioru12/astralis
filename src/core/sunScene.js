/**
 * @file sunScene.js
 * @description Sole, corona, bagliori e luci della scena.
 */

import * as THREE from 'three';
import { SUN_R } from '../utils/constants.js';
import { makeCanvasSprite } from '../utils/helpers.js';
import { createAdvancedSun, createSunCorona, updateSunShader } from './sunShader.js';

export function createSunScene(scene, manager) {
  // Keep the dark side of planets genuinely dark; the Sun remains the dominant key light.
  scene.add(new THREE.HemisphereLight(0x6b84b8, 0x050507, 0.22));
  const light = new THREE.PointLight(0xfff4e0, 8.0, 0);
  light.castShadow = true;
  light.shadow.mapSize.width = 2048;
  light.shadow.mapSize.height = 2048;
  light.shadow.camera.near = 1;
  light.shadow.camera.far = 8000;
  light.shadow.bias = -0.001;
  scene.add(light);

  // A subtle camera-side fill keeps the selected body's night side readable.
  // It stays far weaker than the Sun and fades almost completely in free flight,
  // preserving terminators and the sense of depth without showing a black disc.
  const inspectionFill = new THREE.DirectionalLight(0xfff1dc, 0.05);
  inspectionFill.target.name = 'inspectionFillTarget';
  scene.add(inspectionFill, inspectionFill.target);

  const sun = createAdvancedSun(SUN_R, './assets/textures/optimized/2k_sun.webp', manager);
  const pivot = new THREE.Group();
  pivot.name = 'sunPivot';
  sun.userData.bodyKey = 'Sun';
  pivot.add(sun);
  scene.add(pivot);

  // Corona solare
  const sunCorona = createSunCorona(SUN_R * 0.98, SUN_R * 3.1); // dal bordo: niente fascia scura tra disco e corona
  scene.add(sunCorona);

  const glows = [];
  [
    { iR: 8, cIn: 'rgba(255,200,50,0.72)', cOut: 'rgba(255,120,0,0.24)', sc: SUN_R * 4.5 },
    { iR: 2, cIn: 'rgba(255,240,100,0.34)', cOut: 'rgba(255,160,0,0.07)', sc: SUN_R * 9 },
    { iR: 0, cIn: 'rgba(255,180,30,0.11)', cOut: 'rgba(255,80,0,0)', sc: SUN_R * 16 },
  ].forEach(({ iR, cIn, cOut, sc }) => {
    const sp = makeCanvasSprite(
      (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, iR, s / 2, s / 2, 128);
        g.addColorStop(0, cIn);
        g.addColorStop(0.45, cOut);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      },
      256,
      sc
    );
    scene.add(sp);
    glows.push(sp);
    sp._baseOpacity = sp.material.opacity;
    sp._baseScale = sc;
  });

  function updateInspectionLight(camera, selectedBody, fallbackTarget, dt) {
    inspectionFill.position.copy(camera.position);
    inspectionFill.target.position.copy(selectedBody?.pivot?.position || fallbackTarget);
    inspectionFill.intensity = THREE.MathUtils.lerp(
      inspectionFill.intensity,
      selectedBody && selectedBody.key !== 'Sun' ? 1.8 : 0.05,
      Math.min(1, dt * 5)
    );
  }

  function update(camera, realScale) {
    sun.rotation.y += 0.0006;
    // ═══ Advanced sun shader update ═══
    updateSunShader(sun, sunCorona);
    const sunDistance = camera.position.distanceTo(pivot.position);
    const sunR = SUN_R * realScale.sunScale;
    const farFromSun = THREE.MathUtils.smoothstep(sunDistance, sunR * 4, sunR * 16);
    sunCorona.scale.setScalar(realScale.sunScale);
    if (sun.userData.material?.uniforms?.intensity) {
      sun.userData.material.uniforms.intensity.value = THREE.MathUtils.lerp(0.68, 1.1, farFromSun);
    }

    sunCorona.quaternion.copy(camera.quaternion);
    sunCorona.userData.material.uniforms.intensity.value = THREE.MathUtils.lerp(
      0.18,
      0.72,
      farFromSun
    );
    glows.forEach((child) => {
      child.quaternion.copy(camera.quaternion);
      // In scala reale il Sole da lontano è meno di un pixel: resta un punto luminoso.
      child.scale.setScalar(
        Math.max(
          child._baseScale * realScale.sunScale,
          realScale.t * sunDistance * 0.00035 * child._baseScale
        )
      );
      child.material.opacity = child._baseOpacity * THREE.MathUtils.lerp(0.16, 1, farFromSun);
    });
  }

  return { sun, pivot, light, updateInspectionLight, update };
}
