import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppState } from './appState.js';

const NOW = new Date('2026-06-01T12:00:00Z');

describe('stato condiviso', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('senza data fissata segue l’orologio più lo scarto accumulato', () => {
    const state = createAppState();
    state.timeOffsetMs = 60_000;
    expect(state.simDate().getTime()).toBe(NOW.getTime() + 60_000);
  });

  it('una data fissata vince sull’orologio, e null riporta a oggi', () => {
    const state = createAppState();
    const date = new Date('1969-07-20T20:17:00Z');
    state.setDate(date);
    expect(state.simDate()).toBe(date);
    expect(state.timeOffsetMs).toBe(date.getTime() - NOW.getTime());
    state.setDate(null);
    expect(state.simDate().getTime()).toBe(NOW.getTime());
  });
});
