import { t } from '../../i18n/index.js';
import { EXTRASOLAR_SYSTEMS_DATA } from '../../data/extrasolarSystems.js';
import { L } from './modalKit.js';

/** HTML dell'ispettore di sistemi: intestazione, tela, barra dei pianeti. */
export const systemTemplate = (system, currentKey) => `
      <!-- Top HUD Header -->
      <div id="sysHeader" style="position:absolute;top:20px;left:24px;right:24px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;z-index:10;pointer-events:none;">
        <div id="sysHudInfoCard" style="background:rgba(8,12,24,0.88);backdrop-filter:blur(20px);padding:12px 22px;border-radius:16px;border:1px solid rgba(91,196,207,0.35);box-shadow:0 10px 30px rgba(0,0,0,0.7);pointer-events:auto;">
          <h1 id="sysTitleEl" style="margin:0;font-size:1.35rem;font-weight:900;background:linear-gradient(135deg,#ffffff,${
            system.color
          });-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
            🪐 ${t('sys_star_system')}: ${system.name}
          </h1>
          <div id="sysSubTitleEl" style="font-size:0.8rem;color:rgba(238,242,255,0.75);margin-top:2px;">
            ${L(system.subtitle)} • ${L(system.dist)}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;pointer-events:auto;">
          <select id="sysSelectorSelect" style="background:rgba(8,12,24,0.88);backdrop-filter:blur(20px);border:1px solid rgba(91,196,207,0.4);color:#5bc4cf;padding:8px 14px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:700;outline:none;">
            ${Object.keys(EXTRASOLAR_SYSTEMS_DATA)
              .map(
                (key) => `
              <option value="${key}" ${key === currentKey ? 'selected' : ''}>
                ${EXTRASOLAR_SYSTEMS_DATA[key].name} (${L(EXTRASOLAR_SYSTEMS_DATA[key].dist)})
              </option>
            `
              )
              .join('')}
          </select>

          <button id="toggleHabitableZoneBtn" style="background:rgba(8,12,24,0.88);backdrop-filter:blur(20px);border:1px solid rgba(16,185,129,0.5);color:#10b981;padding:8px 14px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:700;transition:all 0.2s;" title="${t(
            'sys_hz_title'
          )}">
            ${t('sys_hz_on')}
          </button>

          <button id="pauseSysOrbitsBtn" style="background:rgba(8,12,24,0.88);backdrop-filter:blur(20px);border:1px solid rgba(91,196,207,0.3);color:rgba(238,242,255,0.85);padding:8px 14px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:600;transition:all 0.2s;">
            ${t('sys_pause')}
          </button>

          <button id="sysModalCloseBtn" style="margin-left:auto;background:rgba(8,12,24,0.88);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);color:#fff;width:42px;height:42px;border-radius:50%;cursor:pointer;font-size:18px;transition:all 0.25s;" title="${t(
            'sys_close_title'
          )}">✕</button>
        </div>
      </div>

      <!-- WebGL & Overlay Canvas -->
      <div id="sysCanvasContainer" style="position:relative;width:100%;height:100%;flex:1;">
        <canvas id="sys2DOverlay" style="position:absolute;top:0;left:0;width:100%;height:100%;z-index:5;pointer-events:auto;cursor:default;"></canvas>
        
        <div id="sysTooltip" style="position:absolute;display:none;pointer-events:none;padding:8px 16px;background:rgba(12,18,34,0.96);color:#fff;border-radius:10px;font-size:12.5px;font-weight:800;box-shadow:0 0 24px rgba(91,196,207,0.8);transform:translate(-50%, -150%);white-space:nowrap;z-index:20;">
          ${t('sys_tooltip_default')}
        </div>
      </div>

      <!-- Bottom Floating Exoplanet Bar -->
      <div id="sysFooter" style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:rgba(8,12,24,0.90);backdrop-filter:blur(24px);padding:10px 20px;border-radius:999px;border:1px solid rgba(91,196,207,0.35);box-shadow:0 20px 60px rgba(0,0,0,0.8);z-index:10;pointer-events:auto;max-width:92vw;overflow-x:auto;">
        <span style="font-size:0.8rem;color:rgba(238,242,255,0.65);font-weight:700;margin-right:4px;">${t(
          'sys_exoplanets'
        )}</span>
        <div id="sysExoBarContainer" style="display:flex;align-items:center;gap:8px;"></div>
      </div>
    `;

/** Pulsanti dei pianeti nella barra in basso. */
export const exoplanetBarTemplate = (exoplanets) =>
  exoplanets
    .map(
      (exo) => `
      <button class="sys-exo-bar-btn" data-exoid="${exo.id}" style="background:${
        exo.habitable ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)'
      };border:1px solid ${
        exo.color
      }77;color:#eef2ff;padding:6px 12px;border-radius:999px;cursor:pointer;font-size:0.78rem;font-weight:700;display:flex;align-items:center;gap:6px;transition:all 0.2s;white-space:nowrap;">
        <span style="width:8px;height:8px;border-radius:50%;background:${
          exo.color
        };box-shadow:0 0 8px ${exo.color};"></span>
        ${exo.name} ${exo.habitable ? '🌿' : ''}
      </button>
    `
    )
    .join('');
