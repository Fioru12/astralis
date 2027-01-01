/**
 * Dice quando un server è rimasto senza pagine aperte.
 *
 * @param {object} [options]
 * @param {number} [options.closedMs] attesa dopo la chiusura dell'ultima pagina
 * @param {number} [options.neverOpenedMs] attesa se nessuno ha mai aperto la pagina
 * @param {number} [options.startedAt]
 * @returns {(pages: number, now: number) => boolean}
 */
export function createIdleWatch({
  closedMs = 30_000,
  neverOpenedMs = 300_000,
  startedAt = Date.now(),
} = {}) {
  let lastSeen = startedAt;
  let lastCheck = startedAt;
  let opened = false;

  return (pages, now) => {
    // Il PC è stato in sospensione: le pagine devono avere il tempo di ricollegarsi.
    if (now - lastCheck > closedMs) lastSeen = now;
    lastCheck = now;
    if (pages > 0) {
      opened = true;
      lastSeen = now;
      return false;
    }
    return now - lastSeen > (opened ? closedMs : neverOpenedMs);
  };
}
