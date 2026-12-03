/* public.js – shared data loader for Home, About, and generic sections */
(() => {
  const API = '/api';

  async function apiFetch(path) {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) throw new Error('API error');
    return res.json();
  }

  // ----- Utility -----
  const esc = s => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  // ----- HOME PAGE -------------------------------------------------
  async function loadHome() {
    const data = await apiFetch('/content/home'); // endpoint should return all needed keys
    // hero
    document.getElementById('home-hero-eyebrow').textContent = data.hero_eyebrow;
    document.getElementById('home-hero-title').textContent = data.hero_title;
    document.getElementById('home-hero-subtitle').textContent = data.hero_subtitle;
    // crew
    document.getElementById('home-crew-title').textContent = data.crew_title;
    document.getElementById('home-crew-desc').textContent = data.crew_desc;
    // drive
    document.getElementById('home-drive-title').textContent = data.drive_title;
    document.getElementById('home-drive-desc').textContent = data.drive_desc;
    // CTA
    document.getElementById('home-cta-title').textContent = data.cta_title;
    document.getElementById('home-cta-desc').textContent = data.cta_desc;

    // Upcoming events grid
    const grid = document.getElementById('home-events-grid');
    grid.innerHTML = '';
    const events = await apiFetch('/content/events?limit=4');
    events.forEach(ev => {
      const card = document.createElement('div');
      card.className = 'event-card';
      card.innerHTML = `
        <div class="event-card__img-wrap"><img class="event-card__img" src="${esc(ev.image)}" alt="${esc(ev.title)}"></div>
        <div class="event-card__body">
          <h3 class="event-card__title">${esc(ev.title)}</h3>
          <p class="event-card__desc">${esc(ev.description)}</p>
          <div class="event-card__meta">
            <div class="event-meta-item"><span class="event-meta-item__label">Date</span><span class="event-meta-item__value">${new Date(ev.date).toLocaleDateString()}</span></div>
            <div class="event-meta-item"><span class="event-meta-item__label">Location</span><span class="event-meta-item__value">${esc(ev.location)}</span></div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // ----- ABOUT PAGE -------------------------------------------------
  async function loadAbout() {
    const data = await apiFetch('/content/about');
    // History section
    document.getElementById('about-club-badge').textContent = data.club_badge;
    document.getElementById('about-club-title').textContent = data.club_title;
    document.getElementById('about-club-p1').textContent = data.club_p1;
    document.getElementById('about-club-p2').textContent = data.club_p2;
    // Mission
    document.getElementById('about-mission-badge').textContent = data.mission_badge;
    document.getElementById('about-mission-title').textContent = data.mission_title;
    document.getElementById('about-mission-desc').textContent = data.mission_desc;

    // Vibes grid (dynamic cards)
    const vibes = await apiFetch('/content/vibes');
    const grid = document.getElementById('public-vibes-grid');
    grid.innerHTML = '';
    vibes.forEach(v => {
      const card = document.createElement('div');
      card.className = 'vibe-card';
      card.innerHTML = `
        <div class="vibe-card__icon"><svg viewBox="0 0 24 24"><path d="${esc(v.icon_path)}"/></svg></div>
        <h2>${esc(v.title)}</h2>
        <p>${esc(v.description)}</p>
      `;
      grid.appendChild(card);
    });

    // Events grid (same markup as home but full list)
    const events = await apiFetch('/content/events');
    const evGrid = document.getElementById('public-events-grid');
    evGrid.innerHTML = '';
    events.forEach(ev => {
      const card = document.createElement('div');
      card.className = 'event-card';
      card.innerHTML = `
        <div class="event-card__img-wrap"><img class="event-card__img" src="${esc(ev.image)}" alt="${esc(ev.title)}"></div>
        <div class="event-card__body">
          <h3 class="event-card__title">${esc(ev.title)}</h3>
          <p class="event-card__desc">${esc(ev.description)}</p>
          <div class="event-card__meta">
            <div class="event-meta-item"><span class="event-meta-item__label">Date</span><span class="event-meta-item__value">${new Date(ev.date).toLocaleDateString()}</span></div>
            <div class="event-meta-item"><span class="event-meta-item__label">Location</span><span class="event-meta-item__value">${esc(ev.location)}</span></div>
          </div>
        </div>
      `;
      evGrid.appendChild(card);
    });
  }

  // -----------------------------------------------------------------
  // Decide which loader to invoke based on URL
  // -----------------------------------------------------------------
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith('index.html') || path.endsWith('/') ) {
    loadHome().catch(console.error);
  } else if (path.endsWith('about.html')) {
    loadAbout().catch(console.error);
  } // other pages can add their own loader functions here
})();