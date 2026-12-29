/**
 * @file keyboardShortcuts.js
 * @description Scorciatoie da tastiera. Restituisce i tasti premuti, usati dal volo libero.
 */

import { themeManager } from '../core/theme.js';
import { applyI18nToDOM, getLang, setLang, t } from '../i18n/index.js';
import { commandPalette } from './commandPalette.js';
import { settingsPanel } from './settings.js';
import { shortcutsPanel } from './shortcuts.js';
import { toast } from './toast.js';

export function setupKeyboardShortcuts({
  state,
  ui,
  CAM,
  hint,
  enterFly,
  exitFly,
  enterFollow,
  jumpToNow,
  jumpYears,
  toggleInventory,
  starSelection,
  debugGui,
  minimap,
  viewPresets,
  features,
}) {
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      commandPalette.toggle();
      return;
    }
    // Ignore keyboard shortcuts when typing in an input/textarea
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) {
      return;
    }
    keys[e.key] = true;
    if (e.repeat) return;
    if (e.code === 'Space' || (!(e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) {
      e.preventDefault();
      ui.toggle?.click();
    }
    if (e.key === 'Escape') {
      // Pannelli senza gestione propria di Esc: chiude il più in alto visibile.
      const panelClose = [
        ...document.querySelectorAll(
          '#systemsExplorerModal #systemsCloseBtn, #gamificationPanel #closeGamification, #missionsPanel #closeMissions'
        ),
      ]
        .filter((btn) => btn.getClientRects().length > 0)
        .pop();
      if (panelClose) {
        panelClose.click();
        return;
      }
      const obs = features.getObservatoryIfCreated();
      if (obs?.active) {
        obs.exit();
      } else if (CAM.mode !== 'orbit') exitFly();
      if (ui.infoPanel) ui.infoPanel.classList.remove('visible');
      // Clear multi-selection
      if (starSelection.clear()) hint(t('sel_cleared'));
    }
    if (e.key === 'f' || e.key === 'F') {
      CAM.mode === 'fly' ? exitFly() : enterFly();
    }
    if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
      toast.info(debugGui.toggle() ? t('toast_debug_on') : t('toast_debug_off'));
    }
    if (e.key === '1') {
      exitFly();
    }
    if (e.key === '2') {
      if (state.selectedBody) enterFollow(state.selectedBody);
    }
    if (e.key === '3') {
      enterFly();
    }
    if (e.key === 'j' || e.key === 'J') toggleInventory();
    if (e.key === 'Shift') CAM.flyBoost = true;
    if (e.key === 'r' || e.key === 'R') {
      jumpToNow();
    }
    if (e.key === '[') {
      jumpYears(-1);
    }
    if (e.key === ']') {
      jumpYears(1);
    }
    if (e.key === '{') {
      jumpYears(-10);
    }
    if (e.key === '}') {
      jumpYears(10);
    }
    // ═══ Shortcuts nuove features ═══
    if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      shortcutsPanel.toggle();
    }
    if (e.key === 'v' || e.key === 'V') {
      e.preventDefault();
      viewPresets.toggle();
    }
    if (e.key === 't' || e.key === 'T') {
      themeManager.toggle();
    }
    if (e.key === 'l' || e.key === 'L') {
      setLang(getLang() === 'it' ? 'en' : 'it');
      applyI18nToDOM();
      if (ui.toggle) ui.toggle.textContent = state.paused ? t('resume') : t('pause');
    }
    if (e.key === 'n' || e.key === 'N') {
      void features.toggleSpaceNews();
    }
    if (e.key === 'q' || e.key === 'Q') {
      void features.toggleQuiz();
    }
    if (e.key === 'g' || e.key === 'G') {
      void features.toggleGravitySandbox();
    }
    if (e.key === 'c' || e.key === 'C') {
      void features.toggleComparison();
    }
    if (e.key === 'i' || e.key === 'I') {
      void features.toggleCredits();
    }
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      settingsPanel.toggle();
    }
    if (e.key === 'm' || e.key === 'M') {
      const visible = minimap.toggle();
      const cb = document.getElementById('minimapToggle');
      if (cb) cb.checked = visible;
      toast.info(visible ? t('toggle_minimap_on') : t('toggle_minimap_off'));
    }
    if (e.key === 'x' || e.key === 'X') {
      void features.toggleMissions();
    }
    // ═══ Observatory: shortcut O ═══
    if (e.key === 'o' || e.key === 'O') {
      void features.toggleObservatory();
    }
    // ═══ Bookmarks ═══
    if (e.key === 'b' || e.key === 'B') {
      void features.getBookmarks().then((tool) => tool.toggle(CAM));
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      void features.getBookmarks().then((tool) => {
        const entry = tool.save(CAM);
        toast.success(`${t('bmk_saved')}: ${entry.name}`, 2000);
      });
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    if (e.key === 'Shift') CAM.flyBoost = false;
  });

  return keys;
}
