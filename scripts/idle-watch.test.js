import { describe, expect, it } from 'vitest';
import { createIdleWatch } from './idle-watch.js';

/** Controlla ogni 5 secondi e restituisce il secondo in cui il server si spegne. */
function runUntilIdle(pagesAt, seconds) {
  const isIdle = createIdleWatch({ startedAt: 0 });
  for (let s = 5; s <= seconds; s += 5) if (isIdle(pagesAt(s), s * 1000)) return s;
  return null;
}

describe('createIdleWatch', () => {
  it('resta acceso finché una pagina è aperta', () => {
    expect(runUntilIdle(() => 1, 7200)).toBeNull();
  });
  it('si spegne poco dopo la chiusura della pagina', () => {
    expect(runUntilIdle((s) => (s <= 60 ? 1 : 0), 600)).toBe(95);
  });
  it('sopporta una ricarica della pagina', () => {
    expect(runUntilIdle((s) => (s > 60 && s < 80 ? 0 : 1), 600)).toBeNull();
  });
  it('si spegne anche se nessuno apre mai la pagina', () => {
    expect(runUntilIdle(() => 0, 600)).toBe(305);
  });
  it('dopo la sospensione del PC aspetta che la pagina si ricolleghi', () => {
    const isIdle = createIdleWatch({ startedAt: 0 });
    isIdle(1, 5_000);
    expect(isIdle(0, 3_600_000)).toBe(false);
    expect(isIdle(1, 3_605_000)).toBe(false);
  });
});
