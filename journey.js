/* ==========================================================================
   JOURNEY 3D INTERACTIVE TEMPLATE CONTROLLER (ALL 15 JOURNEYS)
   - True WebGL 3D Terrain Map (MapLibre GL JS + AWS Terrarium DEM + Esri Sat / OpenTopoMap)
   - Small animated curly-haired hiker walking along real winding routes
   - Synced clickable Elevation Profile SVG + Day-by-Day Itinerary + Place Photo Cards
   - Interactive ✎ Edit Route mode (drag dots, click to add bends, save draft, copy JSON)
   - 3D Hero card, Personal Story, Photo Lightbox, Smart YouTube Embed, Prev/Next nav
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
    const dots = Array.from({ length: 30 }, () => ({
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
      heroCard.style.transform = `rotateX(${((0.5 - py) * 7).toFixed(2)}deg) rotateY(${((px - 0.5) * 9).toFixed(2)}deg)`;
      heroCard.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      heroCard.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      if (heroBg) heroBg.style.transform = `translate3d(${((0.5 - px) * 14).toFixed(1)}px, ${((0.5 - py) * 10).toFixed(1)}px, 0) scale(1.04)`;
    });
    heroCard.addEventListener('pointerleave', () => {
      heroCard.style.transform = '';
      if (heroBg) heroBg.style.transform = '';
    });
  }

  const esc = (s) =>
    String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const getYouTubeId = (url) => {
    if (!url || typeof url !== 'string') return '';
    const m = url.trim().match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    return /^[a-zA-Z0-9_-]{11}$/.test(url.trim()) ? url.trim() : '';
  };

  // Approximate real Nepal coordinates & winding routes for ALL 15 journeys!
  // Note: [lng, lat] order for MapLibre GL JS
  const DEFAULT_ROUTES = {
    'gosaikunda-2018': {
      route: [[85.3240, 27.7172], [85.2480, 27.7950], [85.1900, 27.8750], [85.2150, 27.9750], [85.2650, 28.0550], [85.2974, 28.1114], [85.3180, 28.1130], [85.3404, 28.1113], [85.3620, 28.1015], [85.3798, 28.0924], [85.3980, 28.0855], [85.4153, 28.0819]],
      stops: [
        { name: 'Dhunche', note: 'Day 01 • Drive from KTM', elev: '~2,030 m', elevNum: 2030, routeIdx: 5, zoom: 10.6, pitch: 48, bearing: -18 },
        { name: 'Sing Gompa', note: 'Day 02 • Chandanbari', elev: '3,330 m', elevNum: 3330, routeIdx: 7, zoom: 11.9, pitch: 52, bearing: 16 },
        { name: 'Laurebina', note: 'Day 03 • Ridge viewpoint', elev: '~3,910 m', elevNum: 3910, routeIdx: 9, zoom: 12.1, pitch: 54, bearing: 32 },
        { name: 'Gosaikunda Lake', note: 'Day 03 • Sacred basin (2018)', elev: '4,380 m', elevNum: 4380, routeIdx: 11, zoom: 12.2, pitch: 50, bearing: -36 },
        { name: 'Kathmandu', note: 'Return • End of loop', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.8, pitch: 44, bearing: 6 }
      ]
    },
    'langtang-valley': {
      route: [[85.3240, 27.7172], [85.2800, 27.9500], [85.3370, 28.1618], [85.4250, 28.1650], [85.4850, 28.1950], [85.5150, 28.2100], [85.5611, 28.2139]],
      stops: [
        { name: 'Kathmandu', note: 'Drive start', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.6, pitch: 42, bearing: 0 },
        { name: 'Syabrubesi', note: 'Trailhead', elev: '~1,550 m', elevNum: 1550, routeIdx: 2, zoom: 10.8, pitch: 48, bearing: 20 },
        { name: 'Lama Hotel', note: 'Forest stop', elev: '~2,470 m', elevNum: 2470, routeIdx: 3, zoom: 11.4, pitch: 52, bearing: 35 },
        { name: 'Langtang Village', note: 'Valley floor', elev: '~3,430 m', elevNum: 3430, routeIdx: 5, zoom: 11.8, pitch: 52, bearing: 10 },
        { name: 'Kyanjin Gompa', note: 'Glacial valley', elev: '~3,870 m', elevNum: 3870, routeIdx: 6, zoom: 12.1, pitch: 52, bearing: -22 }
      ]
    },
    'shey-phoksundo': {
      route: [[82.9056, 28.9539], [82.8900, 29.0200], [82.9050, 29.0850], [82.9350, 29.1450], [82.9502, 29.2025]],
      stops: [
        { name: 'Dunai / Suligad', note: 'Dolpo gateway', elev: '~2,140 m', elevNum: 2140, routeIdx: 0, zoom: 10.2, pitch: 48, bearing: -12 },
        { name: 'Chhepka', note: 'River canyon camp', elev: '~2,830 m', elevNum: 2830, routeIdx: 2, zoom: 11.0, pitch: 52, bearing: 14 },
        { name: 'Jharana View', note: 'Waterfall approach', elev: '~3,310 m', elevNum: 3310, routeIdx: 3, zoom: 11.4, pitch: 52, bearing: -20 },
        { name: 'Shey Phoksundo', note: 'Turquoise alpine lake', elev: '~3,611 m', elevNum: 3611, routeIdx: 4, zoom: 11.8, pitch: 52, bearing: -35 }
      ]
    },
    'bungee-the-cliff': {
      route: [[83.9856, 28.2096], [83.8600, 28.2200], [83.7500, 28.2100], [83.6716, 28.2151]],
      stops: [
        { name: 'Pokhara', note: 'Drive west', elev: '~822 m', elevNum: 822, routeIdx: 0, zoom: 10.0, pitch: 42, bearing: -10 },
        { name: 'Nayapul Hwy', note: 'Mountain road', elev: '~1,070 m', elevNum: 1070, routeIdx: 1, zoom: 10.6, pitch: 46, bearing: -24 },
        { name: 'The Cliff, Kushma', note: 'Kali Gandaki gorge jump', elev: '~1,120 m', elevNum: 1120, routeIdx: 3, zoom: 12.6, pitch: 54, bearing: 18 }
      ]
    },
    'ride-to-mustang': {
      route: [[83.9856, 28.2096], [83.5567, 28.3469], [83.6620, 28.4970], [83.7297, 28.7825], [83.7826, 28.8369], [83.9500, 29.1833]],
      stops: [
        { name: 'Pokhara', note: 'Ride start', elev: '~822 m', elevNum: 822, routeIdx: 0, zoom: 9.2, pitch: 42, bearing: -8 },
        { name: 'Beni / Tatopani', note: 'Kali Gandaki canyon', elev: '~1,190 m', elevNum: 1190, routeIdx: 2, zoom: 10.2, pitch: 48, bearing: 12 },
        { name: 'Jomsom', note: 'Windy valley', elev: '~2,743 m', elevNum: 2743, routeIdx: 3, zoom: 10.8, pitch: 52, bearing: -18 },
        { name: 'Kagbeni', note: 'Gateway to Upper Mustang', elev: '~2,810 m', elevNum: 2810, routeIdx: 4, zoom: 11.2, pitch: 52, bearing: 20 },
        { name: 'Mustang Region', note: 'Arid red cliffs', elev: '~3,800 m', elevNum: 3800, routeIdx: 5, zoom: 11.0, pitch: 50, bearing: -30 }
      ]
    },
    'annapurna-base-camp': {
      route: [[83.9856, 28.2096], [83.7600, 28.2950], [83.8160, 28.4250], [83.8900, 28.4850], [83.8780, 28.5300]],
      stops: [
        { name: 'Pokhara', note: 'Gateway city', elev: '~822 m', elevNum: 822, routeIdx: 0, zoom: 9.8, pitch: 42, bearing: 0 },
        { name: 'Chhomrong', note: 'Stone steps village', elev: '~2,170 m', elevNum: 2170, routeIdx: 2, zoom: 11.0, pitch: 50, bearing: 15 },
        { name: 'Deurali / MBC', note: 'Sanctuary gate', elev: '~3,700 m', elevNum: 3700, routeIdx: 3, zoom: 11.6, pitch: 52, bearing: -18 },
        { name: 'Annapurna BC', note: 'Peak amphitheater', elev: '4,130 m', elevNum: 4130, routeIdx: 4, zoom: 12.1, pitch: 54, bearing: -30 }
      ]
    },
    'manang-tilicho-lake': {
      route: [[84.3770, 28.2340], [84.2360, 28.5500], [84.0222, 28.6667], [83.9250, 28.6780], [83.8548, 28.6869]],
      stops: [
        { name: 'Besisahar', note: 'Trailhead town', elev: '~760 m', elevNum: 760, routeIdx: 0, zoom: 9.4, pitch: 42, bearing: -10 },
        { name: 'Chame', note: 'Marsyangdi valley', elev: '~2,670 m', elevNum: 2670, routeIdx: 1, zoom: 10.6, pitch: 50, bearing: -18 },
        { name: 'Manang', note: 'Acclimatization hub', elev: '~3,519 m', elevNum: 3519, routeIdx: 2, zoom: 11.4, pitch: 52, bearing: 12 },
        { name: 'Tilicho Base Camp', note: 'Scree trail camp', elev: '~4,150 m', elevNum: 4150, routeIdx: 3, zoom: 11.9, pitch: 52, bearing: -20 },
        { name: 'Tilicho Lake', note: 'High glacial lake', elev: '4,919 m', elevNum: 4919, routeIdx: 4, zoom: 12.1, pitch: 52, bearing: -34 }
      ]
    },
    'mardi-himal-base-camp': {
      route: [[83.9856, 28.2096], [83.8220, 28.2950], [83.8560, 28.3680], [83.9020, 28.4350], [83.9160, 28.4770]],
      stops: [
        { name: 'Pokhara / Kande', note: 'Ridge start', elev: '~1,770 m', elevNum: 1770, routeIdx: 1, zoom: 10.4, pitch: 46, bearing: 10 },
        { name: 'Low Camp', note: 'Cloud forest', elev: '~2,990 m', elevNum: 2990, routeIdx: 2, zoom: 11.2, pitch: 50, bearing: 20 },
        { name: 'High Camp', note: 'Open skyline ridge', elev: '~3,550 m', elevNum: 3550, routeIdx: 3, zoom: 11.7, pitch: 52, bearing: -15 },
        { name: 'Mardi Himal BC', note: 'Machhapuchhre view', elev: '4,500 m', elevNum: 4500, routeIdx: 4, zoom: 12.0, pitch: 52, bearing: -28 }
      ]
    },
    'solo-panchpokhari': {
      route: [[85.3240, 27.7172], [85.5750, 27.8280], [85.6420, 27.9400], [85.6850, 27.9920], [85.7161, 28.0375]],
      stops: [
        { name: 'Kathmandu', note: 'Solo start', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.6, pitch: 42, bearing: 10 },
        { name: 'Melamchi / Bhotang', note: 'Trailhead', elev: '~1,800 m', elevNum: 1800, routeIdx: 2, zoom: 10.8, pitch: 48, bearing: 20 },
        { name: 'Nasimpati', note: 'High camp', elev: '~3,700 m', elevNum: 3700, routeIdx: 3, zoom: 11.6, pitch: 52, bearing: -18 },
        { name: 'Panchpokhari', note: 'Five sacred lakes', elev: '4,100 m', elevNum: 4100, routeIdx: 4, zoom: 12.0, pitch: 52, bearing: -28 }
      ]
    },
    'north-abc-camping': {
      route: [[83.9856, 28.2096], [83.6600, 28.4970], [83.7550, 28.5320], [83.8200, 28.5450], [83.8500, 28.5600]],
      stops: [
        { name: 'Tatopani / Lete', note: 'Approach road', elev: '~1,190 m', elevNum: 1190, routeIdx: 1, zoom: 10.2, pitch: 48, bearing: 16 },
        { name: 'Humkhola', note: 'Trailhead', elev: '~2,860 m', elevNum: 2860, routeIdx: 2, zoom: 11.2, pitch: 52, bearing: 24 },
        { name: 'Camping Ridge', note: 'Tent camp night', elev: '~3,600 m', elevNum: 3600, routeIdx: 3, zoom: 11.6, pitch: 52, bearing: -18 },
        { name: 'North ABC', note: 'Annapurna North face', elev: '4,190 m', elevNum: 4190, routeIdx: 4, zoom: 12.0, pitch: 54, bearing: -30 }
      ]
    },
    'ride-palpa-butwal-lumbini-sauraha': {
      route: [[83.5467, 27.8685], [83.4900, 27.7750], [83.4323, 27.6866], [83.3300, 27.5500], [83.2757, 27.4698], [83.8500, 27.5800], [84.4200, 27.6800], [84.4945, 27.5790]],
      stops: [
        { name: 'Palpa (Tansen)', note: 'Stop 1 • Hills', elev: '~1,350 m', elevNum: 1350, routeIdx: 0, zoom: 10.0, pitch: 46, bearing: 10 },
        { name: 'Butwal', note: 'Stop 2 • Foothills', elev: '~150 m', elevNum: 150, routeIdx: 2, zoom: 10.0, pitch: 38, bearing: -12 },
        { name: 'Lumbini', note: 'Stop 3 • Terai plains', elev: '~150 m', elevNum: 150, routeIdx: 4, zoom: 10.2, pitch: 34, bearing: 20 },
        { name: 'Sauraha (Chitwan)', note: 'Stop 4 • Finish', elev: '~160 m', elevNum: 160, routeIdx: 7, zoom: 10.2, pitch: 38, bearing: -18 }
      ]
    },
    'bhote-koshi-rafting': {
      route: [[85.3240, 27.7172], [85.6800, 27.6500], [85.7800, 27.7300], [85.8500, 27.8000], [85.9167, 27.8500]],
      stops: [
        { name: 'Kathmandu', note: 'Drive east', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.6, pitch: 42, bearing: 10 },
        { name: 'Dolalghat', note: 'River valley', elev: '~630 m', elevNum: 630, routeIdx: 1, zoom: 10.6, pitch: 46, bearing: 18 },
        { name: 'Sukute / Base', note: 'River camp', elev: '~680 m', elevNum: 680, routeIdx: 2, zoom: 11.0, pitch: 50, bearing: -12 },
        { name: 'Bhote Koshi (×3)', note: 'Glacial rapids run', elev: '~760 m', elevNum: 760, routeIdx: 4, zoom: 11.6, pitch: 52, bearing: -24 }
      ]
    },
    'sailung-trek': {
      route: [[85.3240, 27.7172], [85.7600, 27.6700], [85.9200, 27.6900], [85.9500, 27.6300], [85.9667, 27.5833]],
      stops: [
        { name: 'Kathmandu', note: 'Drive start', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.5, pitch: 42, bearing: 12 },
        { name: 'Mudhe / Kalapani', note: 'Trailhead', elev: '~2,500 m', elevNum: 2500, routeIdx: 2, zoom: 10.8, pitch: 48, bearing: 20 },
        { name: 'Sailung Hills', note: 'Hundred green hills', elev: '~3,146 m', elevNum: 3146, routeIdx: 4, zoom: 11.6, pitch: 52, bearing: -22 }
      ]
    },
    'tsho-rolpa-lake': {
      route: [[85.3240, 27.7172], [86.0460, 27.6690], [86.2450, 27.7650], [86.3400, 27.8350], [86.4100, 27.8650], [86.4750, 27.8617]],
      stops: [
        { name: 'Charikot', note: 'Dolakha hub', elev: '~1,970 m', elevNum: 1970, routeIdx: 1, zoom: 9.8, pitch: 46, bearing: 14 },
        { name: 'Simigaon', note: 'Rolwaling gateway', elev: '~2,020 m', elevNum: 2020, routeIdx: 2, zoom: 10.8, pitch: 50, bearing: 20 },
        { name: 'Beding', note: 'Sherpa valley village', elev: '~3,700 m', elevNum: 3700, routeIdx: 3, zoom: 11.4, pitch: 52, bearing: -14 },
        { name: 'Na Village', note: 'High camp', elev: '~4,180 m', elevNum: 4180, routeIdx: 4, zoom: 11.8, pitch: 52, bearing: -20 },
        { name: 'Tsho Rolpa Lake', note: 'Glacial lake', elev: '4,580 m', elevNum: 4580, routeIdx: 5, zoom: 12.1, pitch: 52, bearing: -30 }
      ]
    },
    'gosaikunda-return-ride': {
      route: [[85.3240, 27.7172], [85.2480, 27.7950], [85.1900, 27.8750], [85.2150, 27.9750], [85.2650, 28.0550], [85.2974, 28.1114], [85.3404, 28.1113], [85.4153, 28.0819]],
      stops: [
        { name: 'Kathmandu', note: 'Bike start', elev: '1,300 m', elevNum: 1300, routeIdx: 0, zoom: 9.6, pitch: 42, bearing: -10 },
        { name: 'Betrawati', note: 'Valley highway', elev: '~700 m', elevNum: 700, routeIdx: 3, zoom: 10.6, pitch: 48, bearing: 12 },
        { name: 'Dhunche', note: 'Rasuwa climb', elev: '~2,030 m', elevNum: 2030, routeIdx: 5, zoom: 11.2, pitch: 50, bearing: -20 },
        { name: 'Gosaikunda Area', note: 'Left before flash flood', elev: '~4,380 m', elevNum: 4380, routeIdx: 7, zoom: 11.8, pitch: 52, bearing: -32 }
      ]
    }
  };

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

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'gosaikunda-2018';

  fetch(`data/site-content.json?t=${Math.floor(Date.now() / 30000)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const list = Array.isArray(data?.travelStories) ? data.travelStories : [];
      if (!list.length) return;
      let idx = list.findIndex((x) => x.id === requestedId);
      if (idx === -1) idx = 0;
      const j = list[idx];
      const num = String(idx + 1).padStart(2, '0');
      const total = String(list.length).padStart(2, '0');
      const prev = list[(idx - 1 + list.length) % list.length];
      const next = list[(idx + 1) % list.length];

      document.title = `${j.title} — Dipesh Ghimire | Trekking Journey ${num}/${total}`;

      const chCount = document.getElementById('j-chapter-count');
      if (chCount) chCount.textContent = `${num} / ${total}`;
      document.getElementById('j-prev-top')?.setAttribute('href', `journey.html?id=${encodeURIComponent(prev.id)}`);
      document.getElementById('j-next-top')?.setAttribute('href', `journey.html?id=${encodeURIComponent(next.id)}`);

      const bgImg = j.image || 'assets/hero-forest.jpg';
      if (heroBg) { heroBg.src = bgImg; heroBg.alt = j.title; }
      document.getElementById('j-num').textContent = `CHAPTER ${num}`;
      document.getElementById('j-badge').textContent = j.badge || 'Trekking';
      document.getElementById('j-date-badge').textContent = j.date || 'NEPAL';
      document.getElementById('j-title').textContent = j.title;
      document.getElementById('j-summary').textContent = j.summary || '';

      const factsEl = document.getElementById('j-facts');
      if (factsEl) {
        factsEl.innerHTML = [
          { label: 'REGION', val: j.region || j.plateLabel || 'Nepal Himalayas', sub: 'Location' },
          { label: 'STYLE', val: j.badge || 'Trekking', sub: 'Adventure type' },
          { label: 'ELEVATION', val: j.altitude && j.altitude !== '—' ? j.altitude : 'See map', sub: j.altitudeLabel || 'Approx. peak' },
          { label: 'BEST SEASON', val: j.season && j.season !== '—' ? j.season : 'Add later', sub: j.seasonLabel || 'Season / Month' }
        ].map((f) => `<div class="j-fact glass-card"><span class="mono-label">${esc(f.label)}</span><strong>${esc(f.val)}</strong><span>${esc(f.sub)}</span></div>`).join('');
      }

      const prose = document.getElementById('j-story-prose');
      if (prose) {
        prose.innerHTML = j.story && j.story.trim()
          ? j.story.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join('')
          : `<p>${esc(j.summary)}</p><p><em>[Personal Story Template — add your full memory inside <code>data/site-content.json</code> under <code>story</code>, or send me your notes &amp; photos and I&rsquo;ll publish them cleanly!]</em></p>`;
      }
      document.getElementById('j-side-when').textContent = j.date && !j.date.startsWith('CHAPTER') ? j.date : 'To be added';
      document.getElementById('j-side-dist').textContent = j.distance && j.distance !== '—' ? j.distance : 'To be added';
      document.getElementById('j-side-region').textContent = j.region || 'Nepal';

      // =====================================================================
      // TRUE 3D TERRAIN MAP + MINI ANIMATED HIKER + ADMIN-ONLY ROUTE EDITOR
      // =====================================================================
      const baseCfg = DEFAULT_ROUTES[j.id] || DEFAULT_ROUTES['gosaikunda-2018'];
      const STORAGE_KEY = `journey-route-v1:${j.id}`;
      const hasPublishedRoute =
        Array.isArray(j.route) && j.route.length >= 2 && Array.isArray(j.stops) && j.stops.length >= 1;
      const publishedRoute = (hasPublishedRoute ? j.route : baseCfg.route).map((c) => [...c]);
      const publishedStops = (hasPublishedRoute ? j.stops : baseCfg.stops).map((s) => ({ ...s, photo: s.photo || bgImg }));

      let route = publishedRoute.map((c) => [...c]);
      let stops = publishedStops.map((s) => ({ ...s }));

      // Admin authentication state (strictly verified via server HttpOnly session cookie)
      let isAdmin = false;
      let serverPublishReady = false;
      let editMode = false;
      let editTool = 'relocate'; // 'relocate' | 'add' | 'remove'
      let selectedRouteIdx = null;
      const historyStack = [];

      let activeIdx = 0;
      let activeRouteIdx = 0;
      let is3D = true;
      let playTimer = null;
      let glideFrame = null;
      let currentLngLat = [...route[0]];
      let editHandles = [];

      const toastEl = document.getElementById('j-toast');
      const showToast = (msg) => {
        if (!toastEl) return;
        toastEl.textContent = msg;
        setTimeout(() => { if (toastEl.textContent === msg) toastEl.textContent = ''; }, 3000);
      };
      const getStopCoords = (s) => route[Math.min(route.length - 1, Math.max(0, s.routeIdx))];
      const snapshotState = () => ({
        route: route.map((c) => [...c]),
        stops: stops.map((s) => ({ ...s })),
        activeIdx,
        selectedRouteIdx
      });
      const pushHistory = () => {
        historyStack.push(snapshotState());
        if (historyStack.length > 40) historyStack.shift();
      };
      // Insert new point onto the nearest segment so the route never zigzags
      const findNearestInsertIndex = (pt) => {
        let bestIdx = route.length;
        let bestDist = Infinity;
        for (let i = 0; i < route.length - 1; i++) {
          const [ax, ay] = route[i];
          const [bx, by] = route[i + 1];
          const dx = bx - ax;
          const dy = by - ay;
          const lenSq = dx * dx + dy * dy;
          const t = lenSq > 0 ? Math.max(0, Math.min(1, ((pt[0] - ax) * dx + (pt[1] - ay) * dy) / lenSq)) : 0;
          const px = ax + t * dx;
          const py = ay + t * dy;
          const d = (pt[0] - px) ** 2 + (pt[1] - py) ** 2;
          if (d < bestDist) { bestDist = d; bestIdx = i + 1; }
        }
        return bestIdx;
      };

      const elevSvg = document.getElementById('j-elev-svg');
      const renderElevGraph = () => {
        if (!elevSvg) return;
        const maxE = Math.max(1200, ...stops.map((s) => s.elevNum || 1000)) + 260;
        const minE = Math.max(0, Math.min(...stops.map((s) => s.elevNum || 500)) - 220);
        const span = Math.max(300, maxE - minE);
        const pxX = (i) => 42 + (i * (516 / Math.max(1, stops.length - 1)));
        const pxY = (m) => 50 - (((m - minE) / span) * 38);
        const area = `M${pxX(0)},56 ` + stops.map((s, i) => `L${pxX(i)},${pxY(s.elevNum || 0).toFixed(1)}`).join(' ') + ` L${pxX(stops.length - 1)},56 Z`;
        const line = stops.map((s, i) => `${i === 0 ? 'M' : 'L'}${pxX(i)},${pxY(s.elevNum || 0).toFixed(1)}`).join(' ');
        elevSvg.innerHTML = `
          <defs><linearGradient id="jeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6ed49c" stop-opacity="0.4"/><stop offset="100%" stop-color="#6ed49c" stop-opacity="0.02"/></linearGradient></defs>
          <path d="${area}" fill="url(#jeg)"/>
          <path d="${line}" fill="none" stroke="#6ed49c" stroke-width="2.4" stroke-linejoin="round"/>
          ${stops.map((s, i) => `
            <g class="j-elev-node" data-elev-idx="${i}">
              <circle cx="${pxX(i)}" cy="${pxY(s.elevNum || 0).toFixed(1)}" r="${i === activeIdx ? 6.5 : 4.2}" fill="${i === activeIdx ? '#f2c47d' : '#6ed49c'}" stroke="#07120e" stroke-width="2"/>
              <text x="${pxX(i)}" y="60" text-anchor="middle" fill="#89a093" font-family="JetBrains Mono, monospace" font-size="8.5">${esc(s.name.split(' ')[0])}</text>
            </g>`).join('')}`;
        elevSvg.querySelectorAll('[data-elev-idx]').forEach((n) => {
          n.addEventListener('click', () => { stopAutoPlay(); goToStop(Number(n.dataset.elevIdx)); });
        });
      };

      const wpList = document.getElementById('j-waypoints');
      const renderWaypoints = () => {
        if (!wpList) return;
        wpList.innerHTML = `<span class="mono-label" style="margin-bottom:4px;">Day / Route Stops</span>` +
          stops.map((s, i) => `
            <button type="button" class="j-wp-btn${i === activeIdx ? ' active' : ''}" data-wp="${i}">
              <span class="j-wp-idx">${i + 1}</span>
              <div>
                <strong>${esc(s.name)}</strong>
                <span>${esc(s.note || '')} &bull; ${esc(s.elev || '')}</span>
              </div>
            </button>`).join('');
        wpList.querySelectorAll('.j-wp-btn').forEach((btn) => {
          btn.addEventListener('click', () => { stopAutoPlay(); goToStop(Number(btn.dataset.wp)); });
        });
      };

      const updatePlaceCard = (s, open = true) => {
        const card = document.getElementById('j-place-card');
        if (!card) return;
        if (!open) { card.classList.add('hidden'); return; }
        card.classList.remove('hidden');
        document.getElementById('j-pc-img').src = s.photo || bgImg;
        document.getElementById('j-pc-img').alt = s.name;
        document.getElementById('j-pc-elev').textContent = s.elev || '';
        document.getElementById('j-pc-kicker').textContent = s.note || j.title;
        document.getElementById('j-pc-title').textContent = s.name;
        document.getElementById('j-pc-desc').textContent = j.summary || '';
      };

      if (window.maplibregl && document.getElementById('journey-map')) {
        const firstStop = getStopCoords(stops[0]);
        const map = new window.maplibregl.Map({
          container: 'journey-map',
          center: firstStop,
          zoom: stops[0].zoom || 10.6,
          pitch: stops[0].pitch || 48,
          bearing: stops[0].bearing || -18,
          maxPitch: 76,
          antialias: true,
          style: {
            version: 8,
            glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
            sources: {
              sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, attribution: 'Esri Satellite' },
              topo: { type: 'raster', tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: 'OpenTopoMap' },
              terrain: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 14 }
            },
            layers: [
              { id: 'layer-sat', type: 'raster', source: 'sat', layout: { visibility: 'visible' } },
              { id: 'layer-topo', type: 'raster', source: 'topo', layout: { visibility: 'none' } },
              { id: 'hillshade', type: 'hillshade', source: 'terrain', paint: { 'hillshade-shadow-color': '#050a08', 'hillshade-exaggeration': 0.3 } }
            ],
            terrain: { source: 'terrain', exaggeration: 1.15 },
            sky: { 'sky-color': '#0c1f28', 'horizon-color': '#2a4a42', 'fog-color': '#0b1c17', 'sky-horizon-blend': 0.55 }
          }
        });
        map.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

        // Small animated curly-haired hiker SVG walking directly along the route line!
        const hikerEl = document.createElement('div');
        hikerEl.className = 'mini-hiker';
        hikerEl.innerHTML = `
          <span class="mini-hiker-alt" id="j-hiker-alt">${esc(stops[0].elev || '')}</span>
          <div class="mini-hiker-flip" id="j-hiker-flip">
            <svg class="mini-hiker-svg" viewBox="0 0 64 76" fill="none" aria-hidden="true">
              <ellipse cx="32" cy="70" rx="14" ry="3.5" fill="rgba(0,0,0,0.55)" />
              <g class="mh-body">
                <g class="mh-leg-b"><path d="M29 44 L26 62" stroke="#5b4328" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="28" cy="65" rx="5.5" ry="2.8" fill="#3a2314"/></g>
                <rect x="13" y="22" width="13" height="22" rx="5" fill="#b86e34" stroke="#2e1809" stroke-width="1.3"/>
                <rect x="12" y="18" width="12" height="5.5" rx="2.7" fill="#e0a458" stroke="#42260d" stroke-width="1"/>
                <g class="mh-leg-a"><path d="M35 44 L37 62" stroke="#7d5d38" stroke-width="5.8" stroke-linecap="round"/><ellipse cx="39" cy="65" rx="5.8" ry="2.8" fill="#52311b"/></g>
                <g class="mh-arm-b"><path d="M36 25 L43 38" stroke="#25543c" stroke-width="4.5" stroke-linecap="round"/><line x1="43" y1="36" x2="49" y2="67" stroke="#c8d6ce" stroke-width="1.6" stroke-linecap="round"/></g>
                <path d="M24 23 C24 19, 39 19, 40 23 L41 44 C41 46, 23 46, 23 44 Z" fill="#2e6849" stroke="#10291c" stroke-width="1.4"/>
                <path d="M30 22 L33 34 L36 22" fill="#e9e0d2"/>
                <g class="mh-arm-a"><path d="M27 25 L23 39" stroke="#439169" stroke-width="4.6" stroke-linecap="round"/><circle cx="22.5" cy="40.5" r="2.6" fill="#d9a17a"/></g>
                <circle cx="31" cy="12" r="9.5" fill="#1d140e"/>
                <circle cx="25" cy="10" r="4.5" fill="#261a12"/>
                <circle cx="37" cy="9.5" r="4" fill="#261a12"/>
                <ellipse cx="33" cy="13.5" rx="6.2" ry="6.8" fill="#dca37a"/>
                <path d="M28 16 C29 21, 37.5 21, 38.8 16.5 C37 18.5, 30.5 19, 28 16 Z" fill="#1f150f"/>
                <rect x="30.5" y="10.8" width="4.4" height="3" rx="0.9" fill="#0d1210"/>
                <rect x="35.6" y="10.7" width="3.8" height="3" rx="0.9" fill="#0d1210"/>
                <line x1="27.5" y1="11.8" x2="30.5" y2="11.8" stroke="#0d1210" stroke-width="1.2"/>
                <path d="M24 8.5 C26 3.5, 36 3, 39 8 C36 6.8, 30 6.8, 24 8.5 Z" fill="#2b1d15"/>
              </g>
            </svg>
          </div>`;
        const hikerFlip = hikerEl.querySelector('#j-hiker-flip');
        const hikerMarker = new window.maplibregl.Marker({ element: hikerEl, anchor: 'bottom' })
          .setLngLat(currentLngLat)
          .addTo(map);

        const syncMapSources = () => {
          if (map.getSource('route-full')) {
            map.getSource('route-full').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: route } });
          }
          if (map.getSource('stops-src')) {
            map.getSource('stops-src').setData({
              type: 'FeatureCollection',
              features: stops.map((s, i) => ({
                type: 'Feature',
                properties: { idx: i, label: `${s.name} (${s.elev || ''})` },
                geometry: { type: 'Point', coordinates: getStopCoords(s) }
              }))
            });
          }
          if (map.getSource('route-done')) {
            const end = Math.max(1, Math.min(route.length - 1, stops[activeIdx].routeIdx));
            map.getSource('route-done').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: route.slice(0, end + 1) } });
          }
        };

        const editBtn = document.getElementById('map-edit-btn');
        const toolbar = document.getElementById('j-edit-toolbar');
        const editHint = document.getElementById('j-edit-hint');
        const delSelBtn = document.getElementById('j-ed-del-sel');
        const addStopWrap = document.getElementById('j-add-stop-wrap');
        const asStopChk = document.getElementById('j-ed-as-stop');
        const publishBtn = document.getElementById('j-ed-publish');

        const updateEditUI = () => {
          document.querySelectorAll('[data-edit-tool]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.editTool === editTool);
          });
          if (addStopWrap) addStopWrap.hidden = editTool !== 'add';
          if (delSelBtn) delSelBtn.disabled = selectedRouteIdx === null || !route[selectedRouteIdx];
          if (publishBtn) {
            publishBtn.disabled = !serverPublishReady;
            publishBtn.title = serverPublishReady
              ? 'Save permanently to data/site-content.json on GitHub'
              : 'GITHUB_TOKEN not configured on Vercel — use Save Draft or Copy JSON';
          }
          if (editHint) {
            if (editTool === 'add') {
              editHint.textContent = asStopChk?.checked
                ? 'Add Stop Mode: Click anywhere on the map to add a new named stop.'
                : 'Add Mode: Click anywhere on the map to insert a point on the nearest segment.';
            } else if (editTool === 'remove') {
              editHint.textContent = 'Remove Mode: Click any yellow (bend) or green (stop) dot to delete it.';
            } else if (selectedRouteIdx !== null && route[selectedRouteIdx]) {
              const linkedStop = stops.find((s) => s.routeIdx === selectedRouteIdx);
              const [lng, lat] = route[selectedRouteIdx];
              editHint.textContent = `Selected #${selectedRouteIdx + 1}/${route.length} (${lng.toFixed(5)}, ${lat.toFixed(5)})${linkedStop ? ` • Stop: ${linkedStop.name}` : ' • Route bend'} — drag to relocate.`;
            } else {
              editHint.textContent = 'Relocate Mode: Drag any dot to move it, or click a dot to select / remove.';
            }
          }
          map.getCanvas().style.cursor = !editMode ? '' : editTool === 'add' ? 'crosshair' : editTool === 'remove' ? 'not-allowed' : '';
        };

        const removeRoutePoint = (rIdx) => {
          if (!isAdmin) return;
          if (rIdx === null || rIdx < 0 || rIdx >= route.length) return;
          if (route.length <= 2) {
            showToast('Route must keep at least 2 points.');
            return;
          }
          const matchingStops = stops.filter((s) => s.routeIdx === rIdx);
          if (matchingStops.length && stops.length - matchingStops.length < 1) {
            showToast('Keep at least 1 named stop on the journey.');
            return;
          }
          pushHistory();
          const removedLabel = matchingStops.length ? `stop "${matchingStops[0].name}"` : `point #${rIdx + 1}`;
          route.splice(rIdx, 1);
          if (matchingStops.length) {
            stops = stops.filter((s) => s.routeIdx !== rIdx);
          }
          stops.forEach((s) => {
            if (s.routeIdx > rIdx) s.routeIdx -= 1;
            s.routeIdx = Math.max(0, Math.min(route.length - 1, s.routeIdx));
          });
          activeIdx = Math.max(0, Math.min(stops.length - 1, activeIdx));
          activeRouteIdx = stops[activeIdx].routeIdx;
          currentLngLat = [...route[activeRouteIdx]];
          hikerMarker.setLngLat(currentLngLat);
          selectedRouteIdx = null;
          syncMapSources();
          renderWaypoints();
          renderElevGraph();
          rebuildEditHandles();
          updateEditUI();
          showToast(`Removed ${removedLabel}`);
        };

        const rebuildEditHandles = () => {
          editHandles.forEach((m) => m.remove());
          editHandles = [];
          if (!editMode || !isAdmin) return;
          const stopIdxSet = new Set(stops.map((s) => s.routeIdx));
          route.forEach((coord, rIdx) => {
            const el = document.createElement('div');
            const cls = ['j-route-handle'];
            if (stopIdxSet.has(rIdx)) cls.push('stop');
            if (selectedRouteIdx === rIdx) cls.push('is-selected');
            if (editTool === 'remove') cls.push('remove-mode');
            el.className = cls.join(' ');
            const stopObj = stops.find((s) => s.routeIdx === rIdx);
            el.title = stopObj
              ? `${stopObj.name} (#${rIdx + 1}) — ${editTool === 'remove' ? 'Click to remove' : 'Drag to relocate'}`
              : `Route point #${rIdx + 1} — ${editTool === 'remove' ? 'Click to remove' : 'Drag to relocate'}`;

            const mk = new window.maplibregl.Marker({
              element: el,
              draggable: editTool === 'relocate'
            }).setLngLat(coord).addTo(map);

            mk.on('dragstart', () => {
              if (!isAdmin) return;
              pushHistory();
              selectedRouteIdx = rIdx;
              updateEditUI();
            });
            mk.on('drag', () => {
              if (!isAdmin) return;
              const p = mk.getLngLat();
              route[rIdx] = [Number(p.lng.toFixed(5)), Number(p.lat.toFixed(5))];
              syncMapSources();
              if (rIdx === activeRouteIdx) {
                currentLngLat = [...route[rIdx]];
                hikerMarker.setLngLat(currentLngLat);
              }
              updateEditUI();
            });
            el.addEventListener('click', (ev) => {
              if (!isAdmin) return;
              ev.stopPropagation();
              if (editTool === 'remove' || ev.shiftKey) {
                removeRoutePoint(rIdx);
                return;
              }
              selectedRouteIdx = rIdx;
              rebuildEditHandles();
              updateEditUI();
            });
            el.addEventListener('contextmenu', (ev) => {
              if (!isAdmin) return;
              ev.preventDefault();
              ev.stopPropagation();
              removeRoutePoint(rIdx);
            });
            editHandles.push(mk);
          });
        };

        const glideAlongTrail = (fromIdx, toIdx, elevLabel) => {
          cancelAnimationFrame(glideFrame);
          const cf = Math.min(route.length - 1, Math.max(0, fromIdx));
          const ct = Math.min(route.length - 1, Math.max(0, toIdx));
          const dir = ct >= cf ? 1 : -1;
          const pts = [];
          for (let k = cf; k !== ct; k += dir) pts.push(route[k]);
          pts.push(route[ct]);
          if (pts.length <= 1) {
            currentLngLat = [...route[ct]];
            hikerMarker.setLngLat(currentLngLat);
            const altEl = document.getElementById('j-hiker-alt');
            if (altEl) altEl.textContent = elevLabel;
            activeRouteIdx = ct;
            return;
          }
          const duration = Math.min(3200, 1100 + pts.length * 240);
          const t0 = performance.now();
          hikerEl.classList.add('walking');
          const segs = pts.length - 1;
          const tick = (now) => {
            const u = Math.min(1, (now - t0) / duration);
            const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            const scaled = eased * segs;
            const seg = Math.min(segs - 1, Math.floor(scaled));
            const lt = scaled - seg;
            const a = pts[seg];
            const b = pts[seg + 1];
            currentLngLat = [a[0] + (b[0] - a[0]) * lt, a[1] + (b[1] - a[1]) * lt];
            hikerMarker.setLngLat(currentLngLat);
            if (Math.abs(b[0] - a[0]) > 0.0001) hikerFlip.classList.toggle('left', b[0] < a[0]);
            if (map.getSource('route-done')) {
              const done = ct >= cf ? [...route.slice(0, cf + seg + 1), currentLngLat] : [...route.slice(0, ct + 1)];
              if (done.length >= 2) map.getSource('route-done').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: done } });
            }
            if (u < 1) {
              glideFrame = requestAnimationFrame(tick);
            } else {
              hikerEl.classList.remove('walking');
              const altEl = document.getElementById('j-hiker-alt');
              if (altEl) altEl.textContent = elevLabel;
              activeRouteIdx = ct;
            }
          };
          glideFrame = requestAnimationFrame(tick);
        };

        var goToStop = (nextIdx, initial = false) => {
          activeIdx = ((nextIdx % stops.length) + stops.length) % stops.length;
          const s = stops[activeIdx];
          const coords = getStopCoords(s);
          renderWaypoints();
          renderElevGraph();
          if (map.getLayer('stops-circle')) {
            map.setPaintProperty('stops-circle', 'circle-radius', ['case', ['==', ['get', 'idx'], activeIdx], 10.5, 7]);
            map.setPaintProperty('stops-circle', 'circle-color', ['case', ['==', ['get', 'idx'], activeIdx], '#f2c47d', '#6ed49c']);
          }
          document.getElementById('j-map-hud').textContent = `STOP 0${activeIdx + 1} / 0${stops.length} • ${s.name}`;
          document.getElementById('j-map-elev-hud').textContent = s.elev || '—';
          document.getElementById('j-elev-active').textContent = `${s.name} • ${s.elev || ''}`;
          updatePlaceCard(s, !(initial && window.innerWidth <= 900));
          glideAlongTrail(activeRouteIdx, s.routeIdx, s.elev || '');
          map.flyTo({
            center: coords,
            offset: window.innerWidth > 900 ? [125, 78] : [0, 56],
            zoom: is3D ? Math.min(10.8, (s.zoom || 10.8) - 0.6) : Math.max(9.0, (s.zoom || 10.8) - 1.2),
            pitch: is3D ? Math.min(44, s.pitch || 42) : 0,
            bearing: is3D ? (s.bearing || 0) : 0,
            speed: 0.72,
            curve: 1.35,
            essential: true
          });
        };

        var stopAutoPlay = () => {
          if (playTimer) { clearInterval(playTimer); playTimer = null; }
          const pb = document.getElementById('map-play-btn');
          if (pb) pb.innerHTML = '&#9654; Play';
        };

        map.on('load', () => {
          map.addSource('route-full', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: route } } });
          map.addLayer({ id: 'route-full-line', type: 'line', source: 'route-full', paint: { 'line-color': '#f2c47d', 'line-width': 3, 'line-dasharray': [2, 2], 'line-opacity': 0.78 } });
          map.addSource('route-done', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: route.slice(0, 2) } } });
          map.addLayer({ id: 'route-done-glow', type: 'line', source: 'route-done', paint: { 'line-color': '#6ed49c', 'line-width': 11, 'line-opacity': 0.28, 'line-blur': 4 } });
          map.addLayer({ id: 'route-done-line', type: 'line', source: 'route-done', paint: { 'line-color': '#6ed49c', 'line-width': 4, 'line-opacity': 0.98 } });

          map.addSource('stops-src', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: stops.map((s, i) => ({ type: 'Feature', properties: { idx: i, label: `${s.name} (${s.elev || ''})` }, geometry: { type: 'Point', coordinates: getStopCoords(s) } })) }
          });
          map.addLayer({ id: 'stops-circle', type: 'circle', source: 'stops-src', paint: { 'circle-radius': ['case', ['==', ['get', 'idx'], 0], 10, 7], 'circle-color': ['case', ['==', ['get', 'idx'], 0], '#f2c47d', '#6ed49c'], 'circle-stroke-width': 2.5, 'circle-stroke-color': '#050a08' } });
          map.addLayer({ id: 'stops-label', type: 'symbol', source: 'stops-src', layout: { 'text-field': ['get', 'label'], 'text-font': ['Open Sans Semibold'], 'text-size': 12, 'text-offset': [0, 1.4], 'text-anchor': 'top', 'text-allow-overlap': true }, paint: { 'text-color': '#f4f7f4', 'text-halo-color': '#050a08', 'text-halo-width': 2 } });

          const onPin = (e) => {
            if (editMode) return;
            const feat = e.features && e.features[0];
            if (!feat) return;
            stopAutoPlay();
            goToStop(Number(feat.properties.idx));
          };
          map.on('click', 'stops-circle', onPin);
          map.on('click', 'stops-label', onPin);
          map.on('mouseenter', 'stops-circle', () => { if (!editMode) map.getCanvas().style.cursor = 'pointer'; });
          map.on('mouseleave', 'stops-circle', () => { map.getCanvas().style.cursor = editMode ? 'crosshair' : ''; });

          map.on('click', (e) => {
            if (!editMode || !isAdmin || editTool !== 'add') return;
            if (map.queryRenderedFeatures(e.point, { layers: ['stops-circle', 'stops-label'] }).length) return;
            const c = [Number(e.lngLat.lng.toFixed(5)), Number(e.lngLat.lat.toFixed(5))];
            const insertAt = findNearestInsertIndex(c);
            const makeStop = Boolean(asStopChk?.checked);
            let stopName = '';
            let elevText = '';
            let elevNum = 1500;
            if (makeStop) {
              const rawName = window.prompt('Enter new stop name (e.g. "Chandanbari View"):', '');
              if (!rawName || !rawName.trim()) return;
              stopName = rawName.trim();
              const rawElev = window.prompt('Optional elevation in meters (e.g. 3330):', '2500') || '';
              const parsed = parseInt(rawElev.replace(/[^0-9]/g, ''), 10);
              elevNum = Number.isFinite(parsed) && parsed > 0 ? parsed : 1500;
              elevText = `~${elevNum.toLocaleString()} m`;
            }
            pushHistory();
            route.splice(insertAt, 0, c);
            stops.forEach((s) => { if (s.routeIdx >= insertAt) s.routeIdx += 1; });
            if (makeStop) {
              stops.push({
                name: stopName,
                note: 'Added stop',
                elev: elevText,
                elevNum,
                routeIdx: insertAt,
                zoom: 11.2,
                pitch: 44,
                bearing: 0,
                photo: bgImg
              });
              stops.sort((a, b) => a.routeIdx - b.routeIdx);
              activeIdx = stops.findIndex((s) => s.routeIdx === insertAt);
              activeRouteIdx = insertAt;
            }
            selectedRouteIdx = insertAt;
            syncMapSources();
            renderWaypoints();
            renderElevGraph();
            rebuildEditHandles();
            updateEditUI();
            showToast(makeStop ? `Added stop "${stopName}" at point #${insertAt + 1}` : `Added route point #${insertAt + 1}`);
          });

          renderWaypoints();
          renderElevGraph();
          goToStop(0, true);
        });

        // Map Controls
        document.getElementById('map-play-btn')?.addEventListener('click', () => {
          if (playTimer) { stopAutoPlay(); return; }
          document.getElementById('map-play-btn').innerHTML = '&#10074;&#10074; Pause';
          goToStop(activeIdx === stops.length - 1 ? 0 : activeIdx + 1);
          playTimer = setInterval(() => {
            if (activeIdx >= stops.length - 1) { stopAutoPlay(); return; }
            goToStop(activeIdx + 1);
          }, 4000);
        });

        // Verify admin session before unlocking Edit Route controls
        fetch('/api/admin-session', { credentials: 'include' })
          .then((r) => (r.ok ? r.json() : null))
          .then((sess) => {
            if (!sess?.authenticated) return;
            isAdmin = true;
            serverPublishReady = Boolean(sess.serverPublishReady);
            if (editBtn) editBtn.hidden = false;
            try {
              const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
              if (saved && Array.isArray(saved.route) && saved.route.length >= 2 && Array.isArray(saved.stops) && saved.stops.length >= 1) {
                route = saved.route.map((c) => [...c]);
                stops = saved.stops.map((s) => ({ ...s, photo: s.photo || bgImg }));
                activeIdx = Math.max(0, Math.min(stops.length - 1, activeIdx));
                activeRouteIdx = stops[activeIdx].routeIdx;
                currentLngLat = [...route[activeRouteIdx]];
                if (map.getSource('route-full')) {
                  syncMapSources();
                  renderWaypoints();
                  renderElevGraph();
                  hikerMarker.setLngLat(currentLngLat);
                }
                showToast('Admin mode active — loaded saved local route draft.');
              }
            } catch {}
            updateEditUI();
          })
          .catch(() => {});

        editBtn?.addEventListener('click', () => {
          if (!isAdmin) return;
          editMode = !editMode;
          editBtn.classList.toggle('edit-on', editMode);
          editBtn.textContent = editMode ? '✓ Done' : '✎ Edit Route';
          if (toolbar) {
            toolbar.hidden = !editMode;
            toolbar.classList.toggle('visible', editMode);
          }
          if (editMode) {
            updatePlaceCard(stops[activeIdx], false);
          } else {
            selectedRouteIdx = null;
            if (window.innerWidth > 900) updatePlaceCard(stops[activeIdx], true);
          }
          rebuildEditHandles();
          updateEditUI();
        });

        document.querySelectorAll('[data-edit-tool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!isAdmin) return;
            editTool = btn.dataset.editTool;
            rebuildEditHandles();
            updateEditUI();
          });
        });
        asStopChk?.addEventListener('change', updateEditUI);
        delSelBtn?.addEventListener('click', () => {
          if (isAdmin && selectedRouteIdx !== null) removeRoutePoint(selectedRouteIdx);
        });

        document.getElementById('j-ed-undo')?.addEventListener('click', () => {
          if (!isAdmin) return;
          if (!historyStack.length) return showToast('Nothing to undo');
          const prevSnap = historyStack.pop();
          route = prevSnap.route;
          stops = prevSnap.stops;
          activeIdx = Math.max(0, Math.min(stops.length - 1, prevSnap.activeIdx));
          activeRouteIdx = stops[activeIdx].routeIdx;
          selectedRouteIdx = prevSnap.selectedRouteIdx;
          currentLngLat = [...route[activeRouteIdx]];
          hikerMarker.setLngLat(currentLngLat);
          syncMapSources();
          renderWaypoints();
          renderElevGraph();
          rebuildEditHandles();
          updateEditUI();
          showToast('Undid last change');
        });
        document.getElementById('j-ed-save')?.addEventListener('click', () => {
          if (!isAdmin) return;
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ route, stops }));
          showToast(`Saved local draft for ${j.title}! Click "Publish Live" to update for everyone.`);
        });
        publishBtn?.addEventListener('click', async () => {
          if (!isAdmin) return;
          if (!serverPublishReady) return showToast('GITHUB_TOKEN is not configured on Vercel yet.');
          publishBtn.disabled = true;
          publishBtn.textContent = 'Publishing…';
          try {
            const payload = JSON.parse(JSON.stringify(data));
            payload.travelStories[idx].route = route.map((c) => [...c]);
            payload.travelStories[idx].stops = stops.map((s) => ({ ...s }));
            const res = await fetch('/api/admin-publish', {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ content: payload })
            });
            const out = await res.json().catch(() => ({}));
            if (!res.ok || !out.ok) {
              showToast(out.error || `Publish failed (HTTP ${res.status})`);
            } else {
              data.travelStories[idx].route = payload.travelStories[idx].route;
              data.travelStories[idx].stops = payload.travelStories[idx].stops;
              localStorage.removeItem(STORAGE_KEY);
              showToast(`Published live route for ${j.title}! (Commit ${(out.commitSha || '').slice(0, 7)})`);
            }
          } catch {
            showToast('Network error publishing route.');
          } finally {
            publishBtn.textContent = 'Publish Live';
            updateEditUI();
          }
        });
        document.getElementById('j-ed-copy')?.addEventListener('click', async () => {
          if (!isAdmin) return;
          try {
            await navigator.clipboard.writeText(JSON.stringify({ id: j.id, route, stops }, null, 2));
            showToast('Copied route JSON to clipboard!');
          } catch {
            showToast('Copy blocked — open DevTools console');
          }
        });
        document.getElementById('j-ed-reset')?.addEventListener('click', () => {
          if (!isAdmin) return;
          pushHistory();
          localStorage.removeItem(STORAGE_KEY);
          route = publishedRoute.map((c) => [...c]);
          stops = publishedStops.map((s) => ({ ...s }));
          selectedRouteIdx = null;
          activeIdx = 0;
          activeRouteIdx = stops[0].routeIdx;
          currentLngLat = [...route[activeRouteIdx]];
          hikerMarker.setLngLat(currentLngLat);
          syncMapSources();
          renderWaypoints();
          renderElevGraph();
          rebuildEditHandles();
          goToStop(0, true);
          updateEditUI();
          showToast('Reset to published route');
        });

        document.getElementById('map-3d-btn')?.addEventListener('click', () => {
          is3D = true;
          document.getElementById('map-3d-btn').classList.add('active');
          document.getElementById('map-2d-btn').classList.remove('active');
          map.setTerrain({ source: 'terrain', exaggeration: 1.15 });
          goToStop(activeIdx);
        });
        document.getElementById('map-2d-btn')?.addEventListener('click', () => {
          is3D = false;
          document.getElementById('map-2d-btn').classList.add('active');
          document.getElementById('map-3d-btn').classList.remove('active');
          map.setTerrain(null);
          map.easeTo({ pitch: 0, bearing: 0, duration: 700 });
        });
        const setBase = (m) => {
          document.getElementById('map-sat-btn').classList.toggle('active', m === 'sat');
          document.getElementById('map-topo-btn').classList.toggle('active', m === 'topo');
          if (map.getLayer('layer-sat')) map.setLayoutProperty('layer-sat', 'visibility', m === 'sat' ? 'visible' : 'none');
          if (map.getLayer('layer-topo')) map.setLayoutProperty('layer-topo', 'visibility', m === 'topo' ? 'visible' : 'none');
        };
        document.getElementById('map-sat-btn')?.addEventListener('click', () => setBase('sat'));
        document.getElementById('map-topo-btn')?.addEventListener('click', () => setBase('topo'));
        document.getElementById('j-pc-close')?.addEventListener('click', () => updatePlaceCard(stops[activeIdx], false));
      }

      // Interactive Day-by-Day 3D Accordion Itinerary (synced with map!)
      const itinEl = document.getElementById('j-itinerary');
      const templateDays = stops.map((s, i) => ({
        day: `Day 0${i + 1}`,
        title: s.name,
        desc: `[Template] ${s.note || 'Add your story, highlights, trail conditions, and memories for ' + s.name + '.'}`,
        stay: i === stops.length - 1 ? 'Destination / Return' : 'To be added',
        hours: '— hrs',
        stopIdx: i
      }));
      const days = Array.isArray(j.itinerary) && j.itinerary.length ? j.itinerary : templateDays;
      if (itinEl) {
        itinEl.innerHTML = days.map((d, i) => `
          <article class="j-day glass-card${i === 0 ? ' open' : ''}" data-day-stop="${typeof d.stopIdx === 'number' ? d.stopIdx : Math.min(stops.length - 1, i)}">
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
          </article>`).join('');
        itinEl.querySelectorAll('.j-day-head').forEach((btn) => {
          btn.addEventListener('click', () => {
            const card = btn.closest('.j-day');
            const isOpen = card.classList.toggle('open');
            btn.setAttribute('aria-expanded', String(isOpen));
            if (isOpen && typeof goToStop === 'function') {
              goToStop(Number(card.dataset.dayStop || 0));
            }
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
        : j.image ? [{ src: j.image, caption: `${j.title} — atmospheric regional visual` }] : [];

      if (galEl) {
        const photoCards = photos.map((p) => `
          <button type="button" class="j-photo-card" data-full="${esc(p.src)}" data-cap="${esc(p.caption || j.title)}">
            <img src="${esc(p.src)}" alt="${esc(p.caption || j.title)}" loading="lazy" />
            <figcaption>${esc(p.caption || j.title)}</figcaption>
          </button>`).join('');
        const slots = Array.from({ length: Math.max(1, 3 - photos.length) }, (_, i) => `
          <div class="j-photo-card j-photo-slot">
            <span>Photo Slot 0${photos.length + i + 1}</span>
            <p>Drop your real photo in <code>assets/</code> &amp; add it to <code>gallery</code> in <code>data/site-content.json</code>.</p>
          </div>`).join('');
        galEl.innerHTML = photoCards + slots;
        galEl.querySelectorAll('button.j-photo-card').forEach((card) => {
          init3DCardTilt(card);
          card.addEventListener('click', () => {
            if (lbImg) lbImg.src = card.dataset.full || '';
            if (lbCap) lbCap.textContent = card.dataset.cap || '';
            lightbox?.showModal?.();
          });
        });
      }
      document.getElementById('j-lightbox-close')?.addEventListener('click', () => lightbox?.close());
      lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

      // YouTube Video Embed
      const vidFrame = document.getElementById('j-video-frame');
      const ytId = getYouTubeId(j.youtubeUrl);
      if (vidFrame) {
        vidFrame.innerHTML = ytId
          ? `<iframe src="https://www.youtube-nocookie.com/embed/${ytId}?rel=0" title="${esc(j.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
          : `<div class="j-video-placeholder"><div class="j-play-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></div><span class="mono-label">YouTube Vlog Template</span><h3>Paste your YouTube link for ${esc(j.title)}</h3><p>Add any <code>youtube.com/watch?v=...</code> or <code>youtu.be/...</code> URL to <code>youtubeUrl</code> inside <code>data/site-content.json</code> to embed it here automatically.</p></div>`;
      }

      // Prev / Next Journey Cards
      const pager = document.getElementById('j-pager');
      if (pager) {
        pager.innerHTML = `
          <a href="journey.html?id=${encodeURIComponent(prev.id)}" class="j-pager-card glass-card"><span class="mono-label">&larr; Previous Journey</span><strong>${esc(prev.title)}</strong></a>
          <a href="journey.html?id=${encodeURIComponent(next.id)}" class="j-pager-card next glass-card"><span class="mono-label">Next Journey &rarr;</span><strong>${esc(next.title)}</strong></a>`;
      }
    })
    .catch((err) => console.error('Failed to load journey data:', err));
})();
