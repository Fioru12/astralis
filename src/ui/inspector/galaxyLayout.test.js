import { describe, expect, it } from 'vitest';
import { createSatelliteGalaxies } from '../../data/satelliteGalaxies.js';
import { galaxyLayout } from './galaxyLayout.js';

describe('spazio della mappa galattica', () => {
  it.each([
    { w: 1920, h: 1080, top: 92, bottom: 1000 },
    { w: 1280, h: 720, top: 92, bottom: 640 },
    { w: 1024, h: 768, top: 92, bottom: 659 },
    { w: 390, h: 844, top: 170, bottom: 682 },
  ])('a $w×$h i satelliti restano fra i pannelli e fuori dalla galassia', (space) => {
    const { cx, cy, radius, orbitRadius } = galaxyLayout(space);
    let previous = radius;
    const byDistance = createSatelliteGalaxies().sort(
      (a, b) => a.orbitRadiusRatio - b.orbitRadiusRatio
    );
    for (const { orbitRadiusRatio } of byDistance) {
      const orbit = orbitRadius(orbitRadiusRatio);
      expect(orbit).toBeGreaterThan(previous); // l'ordine delle distanze resta vero
      previous = orbit;
      const reach = orbit + 40;
      expect(cy - reach).toBeGreaterThanOrEqual(space.top);
      expect(cy + reach).toBeLessThanOrEqual(space.bottom);
      expect(cx - reach).toBeGreaterThanOrEqual(0);
      expect(cx + reach).toBeLessThanOrEqual(space.w);
    }
  });

  it('con molto spazio la mappa mantiene le proporzioni originali', () => {
    const { radius, orbitRadius } = galaxyLayout({ w: 1000, h: 3000, top: 0, bottom: 3000 });
    expect(radius).toBeLessThanOrEqual(340);
    expect(
      galaxyLayout({ w: 3000, h: 1000, top: -400, bottom: 1400 }).orbitRadius(1.52)
    ).toBeCloseTo(340 * 1.52);
    expect(orbitRadius(1.06)).toBeCloseTo(radius * 1.06);
  });

  it('non sparisce se i pannelli lasciano pochissimo spazio', () => {
    expect(galaxyLayout({ w: 700, h: 320, top: 150, bottom: 200 }).radius).toBe(60);
  });
});
