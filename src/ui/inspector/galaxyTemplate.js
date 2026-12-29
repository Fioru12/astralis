import { t } from '../../i18n/index.js';

/** HTML della mappa galattica: intestazione, tela, barra in basso. */
export const galaxyTemplate = () => `
      <!-- Top HUD Header -->
      <div id="galaxyHeader" style="position:absolute;top:20px;left:24px;right:24px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;z-index:10;pointer-events:none;">
        <div style="background:rgba(8,12,24,0.85);backdrop-filter:blur(20px);padding:12px 20px;border-radius:16px;border:1px solid rgba(91,196,207,0.3);box-shadow:0 10px 30px rgba(0,0,0,0.6);pointer-events:auto;">
          <h1 style="margin:0;font-size:1.3rem;font-weight:800;background:linear-gradient(135deg,#eef2ff,#5bc4cf);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
            🌌 ${t('gal_title')}
          </h1>
          <div style="font-size:0.8rem;color:rgba(238,242,255,0.65);margin-top:2px;">
            ${t('gal_sub')}
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:10px;pointer-events:auto;">
          <button id="toggleSatellitesBtn" style="background:rgba(8,12,24,0.85);backdrop-filter:blur(20px);border:1px solid rgba(91,196,207,0.3);color:#5bc4cf;padding:8px 14px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:700;transition:all 0.2s;" title="${t(
            'gal_sat_title'
          )}">
            ${t('gal_sat_on')}
          </button>
          <button id="pauseRotationBtn" style="background:rgba(8,12,24,0.85);backdrop-filter:blur(20px);border:1px solid rgba(91,196,207,0.3);color:rgba(238,242,255,0.85);padding:8px 14px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.2s;" title="${t(
            'gal_pause_title'
          )}">
            ${t('gal_pause')}
          </button>
          <button id="galaxyModalClose" style="margin-left:auto;background:rgba(8,12,24,0.85);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);color:#fff;width:42px;height:42px;border-radius:50%;cursor:pointer;font-size:18px;transition:all 0.25s;" title="${t(
            'gal_close_title'
          )}">✕</button>
        </div>
      </div>

      <!-- WebGL & Overlay Container -->
      <div id="galaxyCanvasContainer" style="position:relative;width:100%;height:100%;flex:1;">
        <canvas id="galaxy2DOverlay" style="position:absolute;top:0;left:0;width:100%;height:100%;z-index:5;pointer-events:auto;cursor:default;"></canvas>
        
        <div id="galaxyTooltip" style="position:absolute;display:none;pointer-events:none;padding:8px 16px;background:rgba(255,34,68,0.95);color:#fff;border-radius:10px;font-size:12.5px;font-weight:800;box-shadow:0 0 24px rgba(255,34,68,0.8);transform:translate(-50%, -150%);white-space:nowrap;z-index:20;letter-spacing:0.5px;">
          ${t('gal_tip_solar')}
        </div>
      </div>

      <!-- Bottom Floating Action Bar -->
      <div id="galaxyFooter" style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px 20px;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;background:rgba(8,12,24,0.88);backdrop-filter:blur(24px);padding:10px 24px;border-radius:24px;border:1px solid rgba(91,196,207,0.35);box-shadow:0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(91,196,207,0.2);z-index:10;pointer-events:auto;">
        <span style="font-size:0.82rem;white-space:nowrap;color:rgba(238,242,255,0.85);display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;background:#f59e0b;border-radius:50%;box-shadow:0 0 10px #f59e0b;display:inline-block;"></span>
          <strong>${t(
            'gal_hud_center'
          )}</strong> <button id="hudSgrBtn" style="background:none;border:none;color:#f59e0b;font-weight:800;cursor:pointer;text-decoration:underline;padding:0;font-size:0.82rem;">${t(
            'gal_hud_bh'
          )}</button>
        </span>
        <span style="height:14px;width:1px;background:rgba(255,255,255,0.2);"></span>
        <span style="font-size:0.82rem;white-space:nowrap;color:rgba(238,242,255,0.85);display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;background:#ff2244;border-radius:50%;box-shadow:0 0 10px #ff2244;display:inline-block;"></span>
          <strong>${t('gal_hud_pos')}</strong> ${t('gal_hud_earth')}
        </span>
        <span style="height:14px;width:1px;background:rgba(255,255,255,0.2);"></span>
        <span style="font-size:0.82rem;white-space:nowrap;color:#00f2fe;display:flex;align-items:center;gap:6px;font-weight:700;">
          ${t('gal_hud_sats')}
        </span>
        <button id="enterSolarSystemBtn" style="padding:8px 18px;background:linear-gradient(135deg,#5bc4cf,#3b82f6);border:none;border-radius:999px;color:#fff;font-weight:800;font-size:0.85rem;white-space:nowrap;cursor:pointer;box-shadow:0 0 24px rgba(91,196,207,0.5);transition:all 0.25s;">
          ${t('gal_enter')}
        </button>
      </div>
    `;
