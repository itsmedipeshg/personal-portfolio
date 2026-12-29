/* ==========================================================================
   DEEP CANOPY — Wild Forest Animations & SEO Interactions
   Zero-dependency, crawler-friendly, respects prefers-reduced-motion
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // --------------------------------------------------------------------------
  // 0. Interactive Glowing Moon Theme Toggle (Warm Glow <-> Dark Effect)
  // --------------------------------------------------------------------------
  const moonToggle = document.getElementById('moon-toggle');
  const darkSweep = document.getElementById('dark-sweep');
  let isWarmTheme = false;

  const setTheme = (warm, animateDark = false) => {
    isWarmTheme = warm;
    if (warm) {
      document.documentElement.setAttribute('data-theme', 'warm');
      moonToggle?.setAttribute('aria-pressed', 'true');
      moonToggle?.setAttribute('aria-label', 'Switch back to dark night forest theme');
    } else {
      document.documentElement.removeAttribute('data-theme');
      moonToggle?.setAttribute('aria-pressed', 'false');
      moonToggle?.setAttribute('aria-label', 'Turn on warm glowing moon theme');
      if (animateDark && darkSweep && !prefersReducedMotion) {
        darkSweep.classList.remove('active');
        void darkSweep.offsetWidth;
        darkSweep.classList.add('active');
      }
    }
    try {
      localStorage.setItem('canopy-theme', warm ? 'warm' : 'dark');
    } catch {}
  };

  try {
    if (localStorage.getItem('canopy-theme') === 'warm') setTheme(true, false);
  } catch {}

  moonToggle?.addEventListener('click', () => {
    const nextWarm = !isWarmTheme;
    setTheme(nextWarm, !nextWarm);
  });

  // --------------------------------------------------------------------------
  // 1. Ambient Firefly & Forest Spore Canvas
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('spores-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };
    const particles = [];
    const COUNT = window.innerWidth < 768 ? 38 : 74;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      const isFirefly = Math.random() < 0.34;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isFirefly ? Math.random() * 2.1 + 1.1 : Math.random() * 1.4 + 0.5,
        vx: (Math.random() - 0.5) * (isFirefly ? 0.35 : 0.16),
        vy: -Math.random() * (isFirefly ? 0.28 : 0.18) - 0.04,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.008,
        firefly: isFirefly
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.phase += p.speed;
        p.x += p.vx + Math.sin(p.phase) * 0.22;
        p.y += p.vy + Math.cos(p.phase * 0.7) * 0.12;

        // Gentle drift away from cursor lantern
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 130) {
          const force = (130 - dist) / 130;
          p.x += (dx / dist) * force * 0.9;
          p.y += (dy / dist) * force * 0.9;
        }

        if (p.y < -20) { p.y = height + 20; p.x = Math.random() * width; }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const twinkle = 0.35 + (Math.sin(p.phase * 2.2) + 1) * 0.32;

        if (p.firefly) {
          const haloR = p.r * (isWarmTheme ? 6.8 : 5.6);
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
          glow.addColorStop(0, isWarmTheme ? `rgba(255, 224, 148, ${0.95 * twinkle})` : `rgba(242, 196, 125, ${0.9 * twinkle})`);
          glow.addColorStop(0.32, isWarmTheme ? `rgba(245, 168, 66, ${0.42 * twinkle})` : `rgba(224, 164, 88, ${0.32 * twinkle})`);
          glow.addColorStop(1, 'rgba(224, 164, 88, 0)');
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 238, 196, ${0.95 * twinkle})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = isWarmTheme ? `rgba(245, 194, 108, ${0.38 * twinkle})` : `rgba(110, 212, 156, ${0.32 * twinkle})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // --------------------------------------------------------------------------
  // 2. Lantern Cursor Glow & Card Spotlight Hover
  // --------------------------------------------------------------------------
  const lantern = document.getElementById('lantern-glow');
  if (lantern && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      lantern.style.left = `${e.clientX}px`;
      lantern.style.top = `${e.clientY}px`;
      lantern.style.opacity = '1';
    }, { passive: true });
  }

  document.querySelectorAll('.story-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // --------------------------------------------------------------------------
  // 3. Interactive Compass: Live Phone Heading + GPS Location (+ Cursor Fallback)
  // --------------------------------------------------------------------------
  const compassDial = document.getElementById('compass-dial');
  const compassNeedle = document.getElementById('compass-needle');
  const compassBearing = document.getElementById('compass-bearing');
  const compassStatus = document.getElementById('compass-status');
  const compassLocation = document.getElementById('compass-location');
  const liveCompassBtn = document.getElementById('live-compass-btn');
  const liveCompassLabel = document.getElementById('live-compass-label');

  if (compassDial && compassNeedle) {
    const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const BASECAMP = { lat: 27.7172, lon: 85.3240, label: 'Kathmandu' };
    let liveCompassActive = false;
    let hasOrientationEvent = false;
    let geoWatchId = null;
    let smoothAngle = 0;

    const formatCardinal = (deg) => {
      const norm = ((deg % 360) + 360) % 360;
      return `${DIRS[Math.round(norm / 45) % 8]} ${Math.round(norm)}°`;
    };

    const setNeedleSmooth = (targetDeg) => {
      const diff = ((((targetDeg - smoothAngle) % 360) + 540) % 360) - 180;
      smoothAngle += diff;
      compassNeedle.style.transform = `rotate(${smoothAngle.toFixed(1)}deg)`;
    };

    const bearingBetween = (lat1, lon1, lat2, lon2) => {
      const toRad = (d) => (d * Math.PI) / 180;
      const toDeg = (r) => (r * 180) / Math.PI;
      const dLon = toRad(lon2 - lon1);
      const y = Math.sin(dLon) * Math.cos(toRad(lat2));
      const x =
        Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
        Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
      return (toDeg(Math.atan2(y, x)) + 360) % 360;
    };

    // Desktop / default cursor tracking when live phone heading isn't active
    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', (e) => {
        if (liveCompassActive && hasOrientationEvent) return;
        const rect = compassDial.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90;
        setNeedleSmooth(angle);
        if (compassBearing) compassBearing.textContent = formatCardinal(angle);
      }, { passive: true });
    }

    // Real hardware compass heading (iOS Safari webkitCompassHeading + Android Chrome alpha)
    const handleOrientation = (e) => {
      if (!liveCompassActive) return;
      let heading = null;

      if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
        heading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
        const screenAngle =
          (screen.orientation && typeof screen.orientation.angle === 'number'
            ? screen.orientation.angle
            : typeof window.orientation === 'number'
              ? window.orientation
              : 0) || 0;
        heading = (360 - e.alpha + screenAngle) % 360;
      }

      if (heading === null) return;
      hasOrientationEvent = true;
      // Rotate needle counter to device heading so the amber tip stays pointing Magnetic North
      setNeedleSmooth(-heading);
      if (compassBearing) compassBearing.textContent = formatCardinal(heading);
      if (compassStatus) compassStatus.textContent = 'Live phone compass active';
    };

    const stopLiveCompass = () => {
      liveCompassActive = false;
      hasOrientationEvent = false;
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      if (geoWatchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(geoWatchId);
        geoWatchId = null;
      }
      liveCompassBtn?.classList.remove('active');
      liveCompassBtn?.setAttribute('aria-pressed', 'false');
      if (liveCompassLabel) liveCompassLabel.textContent = 'Enable Live Compass';
      if (compassStatus) compassStatus.textContent = 'Move cursor or enable live compass';
      if (compassLocation) compassLocation.textContent = '';
    };

    const startLiveCompass = async () => {
      liveCompassActive = true;
      liveCompassBtn?.classList.add('active');
      liveCompassBtn?.setAttribute('aria-pressed', 'true');
      if (liveCompassLabel) liveCompassLabel.textContent = 'Disable Live Compass';
      if (compassStatus) compassStatus.textContent = 'Requesting location & compass...';

      // 1. iOS 13+ requires explicit permission for DeviceOrientationEvent from a user tap
      let orientationAllowed = true;
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          orientationAllowed = perm === 'granted';
        } catch {
          orientationAllowed = false;
        }
      }

      if (orientationAllowed && 'DeviceOrientationEvent' in window) {
        if ('ondeviceorientationabsolute' in window) {
          window.addEventListener('deviceorientationabsolute', handleOrientation, true);
        }
        window.addEventListener('deviceorientation', handleOrientation, true);
      }

      // 2. Live GPS coordinates via Geolocation API
      if ('geolocation' in navigator) {
        geoWatchId = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            const latDir = latitude >= 0 ? 'N' : 'S';
            const lonDir = longitude >= 0 ? 'E' : 'W';
            const coordStr = `${Math.abs(latitude).toFixed(3)}° ${latDir} · ${Math.abs(longitude).toFixed(3)}° ${lonDir}`;
            const toBasecamp = bearingBetween(latitude, longitude, BASECAMP.lat, BASECAMP.lon);
            if (compassLocation) {
              compassLocation.textContent = `${coordStr}  •  ${BASECAMP.label}: ${formatCardinal(toBasecamp)}`;
            }
            if (!hasOrientationEvent) {
              setNeedleSmooth(toBasecamp);
              if (compassBearing) compassBearing.textContent = formatCardinal(toBasecamp);
              if (compassStatus) compassStatus.textContent = 'Live GPS active (rotate phone for heading)';
            }
          },
          (err) => {
            if (!hasOrientationEvent && compassStatus) {
              compassStatus.textContent =
                err.code === 1
                  ? 'Location blocked — cursor mode active'
                  : 'Waiting for GPS or phone tilt...';
            }
          },
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 12000 }
        );
      } else if (!orientationAllowed && compassStatus) {
        compassStatus.textContent = 'Live sensors unavailable — cursor mode active';
      }
    };

    liveCompassBtn?.addEventListener('click', () => {
      if (liveCompassActive) {
        stopLiveCompass();
      } else {
        startLiveCompass();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Sticky Header, Scroll Progress Bar, Parallax & Elevation Rail
  // --------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('summit-progress-bar');
  const elevationEl = document.getElementById('rail-elevation');
  const parallaxLayers = document.querySelectorAll('[data-parallax]');
  const waypointLinks = document.querySelectorAll('.rail-points a');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (header) header.classList.toggle('scrolled', scrollY > 40);
    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;

    if (elevationEl) {
      const meters = Math.round(1200 + (pct / 100) * 3650);
      elevationEl.textContent = `${meters.toLocaleString()}m`;
    }

    if (!prefersReducedMotion) {
      parallaxLayers.forEach((layer) => {
        const speed = parseFloat(layer.dataset.parallax || '0.15');
        layer.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(1)}px, 0)`;
      });
    }

    // Active section highlight
    let current = sections[0]?.id || '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 220;
      if (scrollY >= top) current = sec.id;
    });

    waypointLinks.forEach((a) => {
      a.classList.toggle('active', a.dataset.waypoint === current);
    });
    navLinks.forEach((a) => {
      const href = a.getAttribute('href');
      a.classList.toggle('active', href === `#${current}`);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu Toggle
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Scroll Reveal + Animated Metric Counters
  // --------------------------------------------------------------------------
  const animateCounter = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = 'true';
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1250;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${prefix}${val}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    // Trigger hero counters smoothly right away
    document.querySelectorAll('.hero [data-count]').forEach((el) => {
      setTimeout(() => animateCounter(el), 380);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
  }

  // --------------------------------------------------------------------------
  // 6. Real Project Filtering & Interactive Field Report Modal
  // --------------------------------------------------------------------------
  const caseData = {
    'nepal-footprint': {
      badge: 'Travel & Trekking • nepalfootprintholiday.com',
      duration: '2026 – PRESENT (6 MONTHS)',
      title: 'Nepal Footprint Holiday',
      lead: 'Ongoing freelance SEO focused on Nepal trekking and mountain expedition content, technical health, structured data, and AI search visibility.',
      stats: [
        { value: 'Fixed', label: 'Pagination Bug' },
        { value: '6 Types', label: 'Rich Schema' },
        { value: 'Live', label: 'llms.txt' }
      ],
      challenge: 'A broken blog pagination system was hiding newer trekking posts from both visitors and search engines, alongside orphaned pages, broken internal links, and pricing inconsistencies that reduced crawlability and user trust.',
      actions: [
        'Identified and resolved the broken blog pagination system to restore visibility of newer posts',
        'Audited and fixed orphaned pages, broken internal links, and pricing inconsistencies',
        'Optimized and refreshed older trekking & expedition content targeting high-intent Nepal package keywords',
        'Implemented TravelAgency/LocalBusiness, Product/TouristTrip (with ratings), FAQ, HowTo, and Breadcrumb schema',
        'Configured robots.txt and generated/deployed llms.txt to strengthen AI-driven search visibility'
      ]
    },
    'drivingdesk': {
      badge: 'SaaS & Booking • drivingdesk.com',
      duration: '2025 • 6 MONTHS',
      title: 'Drivingdesk',
      lead: 'Built the complete SEO foundation and long-term content roadmap for a newly launched SaaS booking platform.',
      stats: [
        { value: '0 → 1', label: 'Launch SEO' },
        { value: 'SaaS', label: 'Service Pages' },
        { value: 'Mapped', label: 'Intent Content' }
      ],
      challenge: 'Launching a brand-new SaaS domain meant zero historical search equity, no analytics/indexing foundation, and no structured content roadmap for booking-related queries.',
      actions: [
        'Developed the end-to-end SEO strategy for the newly launched website',
        'Conducted keyword research across service pages, landing pages, and booking-related queries',
        'Wrote SEO-friendly articles and service content with clean on-page structure',
        'Set up technical SEO foundations including analytics, indexing, and XML sitemap configuration',
        'Planned a sustainable long-term content strategy for compounding organic traffic'
      ]
    },
    'himalayan-glory': {
      badge: 'Travel & Trekking • travelhimalayan.com',
      duration: '2024 – 2025',
      title: 'Himalayan Glory Travels and Tours',
      lead: 'Full on-page and technical SEO optimization centered on Kailash Mansarovar Yatra content and destination search visibility.',
      stats: [
        { value: 'Yatra', label: 'Kailash Focus' },
        { value: 'On-Page', label: '& Technical' },
        { value: 'Mobile', label: 'UX Tuned' }
      ],
      challenge: 'Highly competitive pilgrimage and Himalayan travel queries required deeper topical relevance, cleaner internal linking, stronger metadata CTR, and smoother mobile usability.',
      actions: [
        'Performed keyword research for travel packages and destination-based queries',
        'Authored SEO-optimized travel articles targeting high-intent Kailash Mansarovar Yatra searches',
        'Structured blog content with proper headings, internal links, and natural keyword placement',
        'Optimized meta titles and descriptions to improve click-through rates',
        'Completed indexing, sitemap, crawlability, and mobile usability checks while tracking trends in GSC'
      ]
    }
  };

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c === chip);
        c.setAttribute('aria-selected', String(c === chip));
      });
      document.querySelectorAll('.story-card').forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  const modal = document.getElementById('case-modal');
  const openModal = (id) => {
    const item = caseData[id];
    if (!item || !modal) return;
    document.getElementById('modal-badge').textContent = item.badge;
    document.getElementById('modal-duration').textContent = item.duration;
    document.getElementById('modal-title').textContent = item.title;
    document.getElementById('modal-lead').textContent = item.lead;
    document.getElementById('modal-challenge').textContent = item.challenge;

    const statsEl = document.getElementById('modal-stats');
    statsEl.innerHTML = item.stats.map((s) => `<div><strong>${s.value}</strong><span>${s.label}</span></div>`).join('');

    const actionsEl = document.getElementById('modal-actions');
    actionsEl.innerHTML = item.actions.map((a) => `<li>${a}</li>`).join('');

    if (typeof modal.showModal === 'function') modal.showModal();
  };

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openCase));
  });

  const closeModal = () => modal?.close();
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-close-secondary')?.addEventListener('click', closeModal);
  document.getElementById('modal-cta')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // --------------------------------------------------------------------------
  // 7. Interactive SEO Ecosystem Network & Tabs
  // --------------------------------------------------------------------------
  const ecoData = {
    technical: {
      analogy: 'TRAIL ANALOGY • BEDROCK & DRAINAGE',
      title: 'Technical SEO',
      description: 'Clearing crawl traps, fixing indexation leaks, tuning Core Web Vitals, and building structured Schema.org foundations so search engines map every corner of your site effortlessly.',
      deliverables: [
        'Full crawl, pagination & broken-link diagnostics',
        'Indexing, XML sitemaps & robots.txt configuration',
        'Rich Schema (LocalBusiness, TouristTrip, Product, FAQ, HowTo)',
        'llms.txt deployment for AI search visibility'
      ],
      cadence: 'Weeks 1–3 Foundation Sprint'
    },
    onpage: {
      analogy: 'TRAIL ANALOGY • CAIRNS & SIGNPOSTS',
      title: 'On-Page SEO',
      description: 'Sharpening titles, semantic headings, internal linking paths, and media metadata so both human readers and search crawlers know the exact promise of every page.',
      deliverables: [
        'Intent-aligned title tag & meta CTR testing',
        'Clean H1–H3 hierarchy & semantic entities',
        'Strategic internal link hubs & anchor maps',
        'Image optimization, alt text & UX readability'
      ],
      cadence: 'Ongoing Monthly Optimization'
    },
    offpage: {
      analogy: 'TRAIL ANALOGY • SUMMIT CREDIBILITY',
      title: 'Off-Page SEO',
      description: 'Earning natural editorial mentions, digital PR placements, and industry partnerships that compound domain trust without risky link schemes.',
      deliverables: [
        'Competitor backlink & mention gap audits',
        'Digital PR & linkable research assets',
        'Unlinked brand mention reclamation',
        'Toxic link monitoring & E-E-A-T authority signals'
      ],
      cadence: 'Quarterly Authority Campaigns'
    },
    keywords: {
      analogy: 'TRAIL ANALOGY • TOPOGRAPHIC MAPPING',
      title: 'Keyword Research',
      description: 'Charting the real queries your audience searches across every stage of discovery — separating empty vanity volume from high-intent commercial gold.',
      deliverables: [
        'SERP intent classification & clustering',
        'Competitor keyword gap & opportunity sizing',
        'Topic map built around funnel stages',
        'Seasonal demand & trend forecasting'
      ],
      cadence: 'Kickoff Blueprint + Quarterly Refresh'
    },
    content: {
      analogy: 'TRAIL ANALOGY • THE JOURNEY ITSELF',
      title: 'Content Strategy',
      description: 'Crafting editorial roadmaps, writer briefs, and evergreen pillar guides that answer questions deeper than anything else ranking on page one.',
      deliverables: [
        'Editorial calendar & content decay refresh plan',
        'Detailed SEO briefs grounded in SERP analysis',
        'Pillar-cluster architecture & conversion CTAs',
        'First-hand E-E-A-T storytelling guidance'
      ],
      cadence: 'Monthly Production & Refresh Cycle'
    }
  };

  const selectPillar = (key) => {
    const data = ecoData[key];
    if (!data) return;

    document.querySelectorAll('.eco-node').forEach((n) => {
      n.classList.toggle('active', n.dataset.pillar === key);
    });
    document.querySelectorAll('.eco-tab').forEach((t) => {
      const isActive = t.dataset.pillar === key;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });
    document.querySelectorAll('#eco-links path[data-link]').forEach((p) => {
      p.classList.toggle('lit', p.dataset.link === key);
    });

    const panel = document.getElementById('eco-panel');
    if (!panel) return;
    panel.querySelector('.eco-analogy').textContent = data.analogy;
    document.getElementById('eco-heading').textContent = data.title;
    document.getElementById('eco-description').textContent = data.description;
    document.getElementById('eco-cadence').textContent = data.cadence;
    document.getElementById('eco-deliverables').innerHTML = data.deliverables.map((d) => `<li>${d}</li>`).join('');
  };

  document.querySelectorAll('.eco-node, .eco-tab').forEach((el) => {
    el.addEventListener('click', () => selectPillar(el.dataset.pillar));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPillar(el.dataset.pillar);
      }
    });
  });
  selectPillar('technical');

  // --------------------------------------------------------------------------
  // 8. Toolkit Category Filter
  // --------------------------------------------------------------------------
  document.querySelectorAll('.tool-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.toolFilter;
      document.querySelectorAll('.tool-filter').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      document.querySelectorAll('.tool-card').forEach((card) => {
        const show = filter === 'all' || card.dataset.toolCat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // --------------------------------------------------------------------------
  // 9. Copy Email & Contact Form Handling (EmailJS Ready!)
  // --------------------------------------------------------------------------
  // Paste your 3 EmailJS keys from https://dashboard.emailjs.com/ below:
  const EMAILJS_CONFIG = {
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID',
    recipientEmail: 'itsmedipeshg@gmail.com'
  };

  const isEmailJsConfigured = () =>
    Boolean(
      EMAILJS_CONFIG.publicKey &&
      EMAILJS_CONFIG.serviceId &&
      EMAILJS_CONFIG.templateId &&
      !EMAILJS_CONFIG.publicKey.startsWith('YOUR_') &&
      !EMAILJS_CONFIG.serviceId.startsWith('YOUR_') &&
      !EMAILJS_CONFIG.templateId.startsWith('YOUR_') &&
      typeof window.emailjs !== 'undefined'
    );

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy || EMAILJS_CONFIG.recipientEmail;
      try {
        await navigator.clipboard.writeText(text);
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = old; }, 1800);
      } catch {
        copyBtn.textContent = text;
      }
    });
  }

  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (form && feedback) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitSpan = submitBtn?.querySelector('span');
    let emailJsReady = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const website = (form.website?.value || '').trim();
      const goal = form.goal?.value || 'SEO Inquiry';
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailOk || !message) {
        feedback.classList.add('error');
        feedback.textContent = 'Please add your name, a valid email, and a quick note about your goals.';
        return;
      }

      const templateParams = {
        from_name: name,
        from_email: email,
        reply_to: email,
        website: website || 'Not provided',
        goal,
        message,
        to_email: EMAILJS_CONFIG.recipientEmail
      };

      if (isEmailJsConfigured()) {
        try {
          if (!emailJsReady) {
            window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
            emailJsReady = true;
          }
          if (submitBtn) submitBtn.disabled = true;
          if (submitSpan) submitSpan.textContent = 'Sending...';
          feedback.classList.remove('error');
          feedback.textContent = 'Sending your inquiry...';

          await window.emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            templateParams
          );

          feedback.classList.remove('error');
          feedback.textContent = `Thanks ${name}! Your message has been sent directly to Dipesh. Expect a reply soon!`;
          form.reset();
        } catch (err) {
          feedback.classList.add('error');
          feedback.textContent = `Could not send automatically right now. Please email ${EMAILJS_CONFIG.recipientEmail} directly.`;
          console.error('EmailJS error:', err);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (submitSpan) submitSpan.textContent = 'Request Consultation';
        }
        return;
      }

      // Friendly fallback until your 3 EmailJS IDs are pasted into EMAILJS_CONFIG
      const subject = encodeURIComponent(`[Portfolio] ${goal} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nWebsite: ${website || 'Not provided'}\nGoal: ${goal}\n\n${message}`
      );
      const mailtoHref = `mailto:${EMAILJS_CONFIG.recipientEmail}?subject=${subject}&body=${body}`;

      feedback.classList.remove('error');
      feedback.innerHTML = `EmailJS is ready — add your 3 keys in <code>EMAILJS_CONFIG</code> (<code>app.js</code>) for instant sending, or <a href="${mailtoHref}">send via your email app &rarr;</a>`;
    });
  }

  // --------------------------------------------------------------------------
  // 10. Mouse- & Scroll-Responsive Adult Trekker Companion (7 Story Modes)
  // --------------------------------------------------------------------------
  const trekkerLayer = document.getElementById('trekker-layer');
  const trekkerActor = document.getElementById('trekker-actor');
  const trekkerFlip = document.getElementById('trekker-flip');
  const trekkerBeam = document.getElementById('trekker-beam');
  const trekkerHead = document.getElementById('tk-head');
  const pupilL = document.getElementById('tk-pupil-l');
  const pupilR = document.getElementById('tk-pupil-r');
  const trekkerBubble = document.getElementById('trekker-bubble');
  const trekkerModePill = document.getElementById('trekker-mode-pill');
  const trekkerToggle = document.getElementById('trekker-toggle');

  if (trekkerLayer && trekkerActor && trekkerFlip) {
    const sectionScenes = {
      'the-search-begins': {
        mode: 'explore',
        label: 'Exploring',
        bubble: 'Scanning search intent ahead...'
      },
      'mind-behind-rankings': {
        mode: 'map',
        label: 'Reading Map',
        bubble: 'Reading the terrain carefully.'
      },
      'organic-growth-stories': {
        mode: 'flag',
        label: '#1 Summit',
        bubble: 'Planting the #1 summit flag!'
      },
      'seo-ecosystem': {
        mode: 'magnify',
        label: 'Auditing',
        bubble: 'Inspecting crawl health & roots...'
      },
      'digital-toolkit': {
        mode: 'bike',
        label: 'Riding Bike',
        bubble: 'Cruising through the toolkit!'
      },
      'words-and-trust': {
        mode: 'wave',
        label: 'Saying Hi',
        bubble: 'Grateful for every climb together!'
      },
      'grow-visibility': {
        mode: 'camp',
        label: 'By the Fire',
        bubble: 'Pull up a seat by the fire!'
      }
    };

    const tips = [
      'Summit ahead: Position #1!',
      'Clear crawl traps early!',
      'Write for humans first.',
      'Stay on the intent trail!',
      'Pack light, load fast (LCP)!',
      'Next stop: Organic growth!'
    ];
    let tipIdx = 0;
    let activeSectionId = '';
    let bubbleTimer = null;

    const showBubble = (text, hop = false, duration = 2800) => {
      if (trekkerBubble) trekkerBubble.textContent = text;
      trekkerActor.classList.add('show-bubble');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => trekkerActor.classList.remove('show-bubble'), duration);

      if (hop && !prefersReducedMotion) {
        trekkerActor.classList.remove('is-hopping');
        void trekkerActor.offsetWidth;
        trekkerActor.classList.add('is-hopping');
        setTimeout(() => trekkerActor.classList.remove('is-hopping'), 580);
      }
    };

    const applyScene = (sectionId, silent = false) => {
      if (!sectionId || sectionId === activeSectionId) return;
      const scene = sectionScenes[sectionId];
      if (!scene) return;
      activeSectionId = sectionId;
      trekkerActor.setAttribute('data-mode', scene.mode);
      if (trekkerModePill) trekkerModePill.textContent = scene.label;
      if (!silent) showBubble(scene.bubble, false, 3000);
    };

    const detectSection = (silent = false) => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let matched = 'the-search-begins';
      sections.forEach((sec) => {
        if (mid >= sec.offsetTop) matched = sec.id;
      });
      applyScene(matched, silent);
    };

    trekkerActor.addEventListener('click', (e) => {
      e.stopPropagation();
      const text = tips[tipIdx % tips.length];
      tipIdx += 1;
      showBubble(text, true, 3000);
    });
    trekkerActor.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const text = tips[tipIdx % tips.length];
        tipIdx += 1;
        showBubble(text, true, 3000);
      }
    });

    if (trekkerToggle) {
      trekkerToggle.addEventListener('click', () => {
        const hidden = trekkerLayer.classList.toggle('is-hidden');
        trekkerToggle.textContent = hidden ? 'Show Hiker' : 'Hide Hiker';
        trekkerToggle.setAttribute('aria-pressed', String(hidden));
      });
    }

    // Free-roaming 2D tracking across the entire viewport (X and Y!)
    let actorW = trekkerActor.offsetWidth || 98;
    let actorH = trekkerActor.offsetHeight || 124;
    let currentX = Math.max(24, Math.min(window.innerWidth * 0.14, window.innerWidth - actorW - 122));
    let currentY = Math.max(90, window.innerHeight - actorH - 34);
    let targetX = currentX;
    let targetY = currentY;
    let pointerX = currentX + 180;
    let pointerY = currentY + 40;
    let facingLeft = false;
    let walkTimeout = null;
    let hasPointer = false;

    const clampX = (x) => Math.max(16, Math.min(window.innerWidth - actorW - 22, x));
    const clampY = (y) => Math.max(82, Math.min(window.innerHeight - actorH - 26, y));

    window.addEventListener('resize', () => {
      actorW = trekkerActor.offsetWidth || 98;
      actorH = trekkerActor.offsetHeight || 124;
      currentX = clampX(currentX);
      currentY = clampY(currentY);
      targetX = clampX(targetX);
      targetY = clampY(targetY);
    }, { passive: true });

    window.addEventListener('pointermove', (e) => {
      hasPointer = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      // Trail comfortably beside the cursor so he roams the whole page without blocking clicks
      const offsetX = e.clientX > currentX + actorW / 2 ? -86 : 86;
      const offsetY = 18;
      targetX = clampX(e.clientX - actorW / 2 + offsetX);
      targetY = clampY(e.clientY - actorH * 0.45 + offsetY);
    }, { passive: true });

    // Switch story action mode as user scrolls + fast-scroll sprint detection
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let sprintTimer = null;
    let lastPrintX = currentX;
    let lastPrintY = currentY;
    let lastPrintTime = 0;
    const footprintsLayer = document.getElementById('footprints-layer');

    const spawnMark = (x, y, type = 'print') => {
      if (!footprintsLayer || prefersReducedMotion || trekkerLayer.classList.contains('is-hidden')) return;
      if (footprintsLayer.childElementCount > 24) footprintsLayer.firstElementChild?.remove();
      const el = document.createElement('span');
      el.className = `footprint${type === 'tire' ? ' tire-track' : type === 'dust' ? ' dust-puff' : ''}`;
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
      footprintsLayer.appendChild(el);
      setTimeout(() => el.remove(), type === 'dust' ? 700 : 1850);
    };

    window.addEventListener('scroll', () => {
      const now = performance.now();
      const dyScroll = Math.abs(window.scrollY - lastScrollY);
      const dt = Math.max(16, now - lastScrollT);
      const scrollSpeed = dyScroll / dt; // px per ms
      lastScrollY = window.scrollY;
      lastScrollT = now;

      if (scrollSpeed > 1.4 && !prefersReducedMotion) {
        trekkerActor.classList.add('is-sprinting');
        spawnMark(currentX + actorW * (facingLeft ? 0.68 : 0.3), currentY + actorH - 12, 'dust');
        clearTimeout(sprintTimer);
        sprintTimer = setTimeout(() => trekkerActor.classList.remove('is-sprinting'), 280);
      }

      detectSection(false);
      if (hasPointer && window.matchMedia('(pointer: fine)').matches) return;
      // On touch/mobile without pointer, meander across a gentle diagonal path as you scroll
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? window.scrollY / docH : 0;
      targetX = clampX(pct * (window.innerWidth - actorW - 44));
      targetY = clampY(window.innerHeight - actorH - 28 - Math.sin(pct * Math.PI) * (window.innerHeight * 0.28));
      pointerX = targetX + (pct > 0.5 ? -80 : 180);
      pointerY = targetY + 40;
    }, { passive: true });

    // Initialize current section right away
    detectSection(true);

    if (!prefersReducedMotion) {
      const tickTrekker = () => {
        if (!trekkerLayer.classList.contains('is-hidden')) {
          const dx = targetX - currentX;
          const dy = targetY - currentY;
          const dist = Math.hypot(dx, dy);
          const isSprinting = trekkerActor.classList.contains('is-sprinting');
          const mode = trekkerActor.getAttribute('data-mode');
          const speed = mode === 'bike' ? 0.082 : isSprinting ? 0.08 : 0.048;
          currentX += dx * speed;
          currentY += dy * speed;

          const moving = dist > 2.8;
          trekkerActor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

          if (moving) {
            trekkerActor.classList.add('is-walking');
            clearTimeout(walkTimeout);
            walkTimeout = setTimeout(() => trekkerActor.classList.remove('is-walking'), 120);

            const now = performance.now();
            const markDist = Math.hypot(currentX - lastPrintX, currentY - lastPrintY);
            if (mode !== 'camp' && markDist > (mode === 'bike' ? 24 : 30) && now - lastPrintTime > 120) {
              spawnMark(currentX + actorW * 0.5, currentY + actorH - 10, mode === 'bike' ? 'tire' : 'print');
              lastPrintX = currentX;
              lastPrintY = currentY;
              lastPrintTime = now;
            }
          }

          // Face toward the mouse pointer smoothly
          const centerX = currentX + actorW / 2;
          const headCenterY = currentY + actorH * 0.26;
          const lookDx = pointerX - centerX;
          const lookDy = pointerY - headCenterY;

          if (Math.abs(lookDx) > 12) {
            facingLeft = lookDx < 0;
            trekkerFlip.classList.toggle('face-left', facingLeft);
          }

          // Angle head & headlamp beam toward cursor (keep head calm in map mode)
          const rawAngle = Math.atan2(lookDy, Math.abs(lookDx) + 24) * (180 / Math.PI);
          const clampedBeam = Math.max(-42, Math.min(34, rawAngle));
          const clampedHead = Math.max(-14, Math.min(12, rawAngle * 0.3));

          if (trekkerHead && trekkerActor.getAttribute('data-mode') !== 'map') {
            trekkerHead.style.transform = `rotate(${clampedHead.toFixed(1)}deg)`;
          }
          if (trekkerBeam) {
            const beamAngle = facingLeft ? 180 - clampedBeam : clampedBeam;
            trekkerBeam.style.left = facingLeft ? `${actorW * 0.4}px` : `${actorW * 0.59}px`;
            trekkerBeam.style.transform = `rotate(${beamAngle.toFixed(1)}deg)`;
          }

          // Natural pupil tracking inside adult eyes
          const eyeDist = Math.hypot(lookDx, lookDy) || 1;
          const px = (Math.abs(lookDx) / eyeDist) * 0.9;
          const py = (lookDy / eyeDist) * 0.65;
          if (pupilL) {
            pupilL.setAttribute('cx', (90.5 + px).toFixed(2));
            pupilL.setAttribute('cy', (43.5 + py).toFixed(2));
          }
          if (pupilR) {
            pupilR.setAttribute('cx', (100 + px).toFixed(2));
            pupilR.setAttribute('cy', (43.2 + py).toFixed(2));
          }
        }
        requestAnimationFrame(tickTrekker);
      };
      requestAnimationFrame(tickTrekker);
    } else {
      trekkerActor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    }

    // Friendly welcome tip shortly after page load
    setTimeout(() => showBubble('Scanning search intent ahead...', false, 3000), 1600);
  }
})();
