/**
 * @file galacticBeacon.js
 * @description Segnale rosso pulsante che indica il Sistema Solare nella mappa galattica.
 */

import * as THREE from 'three';

export function createGalacticBeacon() {
  const group = new THREE.Group();
  group.name = 'earthBeaconGroup';
  group.visible = false;

  const beaconCanvas = document.createElement('canvas');
  beaconCanvas.width = 128;
  beaconCanvas.height = 128;
  const bCtx = beaconCanvas.getContext('2d');
  if (bCtx) {
    const grad = bCtx.createRadialGradient(64, 64, 2, 64, 64, 60);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.2, '#ff1144');
    grad.addColorStop(0.5, 'rgba(255, 30, 70, 0.7)');
    grad.addColorStop(1, 'transparent');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(64, 64, 60, 0, Math.PI * 2);
    bCtx.fill();
  }
  const beaconTexture = new THREE.CanvasTexture(beaconCanvas);
  beaconTexture.colorSpace = THREE.SRGBColorSpace;
  const beaconSpriteMat = new THREE.SpriteMaterial({
    map: beaconTexture,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const earthBeaconSprite = new THREE.Sprite(beaconSpriteMat);
  earthBeaconSprite.scale.set(16000, 16000, 1);
  group.add(earthBeaconSprite);

  const beaconRingGeo = new THREE.RingGeometry(8000, 11000, 32);
  const beaconRingMat = new THREE.MeshBasicMaterial({
    color: 0xff2255,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
  });
  const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
  beaconRing.rotation.x = -Math.PI / 2;
  group.add(beaconRing);

  function update() {
    if (!group.visible) return;
    const pulse = 1 + Math.sin(performance.now() * 0.005) * 0.3;
    earthBeaconSprite.scale.set(16000 * pulse, 16000 * pulse, 1);
    beaconRing.scale.set(pulse, pulse, pulse);
  }

  return { group, update };
}
