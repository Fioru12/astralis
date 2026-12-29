/**
 * @file scaleMode.js
 * @description Passaggio fra scala didattica e reale, con il riquadro dei confronti.
 */

import { getBodyLabel } from '../data/celestialData.js';
import { getLang, t } from '../i18n/index.js';
import { RealScale, scaleFacts } from './realScale.js';

export function createScaleMode({
  state,
  camera,
  CAM,
  allBodies,
  zoomToBody,
  enterFollow,
  selectBody,
  toggleGalaxyMap,
  toggleLocalBubble,
  setSunShadow,
}) {
  let focused = null;
  let nearDidactic = 0.1;
  const realScale = new RealScale({
    allBodies,
    onChange: (active) => {
      CAM.minRadius = active ? 1e-5 : 50;
      CAM.minFocus = active ? 0 : 26;
      CAM.minFollow = active ? 0 : 40;
      CAM.trackBody = null;
      if (active) nearDidactic = camera.near;
      camera.near = active ? 1e-6 : nearDidactic;
      camera.updateProjectionMatrix();
      // La mappa d'ombra non può risolvere corpi così piccoli: darebbe solo artefatti.
      setSunShadow(!active);
      Object.entries({ scaleDidactic: !active, scaleReal: active }).forEach(([id, on]) => {
        const button = document.getElementById(id);
        button?.classList.toggle('active', on);
        button?.setAttribute('aria-pressed', String(on));
      });
      updateScaleBadge(focused);
      if (focused && CAM.mode === 'orbit') zoomToBody(focused);
      else if (focused && CAM.mode === 'follow') enterFollow(focused);
    },
  });

  function setRealScale(active) {
    if (active && state.galaxyMapMode) toggleGalaxyMap();
    if (active && state.localBubbleMode) toggleLocalBubble();
    if (active && state.selectedBody && !realScale.supports(state.selectedBody)) {
      selectBody(null);
      CAM.tRadius = 900;
      CAM.tPivot.set(0, 0, 0);
    }
    // Rivola sul corpo solo se era inquadrato: dalla vista generale si resta lì.
    const pos = state.selectedBody?.pivot?.position;
    focused =
      pos && (CAM.mode === 'follow' || CAM.tPivot.distanceTo(pos) < state.selectedBody.visualR * 20)
        ? state.selectedBody
        : null;
    const instant = document.documentElement.getAttribute('data-reduce-motion') === '1';
    realScale.set(active, { instant });
  }

  function updateScaleBadge(body = state.selectedBody) {
    const badge = document.getElementById('scaleBadge');
    const fact = document.getElementById('scaleFact');
    if (!badge || !fact) return;
    badge.hidden = !realScale.active;
    const data = scaleFacts(body);
    if (!data) {
      fact.textContent = t('scale_fact_intro');
      return;
    }
    const num = (v) =>
      v.toLocaleString(getLang() === 'it' ? 'it-IT' : 'en-US', {
        maximumFractionDigits: v < 0.1 ? 3 : v < 10 ? 2 : 0,
      });
    const key =
      body.key === 'Sun'
        ? 'scale_fact_sun'
        : body.key === 'Earth'
          ? 'scale_fact_earth'
          : !data.orbitInDiameters
            ? 'scale_fact_other'
            : body.type === 'moon'
              ? 'scale_fact_moon'
              : 'scale_fact_planet';
    fact.textContent = t(key, {
      name: getBodyLabel(body, getLang()),
      km: num(data.diameterKm),
      earths: num(data.earths),
      n: num(data.orbitInDiameters ?? 0),
    });
  }

  return { realScale, setRealScale, updateScaleBadge };
}
