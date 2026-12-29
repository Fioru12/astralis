import * as THREE from 'three';
import { getBodyLabel } from '../data/celestialData.js';

import { SUN_OCC_R } from '../utils/constants.js';

/**
 * Ri-applica la lingua corrente alle etichette 3D già create.
 * Le label con icona usano `dataset.iconPrefix` impostato in creazione.
 */
export function refreshLabelLanguage(allBodies, lang) {
  for (const b of allBodies || []) {
    if (!b?.labelEl) continue;
    const prefix = b.labelEl.dataset?.iconPrefix || '';
    b.labelEl.textContent = prefix + getBodyLabel(b, lang);
  }
}

const proj = new THREE.Vector3();
const worldPos = new THREE.Vector3();

function isOccluded(wp, camera, sunScale) {
  const C = camera.position.clone(),
    v = wp.clone().sub(C);
  const vv = v.dot(v);
  if (vv < 1e-12) return false;
  const t = -C.dot(v) / vv;
  if (t <= 0 || t >= 1) return false;
  return C.clone().add(v.multiplyScalar(t)).length() < SUN_OCC_R * sunScale;
}

export function updateLabels(allBodies, camera, ui, selectedBody, sunScale = 1) {
  const show = ui.labels ? ui.labels.checked : true;
  if (ui.labelsLayer) ui.labelsLayer.style.display = show ? 'block' : 'none';
  if (!show) return;

  const occupied = [];
  const closeSunFocus =
    selectedBody?.key === 'Sun' &&
    camera.position.distanceTo(selectedBody.pivot.position) < 260 * sunScale;
  allBodies.forEach((b) => {
    if (!b.labelEl || !b.pivot) return;
    if (b.hiddenByScale || (closeSunFocus && b.key !== 'Sun')) {
      b.labelEl.style.display = 'none';
      return;
    }
    // Posizione nel mondo: il pivot degli esopianeti è relativo alla loro stella.
    if (b.pivot.getWorldPosition) b.pivot.getWorldPosition(worldPos);
    else worldPos.copy(b.pivot.position);
    proj.copy(worldPos).project(camera);
    const inV = proj.z < 1 && proj.z > -1 && Math.abs(proj.x) < 1 && Math.abs(proj.y) < 1;
    const occ = isOccluded(worldPos.clone(), camera, sunScale);
    const distance = camera.position.distanceTo(worldPos);
    const isMajor = ['planet', 'dwarf', 'star'].includes(b.type);
    const isSelected = selectedBody?.key === b.key;
    const hasDetailPriority = isMajor || isSelected || distance < Math.max(500, b.visualR * 120);
    const x = (proj.x * 0.5 + 0.5) * innerWidth;
    const y = (-0.5 * proj.y + 0.5) * innerHeight - 20;
    const collides =
      !isSelected && occupied.some((box) => Math.abs(box.x - x) < 72 && Math.abs(box.y - y) < 24);
    const visible = inV && !occ && hasDetailPriority && !collides;
    b.labelEl.style.display = visible ? 'block' : 'none';
    if (visible) {
      b.labelEl.style.left = x + 'px';
      b.labelEl.style.top = y + 'px';
      b.labelEl.classList.toggle('label-selected', selectedBody?.key === b.key);
      occupied.push({ x, y });
    }
  });
}
