// @vitest-environment jsdom
import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { setupKeyboardShortcuts } from './keyboardShortcuts.js';

const names = ['enterFly', 'exitFly', 'enterFollow', 'jumpToNow', 'jumpYears', 'toggleInventory'];
const spies = Object.fromEntries(names.map((name) => [name, vi.fn()]));
const features = { toggleQuiz: vi.fn(), getObservatoryIfCreated: () => null };
const state = { selectedBody: null };
const CAM = { mode: 'orbit' };
const starSelection = { clear: vi.fn(() => false) };
let keys;

const press = (key, target = window, init = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));

beforeAll(() => {
  keys = setupKeyboardShortcuts({
    state,
    ui: {},
    CAM,
    hint: vi.fn(),
    ...spies,
    starSelection,
    debugGui: { toggle: () => true },
    minimap: { toggle: () => true },
    viewPresets: { toggle: vi.fn() },
    features,
  });
});
beforeEach(() => vi.clearAllMocks());

it('salta nel tempo e apre l’inventario', () => {
  ['[', '}', 'r', 'j'].forEach((key) => press(key, document.body));
  expect(spies.jumpYears.mock.calls).toEqual([[-1], [10]]);
  expect(spies.jumpToNow).toHaveBeenCalledOnce();
  expect(spies.toggleInventory).toHaveBeenCalledOnce();
});

it('ignora i tasti mentre si scrive e le ripetizioni', () => {
  const input = document.body.appendChild(document.createElement('input'));
  press('q', input);
  press('q', document.body, { repeat: true });
  expect(features.toggleQuiz).not.toHaveBeenCalled();
  press('q', document.body);
  expect(features.toggleQuiz).toHaveBeenCalledOnce();
});

it('2 segue il corpo solo se ce n’è uno scelto', () => {
  press('2', document.body);
  expect(spies.enterFollow).not.toHaveBeenCalled();
  state.selectedBody = { key: 'Mars' };
  press('2', document.body);
  expect(spies.enterFollow).toHaveBeenCalledWith(state.selectedBody);
});

it('Esc annulla la selezione delle stelle ed esce dal volo', () => {
  CAM.mode = 'fly';
  press('Escape', document.body);
  expect(spies.exitFly).toHaveBeenCalledOnce();
  expect(starSelection.clear).toHaveBeenCalledOnce();
});

it('tiene i tasti premuti per il volo libero', () => {
  press('w', document.body);
  expect(keys.w).toBe(true);
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w' }));
  expect(keys.w).toBe(false);
});
