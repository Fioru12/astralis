/**
 * @file galaxyStarFields.js
 * @description Ammassi e nubi delle galassie satellite, generati in modo
 * deterministico: stessa galassia, stesso aspetto a ogni apertura.
 */

const makeRandom = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/** Aggiunge `starField`, `nebulaBlobs` e (Fornace) `globularClusters` a ogni satellite. */
export function addStarFields(satellites) {
  satellites.forEach((sat, satIndex) => {
    const rng = makeRandom(satIndex * 1337 + 42);
    sat.starField = [];
    sat.nebulaBlobs = [];

    if (sat.id === 'lmc') {
      // Large Magellanic Cloud: Irregular spiral bar + Tarantula Nebula
      sat.nebulaBlobs = [
        { dx: 0, dy: 0, r: 32, color: 'rgba(0, 242, 254, 0.38)' },
        { dx: -14, dy: 10, r: 24, color: 'rgba(59, 130, 246, 0.32)' },
        { dx: 16, dy: -12, r: 20, color: 'rgba(236, 72, 153, 0.70)' }, // Tarantula Nebula (30 Doradus)
        { dx: 22, dy: -16, r: 12, color: 'rgba(244, 114, 182, 0.55)' },
      ];

      for (let i = 0; i < 130; i++) {
        let dx, dy;
        if (i < 45) {
          dx = (rng() - 0.5) * 36;
          dy = (rng() - 0.5) * 16;
        } else if (i < 65) {
          dx = 16 + (rng() - 0.5) * 14;
          dy = -12 + (rng() - 0.5) * 14;
        } else {
          const ang = rng() * Math.PI * 2;
          const dist = Math.pow(rng(), 0.7) * 38;
          dx = Math.cos(ang) * dist;
          dy = Math.sin(ang) * dist;
        }

        const isHot = rng() < 0.35;
        const isMagenta = i >= 45 && i < 65;
        const color = isMagenta
          ? rng() < 0.6
            ? '#f472b6'
            : '#ffffff'
          : isHot
            ? rng() < 0.5
              ? '#00f2fe'
              : '#38bdf8'
            : rng() < 0.7
              ? '#ffffff'
              : '#a5f3fc';

        sat.starField.push({
          dx,
          dy,
          size: 0.7 + rng() * 2.1,
          color,
          alpha: 0.55 + rng() * 0.45,
          twinkleSpeed: 0.002 + rng() * 0.005,
          twinklePhase: rng() * Math.PI * 2,
        });
      }
    } else if (sat.id === 'smc') {
      // Small Magellanic Cloud: Irregular cloud + stream extension
      sat.nebulaBlobs = [
        { dx: 0, dy: 0, r: 26, color: 'rgba(168, 85, 247, 0.38)' },
        { dx: 14, dy: 14, r: 18, color: 'rgba(192, 132, 252, 0.28)' },
        { dx: 24, dy: 22, r: 12, color: 'rgba(0, 242, 254, 0.22)' },
      ];

      for (let i = 0; i < 100; i++) {
        let dx, dy;
        if (i < 30) {
          const t = rng();
          dx = t * 30;
          dy = t * 26 + (rng() - 0.5) * 8;
        } else {
          const ang = rng() * Math.PI * 2;
          const dist = Math.pow(rng(), 0.8) * 30;
          dx = Math.cos(ang) * dist;
          dy = Math.sin(ang) * dist;
        }

        const color =
          rng() < 0.4 ? '#a855f7' : rng() < 0.7 ? '#c084fc' : rng() < 0.85 ? '#00f2fe' : '#ffffff';
        sat.starField.push({
          dx,
          dy,
          size: 0.6 + rng() * 2.0,
          color,
          alpha: 0.5 + rng() * 0.5,
          twinkleSpeed: 0.002 + rng() * 0.004,
          twinklePhase: rng() * Math.PI * 2,
        });
      }
    } else if (sat.id === 'sgr_dsph') {
      // Sagittarius Dwarf: Elongated tidal stream
      sat.nebulaBlobs = [
        { dx: 0, dy: 0, r: 28, color: 'rgba(236, 72, 153, 0.40)' },
        { dx: -18, dy: -6, r: 16, color: 'rgba(244, 114, 182, 0.25)' },
        { dx: 18, dy: 6, r: 16, color: 'rgba(244, 114, 182, 0.25)' },
      ];

      for (let i = 0; i < 90; i++) {
        const t = (rng() - 0.5) * 64;
        const dx = t;
        const dy = t * 0.3 + (rng() - 0.5) * (14 - Math.abs(t) * 0.15);

        const color = rng() < 0.45 ? '#ec4899' : rng() < 0.75 ? '#f472b6' : '#ffffff';
        sat.starField.push({
          dx,
          dy,
          size: 0.6 + rng() * 2.0,
          color,
          alpha: 0.5 + rng() * 0.5,
          twinkleSpeed: 0.003 + rng() * 0.005,
          twinklePhase: rng() * Math.PI * 2,
        });
      }
    } else if (sat.id === 'cma_dwarf') {
      // Canis Major Dwarf: Compact golden/orange elliptical cluster
      sat.nebulaBlobs = [
        { dx: 0, dy: 0, r: 24, color: 'rgba(245, 158, 11, 0.45)' },
        { dx: -8, dy: 4, r: 16, color: 'rgba(251, 191, 36, 0.30)' },
      ];

      for (let i = 0; i < 80; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 0.9) * 26;
        const dx = Math.cos(ang) * dist * 1.2;
        const dy = Math.sin(ang) * dist * 0.8;

        const color =
          rng() < 0.5 ? '#f59e0b' : rng() < 0.8 ? '#fbbf24' : rng() < 0.92 ? '#f97316' : '#ffffff';
        sat.starField.push({
          dx,
          dy,
          size: 0.7 + rng() * 2.1,
          color,
          alpha: 0.55 + rng() * 0.45,
          twinkleSpeed: 0.002 + rng() * 0.004,
          twinklePhase: rng() * Math.PI * 2,
        });
      }
    } else if (sat.id === 'fornax_dwarf') {
      // Fornax Dwarf: Spheroidal emerald green cloud with 6 globular clusters
      sat.nebulaBlobs = [
        { dx: 0, dy: 0, r: 26, color: 'rgba(16, 185, 129, 0.40)' },
        { dx: 6, dy: -6, r: 18, color: 'rgba(52, 211, 153, 0.25)' },
      ];

      sat.globularClusters = [
        { dx: 14, dy: -10, name: 'Fornax 1' },
        { dx: -16, dy: 8, name: 'Fornax 2' },
        { dx: 8, dy: 16, name: 'Fornax 3' },
        { dx: -10, dy: -14, name: 'Fornax 4' },
        { dx: 18, dy: 12, name: 'Fornax 5' },
        { dx: -18, dy: -10, name: 'Fornax 6' },
      ];

      for (let i = 0; i < 85; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = Math.pow(rng(), 0.8) * 28;
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist;

        const color =
          rng() < 0.45 ? '#10b981' : rng() < 0.75 ? '#34d399' : rng() < 0.9 ? '#6ee7b7' : '#ffffff';
        sat.starField.push({
          dx,
          dy,
          size: 0.6 + rng() * 2.0,
          color,
          alpha: 0.5 + rng() * 0.5,
          twinkleSpeed: 0.002 + rng() * 0.004,
          twinklePhase: rng() * Math.PI * 2,
        });
      }
    }
  });
}
