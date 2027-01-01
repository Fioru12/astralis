#!/usr/bin/env node
/**
 * Server di sviluppo che si spegne da solo (npm run dev:auto).
 *
 * Ogni pagina aperta tiene un collegamento con Vite: quando si chiude l'ultima,
 * dopo una breve attesa (ricariche, cambio pagina) il server si chiude.
 * Vite gira in questo stesso processo: un processo figlio, su Windows,
 * resterebbe acceso dopo la chiusura del padre.
 */
import { createServer } from 'vite';
import { createIdleWatch } from './scripts/idle-watch.js';

const CHECK_MS = 5_000;

const server = await createServer();
await server.listen();

const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5173/';
console.log(`ASTRALIS è pronto: ${url}`);
console.log('Il server si spegne da solo quando chiudi la pagina.');

const isIdle = createIdleWatch();
setInterval(async () => {
  if (!isIdle(server.ws.clients.size, Date.now())) return;
  console.log('Nessuna pagina aperta: server spento.');
  // Se la chiusura si blocca, si esce comunque.
  setTimeout(() => process.exit(0), 3_000).unref();
  await server.close();
  process.exit(0);
}, CHECK_MS);
