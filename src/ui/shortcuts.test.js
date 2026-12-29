// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onLangChange, setLang, t } from '../i18n/index.js';
import { ShortcutsPanel } from './shortcuts.js';

const panels = () => document.querySelectorAll('#shortcutsPanel');

describe('aiuto delle scorciatoie', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    setLang('it');
  });
  afterEach(() => vi.useRealTimers());

  it('aperto, si traduce restando uno solo', () => {
    const help = new ShortcutsPanel();
    help.show();
    setLang('en');
    expect(panels()).toHaveLength(1);
    expect(panels()[0].querySelector('h2').textContent).toBe(t('shortcuts_title'));
    help.hide();
  });

  it('chiuso, il cambio lingua non lo riapre', () => {
    const help = new ShortcutsPanel();
    help.toggle();
    help.toggle();
    vi.runAllTimers();
    setLang('en');
    expect(panels()).toHaveLength(0);
  });

  it('si riapre anche durante la dissolvenza di chiusura', () => {
    const help = new ShortcutsPanel();
    help.toggle();
    help.toggle();
    help.toggle();
    vi.runAllTimers();
    expect(panels()).toHaveLength(1);
    help.hide();
  });
});

it('chi si registra durante il cambio lingua non blocca la pagina', () => {
  const calls = [];
  const off = [];
  const add = () => {
    calls.push(1);
    if (calls.length < 50) off.push(onLangChange(add));
  };
  off.push(onLangChange(add));
  setLang('en');
  off.forEach((stop) => stop());
  expect(calls).toHaveLength(1);
});
