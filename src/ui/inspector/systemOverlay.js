/**
 * @file systemOverlay.js
 * @description Disegno 2D dell'ispettore di sistemi: stella, zona abitabile, pianeti.
 */

import { t } from '../../i18n/index.js';
import { L, withOverlayFrame } from './modalKit.js';

function drawStar(ctx, { cx, cy, scale, compact }, time, system) {
  const pulse = 1 + Math.sin(time * 0.005) * 0.22;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.beginPath();
  ctx.arc(0, 0, 42 * scale * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `${system.color}33`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 24 * scale * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `${system.color}aa`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 10 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();

  if (compact) return; // il nome è già nel titolo

  // Central Star Text Label
  ctx.font = 'bold 13px "Space Grotesk", sans-serif';
  ctx.fillStyle = system.color;
  ctx.shadowColor = 'rgba(0,0,0,0.95)';
  ctx.shadowBlur = 8;
  ctx.fillText(`${system.name} (${L(system.starType)})`, cx + 28, cy + 5);
  ctx.shadowBlur = 0;
}

function drawHabitableZone(ctx, { cx, cy, scale, compact }, hz) {
  const hzInner = hz.inner * scale;
  const hzOuter = hz.outer * scale;
  const hzMid = (hzInner + hzOuter) / 2;
  const hzWidth = hzOuter - hzInner;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, hzMid, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
  ctx.lineWidth = hzWidth;
  ctx.stroke();

  // Inner & Outer Borders
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);

  ctx.beginPath();
  ctx.arc(cx, cy, hzInner, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, hzOuter, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.restore();

  if (compact) return; // resta il pulsante in alto a dire cos'è la fascia verde

  // HZ Badge Label
  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#10b981';
  ctx.fillText(t('sys_hz_canvas'), cx + hzInner + 10, cy - 10);
}

function drawExoplanet(ctx, layout, { exo, idx, exoCount, rotationAngle, isHovered }) {
  const { cx, cy, planetScale, compact } = layout;
  const orbitR = exo.dist * layout.scale;
  const r = exo.r * planetScale;
  const orbitSpeed = 0.0003 + (exoCount - idx) * 0.0002;
  const angle = idx * ((Math.PI * 2) / exoCount) + rotationAngle * orbitSpeed * 1200;

  exo.screenX = cx + Math.cos(angle) * orbitR;
  exo.screenY = cy + Math.sin(angle) * orbitR;

  // Orbit Line
  ctx.beginPath();
  ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
  ctx.strokeStyle = exo.habitable ? 'rgba(16, 185, 129, 0.35)' : `${exo.color}22`;
  ctx.lineWidth = exo.habitable ? 1.5 : 1;
  ctx.setLineDash(exo.habitable ? [] : [4, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  const scale = isHovered ? 1.4 : 1.0;

  // Draw Exoplanet Body & Glow
  ctx.save();
  ctx.translate(exo.screenX, exo.screenY);

  ctx.beginPath();
  ctx.arc(0, 0, (r + 6) * scale, 0, Math.PI * 2);
  ctx.fillStyle = `${exo.color}33`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, r * scale, 0, Math.PI * 2);
  ctx.fillStyle = exo.color;
  ctx.fill();

  // Atmosphere / Specular Highlight
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fill();

  if (isHovered) {
    ctx.beginPath();
    ctx.arc(0, 0, (r + 14) * scale, 0, Math.PI * 2);
    ctx.strokeStyle = exo.color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();

  // Label
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = exo.color;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
  ctx.shadowBlur = 8;
  ctx.fillText(
    `${compact ? exo.name.split(' ').pop() : exo.name} ${exo.habitable ? '🌿' : ''}`,
    exo.screenX + r + 6,
    exo.screenY + 4
  );
  ctx.shadowBlur = 0;
}

/** Disegna un fotogramma e annota in ogni pianeta `screenX`/`screenY` per il puntatore. */
export function drawSystemOverlay(
  ctx,
  canvas,
  { layout, system, rotationAngle, showHabitableZone, hoveredExo }
) {
  withOverlayFrame(ctx, canvas, ({ time }) => {
    drawStar(ctx, layout, time, system);
    if (showHabitableZone) drawHabitableZone(ctx, layout, system.habitableZone);
    const exoCount = system.exoplanets.length;
    system.exoplanets.forEach((exo, idx) =>
      drawExoplanet(ctx, layout, {
        exo,
        idx,
        exoCount,
        rotationAngle,
        isHovered: hoveredExo === exo,
      })
    );
  });
}
