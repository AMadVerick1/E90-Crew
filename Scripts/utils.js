// Scripts/utils.js
// -------------------------------------------------------------------
// Generic data loaders – each returns a Promise that resolves to the data.
// -------------------------------------------------------------------
import { API_BASE } from './config.js';
import { fetchJson } from './auth.js';

/* -------- Site‑wide content (hero, crew, drive, CTA, etc.) -------- */
export async function loadSiteContent() {
  const { content } = await fetchJson(`${API_BASE}/content/site`);
  // Populate every placeholder by its ID
  for (const [key, value] of Object.entries(content)) {
    const el = document.getElementById(`site-${key}`) || document.getElementById(key);
    if (el) el.textContent = value;
  }
}

/* -------------------- Vibes (About page) ----------------------- */
export async function loadVibes() {
  const { vibes } = await fetchJson(`${API_BASE}/content/vibes`);
  const container = document.getElementById('public-vibes-grid');
  if (!container) return;
  container.innerHTML = vibes.map(v => `
    <div class="vibe-card">
      <span class="vibe-icon">${v.icon || '✨'}</span>
      <h3 class="vibe-title">${escapeHtml(v.title)}</h3>
      <p class="vibe-desc">${escapeHtml(v.description)}</p>
    </div>
  `).join('');
}

/* -------------------- Perks (Home page) ----------------------- */
export async function loadPerks() {
  const { perks } = await fetchJson(`${API_BASE}/content/perks`);
  const container = document.getElementById('public-perks-grid');
  if (!container) return;
  container.innerHTML = perks.map(p => `
    <div class="perk-card">
      <p>${escapeHtml(p.text)}</p>
    </div>
  `).join('');
}

/* -------------------- Events (Home & Events page) ---------------- */
export async function loadEvents({ preview = false } = {}) {
  // `preview` means we only need the first 3 items (home page)
  const endpoint = preview ? `${API_BASE}/events?limit=3` : `${API_BASE}/events`;
  const { events } = await fetchJson(endpoint);
  const container = document.getElementById(preview ? 'home-events-grid' : 'events-grid');
  if (!container) return;
  container.innerHTML = events.map(ev => `
    <div class="event-card">
      <img src="${escapeHtml(ev.image_url)}" alt="${escapeHtml(ev.title)}" class="event-img"/>
      <div class="event-body">
        <span class="event-badge">${escapeHtml(ev.type?.toUpperCase() || 'RUN')}</span>
        <h3 class="event-title">${escapeHtml(ev.title)}</h3>
        <p class="event-desc">${escapeHtml(truncate(ev.description, 80))}</p>
        <div class="event-meta">
          <span>📅 ${formatDate(ev.date)}</span>
          <span>📍 ${escapeHtml(ev.location)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

/* -------------------- Enquiries (Admin dashboard) ---------------- */
export async function loadEnquiries() {
  const { enquiries, counts } = await fetchJson(`${API_BASE}/enquiries`);
  // Populate a table – implementation left to admin.js (see later)
  return { enquiries, counts };
}

/* -------------------- Helper functions (private) ---------------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function truncate(str, n = 70) {
  return str && str.length > n ? str.slice(0, n) + '…' : str || '';
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
}