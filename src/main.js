import * as THREE from 'three';
import './dev-heartbeat.js'; // Keep dev server alive

import { AU } from './utils/constants.js';
import { julianDate, createTooltip } from './utils/helpers.js';
import { textureLoader as TL } from './utils/textureLoader.js';
import { generateProceduralMilkyWay } from './utils/proceduralTextures.js';
import { createAppState } from './core/appState.js';
import { createGalacticBeacon } from './core/galacticBeacon.js';
import { createGalaxyViews } from './core/galaxyViews.js';
import { applyInitialUrlState } from './core/initialUrlState.js';
import { createScaleMode } from './core/scaleMode.js';
import { createSceneDetail } from './core/sceneDetail.js';
import { setupServiceWorker } from './core/serviceWorker.js';
import { createStarSelection } from './core/starSelection.js';
import { createSunScene } from './core/sunScene.js';
import { createSunBody } from './bodies/sunBody.js';
import { updateBodies } from './bodies/updateBodies.js';
import { setupControlPanel } from './ui/controlPanel.js';
import { createDebugGui } from './ui/debugGui.js';
import { setupKeyboardShortcuts } from './ui/keyboardShortcuts.js';
import { createLoadingScreen } from './ui/loadingScreen.js';
import { setupSettingsEffects } from './ui/settingsEffects.js';
import { createViewMode } from './ui/viewMode.js';
import { createCameraSystem, resetOverview, updateCamera } from './core/camera.js';
import { addLogDepthToScene } from './utils/logDepth.js';
import { setupPostProcessing } from './core/postprocessing.js';
import { createStarfield, updateStarfieldParallax } from './core/starfield.js';
import { create3DSpiralGalaxy } from './core/spiralGalaxy.js';
import { setupControls } from './core/controls.js';
import { rebuildOrbits } from './core/orbits.js';

import { createUIRefs, showHint, setCamLabel, timeMultiplier, speedText } from './ui/manager.js';
import { initTooltips } from './ui/tooltip.js';
import { setupInfoPanel, showInfo } from './ui/infoPanel.js';
import {
  buildInventory,
  updateInventoryDistances,
  highlightInventory,
  setupInventoryPanel,
} from './ui/inventory.js';
import { updateLabels, refreshLabelLanguage } from './ui/labels.js';
import { buildStarList, setupMenuUI } from './ui/celestialMenu.js';
import { setupTabs } from './ui/tabs.js';
import { setupGlobalSearch } from './ui/search.js';
import { createNavGrid } from './core/navGrid.js';
import { createGalaxySectors } from './core/galaxyGrid.js';

import {
  COMETS,
  NEARBY_STARS,
  SPACE_PROBES,
  EXOPLANETS,
  getBodyLabel,
} from './data/celestialData.js';
import { createComets, updateComets } from './bodies/comets.js';
import {
  createDustBelts,
  createOortCloud,
  updateDustBelts,
  updateAsteroidBelts,
} from './bodies/asteroidBelts.js';
import {
  createNearbyStars,
  createHyperlanes,
  createSpaceProbes,
  createExoplanets,
  createLocalBubbleConnections,
  createLocalBubbleAxes,
} from './bodies/starsAndExoplanets.js';
import { customCursor } from './ui/customCursor.js';
import { particleEffects } from './ui/particleEffects.js';
import { toast } from './ui/toast.js';
import { themeManager } from './core/theme.js';
import { a11y } from './core/a11y.js';
import { HUD } from './ui/hud.js';
import { Screenshot } from './core/screenshot.js';
import { XRManager } from './core/xr.js';
import { ViewPresets } from './ui/viewPresets.js';
import { commandPalette } from './ui/commandPalette.js';
import { HabitableZoneManager } from './core/habitableZone.js';
import { urlState } from './core/urlState.js';
import { soundManager } from './core/soundManager.js';
import { shortcutsPanel } from './ui/shortcuts.js';
import { getLang, applyI18nToDOM, onLangChange, t } from './i18n/index.js';
import { settingsPanel } from './ui/settings.js';
import {
  addAtmosphereEffects,
  updateAtmosphereEffects,
  getAtmosphericPlanets,
} from './ui/atmosphereEffects.js';
import { onboarding } from './ui/onboarding.js';
import { createLazyFeatures } from './ui/lazyFeatures.js';
import { registerCommandActions } from './ui/commandActions.js';
import { createTimeControls } from './core/timeControls.js';
import { createNavigation } from './core/navigation.js';
import { buildPlanetsAndMoons } from './bodies/planetBuilder.js';
import { adaptiveQuality } from './core/adaptiveQuality.js';
import { ConstellationManager } from './core/constellations.js';
import { MeteorShowerManager } from './core/meteorShowers.js';
import { EclipseSimulator } from './core/eclipses.js';
import { Minimap } from './ui/minimap.js';
import { travelCalc } from './ui/travelCalc.js';

let lastPerf = performance.now();
const state = createAppState();
const lastOrbitTRef = { current: null };
const hintTimerRef = { current: null };

// Global arrays (must be declared early, before functions use them)
const allBodies = [];
const meshList = [];
const hitboxList = [];
const lodList = [];
let invDistFrame = 0;

const getTimeOffset = () => state.timeOffsetMs;
const getSelectedBody = () => state.selectedBody;

const loading = createLoadingScreen(() => startApp());
TL.setManager(loading.manager);

const scene = new THREE.Scene();
// Fix: aumenta far plane per vedere stelle lontane (Kepler-452 è a ~88M unità)
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200000000);
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoftShadowMap rimosso in three r18x
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0; // neutra: OutputPass ora converte correttamente in sRGB
document.body.appendChild(renderer.domElement);

renderer.domElement.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  loading.showRestoring();
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  // Recreate GPU-backed textures and post-processing safely after a context loss.
  window.location.reload();
});

const mwTex = TL.load(
  './assets/textures/optimized/8k_stars_milky_way.webp',
  generateProceduralMilkyWay
);
mwTex.mapping = THREE.EquirectangularReflectionMapping;
mwTex.minFilter = THREE.LinearFilter;
mwTex.magFilter = THREE.LinearFilter;
mwTex.generateMipmaps = false;
scene.background = mwTex;
// Texture molto scura: con i colori convertiti correttamente sarebbe quasi invisibile.
scene.backgroundIntensity = 8;

const { composer, bloomPass, outlinePass } = setupPostProcessing(renderer, scene, camera);

// Create dynamic starfield, constellations & meteor showers
const starfield = createStarfield(scene);
const constellationManager = new ConstellationManager(scene);
const meteorShowerManager = new MeteorShowerManager(scene);
const habitableZoneManager = new HabitableZoneManager(scene, { visible: false });

const eclipseSimulator = new EclipseSimulator({
  onDateChange: (d) => state.setDate(d),
  onFocus: (bodyKey) => {
    const body = allBodies.find((b) => b.key === bodyKey);
    if (body) {
      selectBody(body);
      CAM.tRadius = bodyKey === 'Moon' ? 12 : 60;
    }
  },
});

// ═══ Setup nuove features ═══
themeManager.apply();
a11y.apply();

setupServiceWorker();
const hud = new HUD();
const minimap = new Minimap({
  onSelectBody: (body) => selectBody(body),
  onSelectStar: (starKey) => zoomToStar(starKey),
});
const screenshot = new Screenshot(renderer, scene, camera, composer);
const xrManager = new XRManager(renderer);
const viewPresets = new ViewPresets({
  onSelect: (p) => {
    if (p.pos) {
      const target = new THREE.Vector3(...p.pos);
      if (p.target === 'earth') {
        const eb = allBodies.find((b) => b.key === 'Earth');
        if (eb) zoomToBody(eb);
      } else {
        zoomToPosition(target, Math.max(p.pos[1] * 0.6, 50));
      }
    }
  },
});

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

const debugGui = createDebugGui({ state, camera, renderer, bloomPass, outlinePass });

const ui = createUIRefs();
setupInfoPanel(ui);
const hint = (msg) => showHint(ui, msg, hintTimerRef);
const camLabel = (mode) => setCamLabel(ui, mode);

// Add sector and Local Bubble toggle to UI
ui.showSectors = document.getElementById('showSectors');
ui.localBubbleBtn = document.getElementById('localBubbleBtn');

const CAM = createCameraSystem();
CAM.DAMP_FAST = 0.15;

// ═══ Controlli temporali + navigazione (moduli estratti) ═══
// Stessa logica di prima, solo spostata in core/timeControls.js e
// core/navigation.js per ridurre il punto di composizione.
const { jumpToNow, jumpYears } = createTimeControls({
  getSimDate: () => state.simDate(),
  setCustomDate: (d) => state.setDate(d),
  clickNowBtn: () => document.getElementById('now')?.click(),
  showHintFn: hint,
});

const {
  enterFly,
  exitFly,
  enterFollow,
  zoomToBody,
  zoomToPosition,
  exploreBody,
  exploreRandomBody,
} = createNavigation({
  CAM,
  camera,
  renderer,
  ui,
  allBodies,
  hintTimerRef,
  selectBody,
  setCamLabel,
  showHint,
  isRealScale: () => realScale.active,
});

// ═══ Lazy features + command palette (moduli estratti) ═══
// Stessa logica di prima, solo spostata in ui/lazyFeatures.js e
// ui/commandActions.js per ridurre il punto di composizione.
const features = createLazyFeatures({
  exitRealScale: () => setRealScale(false),
  scene,
  camera,
  renderer,
  allBodies,
  CAM,
  getSelectedBody,
  selectBody,
  exitFly,
  exitGalaxyMapIfActive: () => {
    if (state.galaxyMapMode) toggleGalaxyMap();
  },
  setCamLabel: camLabel,
  setCustomDate: (d) => state.setDate(d),
});

registerCommandActions({
  ui,
  realScale: {
    toggle: () => setRealScale(!realScale.active),
    get active() {
      return realScale.active;
    },
  },
  allBodies,
  CAM,
  commandPalette,
  themeManager,
  soundManager,
  screenshot,
  travelCalc,
  viewPresets,
  shortcutsPanel,
  urlState,
  constellationManager,
  meteorShowerManager,
  eclipseSimulator,
  minimap,
  getSelectedBody,
  selectBody,
  exitFly,
  getGalaxyMapMode: () => state.galaxyMapMode,
  getLocalBubbleMode: () => state.localBubbleMode,
  getCustomDate: () => state.customDate,
  setCamLabel: camLabel,
  toggleTimeTravel: features.toggleTimeTravel,
  toggleGrandTour: features.toggleGrandTour,
  toggleSystemsExplorer: features.toggleSystemsExplorer,
  toggleQuiz: features.toggleQuiz,
  getLang,
  t,
});

// Le rotte hanno il loro interruttore in setupMenuUI.
if (ui.showSectors) {
  ui.showSectors.addEventListener('change', (e) => {
    if (sectorGroup) sectorGroup.visible = e.target.checked;
  });
}

const toggleInventory = setupInventoryPanel(ui);

const tooltip = createTooltip();
const mouseMove = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const pGroup = new THREE.Group();
scene.add(pGroup);
const oGroup = new THREE.Group();
scene.add(oGroup);
const navGrid = createNavGrid();
scene.add(navGrid);
const cGroup = new THREE.Group();
scene.add(cGroup);
const aGroup = new THREE.Group();
scene.add(aGroup);
const hyperlaneGroup = new THREE.Group();
hyperlaneGroup.name = 'hyperlanes';
scene.add(hyperlaneGroup);
const sectorGroup = new THREE.Group();
sectorGroup.name = 'sectors';
scene.add(sectorGroup);
sectorGroup.visible = false; // Hidden by default, only visible in galactic map mode
const localBubbleGroup = new THREE.Group();
localBubbleGroup.name = 'localBubble';
scene.add(localBubbleGroup);

// ═══ 3D Spiral Galaxy (Milky Way) ═══
const spiralGalaxy = create3DSpiralGalaxy();
scene.add(spiralGalaxy);

const earthBeacon = createGalacticBeacon();
scene.add(earthBeacon.group);

// ═══ Scala reale / didattica ═══
const { realScale, setRealScale, updateScaleBadge } = createScaleMode({
  state,
  camera,
  CAM,
  allBodies,
  zoomToBody,
  enterFollow,
  selectBody,
  toggleGalaxyMap: () => toggleGalaxyMap(),
  toggleLocalBubble: () => toggleLocalBubble(),
  setSunShadow: (on) => {
    sunScene.light.castShadow = on;
  },
});

const galaxyViews = createGalaxyViews({
  state,
  scene,
  camera,
  ui,
  CAM,
  allBodies,
  hint,
  camLabel,
  exitFly,
  setRealScale,
  spiralGalaxy,
  earthBeacon,
  hyperlaneGroup,
  sectorGroup,
  localBubbleGroup,
});
const { zoomToStar, toggleGalaxyMap, toggleLocalBubble } = galaxyViews;

function selectBody(body) {
  if (body && realScale.active && !realScale.supports(body)) {
    toast.info(t('scale_unsupported', { name: getBodyLabel(body, getLang()) }));
    setRealScale(false);
  }
  state.selectedBody = body;
  updateScaleBadge();
  if (!body) {
    if (ui.infoPanel) ui.infoPanel.classList.remove('visible');
    highlightInventory(ui.invList, null);
    return;
  }
  // ═══ Gamification: track body visited ═══
  features.getMissionsIfCreated()?.onBodyVisited(body.key);
  soundManager.playBodyResonance(body.key);
  showInfo(ui, body, zoomToBody, enterFollow, selectBody, allBodies);
  highlightInventory(ui.invList, body.key);
  if (CAM.mode === 'orbit') {
    zoomToBody(body, 1000);
  } else if (CAM.mode === 'follow') {
    enterFollow(body);
  }
}

const applyViewMode = createViewMode({ ui, camera, renderer, bloomPass, outlinePass, hint });
setupControlPanel({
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
});

const starSelection = createStarSelection({ state, allBodies });

setupControls(
  CAM,
  camera,
  renderer,
  ui,
  raycaster,
  mouse,
  mouseMove,
  meshList,
  hitboxList,
  allBodies,
  tooltip,
  camLabel,
  hint,
  selectBody
);

const keys = setupKeyboardShortcuts({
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
});

window.addEventListener('mousedown', (e) =>
  starSelection.onPointerDown(e, {
    CAM,
    camera,
    raycaster,
    targets: [...meshList, ...hitboxList],
    hint,
    zoomToStar,
  })
);

// ═══ Observatory mousemove handler ═══
window.addEventListener('mousemove', (e) => {
  const obs = features.getObservatoryIfCreated();
  if (!obs?.active) return;
  const dx = e.movementX || 0;
  const dy = e.movementY || 0;
  obs.onMouseMove(dx, dy);
});

const sunScene = createSunScene(scene, loading.manager);
meshList.push(sunScene.sun);

allBodies.push(createSunBody({ sunScene, labelsLayer: ui.labelsLayer, selectBody }));

// ═══ Pianeti, lune, asteroidi e fasce (modulo estratto) ═══
const { mainBelt, kuiperBelt } = buildPlanetsAndMoons({
  scene,
  ui,
  pGroup,
  aGroup,
  allBodies,
  meshList,
  hitboxList,
  lodList,
  selectBody,
  getTimeOffset,
  getTimeOffsetMs: getTimeOffset,
});

const cometObjects = createComets(COMETS, cGroup, hitboxList, ui, allBodies, meshList, selectBody);
createNearbyStars(NEARBY_STARS, pGroup, ui, allBodies, meshList, selectBody);
createHyperlanes(allBodies, hyperlaneGroup);
createSpaceProbes(SPACE_PROBES, pGroup, ui, allBodies, selectBody);
createExoplanets(EXOPLANETS, pGroup, ui, allBodies, meshList, selectBody, getTimeOffset);
createDustBelts(scene);
createOortCloud(scene);

// Create Local Bubble graph connections and axes
createLocalBubbleConnections(allBodies, localBubbleGroup);
createLocalBubbleAxes(localBubbleGroup);
localBubbleGroup.visible = false; // Hidden by default

// Create territorial sectors after stars are positioned
createGalaxySectors(allBodies, sectorGroup);

// ═══ Aggiungi effetti atmosferici ai pianeti ═══
getAtmosphericPlanets().forEach((planetKey) => {
  const planetBody = allBodies.find((b) => b.key === planetKey);
  if (planetBody) addAtmosphereEffects(planetBody, planetKey);
});

addLogDepthToScene(scene);

setupMenuUI(ui, allBodies, getSelectedBody, selectBody, zoomToStar, hyperlaneGroup);

function updateMinimap() {
  minimap.render({
    allBodies,
    camera,
    cameraSystem: CAM,
    selectedBody: state.selectedBody,
    isGalaxyMode: state.galaxyMapMode,
  });
}

const { applyGraphicsQuality, updateSceneDetailVisibility } = createSceneDetail({
  state,
  scene,
  camera,
  renderer,
  composer,
  bloomPass,
  outlinePass,
  ui,
  CAM,
  allBodies,
  sunPivot: sunScene.pivot,
  realScale,
  mainBelt,
  kuiperBelt,
  cometGroup: cGroup,
  asteroidGroup: aGroup,
  hyperlaneGroup,
  sectorGroup,
});

let lastRenderError = null;

function animate() {
  try {
    const now = performance.now(),
      dt = Math.min((now - lastPerf) / 1000, 0.1);
    lastPerf = now;

    adaptiveQuality.update(now);

    realScale.update(dt);

    sunScene.updateInspectionLight(camera, state.selectedBody, CAM.pivot, dt);

    const mult = timeMultiplier(ui);
    if (ui.speedLabel) ui.speedLabel.textContent = speedText(mult);
    if (!state.paused) state.timeOffsetMs += dt * 1000 * (mult - 1);

    const d = state.simDate();
    const locale = getLang() === 'it' ? 'it-IT' : 'en-US';
    if (ui.clock) ui.clock.textContent = d.toLocaleString(locale, { hour12: false });
    const T = (julianDate(d) - 2451545.0) / 36525.0;

    updateBodies(allBodies, {
      T,
      dt,
      camera,
      realScale,
      hovered: ui.hoveredBody,
      selected: state.selectedBody,
    });

    // Dopo i corpi: così l'inseguimento in scala reale non resta indietro di un fotogramma.
    updateCamera(CAM, camera, dt, keys);

    updateAsteroidBelts(mainBelt, kuiperBelt, mult, state.paused);
    updateComets(cometObjects, dt, mult, state.paused, ui, camera);
    updateDustBelts(scene, dt, mult);
    // ═══ Paesaggio Sonoro Cosmico Generativo & Audio 8D ═══
    soundManager.update8DAudio(now, CAM.radius, state.selectedBody);

    // ═══ Atmosphere effects update ═══
    allBodies.forEach((b) => {
      if (b.clouds || b.upperClouds || b.aurora || b.atmosphereGlow) updateAtmosphereEffects(b);
    });

    galaxyViews.updateLocalBubbleLabels();

    earthBeacon.update();

    if (spiralGalaxy.visible) {
      spiralGalaxy.rotation.y += 0.0003;
    }

    if (ui.orbits) oGroup.visible = ui.orbits.checked;
    rebuildOrbits(T, oGroup, lastOrbitTRef);

    sunScene.update(camera, realScale);

    invDistFrame++;
    if (invDistFrame % 60 === 0) updateInventoryDistances(allBodies, AU);

    updateLabels(allBodies, camera, ui, state.selectedBody, realScale.sunScale);
    updateMinimap();
    updateSceneDetailVisibility();

    // The outline pass is deliberately limited to the active target, keeping the
    // scene readable while giving click/hover feedback that is impossible to miss.
    const outlinedBody = ui.hoveredBody || state.selectedBody;
    outlinePass.selectedObjects = outlinedBody?.mesh ? [outlinedBody.mesh] : [];

    // ═══ Observatory update ═══
    const obs = features.getObservatoryIfCreated();
    if (obs?.active) {
      const sunBody = allBodies.find((b) => b.key === 'Sun');
      const sunPos = sunBody ? sunBody.pivot.position : new THREE.Vector3();
      obs.update(dt, sunPos);
    }

    for (let i = 0; i < lodList.length; i++) lodList[i].update(camera);

    hud.updateFPS(1 / Math.max(dt, 0.001));
    if (state.selectedBody) hud.setBody(getBodyLabel(state.selectedBody, getLang()));
    else hud.setBody(t('hud_free'));
    if (d) hud.setDate(d);

    // Update starfield parallax, meteor showers & spatial audio
    updateStarfieldParallax(starfield, camera);
    meteorShowerManager.update(dt, d);
    habitableZoneManager.update(performance.now());
    const camDist = state.selectedBody?.pivot
      ? camera.position.distanceTo(state.selectedBody.pivot.position)
      : camera.position.length();
    soundManager.updateSpatialAudio(camDist);

    composer.render();
  } catch (err) {
    // Log SOLO il primo errore identico (non cascata) e continua il rendering
    if (lastRenderError !== err.message) {
      lastRenderError = err.message;
      toast.warning(t('toast_render_error'));
    }
  }
}

function startApp() {
  if (window.__solarStarted) return;
  window.__solarStarted = true;

  // Ensure we start in orbit mode (not galaxy/local bubble)
  state.galaxyMapMode = false;
  state.localBubbleMode = false;
  resetOverview(CAM);
  if (ui.galaxyMapBtn) ui.galaxyMapBtn.textContent = t('galaxy_map');
  if (ui.localBubbleBtn) ui.localBubbleBtn.textContent = t('btn_local_bubble');
  if (ui.galaxyGuide) ui.galaxyGuide.classList.remove('open');
  if (ui.celestialMenu) ui.celestialMenu.classList.remove('open');
  if (ui.minimapContainer) ui.minimapContainer.style.display = 'block';

  rebuildOrbits((julianDate(new Date()) - 2451545.0) / 36525.0, oGroup, lastOrbitTRef);
  buildInventory(ui.invList, allBodies, selectBody);
  // Build star list AFTER allBodies is populated
  if (ui.starList) buildStarList(ui.starList, allBodies, '', zoomToStar);
  // Cambio lingua: ri-localizza etichette 3D, inventario e pannello aperto.
  // Registrato una sola volta (startApp è idempotente via __solarStarted).
  if (!window.__astralisLangHook) {
    window.__astralisLangHook = true;
    onLangChange((lang) => {
      refreshLabelLanguage(allBodies, lang);
      updateScaleBadge();
      if (ui.invList) buildInventory(ui.invList, allBodies, selectBody);
      if (ui.starList) buildStarList(ui.starList, allBodies, '', zoomToStar);
      if (state.selectedBody && ui.infoPanel?.classList.contains('visible')) {
        showInfo(ui, state.selectedBody, zoomToBody, enterFollow, selectBody, allBodies);
      }
    });
  }
  camLabel('orbit');

  // Init nuovi moduli
  setupTabs();
  setupGlobalSearch(allBodies, selectBody, zoomToBody);
  habitableZoneManager.init(allBodies);
  addLogDepthToScene(scene);

  commandPalette.registerActions({
    toggle_habitable_zone: () => {
      const isVis = habitableZoneManager.toggle();
      toast.info(t(isVis ? 'toast_habitable_on' : 'toast_habitable_off'));
    },
    space_travel: () => {
      travelCalc.openModal();
    },
  });

  travelCalc.init({
    allBodies,
    selectBody,
    zoomToBody,
    onTravelExecute: (days, arrivalDate) => {
      state.timeOffsetMs += days * 86400 * 1000;
      state.customDate = arrivalDate;
    },
  });
  hud.init();
  customCursor.init();
  particleEffects.init();
  document.addEventListener('visibilitychange', () => {
    const reduceMotion = document.documentElement.getAttribute('data-reduce-motion') === '1';
    if (document.hidden || reduceMotion) {
      particleEffects.hide();
      customCursor.hide();
    } else {
      particleEffects.show();
      customCursor.show();
    }
  });
  toast.init();
  window.addEventListener('offline', () => toast.warning(t('toast_offline')));
  window.addEventListener('online', () => toast.success(t('toast_online'), 1800));
  settingsPanel.init();
  initTooltips();
  applyI18nToDOM();
  setupSettingsEffects({ hud, navGrid, applyGraphicsQuality });
  void xrManager.init();
  applyInitialUrlState({
    state,
    ui,
    allBodies,
    selectBody,
    setRealScale,
    toggleGalaxyMap,
    toggleLocalBubble,
    toggleTimeTravel: features.toggleTimeTravel,
  });

  // PWA install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__pwaInstallPrompt = e;
    toast.info(t('install_pwa'), 5000);
  });

  hint(t('hint_controls'));
  toast.success(t('toast_ready'), 3000);
  setTimeout(() => onboarding.show(), 500);
  renderer.setAnimationLoop(animate);
}

setTimeout(() => {
  if (!window.__solarStarted) {
    loading.hide();
    startApp();
  }
}, 8000);
