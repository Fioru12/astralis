// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundManager } from '../core/soundManager.js';
import { CustomCursor } from './customCursor.js';
import { ParticleEffects } from './particleEffects.js';

let frames;
beforeEach(() => {
  frames = new Map();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (cb) => (frames.set(++id, cb), id));
  vi.stubGlobal('cancelAnimationFrame', (n) => frames.delete(n));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

it('il cursore si ferma quando è nascosto e riparte una volta sola', () => {
  const cursor = new CustomCursor();
  cursor.init();
  expect(frames.size).toBe(1);
  cursor.hide();
  expect(frames.size).toBe(0);
  cursor.show();
  cursor.show();
  expect(frames.size).toBe(1);
});

it('le particelle non raddoppiano il lavoro se mostrate due volte', () => {
  const fx = new ParticleEffects();
  fx.canvas = document.createElement('canvas');
  fx.ctx = { clearRect() {} };
  fx.show();
  fx.show();
  expect(frames.size).toBe(1);
  fx.hide();
  expect(frames.size).toBe(0);
});

it("l'audio si sospende a scheda nascosta o spento, e riprende solo se attivo", () => {
  vi.useFakeTimers();
  const sound = new SoundManager();
  sound.ctx = { suspend: vi.fn(), resume: vi.fn() };
  sound.enabled = true;
  sound.setPageHidden(true);
  expect(sound.ctx.suspend).toHaveBeenCalledTimes(1);
  sound.setPageHidden(false);
  expect(sound.ctx.resume).toHaveBeenCalledTimes(1);
  sound.enabled = false;
  sound.setPageHidden(true);
  sound.setPageHidden(false);
  expect(sound.ctx.resume).toHaveBeenCalledTimes(1);
});
