import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { it as itDict } from './it.js';
import { en as enDict } from './en.js';

// t() restituisce la chiave se la traduzione manca: "t('x') || testo" non
// ripiega mai sul testo e all'utente appare la chiave grezza.
const sources = [
  'index.html',
  ...readdirSync('src', { recursive: true })
    .filter((f) => f.endsWith('.js') && !f.endsWith('.test.js'))
    .map((f) => join('src', f)),
];
const KEY_RE = /(?<![\w.$])t\(\s*['"](\w+)['"]|data-i18n[\w-]*="(\w+)"/g;

describe('chiavi di traduzione', () => {
  it('ogni chiave usata nel codice esiste in italiano e in inglese', () => {
    const missing = [];
    for (const file of sources) {
      for (const m of readFileSync(file, 'utf8').matchAll(KEY_RE)) {
        const key = m[1] || m[2];
        if (!(key in itDict) || !(key in enDict)) missing.push(`${key} (${file})`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('i dizionari hanno le stesse chiavi', () => {
    expect(Object.keys(enDict).sort()).toEqual(Object.keys(itDict).sort());
  });

  it('ogni suggerimento in index.html è traducibile', () => {
    const html = readFileSync('index.html', 'utf8');
    const count = (re) => (html.match(re) || []).length;
    expect(count(/ data-i18n-tooltip=/g)).toBe(count(/ data-tooltip=/g));
  });
});
