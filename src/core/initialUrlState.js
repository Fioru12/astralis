/**
 * @file initialUrlState.js
 * @description Applica i parametri dell'indirizzo (lingua, data, corpo, vista) all'avvio.
 */

import { setLang, applyI18nToDOM } from '../i18n/index.js';
import { themeManager } from './theme.js';
import { urlState } from './urlState.js';

export function applyInitialUrlState({
  state,
  ui,
  allBodies,
  selectBody,
  setRealScale,
  toggleGalaxyMap,
  toggleLocalBubble,
  toggleTimeTravel,
}) {
  const lang = urlState.get('lang');
  if (lang === 'it' || lang === 'en') setLang(lang);
  const theme = urlState.get('theme');
  if (theme === 'dark' || theme === 'light') themeManager.set(theme);
  const speed = Number(urlState.get('speed'));
  if (ui.speed && Number.isFinite(speed)) {
    const min = Number(ui.speed.min);
    const max = Number(ui.speed.max);
    ui.speed.value = String(Math.min(max, Math.max(min, speed)));
  }
  const dateParam = urlState.get('date');
  if (dateParam) {
    const d = new Date(dateParam);
    if (!Number.isNaN(d.getTime())) {
      state.setDate(d);
    }
  }

  const bodyKey = urlState.getBodyKey();
  const view = urlState.get('view');
  const presetBody = view === 'earth' ? 'Earth' : view === 'sun' ? 'Sun' : null;
  const requestedBody = bodyKey || presetBody;
  if (requestedBody) {
    const body = allBodies.find((item) => item.key === requestedBody);
    if (body) selectBody(body);
  }
  if (urlState.get('scale') === 'real') setRealScale(true);
  if (view === 'galaxy' && !state.galaxyMapMode) toggleGalaxyMap();
  if (view === 'local-bubble' && !state.localBubbleMode) toggleLocalBubble();
  if (view === 'timetravel') void toggleTimeTravel();
  applyI18nToDOM();
}
