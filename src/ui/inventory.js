import { escapeHtml } from '../utils/sanitize.js';
import { getLang, t } from '../i18n/index.js';
import { getBodyLabel } from '../data/celestialData.js';

const invSections = [
  { titleKey: 'inv_planets', filter: (b) => b.type === 'planet' },
  { titleKey: 'inv_moons', filter: (b) => b.type === 'moon' },
  { titleKey: 'inv_dwarfs', filter: (b) => b.type === 'dwarf' },
  { titleKey: 'inv_comets', filter: (b) => b.type === 'comet' },
  { titleKey: 'inv_asteroids', filter: (b) => b.type === 'asteroid' },
];

export function buildInventory(invList, allBodies, selectBody) {
  if (!invList) return;
  invList.innerHTML = '';
  invSections.forEach((sec) => {
    const bodies = allBodies.filter(sec.filter);
    if (!bodies.length) return;
    const header = document.createElement('div');
    header.className = 'inv-section-header';
    header.textContent = t(sec.titleKey);
    invList.appendChild(header);
    bodies.forEach((body) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'inv-item';
      item.dataset.key = body.key;
      item.setAttribute('aria-label', getBodyLabel(body, getLang()));
      item.innerHTML = `<span class="inv-icon">${escapeHtml(
        body.icon
      )}</span><span class="inv-name">${escapeHtml(
        getBodyLabel(body, getLang())
      )}</span><span class="inv-dist" id="idist_${body.key}">--</span>`;
      item.addEventListener('click', () => selectBody(body));
      invList.appendChild(item);
    });
  });
}

export function updateInventoryDistances(allBodies, AU) {
  allBodies.forEach((b) => {
    const el = document.getElementById('idist_' + b.key);
    if (!el || !b.pivot) return;
    const distAU = b.pivot.position.length() / AU;
    el.textContent = distAU < 0.01 ? '\u2605' : distAU.toFixed(2) + ' AU';
  });
}

export function filterInventory(invList, q) {
  if (!invList) return;
  const query = q.toLowerCase();
  invList.querySelectorAll('.inv-item').forEach((item) => {
    const name = item.querySelector('.inv-name')?.textContent.toLowerCase() || '';
    item.style.display = name.includes(query) ? '' : 'none';
  });
  invList.querySelectorAll('.inv-section-header').forEach((h) => {
    const next = h.nextElementSibling;
    h.style.display = next && next.style.display !== 'none' ? '' : 'none';
  });
}

export function highlightInventory(invList, key) {
  if (!invList) return;
  invList.querySelectorAll('.inv-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.key === key);
  });
}

/** Collega pulsanti e ricerca dell'inventario; restituisce la funzione che lo apre o chiude. */
export function setupInventoryPanel(ui) {
  function toggleInventory() {
    if (!ui.invPanel) return;
    const open = ui.invPanel.style.opacity === '1';
    if (open) {
      ui.invPanel.style.opacity = '0';
      ui.invPanel.style.pointerEvents = 'none';
      ui.invPanel.style.transform = 'translateY(-50%) translateX(100%)';
    } else {
      ui.invPanel.style.opacity = '1';
      ui.invPanel.style.pointerEvents = 'auto';
      ui.invPanel.style.transform = 'translateY(-50%) translateX(0)';
    }
  }
  if (ui.invToggle) ui.invToggle.onclick = () => toggleInventory();
  const invCloseBtn = document.getElementById('inventoryClose');
  if (invCloseBtn) invCloseBtn.onclick = () => toggleInventory();
  if (ui.invSearch)
    ui.invSearch.addEventListener('input', () => filterInventory(ui.invList, ui.invSearch.value));

  return toggleInventory;
}
