import { t } from '../../i18n/index.js';
import { openDetailCard } from './modalKit.js';

const template = () => `
      <div style="background:rgba(12,18,34,0.96);border:1px solid rgba(245,158,11,0.45);box-shadow:0 0 50px rgba(245,158,11,0.25), 0 20px 60px rgba(0,0,0,0.8);border-radius:24px;max-width:680px;width:100%;max-height:90vh;overflow-y:auto;padding:28px;color:#eef2ff;position:relative;">
        
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
          <div>
            <div style="font-size:0.75rem;letter-spacing:1px;font-weight:800;color:#f59e0b;text-transform:uppercase;margin-bottom:4px;">
              ${t('gal_sgr_eyebrow')}
            </div>
            <h2 style="margin:0;font-size:1.8rem;font-weight:900;background:linear-gradient(135deg,#ffffff,#f59e0b);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
              SAGITTARIUS A (Sgr A)
            </h2>
            <div style="font-size:0.88rem;color:rgba(238,242,255,0.7);margin-top:2px;">
              ${t('gal_sgr_sub')}
            </div>
          </div>
          <button id="closeSgrModal" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:16px;transition:all 0.2s;" title="${t(
            'close'
          )}">✕</button>
        </div>

        <!-- Image / Event Horizon Telescope Banner -->
        <div style="background:radial-gradient(circle at center, rgba(245,158,11,0.25) 0%, rgba(2,4,10,0.95) 75%);border-radius:16px;border:1px solid rgba(245,158,11,0.35);padding:22px;text-align:center;margin-bottom:24px;position:relative;overflow:hidden;">
          <div style="font-size:1rem;font-weight:800;color:#f59e0b;">${t('gal_sgr_eht')}</div>
          <div style="font-size:0.82rem;color:rgba(238,242,255,0.7);margin-top:4px;">${t(
            'gal_sgr_eht_sub'
          )}</div>
        </div>

        <!-- Scientific Stats Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:12px;margin-bottom:24px;">
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sgr_mass'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#f59e0b;margin-top:2px;">${t('gal_sgr_mass_val')}</div>
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.45);">(~8.26 × 10³⁶ kg)</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sgr_dist'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#5bc4cf;margin-top:2px;">${t(
              'gal_sgr_dist_val'
            )}</div>
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.45);">${t('gal_sgr_dist_note')}</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sgr_schw'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#a78bfa;margin-top:2px;">${t(
              'gal_sgr_schw_val'
            )}</div>
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.45);">${t('gal_sgr_schw_note')}</div>
          </div>
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 16px;">
            <div style="font-size:0.75rem;color:rgba(238,242,255,0.6);text-transform:uppercase;font-weight:600;">${t(
              'gal_sgr_const'
            )}</div>
            <div style="font-size:1.05rem;font-weight:800;color:#eef2ff;margin-top:2px;">${t(
              'gal_sgr_const_val'
            )}</div>
            <div style="font-size:0.72rem;color:rgba(238,242,255,0.45);">${t('gal_sgr_const_note')}</div>
          </div>
        </div>

        <!-- Detailed Scientific Description -->
        <div style="background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;margin-bottom:24px;line-height:1.6;font-size:0.9rem;color:rgba(238,242,255,0.88);">
          <h3 style="margin:0 0 8px 0;font-size:1rem;color:#f59e0b;font-weight:800;">${t(
            'gal_sgr_desc_title'
          )}</h3>
          <p style="margin:0 0 10px 0;">
            <strong>Sagittarius A</strong> ${t('gal_sgr_p1')}
          </p>
          <p style="margin:0;">
            ${t('gal_sgr_p2')}
          </p>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button id="okSgrBtn" style="padding:10px 24px;background:linear-gradient(135deg,#f59e0b,#d97706);border:none;border-radius:12px;color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer;box-shadow:0 0 20px rgba(245,158,11,0.4);transition:all 0.2s;">
            ${t('gal_sgr_ok')}
          </button>
        </div>

      </div>
    `;

/** Scheda del buco nero centrale. Restituisce l'elemento, da chiudere con `fadeOutAndRemove`. */
export function openSagittariusCard(onClose) {
  const el = openDetailCard('sagittariusDetailModal', template(), 'rgba(2, 4, 10, 0.85)');
  el.querySelector('#closeSgrModal').addEventListener('click', onClose);
  el.querySelector('#okSgrBtn').addEventListener('click', onClose);
  return el;
}
