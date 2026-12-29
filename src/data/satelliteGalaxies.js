/**
 * @file satelliteGalaxies.js
 * @description Galassie satellite della Via Lattea, dalla più vicina alla più lontana.
 */

/** Copia nuova a ogni chiamata: la mappa vi annota posizioni e stelle generate. */
export const createSatelliteGalaxies = () => [
  {
    id: 'cma_dwarf',
    shortName: { it: 'Cane Maggiore', en: 'Canis Major' },
    name: { it: 'Galassia Nana del Cane Maggiore', en: 'Canis Major Dwarf Galaxy' },
    subtitle: {
      it: 'Galassia Nana Ellittica / Irregolare',
      en: 'Elliptical / Irregular Dwarf Galaxy',
    },
    dist: { it: '25.000 anni luce (dal Sole)', en: '25,000 light-years (from the Sun)' },
    stars: { it: '~1 Miliardo di stelle', en: '~1 Billion stars' },
    mass: '~1 × 10⁹ M☉',
    color: '#f59e0b',
    orbitRadiusRatio: 1.06,
    angle: 0.38,
    screenX: 0,
    screenY: 0,
    r: 25,
    details: {
      it: 'La galassia satellite in assoluto più vicina al Sistema Solare. Sta attraversando il disco galattico principale della Via Lattea proprio dietro la costellazione del Cane Maggiore.',
      en: 'The closest satellite galaxy to the Solar System. It is crossing the Milky Way’s main galactic disk right behind the Canis Major constellation.',
    },
  },
  {
    id: 'sgr_dsph',
    shortName: { it: 'Sagittario', en: 'Sagittarius' },
    name: { it: 'Galassia Nana del Sagittario', en: 'Sagittarius Dwarf Galaxy' },
    subtitle: {
      it: 'Galassia Nana Sferoidale in Fusione',
      en: 'Merging Spheroidal Dwarf Galaxy',
    },
    dist: { it: '70.000 anni luce', en: '70,000 light-years' },
    stars: { it: '~1 Miliardo di stelle', en: '~1 Billion stars' },
    mass: '~4 × 10⁸ M☉',
    color: '#ec4899',
    orbitRadiusRatio: 1.18,
    angle: 5.1,
    screenX: 0,
    screenY: 0,
    r: 26,
    details: {
      it: 'Galassia in fase avanzata di marea ed assimilazione da parte del campo gravitazionale della Via Lattea. Le sue stelle stanno formando una colossale scia mareale attorno al disco galattico.',
      en: 'Galaxy in an advanced stage of tidal disruption and assimilation by the Milky Way’s gravitational field. Its stars are forming a colossal tidal stream around the galactic disk.',
    },
  },
  {
    id: 'lmc',
    shortName: { it: 'LMC', en: 'LMC' },
    name: { it: 'Grande Nube di Magellano (LMC)', en: 'Large Magellanic Cloud (LMC)' },
    subtitle: {
      it: 'Galassia Nana Magellanica (Irregolare / Spirale)',
      en: 'Magellanic Dwarf Galaxy (Irregular / Spiral)',
    },
    dist: { it: '163.000 anni luce', en: '163,000 light-years' },
    stars: { it: '~10 Miliardi di stelle', en: '~10 Billion stars' },
    mass: {
      it: '~1.38 × 10¹¹ M☉ (10% della Via Lattea)',
      en: '~1.38 × 10¹¹ M☉ (10% of the Milky Way)',
    },
    color: '#00f2fe',
    orbitRadiusRatio: 1.32,
    angle: 2.1,
    screenX: 0,
    screenY: 0,
    r: 28,
    details: {
      it: 'La più grande ed imponente galassia satellite della Via Lattea. Ospita la maestosa Nebulosa Tarantola (30 Doradus), la fucina stellare più gigantesca ed attiva di tutto il Gruppo Locale.',
      en: 'The largest and most imposing satellite galaxy of the Milky Way. Home to the majestic Tarantula Nebula (30 Doradus), the most gigantic and active stellar forge in the entire Local Group.',
    },
  },
  {
    id: 'smc',
    shortName: { it: 'SMC', en: 'SMC' },
    name: { it: 'Piccola Nube di Magellano (SMC)', en: 'Small Magellanic Cloud (SMC)' },
    subtitle: { it: 'Galassia Nana Irregolare', en: 'Irregular Dwarf Galaxy' },
    dist: { it: '200.000 anni luce', en: '200,000 light-years' },
    stars: { it: '~3 Miliardi di stelle', en: '~3 Billion stars' },
    mass: '~6.5 × 10⁹ M☉',
    color: '#a855f7',
    orbitRadiusRatio: 1.44,
    angle: 2.48,
    screenX: 0,
    screenY: 0,
    r: 26,
    details: {
      it: 'Galassia satellite nana ricca di gas e giovani ammassi stellari. È collegata alla Grande Nube di Magellano da un ponte idrodinamico di idrogeno neutro chiamato Ponte Magellanico.',
      en: 'Dwarf satellite galaxy rich in gas and young star clusters. It is linked to the Large Magellanic Cloud by a hydrodynamic bridge of neutral hydrogen called the Magellanic Bridge.',
    },
  },
  {
    id: 'fornax_dwarf',
    shortName: { it: 'Fornace', en: 'Fornax' },
    name: { it: 'Galassia Nana della Fornace', en: 'Fornax Dwarf Galaxy' },
    subtitle: {
      it: 'Galassia Nana Sferoidale dell’Alone',
      en: 'Spheroidal Dwarf Galaxy of the Halo',
    },
    dist: { it: '460.000 anni luce', en: '460,000 light-years' },
    stars: { it: '~200 Milioni di stelle', en: '~200 Million stars' },
    mass: '~1.6 × 10⁸ M☉',
    color: '#10b981',
    orbitRadiusRatio: 1.52,
    angle: 3.85,
    screenX: 0,
    screenY: 0,
    r: 25,
    details: {
      it: 'Galassia sferoidale situata nell’alone galattico esterno. Contiene ben 6 ammassi globulari propri ed un’inusuale popolazione di stelle ricche di metalli.',
      en: 'Spheroidal galaxy in the outer galactic halo. It holds 6 of its own globular clusters and an unusual population of metal-rich stars.',
    },
  },
];
