// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fadeOutAndRemove, openDetailCard, openFullscreen } from './inspector/modalKit.js';
import { isSceneCovered } from './sceneCover.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

it('la scena è coperta solo a dissolvenza finita, e torna subito alla chiusura', () => {
  const el = openFullscreen('vista', '', 'black');
  expect(isSceneCovered()).toBe(false);
  vi.advanceTimersByTime(500);
  expect(isSceneCovered()).toBe(true);
  fadeOutAndRemove(el);
  expect(isSceneCovered()).toBe(false);
});

it('una vista chiusa durante la dissolvenza non copre nulla', () => {
  fadeOutAndRemove(openFullscreen('vista', '', 'black'));
  vi.advanceTimersByTime(1000);
  expect(isSceneCovered()).toBe(false);
});

it('le schede semitrasparenti non coprono la scena', () => {
  openDetailCard('scheda', '');
  vi.advanceTimersByTime(1000);
  expect(isSceneCovered()).toBe(false);
});
