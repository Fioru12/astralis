import { describe, expect, it } from 'vitest';
import { EXTRASOLAR_SYSTEMS_DATA } from '../../data/extrasolarSystems.js';
import { systemLayout } from './systemLayout.js';

describe("spazio dell'ispettore di sistemi", () => {
  it.each([
    { w: 1280, top: 92, bottom: 655 },
    { w: 390, top: 278, bottom: 764 },
    { w: 320, top: 306, bottom: 560 },
    { w: 844, top: 145, bottom: 310 },
  ])('a $w px ogni orbita resta fra i pannelli', (space) => {
    for (const system of Object.values(EXTRASOLAR_SYSTEMS_DATA)) {
      const { cx, cy, scale, planetScale } = systemLayout(system, space);
      expect(scale).toBeLessThanOrEqual(1);
      for (const exo of system.exoplanets) {
        const reach = exo.dist * scale + exo.r * planetScale;
        expect(cx - reach).toBeGreaterThanOrEqual(0);
        expect(cy - reach).toBeGreaterThanOrEqual(space.top);
        expect(cy + reach).toBeLessThanOrEqual(space.bottom);
      }
    }
  });

  it('con spazio sufficiente mantiene le dimensioni originali', () => {
    const { scale, planetScale, compact } = systemLayout(EXTRASOLAR_SYSTEMS_DATA.Trappist1, {
      w: 1920,
      top: 92,
      bottom: 1000,
    });
    expect({ scale, planetScale, compact }).toEqual({ scale: 1, planetScale: 1, compact: false });
  });
});
