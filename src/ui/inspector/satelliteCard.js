import { t } from '../../i18n/index.js';
import { fadeOutAndRemove, L, openDetailCard } from './modalKit.js';

const template = (sat) => `
      <div style="background:rgba(12,18,34,0.96);border:1px solid ${
        sat.color
      }77;box-shadow:0 0 50px ${
        sat.color
      }44, 0 20px 60px rgba(0,0,0,0.8);border-radius:24px;max-width:640px;width:100%;max-height:90vh;overflow-y:auto;padding:28px;color:#eef2ff;position:relative;">
        
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <div style="font-size:0.75rem;letter-spacing:1px;font-weight:800;color:${
              sat.color
            };text-transform:uppercase;margin-bottom:4px;">
              ${t('gal_sat_eyebrow')}
            </div>
            <h2 style="margin:0;font-size:1.7rem;font-weight:900;background:linear-gradient(135deg,#ffffff,${
              sat.color
            });-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
              ${L(sat.name)}
            </h2>
            <div style="font-size:0.88rem;color:rgba(238,242,255,0.7);margin-top:2px;">
              ${L(sat.subtitle)}
            </div>
          </div>
          <button id="closeSatModal" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:16px;transition:all 0.2s;" title="${t(
            'close'
          )}">✕</button>
        </div>

        <!-- Live Star Cluster Preview Banner -->
        <div style="background:radial-gradient(circle at center, ${
          sat.color
        }25 0%, rgba(2,4,10,0.95) 80%);border-radius:16px;border:1px solid ${
          sat.color
        }45;padding:12px;text-align:center;margin-bottom:20px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;">
          <canvas id="satModalCanvas" width="480" height="130" style="width:100%;max-width:480px;height:130px;border-radius:10px;"></canvas>
          <div style="font-size:0.75rem;color:rgba(238,242,255,0.75);margin-top:6px;font-weight:600;">
            ${t('gal_sat_preview')}
          </div>
        </div>

        <!-- Satellite Facts Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:12px;margin-bottom:24px;">
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sat_dist'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:${sat.color};margin-top:2px;">${L(
              sat.dist
            )}</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sat_pop'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#eef2ff;margin-top:2px;">${L(
              sat.stars
            )}</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sat_mass'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#5bc4cf;margin-top:2px;">${L(
              sat.mass
            )}</div>
          </div>
        </div>

        <!-- Description Card -->
        <div style="background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;margin-bottom:24px;line-height:1.6;font-size:0.9rem;color:rgba(238,242,255,0.88);">
          <h3 style="margin:0 0 8px 0;font-size:1rem;color:${sat.color};font-weight:800;">${t(
            'gal_sat_features'
          )}</h3>
          <p style="margin:0;">${L(sat.details)}</p>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button id="okSatBtn" style="padding:10px 24px;background:linear-gradient(135deg,${
            sat.color
          },#3b82f6);border:none;border-radius:12px;color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer;box-shadow:0 0 20px ${
            sat.color
          }44;transition:all 0.2s;">
            ${t('gal_sat_close')}
          </button>
        </div>

      </div>
    `;

function drawPreview(sCtx, w, h, sat) {
  const cx = w / 2;
  const cy = h / 2;
  const time = performance.now();
  sCtx.clearRect(0, 0, w, h);

  // Deep space background glow
  const bgGrad = sCtx.createRadialGradient(cx, cy, 0, cx, cy, 140);
  bgGrad.addColorStop(0, `${sat.color}25`);
  bgGrad.addColorStop(1, 'rgba(2, 4, 10, 0.95)');
  sCtx.fillStyle = bgGrad;
  sCtx.fillRect(0, 0, w, h);

  // Draw nebula blobs
  if (sat.nebulaBlobs) {
    sat.nebulaBlobs.forEach((b) => {
      const bx = cx + b.dx * 2.4;
      const by = cy + b.dy * 2.4;
      const br = b.r * 2.4;
      const g = sCtx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = g;
      sCtx.beginPath();
      sCtx.arc(bx, by, br, 0, Math.PI * 2);
      sCtx.fill();
    });
  }

  // Draw globular clusters
  if (sat.globularClusters) {
    sat.globularClusters.forEach((gc) => {
      const gcx = cx + gc.dx * 2.4;
      const gcy = cy + gc.dy * 2.4;
      const g = sCtx.createRadialGradient(gcx, gcy, 0, gcx, gcy, 10);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, sat.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = g;
      sCtx.beginPath();
      sCtx.arc(gcx, gcy, 10, 0, Math.PI * 2);
      sCtx.fill();
    });
  }

  // Draw star field
  if (sat.starField) {
    sat.starField.forEach((st) => {
      const sx = cx + st.dx * 2.4;
      const sy = cy + st.dy * 2.4;
      const tw = 0.7 + 0.3 * Math.sin(time * st.twinkleSpeed + st.twinklePhase);
      sCtx.save();
      sCtx.globalAlpha = st.alpha * tw;
      sCtx.fillStyle = st.color;
      sCtx.beginPath();
      sCtx.arc(sx, sy, st.size * 1.3, 0, Math.PI * 2);
      sCtx.fill();

      if (st.size >= 2.0) {
        sCtx.strokeStyle = st.color;
        sCtx.lineWidth = 0.9;
        sCtx.beginPath();
        sCtx.moveTo(sx - st.size * 3.2, sy);
        sCtx.lineTo(sx + st.size * 3.2, sy);
        sCtx.moveTo(sx, sy - st.size * 3.2);
        sCtx.lineTo(sx, sy + st.size * 3.2);
        sCtx.stroke();
      }
      sCtx.restore();
    });
  }
}

/** Scheda di una galassia satellite, con anteprima animata. Restituisce la funzione che la chiude. */
export function openSatelliteCard(sat, onClose) {
  const el = openDetailCard('satelliteDetailModal', template(sat));
  el.querySelector('#closeSatModal').addEventListener('click', onClose);
  el.querySelector('#okSatBtn').addEventListener('click', onClose);

  const canvas = el.querySelector('#satModalCanvas');
  const ctx = canvas.getContext('2d');
  let frameId;
  const render = () => {
    drawPreview(ctx, canvas.width, canvas.height, sat);
    frameId = requestAnimationFrame(render);
  };
  render();

  return () => {
    cancelAnimationFrame(frameId);
    fadeOutAndRemove(el);
  };
}
