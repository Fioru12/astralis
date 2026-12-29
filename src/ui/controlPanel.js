/**
 * @file controlPanel.js
 * @description Collega i pulsanti del pannello principale alle azioni dell'app.
 */

import { resetOverview } from '../core/camera.js';
import { t } from '../i18n/index.js';
import { commandPalette } from './commandPalette.js';
import { settingsPanel } from './settings.js';
import { toast } from './toast.js';
import { travelCalc } from './travelCalc.js';

export function setupControlPanel({
  state,
  ui,
  CAM,
  camLabel,
  exitFly,
  jumpToNow,
  jumpYears,
  exploreBody,
  exploreRandomBody,
  setRealScale,
  updateScaleBadge,
  applyViewMode,
  constellationManager,
  minimap,
  features,
}) {
  if (ui.toggle)
    ui.toggle.onclick = () => {
      state.paused = !state.paused;
      ui.toggle.textContent = state.paused ? t('resume') : t('pause');
    };
  if (ui.now)
    ui.now.onclick = () => {
      jumpToNow();
    };
  if (ui.resetCam)
    ui.resetCam.onclick = () => {
      exitFly();
      CAM.zoomTarget = null;
      resetOverview(CAM);
      updateScaleBadge(null);
      camLabel('orbit');
    };
  if (ui.yearBack)
    ui.yearBack.onclick = () => {
      jumpYears(-1);
    };
  if (ui.yearFwd)
    ui.yearFwd.onclick = () => {
      jumpYears(1);
    };
  if (ui.decBack)
    ui.decBack.onclick = () => {
      jumpYears(-10);
    };
  if (ui.decFwd)
    ui.decFwd.onclick = () => {
      jumpYears(10);
    };

  ['scaleDidactic', 'scaleExit'].forEach((id) =>
    document.getElementById(id)?.addEventListener('click', () => setRealScale(false))
  );
  document.getElementById('scaleReal')?.addEventListener('click', () => setRealScale(true));
  ui.viewExplore?.addEventListener('click', () => applyViewMode('explore'));
  ui.viewCinema?.addEventListener('click', () => applyViewMode('cinema'));
  ui.viewScience?.addEventListener('click', () => applyViewMode('science'));
  document.getElementById('quickEarth')?.addEventListener('click', () => exploreBody('Earth'));
  document.getElementById('quickSun')?.addEventListener('click', () => exploreBody('Sun'));
  document.getElementById('quickRandom')?.addEventListener('click', exploreRandomBody);
  const constCheckbox = document.getElementById('constellations');
  if (constCheckbox) {
    constCheckbox.addEventListener('change', (e) => {
      constellationManager.setVisible(e.target.checked);
      toast.info(t(e.target.checked ? 'toast_const_on' : 'toast_const_off'));
    });
  }
  const minimapCheckbox = document.getElementById('minimapToggle');
  if (minimapCheckbox) {
    minimapCheckbox.addEventListener('change', (e) => {
      minimap.setVisible(e.target.checked);
      toast.info(t(e.target.checked ? 'toast_minimap_on' : 'toast_minimap_off'));
    });
  }

  if (ui.compareBtn)
    ui.compareBtn.onclick = () => {
      void features.toggleComparison();
      toast.info(t('toast_compare'));
    };
  if (ui.creditsBtn)
    ui.creditsBtn.onclick = () => {
      void features.toggleCredits();
      toast.info(t('credits_title'));
    };
  if (ui.settingsBtn)
    ui.settingsBtn.onclick = () => {
      settingsPanel.toggle();
    };
  const spaceTravelQuickBtn = document.getElementById('spaceTravelQuickBtn');
  if (spaceTravelQuickBtn) {
    spaceTravelQuickBtn.onclick = () => {
      travelCalc.openModal();
    };
  }
  const cmdPaletteQuickBtn = document.getElementById('cmdPaletteQuickBtn');
  if (cmdPaletteQuickBtn) {
    cmdPaletteQuickBtn.onclick = () => {
      commandPalette.toggle();
    };
  }
  const missionsBtn = document.getElementById('missionsBtn');
  if (missionsBtn)
    missionsBtn.onclick = () => {
      void features.toggleMissions();
      toast.info(t('toast_astronaut'));
    };
  const spaceMissionsBtn = document.getElementById('spaceMissionsBtn');
  if (spaceMissionsBtn)
    spaceMissionsBtn.onclick = () => {
      void features.openSpaceMissions();
      toast.info(t('toast_spacereal'));
    };
  const quizBtn = document.getElementById('quizBtn');
  if (quizBtn)
    quizBtn.onclick = () => {
      void features.toggleQuiz();
    };
  const timeTravelBtn = document.getElementById('timeTravelBtn');
  if (timeTravelBtn)
    timeTravelBtn.onclick = () => {
      void features.toggleTimeTravel();
    };
  const grandTourBtn = document.getElementById('grandTourBtn');
  if (grandTourBtn)
    grandTourBtn.onclick = () => {
      void features.toggleGrandTour();
      toast.info(t('toast_grandtour'));
    };
  const observatoryBtn = document.getElementById('observatoryBtn');
  if (observatoryBtn)
    observatoryBtn.onclick = () => {
      void features.toggleObservatory();
    };
  const systemsBtn = document.getElementById('systemsBtn');
  if (systemsBtn)
    systemsBtn.onclick = () => {
      void features.toggleSystemsExplorer();
    };
}
