import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { MOONS, PLANETS } from '../data/celestialData.js';
import { AU, SUN_R } from '../utils/constants.js';
import {
  MOON_DATA,
  RealScale,
  blendScale,
  kmToUnits,
  realRadiusKm,
  scaleFacts,
} from './realScale.js';

const make = (def) => ({
  ...def,
  visualR: def.radius,
  pivot: new THREE.Group(),
});
const bodies = () => [
  make({ key: 'Sun', type: 'star', radius: SUN_R }),
  make({ key: 'Earth', type: 'planet', radius: 3.6 }),
  make({ key: 'Moon', type: 'moon', radius: 1, dist: 25 }),
  make({ key: 'Halley', type: 'comet', radius: 2 }),
];

describe('dati fisici', () => {
  it('coprono ogni pianeta, pianeta nano e luna', () => {
    for (const { key } of [...PLANETS, ...MOONS]) expect(realRadiusKm(key), key).toBeGreaterThan(0);
    for (const { key } of MOONS) expect(MOON_DATA[key].orbitKm, key).toBeGreaterThan(0);
  });

  it('danno le proporzioni reali', () => {
    expect(realRadiusKm('Sun') / realRadiusKm('Earth')).toBeCloseTo(109.2, 1);
    // Il Sole visto dalla Terra: ~0.53 gradi
    const deg = (2 * Math.atan(kmToUnits(realRadiusKm('Sun')) / AU) * 180) / Math.PI;
    expect(deg).toBeCloseTo(0.53, 2);
    // La Luna dista circa 30 diametri terrestri
    expect(MOON_DATA.Moon.orbitKm / (2 * realRadiusKm('Earth'))).toBeCloseTo(30.2, 1);
  });

  it('ogni luna resta fuori dal proprio pianeta', () => {
    for (const { key, parent } of MOONS)
      expect(MOON_DATA[key].orbitKm, key).toBeGreaterThan(realRadiusKm(parent));
  });
});

describe('scaleFacts', () => {
  it('confronta il corpo con la Terra e la sua orbita', () => {
    const earth = scaleFacts({ key: 'Earth' });
    expect(earth.earths).toBe(1);
    expect(Math.round(earth.orbitInDiameters / 100)).toBe(117);
    expect(scaleFacts({ key: 'Sun' }).orbitInDiameters).toBeNull();
    expect(scaleFacts({ key: 'Halley' })).toBeNull();
    expect(scaleFacts(null)).toBeNull();
  });
});

describe('RealScale', () => {
  it('rimpicciolisce i corpi e avvicina le lune, poi ripristina tutto', () => {
    const all = bodies();
    const [sun, earth, moon, comet] = all;
    const onChange = vi.fn();
    const scale = new RealScale({ allBodies: all, onChange });

    scale.set(true, { instant: true });
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect((sun.radius * sun.pivot.scale.x) / (earth.radius * earth.pivot.scale.x)).toBeCloseTo(
      109.2,
      1
    );
    expect(earth.visualR).toBeCloseTo(earth.radius * earth.pivot.scale.x, 10);
    expect(moon.dist).toBeCloseTo(0.2056, 3);
    expect(comet.hiddenByScale).toBe(true);
    expect(scale.sunScale).toBeCloseTo(sun.pivot.scale.x, 10);

    scale.set(false, { instant: true });
    expect(earth.pivot.scale.x).toBe(1);
    expect(earth.visualR).toBe(3.6);
    expect(moon.dist).toBe(25);
    expect(comet.hiddenByScale).toBe(false);
    expect(scale.sunScale).toBe(1);
  });

  it('anima il passaggio e si può invertire a metà', () => {
    const all = bodies();
    const scale = new RealScale({ allBodies: all });
    scale.toggle();
    scale.update(0.8);
    const half = all[1].pivot.scale.x;
    expect(half).toBeLessThan(1);
    expect(half).toBeGreaterThan(kmToUnits(6371) / 3.6);
    scale.toggle();
    for (let i = 0; i < 10; i++) scale.update(0.2);
    expect(all[1].pivot.scale.x).toBe(1);
    expect(scale.moving).toBe(false);
  });

  it('interpola in modo logaritmico', () => {
    expect(blendScale(1, 0.01, 0.5)).toBeCloseTo(0.1, 10);
  });
});
