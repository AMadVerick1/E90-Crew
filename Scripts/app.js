// Scripts/app.js
// -------------------------------------------------------------------
// Runs on **every** page load. Detects the current pathname and
// calls the appropriate data‑loader(s).
// -------------------------------------------------------------------
import { loadSiteContent, loadVibes, loadPerks, loadEvents } from './utils.js';
import { getToken, logout } from './auth.js';

// Exported for older page‑specific scripts (if they still call it)
export async function initHome() {
  await loadSiteContent();           // hero, crew, drive, CTA texts
  await loadPerks();                 // perks grid
  await loadEvents({ preview: true }); // three upcoming convoys
}
export async function initAbout() {
  await loadSiteContent();           // may contain additional “about” keys
  await loadVibes();                 // vibe cards
}
export async function initContact() {
  // Contact page currently only needs static site content (address, email)
  await loadSiteContent();
}

/* ------------------- Navigation helpers ------------------- */
function updateNavForUser(user) {
  // Example: show a logout button when a user is logged in
  const nav = document.getElementById('nav');
  if (!nav) return;
  const loginBtn = nav.querySelector('#login-btn');
  const logoutBtn = nav.querySelector('#logout-btn');
  if (user) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
  } else {
    if (loginBtn) loginBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'none';
  }
}

/* ------------------- Main bootstrap ------------------- */
(async () => {
  const path = window.location.pathname;

  // -------------------------------------------------
  // 1️⃣ Load generic site content on **every** page
  // -------------------------------------------------
  await loadSiteContent().catch(console.warn); // ignore if API down

  // -------------------------------------------------
  // 2️⃣ Page‑specific initialisers
  // -------------------------------------------------
  if (path.endsWith('/') || path.endsWith('/index.html')) {
    await initHome();
  } else if (path.includes('/about')) {
    await initAbout();
  } else if (path.includes('/contact')) {
    await initContact();
  } else if (path.includes('/admin')) {
    // admin.js will import its own init function later
  }

  // -------------------------------------------------
  // 3️⃣ Auth UI (login modal)
  // -------------------------------------------------
  const token = getToken();
  if (token) {
    // Optionally fetch `/auth/me` to get user details
    try {
      const { user } = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(r => r.json());
      updateNavForUser(user);
    } catch (e) {
      console.warn('Invalid token – clearing');
      clearToken();
      updateNavForUser(null);
    }
  }

  // Hook logout button if present
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async e => {
      e.preventDefault();
      await logout();
      window.location.reload();
    });
  }
})();