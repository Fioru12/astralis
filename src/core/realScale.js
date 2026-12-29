/**
 * Scala reale / scala didattica.
 *
 * Le distanze tra i pianeti sono già in proporzione (1 UA = AU unità): a essere
 * ingranditi sono i corpi e le orbite delle lune. La scala reale li riporta alle
 * proporzioni vere; le orbite dei pianeti non cambiano.
 */
import { AU, SUN_R } from '../utils/constants.js';
import { PHYSICAL_DATA } from '../data/celestialData.js';

export const KM_PER_AU = 149597870.7;
const KM_PER_UNIT = KM_PER_AU / AU;

/** Raggio medio e semiasse maggiore dell'orbita (km) delle lune. */
export const MOON_DATA = {
  Moon: { radiusKm: 1737.4, orbitKm: 384400 },
  Phobos: { radiusKm: 11.1, orbitKm: 9376 },
  Deimos: { radiusKm: 6.2, orbitKm: 23463 },
  Io: { radiusKm: 1821.6, orbitKm: 421700 },
  Europa: { radiusKm: 1560.8, orbitKm: 671034 },
  Ganymede: { radiusKm: 2634.1, orbitKm: 1070412 },
  Callisto: { radiusKm: 2410.3, orbitKm: 1882709 },
  Amalthea: { radiusKm: 83.5, orbitKm: 181366 },
  Titan: { radiusKm: 2574.7, orbitKm: 1221870 },
  Enceladus: { radiusKm: 252.1, orbitKm: 237948 },
  Mimas: { radiusKm: 198.2, orbitKm: 185539 },
  Rhea: { radiusKm: 763.8, orbitKm: 527108 },
  Triton: { radiusKm: 1353.4, orbitKm: 354759 },
  Miranda: { radiusKm: 235.8, orbitKm: 129390 },
  Ariel: { radiusKm: 578.9, orbitKm: 190900 },
  Umbriel: { radiusKm: 584.7, orbitKm: 266000 },
  Titania: { radiusKm: 788.4, orbitKm: 436300 },
  Oberon: { radiusKm: 761.4, orbitKm: 583500 },
};

const OTHER_RADII_KM = { Sun: 695700, Vesta: 262.7, Pallas: 256, Hygiea: 216.5, Psyche: 111 };

/** Raggio reale in km, o null per i corpi troppo piccoli o fuori dal Sistema Solare. */
export function realRadiusKm(key) {
  return OTHER_RADII_KM[key] ?? MOON_DATA[key]?.radiusKm ?? PHYSICAL_DATA[key]?.radiusKm ?? null;
}

export const kmToUnits = (km) => km / KM_PER_UNIT;

/** Interpolazione tra le due scale: logaritmica, perché cambiano di ordini di grandezza. */
export function blendScale(from, to, t) {
  if (t <= 0) return from;
  if (t >= 1) return to;
  return from * Math.pow(to / from, t);
}

/** Confronti da mostrare per il corpo selezionato. */
export function scaleFacts(body) {
  const km = realRadiusKm(body?.key);
  if (!km) return null;
  const orbitKm =
    MOON_DATA[body.key]?.orbitKm ??
    (PHYSICAL_DATA[body.key]?.semiMajorAxisAU
      ? PHYSICAL_DATA[body.key].semiMajorAxisAU * KM_PER_AU
      : null);
  return {
    diameterKm: km * 2,
    earths: km / PHYSICAL_DATA.Earth.radiusKm,
    // Quanti diametri del corpo separano il corpo da ciò attorno a cui orbita.
    orbitInDiameters: orbitKm ? orbitKm / (km * 2) : null,
  };
}

const DURATION = 1.6; // secondi

export class RealScale {
  /** @param {{allBodies: object[], onChange?: (active: boolean) => void}} options */
  constructor({ allBodies, onChange = () => {} }) {
    this.allBodies = allBodies;
    this.onChange = onChange;
    this.active = false;
    this.t = 0; // 0 = didattica, 1 = reale
    this.sunScale = 1;
  }

  get moving() {
    return this.t !== (this.active ? 1 : 0);
  }

  supports(body) {
    return realRadiusKm(body?.key) !== null;
  }

  set(active, { instant = false } = {}) {
    if (active === this.active) return;
    this.active = active;
    this.allBodies.forEach((b) => {
      b._didactic ??= { visualR: b.visualR, dist: b.dist };
      const km = realRadiusKm(b.key);
      // Subito il valore finale: camera ed etichette puntano alla destinazione.
      b.visualR = active && km ? kmToUnits(km) : b._didactic.visualR;
      b.hiddenByScale = active && !km;
    });
    if (instant) this.t = active ? 1 : 0;
    this._apply();
    this.onChange(active);
  }

  toggle() {
    this.set(!this.active);
  }

  update(dt) {
    if (!this.moving) return;
    const step = dt / DURATION;
    this.t = this.active ? Math.min(1, this.t + step) : Math.max(0, this.t - step);
    this._apply();
  }

  _apply() {
    this.sunScale = blendScale(1, kmToUnits(OTHER_RADII_KM.Sun) / SUN_R, this.t);
    this.allBodies.forEach((b) => {
      const km = realRadiusKm(b.key);
      if (!km || !b.pivot?.scale || !b._didactic) return;
      b.scaleK = blendScale(1, kmToUnits(km) / b.radius, this.t);
      b.pivot.scale.setScalar(b.scaleK);
      const orbitKm = MOON_DATA[b.key]?.orbitKm;
      if (orbitKm) b.dist = blendScale(b._didactic.dist, kmToUnits(orbitKm), this.t);
    });
  }
}
