import { defineConfig } from 'vite';
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { configDefaults } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
    coverage: {
      // Tutti i sorgenti, anche quelli che nessun test importa (es. main.js):
      // altrimenti la percentuale sembra più alta di quella reale.
      include: ['src/**/*.js'],
      // Pavimento verificato il 29/12/2026 (35.3/30.1/38.7/36.4). È più basso
      // del precedente (54) solo perché ora conta tutti i file: alzarlo
      // aggiungendo test, mai abbassarlo per far passare la CI.
      thresholds: {
        statements: 35,
        branches: 29,
        functions: 38,
        lines: 36,
      },
    },
  },
  base: './',
  plugins: [
    {
      // CSP solo in produzione: in dev Vite usa websocket HMR e script dinamici.
      // style-src 'unsafe-inline' serve per gli stili inline dei pannelli;
      // img-src https: per le immagini APOD (host variabile).
      name: 'inject-csp',
      apply: 'build',
      transformIndexHtml(html) {
        const csp = [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data:",
          "connect-src 'self' https://api.nasa.gov",
          "worker-src 'self'",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; ');
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
        );
      },
    },
    {
      name: 'copy-runtime-textures',
      closeBundle() {
        cpSync(resolve('assets/textures/optimized'), resolve('dist/assets/textures/optimized'), {
          recursive: true,
          filter: (source) => extname(source) === '' || extname(source) === '.webp',
        });
        // Inietta i chunk JS/CSS con hash nel precache del SW: senza,
        // i chunk richiesti prima del clients.claim() non entrano mai in
        // cache e il reload offline fallisce (ERR_FAILED).
        const assetsDir = resolve('dist/assets');
        const chunks = readdirSync(assetsDir)
          .filter((f) => f.endsWith('.js') || f.endsWith('.css'))
          .map((f) => `./assets/${f}`)
          .sort();
        // Precarica anche le texture ottimizzate (12 WebP): primo avvio
        // offline completo dopo una sola visita online.
        const texturesDir = resolve('dist/assets/textures/optimized');
        const textures = readdirSync(texturesDir)
          .filter((f) => f.endsWith('.webp'))
          .map((f) => `./assets/textures/optimized/${f}`)
          .sort();
        const swPath = join('dist', 'sw.js');
        const sw = readFileSync(swPath, 'utf8');
        // Nome cache legato al contenuto: i chunk hanno l'hash nel nome e
        // index.html cambia a ogni build rilevante.
        const buildId = createHash('sha256')
          .update(chunks.join('|'))
          .update(readFileSync(join('dist', 'index.html')))
          .digest('hex')
          .slice(0, 12);
        const out = sw
          .replace(
            "const CACHE_NAME = 'astralis-dev';",
            `const CACHE_NAME = 'astralis-${buildId}';`
          )
          .replace('const BUILD_ASSETS = [];', `const BUILD_ASSETS = ${JSON.stringify(chunks)};`)
          .replace(
            'const TEXTURE_ASSETS = [];',
            `const TEXTURE_ASSETS = ${JSON.stringify(textures)};`
          );
        if (out === sw || out.includes("'astralis-dev'"))
          throw new Error('SW placeholders not found in dist/sw.js');
        writeFileSync(swPath, out);
      },
    },
  ],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'oxc',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Vite 8 usa Rolldown: niente manualChunks (la forma a oggetto non
        // è supportata, quella a funzione infilava il core di three dentro
        // bodies-modules creando three-vendor -> bodies-modules circolare).
        // codeSplitting.groups è l'API nativa e isola three correttamente.
        codeSplitting: {
          groups: [
            { name: 'three-vendor', test: /node_modules[\\/]three[\\/]/ },
            { name: 'gui-vendor', test: /node_modules[\\/]lil-gui[\\/]/ },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    open: true,
    middlewareMode: false,
    hmr: {
      overlay: false,
    },
  },
  logLevel: 'warn',
});
