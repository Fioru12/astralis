import { t } from '../../i18n/index.js';
import { L, openDetailCard } from './modalKit.js';

const template = (exo, systemName) => `
      <div style="background:rgba(12,18,34,0.96);border:1px solid ${
        exo.color
      }77;box-shadow:0 0 50px ${
        exo.color
      }44, 0 20px 60px rgba(0,0,0,0.8);border-radius:24px;max-width:620px;width:100%;max-height:90vh;overflow-y:auto;padding:28px;color:#eef2ff;position:relative;">
        
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <div style="font-size:0.75rem;letter-spacing:1px;font-weight:800;color:${
              exo.color
            };text-transform:uppercase;margin-bottom:4px;">
              EXOPLANET FACTSHEET • ${systemName}
            </div>
            <h2 style="margin:0;font-size:1.7rem;font-weight:900;background:linear-gradient(135deg,#ffffff,${
              exo.color
            });-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
              ${exo.name} ${exo.habitable ? t('sys_hz_tag') : ''}
            </h2>
            <div style="font-size:0.85rem;color:rgba(238,242,255,0.7);margin-top:2px;">
              ${t('sys_semimajor')}: ${exo.distAU} • ${t('sys_period')}: ${L(exo.period)}
            </div>
          </div>
          <button id="closeExoModalBtn" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:16px;transition:all 0.2s;" title="${t(
            'close'
          )}">✕</button>
        </div>

        <!-- Exoplanet Stats Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(170px, 1fr));gap:12px;margin-bottom:20px;">
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'sys_mass'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:${exo.color};margin-top:2px;">${
              exo.mass
            }</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'sys_radius'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#eef2ff;margin-top:2px;">${
              exo.radius
            }</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'sys_temp'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:${
              exo.habitable ? '#10b981' : '#5bc4cf'
            };margin-top:2px;">${exo.temp}</div>
          </div>
        </div>

        <!-- Description Card -->
        <div style="background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;margin-bottom:24px;line-height:1.6;font-size:0.9rem;color:rgba(238,242,255,0.88);">
          <h3 style="margin:0 0 8px 0;font-size:1rem;color:${exo.color};font-weight:800;">${t(
            'sys_features'
          )}</h3>
          <p style="margin:0;">${L(exo.desc)}</p>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;">
          <button id="flyToExoBtn" style="padding:10px 20px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);border:none;border-radius:12px;color:#fff;font-weight:800;font-size:0.88rem;cursor:pointer;box-shadow:0 0 20px rgba(59,130,246,0.4);transition:all 0.2s;display:flex;align-items:center;gap:8px;">
            ${t('sys_fly')}
          </button>
          <button id="closeExoCardBtn" style="padding:10px 20px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:12px;color:#fff;font-weight:700;font-size:0.88rem;cursor:pointer;">
            ${t('close')}
          </button>
        </div>

      </div>
    `;

/** Scheda di un esopianeta. Restituisce l'elemento, da chiudere con `fadeOutAndRemove`. */
export function openExoplanetCard(exo, systemName, { onClose, onFly }) {
  const el = openDetailCard('exoplanetDetailModal', template(exo, systemName));
  el.querySelector('#closeExoModalBtn').addEventListener('click', onClose);
  el.querySelector('#closeExoCardBtn').addEventListener('click', onClose);
  el.querySelector('#flyToExoBtn').addEventListener('click', onFly);
  return el;
}
