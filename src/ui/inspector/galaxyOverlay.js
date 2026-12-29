/**
 * @file galaxyOverlay.js
 * @description Disegno 2D della mappa galattica: segnali di Sagittarius A e del
 * Sistema Solare, galassie satellite.
 */

import { t } from '../../i18n/index.js';
import { placeLabel, textBox } from './labelPlacement.js';
import { L, withOverlayFrame } from './modalKit.js';

const BEACON_FONT = 'bold 13px sans-serif';
const SATELLITE_FONT = 'bold 12px "Space Grotesk", sans-serif';
const SATELLITE_NOTE_FONT = '500 10px sans-serif';

const satelliteNote = (sat) => `${t('gal_cluster_label')} (${L(sat.dist)})`;

const satelliteName = (sat, compact) => L(compact ? sat.shortName : sat.name);

function textWidth(ctx, font, text) {
  ctx.font = font;
  return ctx.measureText(text).width;
}

const clusterBox = ({ screenX: x, screenY: y }) => ({
  left: x - 36,
  top: y - 36,
  right: x + 36,
  bottom: y + 36,
});

/** Assegna a ogni satellite la posizione della scritta (due righe), evitando `obstacles`. */
function placeSatelliteLabels(ctx, satellites, obstacles, { bounds, compact }) {
  const placed = [];
  for (const sat of satellites) {
    const width = Math.max(
      textWidth(ctx, SATELLITE_FONT, satelliteName(sat, compact)),
      compact ? 0 : textWidth(ctx, SATELLITE_NOTE_FONT, satelliteNote(sat))
    );
    const others = satellites.filter((s) => s !== sat).map(clusterBox);
    sat.labelAt = placeLabel(
      { x: sat.screenX, y: sat.screenY },
      width,
      [...obstacles, ...others, ...placed],
      { gapX: 32, gapY: 42, below: compact ? 0 : 14, bounds }
    );
    placed.push(sat.labelAt.box);
  }
  return placed;
}

/** Spazio del segnale con l'alone alla massima ampiezza. */
const beaconBox = ({ x, y }, size) => ({
  left: x - 26 * size,
  top: y - 26 * size,
  right: x + 26 * size,
  bottom: y + 26 * size,
});

function drawBeacon(ctx, { x, y }, pulse, rgb, labelColor, label, labelAt) {
  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${rgb}, 0.38)`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 11 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${rgb}, 0.88)`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();

  // Fondino scuro: sopra i bracci luminosi il solo testo si perde
  const box = textBox(labelAt.x, labelAt.y, textWidth(ctx, BEACON_FONT, label));
  ctx.beginPath();
  ctx.roundRect(box.left, box.top, box.right - box.left, box.bottom - box.top, 6);
  ctx.fillStyle = 'rgba(4, 8, 18, 0.72)';
  ctx.fill();

  ctx.fillStyle = labelColor;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
  ctx.shadowBlur = 8;
  ctx.fillText(label, labelAt.x, labelAt.y);
  ctx.shadowBlur = 0;
}

function drawOrbit(ctx, { cx, cy }, sat, satDist) {
  ctx.beginPath();
  ctx.arc(cx, cy, satDist, 0, Math.PI * 2);
  ctx.strokeStyle = `${sat.color}28`;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawNebula(ctx, sat, { cosR, sinR, satScale }) {
  sat.nebulaBlobs.forEach((blob) => {
    const bWorldX = blob.dx * satScale * cosR - blob.dy * satScale * sinR;
    const bWorldY = blob.dx * satScale * sinR + blob.dy * satScale * cosR;
    const bSx = sat.screenX + bWorldX;
    const bSy = sat.screenY - bWorldY;
    const bRad = blob.r * satScale;

    const grad = ctx.createRadialGradient(bSx, bSy, 0, bSx, bSy, bRad);
    grad.addColorStop(0, blob.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bSx, bSy, bRad, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawGlobularClusters(ctx, sat, { cosR, sinR, satScale }) {
  sat.globularClusters?.forEach((gc) => {
    const gcWorldX = gc.dx * satScale * cosR - gc.dy * satScale * sinR;
    const gcWorldY = gc.dx * satScale * sinR + gc.dy * satScale * cosR;
    const gcSx = sat.screenX + gcWorldX;
    const gcSy = sat.screenY - gcWorldY;

    const gcGrad = ctx.createRadialGradient(gcSx, gcSy, 0, gcSx, gcSy, 6 * satScale);
    gcGrad.addColorStop(0, '#ffffff');
    gcGrad.addColorStop(0.4, sat.color);
    gcGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gcGrad;
    ctx.beginPath();
    ctx.arc(gcSx, gcSy, 6 * satScale, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawStars(ctx, sat, { cosR, sinR, satScale, time }) {
  sat.starField.forEach((star) => {
    const stWorldX = star.dx * satScale * cosR - star.dy * satScale * sinR;
    const stWorldY = star.dx * satScale * sinR + star.dy * satScale * cosR;
    const stSx = sat.screenX + stWorldX;
    const stSy = sat.screenY - stWorldY;

    const tw = 0.7 + 0.3 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
    const alpha = star.alpha * tw;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = star.color;

    ctx.beginPath();
    ctx.arc(stSx, stSy, star.size * satScale, 0, Math.PI * 2);
    ctx.fill();

    // Cross diffraction spikes on bright stars
    if (star.size >= 2.0) {
      ctx.strokeStyle = star.color;
      ctx.lineWidth = 0.7 * satScale;
      ctx.beginPath();
      ctx.moveTo(stSx - star.size * 2.6 * satScale, stSy);
      ctx.lineTo(stSx + star.size * 2.6 * satScale, stSy);
      ctx.moveTo(stSx, stSy - star.size * 2.6 * satScale);
      ctx.lineTo(stSx, stSy + star.size * 2.6 * satScale);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawCore(ctx, sat, { pulse, satScale, isHovered }) {
  ctx.save();
  ctx.translate(sat.screenX, sat.screenY);

  ctx.beginPath();
  ctx.arc(0, 0, 10 * pulse * satScale, 0, Math.PI * 2);
  ctx.fillStyle = `${sat.color}44`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 5 * pulse * satScale, 0, Math.PI * 2);
  ctx.fillStyle = `${sat.color}ee`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 2.5 * satScale, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  if (isHovered) {
    ctx.beginPath();
    ctx.arc(0, 0, 36 * satScale, 0, Math.PI * 2);
    ctx.strokeStyle = sat.color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawLabel(ctx, sat, { compact }) {
  ctx.save();
  const { x: labelX, y: labelY } = sat.labelAt;

  ctx.font = SATELLITE_FONT;
  ctx.fillStyle = sat.color;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
  ctx.shadowBlur = 10;
  ctx.fillText(satelliteName(sat, compact), labelX, labelY);

  if (!compact) {
    ctx.font = SATELLITE_NOTE_FONT;
    ctx.fillStyle = 'rgba(238, 242, 255, 0.65)';
    ctx.fillText(satelliteNote(sat), labelX, labelY + 14);
  }
  ctx.shadowBlur = 0;

  ctx.restore();
}

/**
 * Disegna un fotogramma. Aggiorna `sagittariusPos`, `redDotPos` e `screenX`/`screenY`
 * dei satelliti, usati poi per riconoscere cosa c'è sotto il puntatore.
 */
export function drawGalaxyOverlay(
  ctx,
  canvas,
  { layout, satellites, showSatellites, hoveredSat, rotationAngle, sagittariusPos, redDotPos }
) {
  withOverlayFrame(ctx, canvas, (frame) => {
    const { time } = frame;
    const { cx, cy, radius, orbitRadius, forbidden } = layout;
    const cosR = Math.cos(-rotationAngle);
    const sinR = Math.sin(-rotationAngle);
    // Da coordinate polari sulla galassia a pixel, seguendo la rotazione
    const toScreen = (angle, dist) => {
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;
      return { x: cx + (x * cosR - y * sinR), y: cy - (x * sinR + y * cosR) };
    };

    Object.assign(sagittariusPos, { x: cx, y: cy });
    Object.assign(redDotPos, toScreen(0.85, radius * 0.54));

    const visible = showSatellites ? satellites : [];
    for (const sat of visible) {
      const { x, y } = toScreen(sat.angle, orbitRadius(sat.orbitRadiusRatio));
      sat.screenX = x;
      sat.screenY = y;
    }

    const pulse = 1 + Math.sin(time * 0.006) * 0.28;
    const beaconSize = layout.compact ? 0.6 : 1;
    const beaconPulse = pulse * beaconSize;
    const beaconGap = 7 + 26 * beaconSize;
    const beaconLabel = { bounds: layout.bounds, gapX: beaconGap, gapY: beaconGap };
    const centerLabel = layout.compact ? t('gal_label_sgr_short') : t('gal_label_sgr');
    const occupied = [
      ...forbidden,
      ...visible.map(clusterBox),
      ...placeSatelliteLabels(
        ctx,
        visible,
        [...forbidden, beaconBox(redDotPos, beaconSize), beaconBox(sagittariusPos, beaconSize)],
        layout
      ),
    ];
    const centerLabelAt = placeLabel(
      sagittariusPos,
      textWidth(ctx, BEACON_FONT, centerLabel),
      [beaconBox(redDotPos, beaconSize), ...occupied],
      beaconLabel
    );
    drawBeacon(
      ctx,
      sagittariusPos,
      beaconPulse,
      '245, 158, 11',
      '#f59e0b',
      centerLabel,
      centerLabelAt
    );

    const solarLabel = layout.compact ? t('gal_label_solar_short') : t('gal_label_solar');
    const solarLabelAt = placeLabel(
      redDotPos,
      textWidth(ctx, BEACON_FONT, solarLabel),
      [beaconBox(sagittariusPos, beaconSize), centerLabelAt.box, ...occupied],
      beaconLabel
    );
    drawBeacon(ctx, redDotPos, beaconPulse, '255, 34, 68', '#ff3355', solarLabel, solarLabelAt);

    visible.forEach((sat) => {
      const isHovered = hoveredSat === sat;
      const view = { cosR, sinR, time, pulse, isHovered, satScale: isHovered ? 1.35 : 1.0 };
      drawOrbit(ctx, layout, sat, orbitRadius(sat.orbitRadiusRatio));
      drawNebula(ctx, sat, view);
      drawGlobularClusters(ctx, sat, view);
      drawStars(ctx, sat, view);
      drawCore(ctx, sat, view);
      drawLabel(ctx, sat, layout);
    });
  });
}
