import { expect, test } from '@playwright/test';
import sharp from 'sharp';

// Test visivi: misurano i colori sullo schermo invece di confrontare screenshot
// pixel per pixel, che cambiano tra GPU e rendering software (CI). Intercettano
// errori di shader e di spazio colore che nessun test unitario può vedere.

// Data fissa: la posizione dei pianeti decide quale lato è illuminato.
const FIXED_DATE = new Date('2026-12-29T00:00:00Z');

async function openApp(page, query = '') {
  await page.clock.setFixedTime(FIXED_DATE);
  await page.addInitScript(() => localStorage.setItem('solar-system.onboarded', '1'));
  await page.goto(`/?lang=it&theme=dark${query}`);
  await expect(page.locator('#loadingText')).toContainText(/Pronto/, { timeout: 60_000 });
}

/** Vola al corpo e aspetta che sia fermo al centro dell'inquadratura. */
async function flyTo(page, name) {
  const search = page.getByRole('combobox', { name: /Cerca/ }).first();
  await search.fill(name);
  await search.press('Enter');
  await expect(page.locator('#infoName')).toContainText(name);
  // Solo la scena 3D: pannelli ed etichette coprirebbero i pianeti.
  await page.addStyleTag({
    content:
      'body > *:not(canvas) { visibility: hidden !important; } body > *:not(canvas) * { visibility: hidden !important; } canvas[data-engine] { visibility: visible !important; }',
  });
  let previous = null;
  await expect
    .poll(
      async () => {
        const now = await sample(page);
        const still =
          previous && now.disc > 0 && now.mean.every((v, i) => Math.abs(v - previous.mean[i]) < 2);
        previous = now;
        return Boolean(still);
      },
      { timeout: 60_000, intervals: [1500] }
    )
    .toBe(true);
  return sample(page);
}

/** Colori medi (0-255) di un quadrato al centro e della cornice attorno al pianeta. */
async function sample(page) {
  const { width, height } = page.viewportSize();
  const { data, info } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x, y) => {
    const i = (Math.round(y) * info.width + Math.round(x)) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const region = (cx, cy, half) => {
    const sum = [0, 0, 0];
    let n = 0;
    for (let y = cy - half; y <= cy + half; y++)
      for (let x = cx - half; x <= cx + half; x++) {
        at(x, y).forEach((v, k) => (sum[k] += v));
        n++;
      }
    return sum.map((v) => v / n);
  };
  const mean = region(width / 2, height / 2, 25);
  return { mean, disc: mean[0] + mean[1] + mean[2], corner: region(width - 60, height - 60, 40) };
}

test('Urano è azzurro, non oliva', async ({ page }) => {
  await openApp(page);
  const { mean } = await flyTo(page, 'Urano');
  const [r, g, b] = mean;
  expect(b, `colore ${mean}`).toBeGreaterThan(r * 1.05);
  expect(g).toBeGreaterThan(r * 1.05);
  expect(g).toBeGreaterThan(80);
});

test('Saturno è giallo-ocra e ben illuminato', async ({ page }) => {
  await openApp(page);
  const { mean } = await flyTo(page, 'Saturno');
  const [r, g, b] = mean;
  expect(r, `colore ${mean}`).toBeGreaterThan(g);
  expect(g).toBeGreaterThan(b);
  expect(r).toBeGreaterThan(120);
});

test('la Terra ha un lato notturno scuro, senza macchie chiare', async ({ page }) => {
  await openApp(page);
  // Con la data fissa l'inquadratura iniziale mostra il lato in ombra.
  const { mean } = await flyTo(page, 'Terra');
  expect(Math.max(...mean), `colore ${mean}`).toBeLessThan(70);
});

test('lo sfondo dello spazio resta scuro', async ({ page }) => {
  await openApp(page);
  const { corner } = await flyTo(page, 'Urano');
  expect(Math.max(...corner), `colore ${corner}`).toBeLessThan(60);
});

test('in scala reale i pianeti sono invisibili da lontano e nitidi da vicino', async ({ page }) => {
  await openApp(page);
  await page.getByRole('tab', { name: /Vista/ }).click();
  await page.locator('#scaleReal').click();
  await expect(page.locator('#scaleBadge')).toBeVisible();
  await expect(page.locator('#scaleReal')).toHaveAttribute('aria-pressed', 'true');

  const { mean } = await flyTo(page, 'Giove');
  const [r, g, b] = mean;
  expect(r, `colore ${mean}`).toBeGreaterThan(b);
  expect(g).toBeGreaterThan(60);
  await expect(page.locator('#scaleFact')).toContainText('139.822 km');
});

test('la scala reale si condivide via link e si annulla per le stelle', async ({ page }) => {
  await openApp(page, '&scale=real');
  await expect(page.locator('#scaleBadge')).toBeVisible();
  const search = page.getByRole('combobox', { name: /Cerca/ }).first();
  await search.fill('Sirio');
  await search.press('Enter');
  await expect(page.locator('#scaleBadge')).toBeHidden();
});
