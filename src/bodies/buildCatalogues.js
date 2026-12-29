/**
 * @file buildCatalogues.js
 * @description Popola la scena con tutti i cataloghi: pianeti, comete, stelle, sonde, esopianeti.
 * L'ordine conta: rotte, settori e Bolla Locale usano le stelle già create.
 */

import { createGalaxySectors } from '../core/galaxyGrid.js';
import { COMETS, EXOPLANETS, NEARBY_STARS, SPACE_PROBES } from '../data/celestialData.js';
import { addAtmosphereEffects, getAtmosphericPlanets } from '../ui/atmosphereEffects.js';
import { createDustBelts, createOortCloud } from './asteroidBelts.js';
import { createComets } from './comets.js';
import { buildPlanetsAndMoons } from './planetBuilder.js';
import {
  createExoplanets,
  createHyperlanes,
  createLocalBubbleAxes,
  createLocalBubbleConnections,
  createNearbyStars,
  createSpaceProbes,
} from './starsAndExoplanets.js';

export function buildCatalogues({
  scene,
  ui,
  allBodies,
  meshList,
  hitboxList,
  lodList,
  selectBody,
  getTimeOffset,
  pGroup,
  aGroup,
  cGroup,
  hyperlaneGroup,
  sectorGroup,
  localBubbleGroup,
}) {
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

  const cometObjects = createComets(
    COMETS,
    cGroup,
    hitboxList,
    ui,
    allBodies,
    meshList,
    selectBody
  );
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

  return { mainBelt, kuiperBelt, cometObjects };
}
