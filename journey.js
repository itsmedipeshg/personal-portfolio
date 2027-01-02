/* ==========================================================================
   JOURNEY 3D INTERACTIVE TEMPLATE CONTROLLER
   Hydrates dynamically from data/site-content.json?id=<slug>
   Zero fabricated personal facts — clean template slots where Dipesh fills in
   his own story, day-by-day itinerary, photos, and YouTube link.
   ========================================================================== */

(() => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Moon theme toggle synced with personal-space.html
  const moonToggle = document.getElementById('moon-toggle');
  const darkSweep = document.getElementById('dark-sweep');
  let isWarm = false;
  const setTheme = (warm, animate = false) => {
    isWarm = warm;
    if (warm) {
      document.documentElement.setAttribute('data-theme', 'warm');
      moonToggle?.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-theme');
      moonToggle?.setAttribute('aria-pressed', 'false');
      if (animate && darkSweep) {
        darkSweep.classList.remove('active');
        void darkSweep.offsetWidth;
        darkSweep.classList.add('active');
      }
    }
    try { localStorage.setItem('canopy-theme', warm ? 'warm' : 'dark'); } catch {}
  };
  try { if (localStorage.getItem('canopy-theme') === 'warm') setTheme(true, false); } catch {}
  moonToggle?.addEventListener('click', () => setTheme(!isWarm, isWarm));

  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  navToggle?.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  // Gentle ambient firefly canvas
  const canvas = document.getElementById('spores-canvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, { passive: true });
    const dots = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.6,
      vy: -(Math.random() * 0.22 + 0.05),
      phase: Math.random() * Math.PI * 2
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of dots) {
        p.phase += 0.015;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * 0.18;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const a = 0.25 + (Math.sin(p.phase * 2) + 1) * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isWarm ? `rgba(255, 214, 130, ${a})` : `rgba(110, 212, 156, ${a})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // 3D hero card pointer tilt
  const heroCard = document.getElementById('j-hero-card');
  const heroBg = document.getElementById('j-hero-bg');
  if (heroCard && window.matchMedia('(pointer: fine)').matches) {
    heroCard.addEventListener('pointermove', (e) => {
      const r = heroCard.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * 9;
      const rx = (0.5 - py) * 7;
      heroCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      heroCard.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      heroCard.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      if (heroBg) {
        heroBg.style.transform = `translate3d(${((0.5 - px) * 14).toFixed(1)}px, ${((0.5 - py) * 10).toFixed(1)}px, 0) scale(1.04)`;
      }
    });
    heroCard.addEventListener('pointerleave', () => {
      heroCard.style.transform = '';
      if (heroBg) heroBg.style.transform = '';
    });
  }

  // Helper: extract YouTube video ID cleanly from watch, youtu.be, shorts, or embed URLs
  const getYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
    ];
    for (const re of patterns) {
      const m = trimmed.match(re);
      if (m) return m[1];
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(trimmed) ? trimmed : '';
  };

  // Approximate real Nepal coordinates fallback by journey ID (if missing in JSON)
  const DEFAULT_MAPS = {
    'gosaikunda-2018': {
      center: [28.0819, 85.4153],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Start point', coords: [27.7172, 85.3240] },
        { name: 'Dhunche / Trailhead', note: 'Rasuwa', coords: [28.1114, 85.2974] },
        { name: 'Gosaikunda Lake', note: 'Destination • 2018', coords: [28.0819, 85.4153] }
      ]
    },
    'langtang-valley': {
      center: [28.2139, 85.5611],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Start point', coords: [27.7172, 85.3240] },
        { name: 'Syabrubesi', note: 'Trailhead', coords: [28.1618, 85.3370] },
        { name: 'Langtang Valley', note: 'Main route', coords: [28.2139, 85.5611] }
      ]
    },
    'shey-phoksundo': {
      center: [29.2025, 82.9502],
      zoom: 10,
      waypoints: [
        { name: 'Dunai / Suligad', note: 'Dolpo gateway', coords: [28.9539, 82.9056] },
        { name: 'Shey Phoksundo Lake', note: 'Lower Dolpo', coords: [29.2025, 82.9502] }
      ]
    },
    'bungee-the-cliff': {
      center: [28.2151, 83.6716],
      zoom: 12,
      waypoints: [
        { name: 'Pokhara', note: 'Approach', coords: [28.2096, 83.9856] },
        { name: 'The Cliff, Kushma', note: 'Bungee site', coords: [28.2151, 83.6716] }
      ]
    },
    'ride-to-mustang': {
      center: [28.85, 83.82],
      zoom: 9,
      waypoints: [
        { name: 'Pokhara', note: 'Ride start', coords: [28.2096, 83.9856] },
        { name: 'Jomsom', note: 'Mustang valley', coords: [28.7825, 83.7297] },
        { name: 'Lo Manthang / Mustang', note: 'High desert', coords: [29.1833, 83.9500] }
      ]
    },
    'annapurna-base-camp': {
      center: [28.5300, 83.8780],
      zoom: 10,
      waypoints: [
        { name: 'Pokhara', note: 'Gateway', coords: [28.2096, 83.9856] },
        { name: 'Annapurna Base Camp', note: 'Sanctuary', coords: [28.5300, 83.8780] }
      ]
    },
    'manang-tilicho-lake': {
      center: [28.675, 83.94],
      zoom: 10,
      waypoints: [
        { name: 'Manang', note: 'Acclimatization hub', coords: [28.6667, 84.0222] },
        { name: 'Tilicho Lake', note: 'High glacial lake', coords: [28.6869, 83.8548] }
      ]
    },
    'mardi-himal-base-camp': {
      center: [28.4770, 83.9160],
      zoom: 11,
      waypoints: [
        { name: 'Pokhara', note: 'Gateway', coords: [28.2096, 83.9856] },
        { name: 'Mardi Himal Base Camp', note: 'Ridge destination', coords: [28.4770, 83.9160] }
      ]
    },
    'solo-panchpokhari': {
      center: [28.0375, 85.7161],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Solo start', coords: [27.7172, 85.3240] },
        { name: 'Panchpokhari', note: 'Five sacred lakes', coords: [28.0375, 85.7161] }
      ]
    },
    'north-abc-camping': {
      center: [28.5600, 83.8500],
      zoom: 10,
      waypoints: [
        { name: 'Pokhara', note: 'Gateway', coords: [28.2096, 83.9856] },
        { name: 'North ABC Route', note: 'Camping approach', coords: [28.5600, 83.8500] }
      ]
    },
    'ride-palpa-butwal-lumbini-sauraha': {
      center: [27.68, 83.95],
      zoom: 8,
      waypoints: [
        { name: 'Palpa (Tansen)', note: 'Stop 1 • Hills', coords: [27.8685, 83.5467] },
        { name: 'Butwal', note: 'Stop 2 • Foothills', coords: [27.6866, 83.4323] },
        { name: 'Lumbini', note: 'Stop 3 • Terai', coords: [27.4698, 83.2757] },
        { name: 'Sauraha (Chitwan)', note: 'Stop 4 • Finish', coords: [27.5790, 84.4945] }
      ]
    },
    'bhote-koshi-rafting': {
      center: [27.8500, 85.9167],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Drive east', coords: [27.7172, 85.3240] },
        { name: 'Bhote Koshi River', note: 'Rafted 3 times', coords: [27.8500, 85.9167] }
      ]
    },
    'sailung-trek': {
      center: [27.5833, 85.9667],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Start point', coords: [27.7172, 85.3240] },
        { name: 'Sailung Hills', note: 'Dolakha / Ramechhap', coords: [27.5833, 85.9667] }
      ]
    },
    'tsho-rolpa-lake': {
      center: [27.8617, 86.4750],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Drive east', coords: [27.7172, 85.3240] },
        { name: 'Tsho Rolpa Lake', note: 'Rolwaling Valley', coords: [27.8617, 86.4750] }
      ]
    },
    'gosaikunda-return-ride': {
      center: [28.0819, 85.4153],
      zoom: 10,
      waypoints: [
        { name: 'Kathmandu', note: 'Bike start', coords: [27.7172, 85.3240] },
        { name: 'Dhunche Highway', note: 'Rasuwa', coords: [28.1114, 85.2974] },
        { name: 'Gosaikunda Area', note: 'Before flash flood', coords: [28.0819, 85.4153] }
      ]
    }
  };

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const init3DCardTilt = (el) => {
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.transform = `rotateX(${((0.5 - py) * 10).toFixed(2)}deg) rotateY(${((px - 0.5) * 12).toFixed(2)}deg) translateZ(8px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  };

  // Load CMS data & render matching journey
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'gosaikunda-2018';

  fetch(`data/site-content.json?t=${Math.floor(Date.now() / 30000)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const list = Array.isArray(data?.travelStories) ? data.travelStories : [];
      if (!list.length) return;
      let idx = list.findIndex((j) => j.id === requestedId);
      if (idx === -1) idx = 0;
      const j = list[idx];
      const num = String(idx + 1).padStart(2, '0');
      const total = String(list.length).padStart(2, '0');
      const prev = list[(idx - 1 + list.length) % list.length];
      const next = list[(idx + 1) % list.length];

      document.title = `${j.title} — Dipesh Ghimire | Trekking Journey ${num}/${total}`;

      // Top nav chapter indicators
      const chCount = document.getElementById('j-chapter-count');
      if (chCount) chCount.textContent = `${num} / ${total}`;
      document.getElementById('j-prev-top')?.setAttribute('href', `journey.html?id=${encodeURIComponent(prev.id)}`);
      document.getElementById('j-next-top')?.setAttribute('href', `journey.html?id=${encodeURIComponent(next.id)}`);

      // Hero
      const bgImg = j.image || 'assets/hero-forest.jpg';
      if (heroBg) {
        heroBg.src = bgImg;
        heroBg.alt = j.title;
      }
      document.getElementById('j-num').textContent = `CHAPTER ${num}`;
      document.getElementById('j-badge').textContent = j.badge || 'Trekking';
      document.getElementById('j-date-badge').textContent = j.date || 'NEPAL';
      document.getElementById('j-title').textContent = j.title;
      document.getElementById('j-summary').textContent = j.summary || '';

      // Quick facts (honest — never fabricate unknown values!)
      const factsEl = document.getElementById('j-facts');
      const facts = [
        { label: 'REGION', val: j.region || j.plateLabel || 'Nepal Himalayas', sub: 'Location' },
        { label: 'STYLE', val: j.badge || 'Trekking', sub: 'Adventure type' },
        { label: 'ELEVATION', val: j.altitude && j.altitude !== '—' ? j.altitude : 'Add later', sub: j.altitudeLabel || 'Max altitude' },
        { label: 'BEST SEASON', val: j.season && j.season !== '—' ? j.season : 'Add later', sub: j.seasonLabel || 'Season / Month' }
      ];
      if (factsEl) {
        factsEl.innerHTML = facts
          .map((f) => `<div class="j-fact glass-card"><span class="mono-label">${esc(f.label)}</span><strong>${esc(f.val)}</strong><span>${esc(f.sub)}</span></div>`)
          .join('');
      }

      // Personal Story
      const prose = document.getElementById('j-story-prose');
      if (prose) {
        if (j.story && j.story.trim()) {
          prose.innerHTML = j.story
            .split(/\n\s*\n/)
            .map((p) => `<p>${esc(p.trim())}</p>`)
            .join('');
        } else {
          prose.innerHTML = `
            <p>${esc(j.summary)}</p>
            <p><em>[Personal Story Template — add your full memory here: who you went with, the toughest climb, the funniest moment on the trail, what the weather felt like, and what stayed with you after getting back to Kathmandu.]</em></p>
            <p><em>You can edit this directly inside <code>data/site-content.json</code> under <code>story</code> (use blank lines between paragraphs) or send me your rough notes &amp; I&rsquo;ll publish them cleanly!</em></p>`;
        }
      }

      document.getElementById('j-side-when').textContent = j.date && !j.date.startsWith('CHAPTER') ? j.date : 'To be added';
      document.getElementById('j-side-dist').textContent = j.distance && j.distance !== '—' ? j.distance : 'To be added';
      document.getElementById('j-side-region').textContent = j.region || 'Nepal';

      // Interactive 3D Tilt Map (Leaflet + OpenTopoMap)
      const mapCfg = j.map || DEFAULT_MAPS[j.id] || DEFAULT_MAPS['gosaikunda-2018'];
      const mapPerspective = document.getElementById('j-map-perspective');
      const btn2d = document.getElementById('map-2d-btn');
      const btn3d = document.getElementById('map-3d-btn');
      const hud = document.getElementById('j-map-hud');
      const wpList = document.getElementById('j-waypoints');

      if (window.L && document.getElementById('journey-map')) {
        const map = window.L.map('journey-map', {
          center: mapCfg.center,
          zoom: mapCfg.zoom || 10,
          scrollWheelZoom: false
        });

        window.L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
          maxZoom: 16,
          attribution: '&copy; OpenStreetMap &bull; OpenTopoMap'
        }).addTo(map);

        const coordsList = [];
        const markers = [];
        mapCfg.waypoints.forEach((wp, i) => {
          coordsList.push(wp.coords);
          const icon = window.L.divIcon({
            className: '',
            html: `<div class="j-pin${i === 0 ? ' start' : ''}"></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          });
          const mk = window.L.marker(wp.coords, { icon })
            .addTo(map)
            .bindPopup(`<strong>${esc(wp.name)}</strong><br/><span>${esc(wp.note || '')}</span>`);
          markers.push(mk);
        });

        if (coordsList.length > 1) {
          window.L.polyline(coordsList, {
            color: '#6ed49c',
            weight: 3.5,
            opacity: 0.9,
            dashArray: '8 8'
          }).addTo(map);
          map.fitBounds(coordsList, { padding: [44, 44], maxZoom: mapCfg.zoom || 11 });
        }

        if (hud) {
          hud.textContent = `${Math.abs(mapCfg.center[0]).toFixed(3)}°N, ${Math.abs(mapCfg.center[1]).toFixed(3)}°E • 3D Terrain Mode`;
        }

        if (j.id === 'gosaikunda-2018') {
          const heroActions = document.querySelector('.j-hero-actions');
          if (heroActions && !heroActions.querySelector('[href="journey-3d-sample.html"]')) {
            const btn = document.createElement('a');
            btn.href = 'journey-3d-sample.html';
            btn.className = 'j-jump-pill';
            btn.style.borderColor = 'rgba(242, 196, 125, 0.65)';
            btn.style.color = '#f2c47d';
            btn.textContent = '3D Terrain Flythrough & Route Editor →';
            heroActions.prepend(btn);
          }
        }

        if (wpList) {
          wpList.innerHTML = `<span class="mono-label" style="margin-bottom:4px;">Route Waypoints</span>` +
            mapCfg.waypoints
              .map(
                (wp, i) => `
              <button type="button" class="j-wp-btn${i === mapCfg.waypoints.length - 1 ? ' active' : ''}" data-wp="${i}">
                <span class="j-wp-idx">${i + 1}</span>
                <div>
                  <strong>${esc(wp.name)}</strong>
                  <span>${esc(wp.note || '')} &bull; ${wp.coords[0].toFixed(2)}°N, ${wp.coords[1].toFixed(2)}°E</span>
                </div>
              </button>`
              )
              .join('');

          wpList.querySelectorAll('.j-wp-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number(btn.dataset.wp);
              const wp = mapCfg.waypoints[i];
              wpList.querySelectorAll('.j-wp-btn').forEach((b) => b.classList.toggle('active', b === btn));
              map.flyTo(wp.coords, Math.max(mapCfg.zoom || 10, 11), { duration: 0.9 });
              markers[i]?.openPopup();
            });
          });
        }

        // 2D <-> 3D Tilted Map Toggle
        const setMap3D = (on) => {
          mapPerspective?.classList.toggle('is-3d', on);
          btn3d?.classList.toggle('active', on);
          btn2d?.classList.toggle('active', !on);
          if (hud) {
            hud.textContent = `${Math.abs(mapCfg.center[0]).toFixed(3)}°N, ${Math.abs(mapCfg.center[1]).toFixed(3)}°E • ${on ? '3D Terrain Tilt' : 'Flat 2D View'}`;
          }
          setTimeout(() => map.invalidateSize(), 420);
        };
        btn3d?.addEventListener('click', () => setMap3D(true));
        btn2d?.addEventListener('click', () => setMap3D(false));
      }

      // Interactive Day-by-Day 3D Accordion Itinerary
      const itinEl = document.getElementById('j-itinerary');
      const templateDays = [
        { day: 'Day 01', title: 'Travel to Trailhead', desc: '[Template] Add your drive, flight, or starting town, road conditions, and where you stayed the first night.', stay: 'To be added', hours: '— hrs' },
        { day: 'Day 02', title: 'Main Trail / Ascent', desc: '[Template] Share the toughest uphill, best viewpoint, tea stop, and memorable people you met along the route.', stay: 'To be added', hours: '— hrs' },
        { day: 'Day 03', title: `Highlight: ${j.title}`, desc: '[Template] Describe arriving at the main destination, the morning light, weather, and how it felt standing there.', stay: 'To be added', hours: '— hrs' },
        { day: 'Day 04', title: 'Return Journey', desc: '[Template] Write about the descent or ride home, favorite meal back in town, and any lessons for the next trekker.', stay: 'Back home', hours: '— hrs' }
      ];
      const days = Array.isArray(j.itinerary) && j.itinerary.length ? j.itinerary : templateDays;
      if (itinEl) {
        itinEl.innerHTML = days
          .map(
            (d, i) => `
          <article class="j-day glass-card${i === 0 ? ' open' : ''}">
            <button type="button" class="j-day-head" aria-expanded="${i === 0 ? 'true' : 'false'}">
              <div class="j-day-left">
                <span class="j-day-tag">${esc(d.day || `Day 0${i + 1}`)}</span>
                <h3>${esc(d.title)}</h3>
              </div>
              <span class="j-day-chevron" aria-hidden="true">+</span>
            </button>
            <div class="j-day-body">
              <p>${esc(d.desc)}</p>
              <div class="j-day-meta">
                <span>Stay: <strong>${esc(d.stay || '—')}</strong></span>
                <span>Duration: <strong>${esc(d.hours || '—')}</strong></span>
              </div>
            </div>
          </article>`
          )
          .join('');
        itinEl.querySelectorAll('.j-day-head').forEach((btn) => {
          btn.addEventListener('click', () => {
            const card = btn.closest('.j-day');
            const isOpen = card.classList.toggle('open');
            btn.setAttribute('aria-expanded', String(isOpen));
          });
        });
      }

      // 3D Photo Gallery Deck + Lightbox
      const galEl = document.getElementById('j-gallery');
      const lightbox = document.getElementById('j-lightbox');
      const lbImg = document.getElementById('j-lightbox-img');
      const lbCap = document.getElementById('j-lightbox-caption');
      const photos = Array.isArray(j.gallery) && j.gallery.length
        ? j.gallery
        : j.image
          ? [{ src: j.image, caption: `${j.title} — atmospheric regional visual (replace with your real trail photo)` }]
          : [];

      if (galEl) {
        const photoCards = photos
          .map(
            (p) => `
          <button type="button" class="j-photo-card" data-full="${esc(p.src)}" data-cap="${esc(p.caption || j.title)}">
            <img src="${esc(p.src)}" alt="${esc(p.caption || j.title)}" loading="lazy" />
            <figcaption>${esc(p.caption || j.title)}</figcaption>
          </button>`
          )
          .join('');

        const slotsNeeded = Math.max(1, 3 - photos.length);
        const slotCards = Array.from({ length: slotsNeeded }, (_, i) => `
          <div class="j-photo-card j-photo-slot">
            <span>Photo Slot 0${photos.length + i + 1}</span>
            <p>Drop your real photo in <code>assets/</code> &amp; add it to <code>gallery</code> in <code>data/site-content.json</code>.</p>
          </div>`).join('');

        galEl.innerHTML = photoCards + slotCards;
        galEl.querySelectorAll('button.j-photo-card').forEach((card) => {
          init3DCardTilt(card);
          card.addEventListener('click', () => {
            if (lbImg) lbImg.src = card.dataset.full || '';
            if (lbCap) lbCap.textContent = card.dataset.cap || '';
            if (typeof lightbox?.showModal === 'function') lightbox.showModal();
          });
        });
      }
      document.getElementById('j-lightbox-close')?.addEventListener('click', () => lightbox?.close());
      lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

      // Smart YouTube Video Showcase
      const vidFrame = document.getElementById('j-video-frame');
      const ytId = getYouTubeId(j.youtubeUrl);
      if (vidFrame) {
        if (ytId) {
          vidFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ytId}?rel=0" title="${esc(j.title)} — YouTube Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
        } else {
          vidFrame.innerHTML = `
            <div class="j-video-placeholder">
              <div class="j-play-orb" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <span class="mono-label">YouTube Vlog Template</span>
              <h3>Paste your YouTube link for ${esc(j.title)}</h3>
              <p>Add any <code>youtube.com/watch?v=...</code> or <code>youtu.be/...</code> URL to <code>youtubeUrl</code> inside <code>data/site-content.json</code> (or send me the link), and the interactive HD player loads right here automatically.</p>
            </div>`;
        }
      }

      // Prev / Next Journey Footer Cards
      const pager = document.getElementById('j-pager');
      if (pager) {
        pager.innerHTML = `
          <a href="journey.html?id=${encodeURIComponent(prev.id)}" class="j-pager-card glass-card">
            <span class="mono-label">&larr; Previous Journey</span>
            <strong>${esc(prev.title)}</strong>
          </a>
          <a href="journey.html?id=${encodeURIComponent(next.id)}" class="j-pager-card next glass-card">
            <span class="mono-label">Next Journey &rarr;</span>
            <strong>${esc(next.title)}</strong>
          </a>`;
      }
    })
    .catch((err) => {
      console.error('Failed to load journey data:', err);
    });
})();
