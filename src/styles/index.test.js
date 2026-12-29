import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('style.css richiama una volta sola ogni file di src/styles', () => {
  const imported = [
    ...readFileSync('style.css', 'utf8').matchAll(/@import '\.\/src\/styles\/(.+?)'/g),
  ].map((m) => m[1]);
  const files = readdirSync('src/styles').filter((f) => f.endsWith('.css'));
  expect(imported.sort()).toEqual(files.sort());
});
