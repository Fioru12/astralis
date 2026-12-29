/**
 * @file sunBody.js
 * @description Voce del Sole nell'elenco dei corpi, con la sua etichetta.
 */

import * as THREE from 'three';
import { SUN_R } from '../utils/constants.js';

export function createSunBody({ sunScene, labelsLayer, selectBody }) {
  let sunLabel = null;
  if (labelsLayer) {
    sunLabel = document.createElement('div');
    sunLabel.className = 'label';
    sunLabel.textContent = '☀ Sole';
    sunLabel.dataset.iconPrefix = '☀ ';
    sunLabel.style.pointerEvents = 'auto';
    sunLabel.style.cursor = 'pointer';
    sunLabel.addEventListener('click', () => selectBody(body));
    labelsLayer.appendChild(sunLabel);
  }
  const body = {
    key: 'Sun',
    label: 'Sole',
    labelEn: 'Sun',
    icon: '☀',
    type: 'star',
    color: 0xffcc55,
    radius: SUN_R,
    visualR: SUN_R,
    pivot: sunScene.pivot,
    mesh: sunScene.sun,
    labelEl: sunLabel,
    distAU: 0,
    period: null,
    moons: 8,
    desc: 'La stella al centro del Sistema Solare. Contiene oltre il 99,8% della massa dell’intero sistema.',
    descEn:
      'The star at the center of the Solar System. It holds over 99.8% of the entire system’s mass.',
    getPos: () => new THREE.Vector3(0, 0, 0),
  };

  return body;
}
