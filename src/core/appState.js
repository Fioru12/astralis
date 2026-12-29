/**
 * @file appState.js
 * @description Stato condiviso dell'app: tempo simulato, corpo scelto e vista attiva.
 */

export function createAppState() {
  return {
    paused: false,
    /** Scarto fra tempo simulato e reale, usato quando non c'è una data fissata. */
    timeOffsetMs: 0,
    /** Data fissata (salti nel tempo, eclissi, indirizzo): blocca l'orologio. */
    customDate: null,
    selectedBody: null,
    galaxyMapMode: false,
    localBubbleMode: false,
    graphicsQuality: 'high',

    simDate() {
      return this.customDate || new Date(Date.now() + this.timeOffsetMs);
    },
    /** Fissa la data simulata; `null` torna al presente. */
    setDate(date) {
      this.customDate = date;
      this.timeOffsetMs = date ? date.getTime() - Date.now() : 0;
    },
  };
}
