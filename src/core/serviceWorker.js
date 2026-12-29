/**
 * @file serviceWorker.js
 * @description Registra il service worker in produzione e lo rimuove in sviluppo.
 */

export function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
    return;
  }
  // In sviluppo intercetterebbe gli asset di Vite: con il server riavviato
  // restituirebbe 503 al posto dell'errore reale.
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => Promise.all(registrations.map((r) => r.unregister())))
    .catch(() => {});
}
