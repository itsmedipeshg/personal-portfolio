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
  // 3. Accurate 360° Live Compass + Curious Pop-Up + Full Trekker Intel Modal
  // --------------------------------------------------------------------------
  const compassDial = document.getElementById('compass-dial');
  const compassRose = document.getElementById('compass-rose');
  const compassNeedle = document.getElementById('compass-needle');
  const compassBearing = document.getElementById('compass-bearing');
  const compassStatus = document.getElementById('compass-status');
  const compassLocation = document.getElementById('compass-location');
  const openIntelBtn = document.getElementById('open-intel-btn');
  const footerIntelBtn = document.getElementById('footer-intel-btn');
  const compassToast = document.getElementById('compass-toast');
  const compassToastAction = document.getElementById('compass-toast-action');
  const compassToastClose = document.getElementById('compass-toast-close');
  const intelModal = document.getElementById('intel-modal');
  const intelUpdated = document.getElementById('intel-updated');
  const intelTitle = document.getElementById('intel-title');
  const intelSubtitle = document.getElementById('intel-subtitle');
  const intelSeason = document.getElementById('intel-season');
  const intelSeasonBadge = document.getElementById('intel-season-badge');
  const intelSeasonMonth = document.getElementById('intel-season-month');
  const intelSeasonVerdict = document.getElementById('intel-season-verdict');
  const intelSeasonNote = document.getElementById('intel-season-note');
  const intelSeasonBest = document.getElementById('intel-season-best');
  const intelAdvisory = document.getElementById('intel-advisory');
  const intelGrid = document.getElementById('intel-grid');
  const intelRefreshBtn = document.getElementById('intel-refresh-btn');

  // Build crisp 360° graduated compass rose (72 ticks + degree numbers + cardinals)
  if (compassRose) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const cx = 130;
    const cy = 130;
    const mk = (tag, attrs) => {
      const el = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    };

    const cardinals = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
    const intercardinals = { 45: 'NE', 135: 'SE', 225: 'SW', 315: 'NW' };

    for (let deg = 0; deg < 360; deg += 5) {
      const rad = ((deg - 90) * Math.PI) / 180;
      const isMajor = deg % 30 === 0;
      const isMed = deg % 15 === 0;
      const rOut = 110;
      const rIn = isMajor ? 99 : isMed ? 103 : 106;

      compassRose.appendChild(
        mk('line', {
          x1: (cx + Math.cos(rad) * rIn).toFixed(2),
          y1: (cy + Math.sin(rad) * rIn).toFixed(2),
          x2: (cx + Math.cos(rad) * rOut).toFixed(2),
          y2: (cy + Math.sin(rad) * rOut).toFixed(2),
          class: `dial-tick${deg === 0 ? ' north' : isMajor ? ' major' : isMed ? ' medium' : ''}`
        })
      );

      if (cardinals[deg]) {
        const t = mk('text', {
          x: (cx + Math.cos(rad) * 86).toFixed(2),
          y: (cy + Math.sin(rad) * 86).toFixed(2),
          class: `dial-cardinal${deg === 0 ? ' north' : ''}`
        });
        t.textContent = cardinals[deg];
        compassRose.appendChild(t);
      } else if (intercardinals[deg]) {
        const t = mk('text', {
          x: (cx + Math.cos(rad) * 87).toFixed(2),
          y: (cy + Math.sin(rad) * 87).toFixed(2),
          class: 'dial-intercardinal'
        });
        t.textContent = intercardinals[deg];
        compassRose.appendChild(t);
      } else if (deg % 30 === 0) {
        const t = mk('text', {
          x: (cx + Math.cos(rad) * 90).toFixed(2),
          y: (cy + Math.sin(rad) * 90).toFixed(2),
          class: 'dial-deg'
        });
        t.textContent = String(deg);
        compassRose.appendChild(t);
      }
    }
  }

  if (compassDial && compassNeedle) {
    const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const BASECAMP = { lat: 27.7172, lon: 85.3240, label: 'Kathmandu' };
    let hasOrientationEvent = false;
    let orientationAttached = false;
    let smoothHeading = 0;
    let currentHeading = null;
    let lastCoords = null;
    let lastIntelFetch = 0;
    let latestWeather = null;
    let latestPlaceName = '';
    let latestCountryCode = '';

    const formatCardinal = (deg) => {
      const norm = ((deg % 360) + 360) % 360;
      return `${DIRS[Math.round(norm / 45) % 8]} ${Math.round(norm)}°`;
    };

    const setCompassHeading = (targetDeg) => {
      const diff = ((((targetDeg - smoothHeading) % 360) + 540) % 360) - 180;
      smoothHeading += diff;
      currentHeading = ((targetDeg % 360) + 360) % 360;
      // Rotate rose & needle counter to device heading so the North arrow & cardinals match real world
      if (compassRose) compassRose.style.transform = `rotate(${(-smoothHeading).toFixed(1)}deg)`;
      compassNeedle.style.transform = `rotate(${(-smoothHeading).toFixed(1)}deg)`;
      if (compassBearing) compassBearing.textContent = formatCardinal(currentHeading);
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

    const distanceKm = (lat1, lon1, lat2, lon2) => {
      const toRad = (d) => (d * Math.PI) / 180;
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const wmoLabel = (code) => {
      const map = {
        0: 'Clear Sky',
        1: 'Mainly Clear',
        2: 'Partly Cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Rime Fog',
        51: 'Light Drizzle',
        53: 'Drizzle',
        55: 'Heavy Drizzle',
        61: 'Light Rain',
        63: 'Moderate Rain',
        65: 'Heavy Rain',
        71: 'Light Snow',
        73: 'Snow',
        75: 'Heavy Snow',
        80: 'Rain Showers',
        81: 'Heavy Showers',
        82: 'Violent Showers',
        95: 'Thunderstorm',
        96: 'Storm w/ Hail',
        99: 'Heavy Hail Storm'
      };
      return map[code] || `Code ${code}`;
    };

    const formatClock = (iso) => {
      if (!iso) return '—';
      const parts = iso.split('T');
      return parts[1] ? parts[1].slice(0, 5) : iso;
    };

    const buildAdvisory = (c, elevM) => {
      const notes = [];
      if (elevM >= 3000) notes.push('High altitude — pace yourself, hydrate often, and watch for AMS symptoms.');
      else if (elevM >= 2000) notes.push('Mid-mountain elevation — temperatures drop quickly after sunset.');
      if (c.temperature_2m <= 5) notes.push('Cold conditions — carry insulated layers and windproof gloves.');
      if (c.wind_gusts_10m >= 35 || c.wind_speed_10m >= 25) notes.push('Strong ridge winds — secure loose gear and check exposed passes.');
      if (c.precipitation > 0 || [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(c.weather_code)) {
        notes.push('Wet / storm activity nearby — pack a waterproof shell and dry bag.');
      }
      if (typeof c.uv_index === 'number' && c.uv_index >= 6) notes.push('High UV index — wear sunglasses, cap & SPF.');
      if (!notes.length) notes.push('Conditions look favorable for hiking and outdoor exploration right now.');
      return notes.join(' ');
    };

    // Research-backed "Right Time to Travel?" monthly & seasonal guide
    const getTravelSeasonGuide = (lat, lon, countryCode, liveCurrent) => {
      const now = new Date();
      const monthIdx = now.getMonth(); // 0=Jan ... 11=Dec
      const monthName = now.toLocaleString('en-US', { month: 'long' }).toUpperCase();
      const isNepal =
        countryCode === 'np' || (lat >= 26.2 && lat <= 30.6 && lon >= 80.0 && lon <= 88.4);

      if (isNepal) {
        const nepalByMonth = [
          { tone: 'offpeak', badge: 'Cold Winter', verdict: 'Quiet winter — best for lower-altitude hikes', note: 'January is one of Nepal’s coldest months with heavy snow on high passes (Thorong La, Cho La). Great for crisp blue skies on lower cultural treks like Poon Hill or Kathmandu/Pokhara day hikes.', best: 'Best overall months for Nepal: Oct–Nov (Autumn) & Mar–Apr (Spring)' },
          { tone: 'caution', badge: 'Late Winter', verdict: 'Cold & quiet — great below 3,500m', note: 'February stays cold at high elevations with lingering snow, but trails are peaceful and daytime skies are often bright and clear. Pack warm layers for chilly nights.', best: 'Peak Nepal trekking: Oct–Nov & Mar–Apr • Best for solitude: Dec–Feb' },
          { tone: 'peak', badge: 'Peak Spring ✓', verdict: 'Yes — great time to travel & trek!', note: 'Winter chill eases and daytime weather turns stable. March opens Nepal’s famous spring trekking season with lengthening days and early rhododendron blooms.', best: 'Spring peak: Mar–May • Autumn peak: Late Sep–Nov' },
          { tone: 'peak', badge: 'Peak Season ✓', verdict: 'Yes — one of the best months in Nepal!', note: 'April offers warm days, full crimson & pink rhododendron forests, clear mornings, and prime conditions across EBC, Annapurna, Langtang, and high climbs.', best: 'Top months for Nepal: October & April' },
          { tone: 'caution', badge: 'Late Spring', verdict: 'Good for early starts & high expeditions', note: 'May brings warmer temperatures and afternoon haze/pre-monsoon clouds at lower elevations, while remaining popular for high-altitude mountaineering.', best: 'Clearer skies: Oct–Nov • Next rain-shadow peak: Jun–Aug (Mustang/Dolpo)' },
          { tone: 'offpeak', badge: 'Monsoon Begins', verdict: 'Caution — head to rain-shadow regions', note: 'Monsoon typically arrives mid-June with humid air, heavy showers, and leeches on popular trails. Classic routes get wet; Upper Mustang, Dolpo, and Nar Phu stay dry.', best: 'Classic treks: Oct–Nov & Mar–Apr • Summer option: Upper Mustang / Dolpo' },
          { tone: 'offpeak', badge: 'Peak Monsoon', verdict: 'Off-season for classic Nepal treks', note: 'July brings frequent heavy rain, cloudy views, muddy trails, and flight/road delays. Stick to lush valley sightseeing or arid rain-shadow treks like Upper Mustang & Dolpo.', best: 'Best classic window: Sep (late)–Nov & Mar–May' },
          { tone: 'offpeak', badge: 'Peak Monsoon', verdict: 'Off-season — stick to rain-shadow treks', note: 'August remains wet and cloudy across most Himalayan routes, though waterfalls and terraced fields are lush. Upper Mustang, Dolpo & Nar Phu are the prime summer options.', best: 'Clear skies return in late September through November' },
          { tone: 'peak', badge: 'Shoulder → Peak', verdict: 'Great from late September onward!', note: 'Early September can still see fading monsoon rain, while late September clears into intensely green valleys, crisp air, and the start of peak autumn trekking.', best: 'Peak autumn: October–November • Spring: March–May' },
          { tone: 'peak', badge: 'Absolute Peak ✓', verdict: 'Yes — the #1 month to visit Nepal!', note: 'October delivers post-monsoon crystal-clear Himalayan views, highly stable weather, pleasant daytime temps, and Dashain/Tihar festival energy. Trails are busiest.', best: 'Book early in October • Quieter peak alternative: November & March' },
          { tone: 'peak', badge: 'Peak Autumn ✓', verdict: 'Yes — ideal skies with fewer crowds!', note: 'November stays remarkably dry and clear with crisp Himalayan panoramas and thinning crowds — just pack warmer down layers as night temps drop fast at altitude.', best: 'Best overall months for Nepal: Oct–Nov & Mar–Apr' },
          { tone: 'caution', badge: 'Early Winter', verdict: 'Good for crisp, quiet low-altitude trips', note: 'December begins with deeply blue, crystal-clear skies and empty trails. Great for Poon Hill, Langtang lower routes & Kathmandu/Pokhara; nights drop below freezing up high.', best: 'Classic peak season: Oct–Nov & Mar–Apr • Best quiet window: Early Dec' }
        ];
        return { month: `${monthName} • NEPAL`, ...nepalByMonth[monthIdx] };
      }

      // General research-based season guidance anywhere else on Earth (hemisphere + live weather)
      const isTropical = Math.abs(lat) < 23.5;
      const isNorth = lat >= 0;
      const seasonMapN = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter'];
      const seasonMapS = ['Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter', 'Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer'];
      const seasonName = isTropical ? 'Tropical Season' : (isNorth ? seasonMapN[monthIdx] : seasonMapS[monthIdx]);

      const rainNow = liveCurrent && (liveCurrent.precipitation > 0 || [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(liveCurrent.weather_code));
      const extremeCold = liveCurrent && liveCurrent.temperature_2m <= 2;
      const extremeHeat = liveCurrent && liveCurrent.temperature_2m >= 34;

      if (rainNow) {
        return {
          month: `${monthName} • ${seasonName.toUpperCase()}`,
          tone: 'offpeak',
          badge: 'Wet Conditions',
          verdict: 'Weather caution for outdoor travel right now',
          note: `Active precipitation is detected near your location during ${seasonName.toLowerCase()}. Check local forecasts and pack waterproof gear before heading out.`,
          best: isTropical ? 'Typical dry windows vary locally — check shoulder/dry months.' : `Typically most comfortable in ${isNorth ? 'Spring (Apr–Jun) & Autumn (Sep–Oct)' : 'Autumn (Mar–May) & Spring (Sep–Nov)'}.`
        };
      }
      if (extremeCold || extremeHeat) {
        return {
          month: `${monthName} • ${seasonName.toUpperCase()}`,
          tone: 'caution',
          badge: extremeCold ? 'Cold Season' : 'Hot Season',
          verdict: `Go prepared — ${extremeCold ? 'very cold' : 'very hot'} right now`,
          note: `Current live conditions in your area are ${Math.round(liveCurrent.temperature_2m)}°C. Plan outdoor hikes during the mildest daylight hours with appropriate ${extremeCold ? 'insulated layers' : 'hydration & sun shade'}.`,
          best: `Generally mildest in ${isNorth ? 'Spring (Apr–Jun) & Autumn (Sep–Oct)' : 'Autumn (Mar–May) & Spring (Sep–Nov)'}.`
        };
      }
      return {
        month: `${monthName} • ${seasonName.toUpperCase()}`,
        tone: 'peak',
        badge: 'Good Time ✓',
        verdict: `Looks like a good window to explore!`,
        note: liveCurrent
          ? `Live weather in your area is ${Math.round(liveCurrent.temperature_2m)}°C (${wmoLabel(liveCurrent.weather_code)}) during ${seasonName.toLowerCase()} — favorable for sightseeing, day hikes, and outdoor travel.`
          : `Checking live local weather to fine-tune your ${seasonName.toLowerCase()} travel recommendation.`,
        best: isTropical ? 'Dry shoulder months usually offer the clearest trails & visibility.' : `Top shoulder windows here: ${isNorth ? 'Apr–Jun & Sep–Oct' : 'Mar–May & Sep–Nov'}.`
      };
    };

    const renderIntel = () => {
      if (!intelGrid || !lastCoords) return;
      const { latitude, longitude, accuracy, altitude: gpsAlt } = lastCoords;
      const latDir = latitude >= 0 ? 'N' : 'S';
      const lonDir = longitude >= 0 ? 'E' : 'W';
      const coordText = `${Math.abs(latitude).toFixed(4)}° ${latDir}, ${Math.abs(longitude).toFixed(4)}° ${lonDir}`;
      const toKtm = bearingBetween(latitude, longitude, BASECAMP.lat, BASECAMP.lon);
      const distKtm = distanceKm(latitude, longitude, BASECAMP.lat, BASECAMP.lon);

      const elevM =
        typeof gpsAlt === 'number' && !Number.isNaN(gpsAlt) && gpsAlt !== 0
          ? Math.round(gpsAlt)
          : latestWeather && typeof latestWeather.elevation === 'number'
            ? Math.round(latestWeather.elevation)
            : null;
      const elevFt = elevM !== null ? Math.round(elevM * 3.28084) : null;

      if (intelTitle) intelTitle.textContent = latestPlaceName || 'Your Live Location';
      if (intelSubtitle) intelSubtitle.textContent = `${coordText}${accuracy ? `  •  GPS ±${Math.round(accuracy)}m` : ''}`;

      const c = latestWeather?.current;
      const d = latestWeather?.daily;

      // Render top "Is Now the Right Time to Travel?" card first!
      const season = getTravelSeasonGuide(latitude, longitude, latestCountryCode, c);
      if (intelSeason) {
        intelSeason.hidden = false;
        intelSeason.className = `intel-season${season.tone !== 'peak' ? ` tone-${season.tone}` : ''}`;
        if (intelSeasonBadge) intelSeasonBadge.textContent = season.badge;
        if (intelSeasonMonth) intelSeasonMonth.textContent = season.month;
        if (intelSeasonVerdict) intelSeasonVerdict.textContent = season.verdict;
        if (intelSeasonNote) intelSeasonNote.textContent = season.note;
        if (intelSeasonBest) intelSeasonBest.textContent = season.best;
      }
      const tiles = [
        { label: 'ALTITUDE / ELEVATION', val: elevM !== null ? `${elevM.toLocaleString()} m` : '—', sub: elevFt !== null ? `${elevFt.toLocaleString()} ft` : 'Fetching DEM...' },
        { label: 'LIVE HEADING', val: currentHeading !== null ? formatCardinal(currentHeading) : '—', sub: hasOrientationEvent ? 'Phone Magnetometer' : 'Rotate phone for live N' },
        { label: 'TO KATHMANDU', val: `${Math.round(distKtm).toLocaleString()} km`, sub: `Bearing ${formatCardinal(toKtm)}` }
      ];

      if (c) {
        tiles.push(
          { label: 'WEATHER', val: `${Math.round(c.temperature_2m)}°C`, sub: `${wmoLabel(c.weather_code)} • Feels ${Math.round(c.apparent_temperature)}°C` },
          { label: 'WIND & GUSTS', val: `${Math.round(c.wind_speed_10m)} km/h`, sub: `Gusts ${Math.round(c.wind_gusts_10m)} km/h • ${formatCardinal(c.wind_direction_10m)}` },
          { label: 'HUMIDITY & CLOUDS', val: `${Math.round(c.relative_humidity_2m)}%`, sub: `Cloud cover ${Math.round(c.cloud_cover)}%` },
          { label: 'PRESSURE', val: `${Math.round(c.surface_pressure)} hPa`, sub: c.surface_pressure < 1005 ? 'Low (watch for weather shift)' : 'Steady barometric trend' },
          { label: 'VISIBILITY & UV', val: typeof c.visibility === 'number' ? `${(c.visibility / 1000).toFixed(1)} km` : '—', sub: typeof d?.uv_index_max?.[0] === 'number' ? `Max UV ${d.uv_index_max[0].toFixed(1)} • Rain ${c.precipitation} mm` : `Rain ${c.precipitation} mm` },
          { label: 'SUNRISE / SUNSET', val: d?.sunrise?.[0] ? `${formatClock(d.sunrise[0])}` : '—', sub: d?.sunset?.[0] ? `Sunset ${formatClock(d.sunset[0])}` : 'Local daylight window' }
        );
        if (intelAdvisory) {
          intelAdvisory.hidden = false;
          intelAdvisory.textContent = `Trekker Advisory: ${buildAdvisory({ ...c, uv_index: d?.uv_index_max?.[0] }, elevM ?? 0)}`;
        }
        if (intelUpdated) intelUpdated.textContent = 'LIVE OPEN-METEO DATA';
      } else {
        if (intelAdvisory) intelAdvisory.hidden = true;
        if (intelUpdated) intelUpdated.textContent = 'LOADING WEATHER & ELEVATION...';
      }

      intelGrid.innerHTML = tiles
        .map(
          (t) =>
            `<div class="intel-tile"><span class="mono-label">${t.label}</span><strong>${t.val}</strong><span class="sub">${t.sub}</span></div>`
        )
        .join('');
    };

    const fetchTrekkerIntel = async (lat, lon, force = false) => {
      const now = Date.now();
      if (!force && now - lastIntelFetch < 120000 && latestWeather) {
        renderIntel();
        return;
      }
      lastIntelFetch = now;
      try {
        const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility&daily=sunrise,sunset,uv_index_max&timezone=auto&forecast_days=1`;
        const [wRes, geoRes] = await Promise.allSettled([
          fetch(wUrl),
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=12`)
        ]);
        if (wRes.status === 'fulfilled' && wRes.value.ok) {
          latestWeather = await wRes.value.json();
        }
        if (geoRes.status === 'fulfilled' && geoRes.value.ok) {
          const g = await geoRes.value.json();
          const addr = g.address || {};
          latestCountryCode = (addr.country_code || '').toLowerCase();
          latestPlaceName = [addr.city || addr.town || addr.village || addr.municipality || addr.county, addr.country]
            .filter(Boolean)
            .join(', ');
        }
      } catch {
        // Keep GPS readout even if weather API is unreachable
      }

      if (compassLocation && lastCoords) {
        const elevM =
          typeof lastCoords.altitude === 'number' && lastCoords.altitude !== 0
            ? Math.round(lastCoords.altitude)
            : typeof latestWeather?.elevation === 'number'
              ? Math.round(latestWeather.elevation)
              : null;
        const tempTxt = latestWeather?.current ? ` • ${Math.round(latestWeather.current.temperature_2m)}°C` : '';
        const elevTxt = elevM !== null ? `${elevM.toLocaleString()}m` : '';
        const placeShort = latestPlaceName ? `${latestPlaceName} • ` : '';
        compassLocation.textContent = `${placeShort}${elevTxt}${tempTxt}`.trim();
      }
      renderIntel();
    };

    // Real hardware compass heading (iOS Safari webkitCompassHeading + Android Chrome alpha)
    const handleOrientation = (e) => {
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
      setCompassHeading(heading);
      if (compassStatus) compassStatus.textContent = 'Live magnetic compass active';
      if (intelModal?.open) renderIntel();
    };

    const attachOrientation = () => {
      if (orientationAttached || !('DeviceOrientationEvent' in window)) return;
      orientationAttached = true;
      if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute', handleOrientation, true);
      }
      window.addEventListener('deviceorientation', handleOrientation, true);
    };

    const needsIosPermission =
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function';

    const requestIosOrientation = async () => {
      if (!needsIosPermission) {
        attachOrientation();
        return;
      }
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm === 'granted') {
          attachOrientation();
          if (compassStatus) compassStatus.textContent = 'Live compass active';
        } else if (compassStatus) {
          compassStatus.textContent = 'Compass sensor permission denied';
        }
      } catch {
        // Retry on next tap
      }
    };

    const startGps = (forceFetch = false) => {
      if (!('geolocation' in navigator)) {
        if (compassStatus) compassStatus.textContent = 'GPS unavailable on this browser';
        if (intelTitle) intelTitle.textContent = 'Location Unavailable';
        return;
      }
      navigator.geolocation.watchPosition(
        (pos) => {
          lastCoords = pos.coords;
          const { latitude, longitude } = pos.coords;
          const toKtm = bearingBetween(latitude, longitude, BASECAMP.lat, BASECAMP.lon);
          if (!hasOrientationEvent) {
            setCompassHeading(toKtm);
            if (compassStatus && !needsIosPermission) {
              compassStatus.textContent = 'Live GPS active • Bearing to Kathmandu';
            }
          }
          fetchTrekkerIntel(latitude, longitude, forceFetch);
        },
        (err) => {
          if (!hasOrientationEvent && compassStatus) {
            compassStatus.textContent =
              err.code === 1
                ? 'Allow location for altitude & weather'
                : 'Awaiting live GPS / compass signal';
          }
          if (intelModal?.open && !lastCoords) {
            if (intelTitle) intelTitle.textContent = err.code === 1 ? 'Location Permission Blocked' : 'Waiting for GPS Signal';
            if (intelSubtitle) {
              intelSubtitle.textContent =
                err.code === 1
                  ? 'Please allow Location access in your browser site settings, then tap Refresh Live Data.'
                  : 'Move near an open window or wait a moment for your device to lock GPS.';
            }
          }
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 14000 }
      );
    };

    // Silently collect GPS ONLY if location permission is ALREADY granted (never nag on load!)
    if (needsIosPermission) {
      if (compassStatus) compassStatus.textContent = 'Tap compass to activate live heading';
    } else {
      attachOrientation();
    }
    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          if (status.state === 'granted') {
            startGps(false);
          } else if (compassStatus && !hasOrientationEvent) {
            compassStatus.textContent = 'Tap to check altitude, weather & season';
          }
          status.addEventListener?.('change', () => {
            if (status.state === 'granted') startGps(false);
          });
        })
        .catch(() => {
          if (compassStatus && !hasOrientationEvent) {
            compassStatus.textContent = 'Tap to check altitude, weather & season';
          }
        });
    } else if (compassStatus && !hasOrientationEvent) {
      compassStatus.textContent = 'Tap to check altitude, weather & season';
    }

    const openIntelModal = async () => {
      await requestIosOrientation();
      if (typeof intelModal?.showModal === 'function' && !intelModal.open) intelModal.showModal();
      if (lastCoords) {
        renderIntel();
        fetchTrekkerIntel(lastCoords.latitude, lastCoords.longitude, false);
      } else {
        startGps(true);
      }
      compassToast?.classList.remove('visible');
    };

    openIntelBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openIntelModal();
    });
    footerIntelBtn?.addEventListener('click', openIntelModal);
    compassDial.addEventListener('click', openIntelModal);
    compassDial.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openIntelModal();
      }
    });
    intelRefreshBtn?.addEventListener('click', () => {
      if (lastCoords) fetchTrekkerIntel(lastCoords.latitude, lastCoords.longitude, true);
      else startGps(true);
    });
    const closeIntel = () => intelModal?.close();
    document.getElementById('intel-close')?.addEventListener('click', closeIntel);
    document.getElementById('intel-close-secondary')?.addEventListener('click', closeIntel);
    intelModal?.addEventListener('click', (e) => {
      if (e.target === intelModal) closeIntel();
    });

    // Small Curious Mobile-Responsive Toast when entering compass section
    let toastDismissed = false;
    try { toastDismissed = sessionStorage.getItem('compass-toast-closed') === '1'; } catch {}
    const heroSection = document.getElementById('the-search-begins');
    if (compassToast && heroSection && !toastDismissed) {
      const showToast = () => {
        if (!toastDismissed && !intelModal?.open) compassToast.classList.add('visible');
      };
      setTimeout(showToast, 2200);
      if ('IntersectionObserver' in window) {
        const heroObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && !toastDismissed) showToast();
            });
          },
          { threshold: 0.35 }
        );
        heroObs.observe(heroSection);
      }
      compassToastAction?.addEventListener('click', openIntelModal);
      compassToastClose?.addEventListener('click', () => {
        toastDismissed = true;
        compassToast.classList.remove('visible');
        try { sessionStorage.setItem('compass-toast-closed', '1'); } catch {}
      });
    }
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
        'Indexing, XML sitemaps & AI-friendly robots.txt',
        'Rich Schema (LocalBusiness, TouristTrip, Product, FAQ, HowTo)',
        'GEO, AEO & llms.txt for AI visibility (ChatGPT, Perplexity, AI Overviews)'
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
    publicKey: 'O97xzqbiBR_S9_27x',
    serviceId: 'service_ab8fxxd',
    templateId: 'template_tr9ubsh',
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
      const phone = (form.phone?.value || '').trim();
      const website = (form.website?.value || '').trim();
      const goal = form.goal?.value || 'SEO Inquiry';
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailOk || !message) {
        feedback.classList.add('error');
        feedback.textContent = 'Please add your name, a valid email, and a quick note about your goals.';
        return;
      }

      const fullMessage = phone ? `Phone / WhatsApp: ${phone}\n\n${message}` : message;

      const templateParams = {
        from_name: name,
        from_email: email,
        from_phone: phone || 'Not provided',
        reply_to: email,
        website: website || 'Not provided',
        goal,
        message: fullMessage,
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
        `Name: ${name}\nEmail: ${email}\nPhone / WhatsApp: ${phone || 'Not provided'}\nWebsite: ${website || 'Not provided'}\nGoal: ${goal}\n\n${message}`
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
        bubble: 'Ready for the next ridge!'
      },
      'travel-journey': {
        mode: 'map',
        label: 'Trail Log',
        bubble: '15 routes since Gosaikunda 2018!'
      },
      'trail-gallery': {
        mode: 'bike',
        label: 'Riding Out',
        bubble: 'Lakes, canyons & open roads.'
      },
      'off-grid-camp': {
        mode: 'camp',
        label: 'By the Fire',
        bubble: 'Pull up a seat by the fire!'
      },
      'mind-behind-rankings': {
        mode: 'map',
        label: 'Reading Map',
        bubble: 'Reading the terrain carefully.'
      },
      'organic-growth-stories': {
        mode: 'flag',
        label: 'Summit',
        bubble: 'Another ridge conquered!'
      },
      'seo-ecosystem': {
        mode: 'magnify',
        label: 'Exploring',
        bubble: 'Tracing the trail ahead...'
      },
      'digital-toolkit': {
        mode: 'bike',
        label: 'Riding Bike',
        bubble: 'Two wheels & mountain dust!'
      },
      'words-and-trust': {
        mode: 'wave',
        label: 'Saying Hi',
        bubble: 'Always down to swap trail stories!'
      },
      'grow-visibility': {
        mode: 'camp',
        label: 'By the Fire',
        bubble: 'Pull up a seat by the fire!'
      }
    };

    const tips = [
      'First trek: Gosaikunda 2018!',
      'Pack light, chase sunrise.',
      'Solo trails clear the mind.',
      'Bhote Koshi rapids — 3× and counting!',
      'Always check mountain weather.',
      'Next trail calling?'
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

    const WHATSAPP_URL =
      'https://wa.me/9779861168261?text=Hi%20Dipesh%2C%20I%20visited%20your%20Personal%20Space%20on%20dipeshghimire3.com.np%20and%20wanted%20to%20chat%20about%20treks%20%26%20trails!';

    const openWhatsAppFromTrekker = () => {
      showBubble('Opening WhatsApp chat...', true, 2400);
      window.open(WHATSAPP_URL, '_blank', 'noopener,noreferrer');
    };

    trekkerActor.addEventListener('click', (e) => {
      e.stopPropagation();
      openWhatsAppFromTrekker();
    });
    trekkerActor.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWhatsAppFromTrekker();
      }
    });

    if (trekkerToggle) {
      trekkerToggle.addEventListener('click', () => {
        const hidden = trekkerLayer.classList.toggle('is-hidden');
        trekkerToggle.textContent = hidden ? 'Show Hiker' : 'Hide Hiker';
        trekkerToggle.setAttribute('aria-pressed', String(hidden));
        if (typeof tkVideo !== 'undefined' && tkVideo) {
          if (hidden) tkVideo.pause();
          else tkVideo.play?.().catch(() => {});
        }
      });
    }

    // Living real-video transparent-keyed character — relaxes most of the time by right-corner campfire!
    const tkRig = document.getElementById('tk-rig');
    const tkVideo = document.getElementById('tk-video');
    const tkCanvas = document.getElementById('tk-video-canvas');
    const tkCtx = tkCanvas ? tkCanvas.getContext('2d', { willReadFrequently: true }) : null;
    let videoReady = false;
    let lastDrawTime = 0;

    // Chromatic neutral-white studio removal (preserves warm cream t-shirt & skin highlights!)
    const keyWhiteStudioFrame = () => {
      if (!tkCtx || !tkVideo || !tkCanvas || tkVideo.readyState < 2 || tkVideo.paused) return;
      const w = tkCanvas.width;
      const h = tkCanvas.height;
      tkCtx.drawImage(tkVideo, 0, 0, w, h);
      const frame = tkCtx.getImageData(0, 0, w, h);
      const d = frame.data;
      const total = w * h;

      // Helper: true neutral studio background pixel (high brightness, low saturation, cool/neutral)
      // Note: cream t-shirt is warmer (r - b >= 14), so studio white/gray separates cleanly!
      const isStudioNeutral = (idx) => {
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max - min;
        const luma = r * 0.299 + g * 0.587 + b * 0.114;
        // Pure outer studio gray/white & soft floor shadow near bottom
        if (luma > 218 && sat < 14) return true;
        if (luma > 188 && sat < 10) return true;
        return false;
      };

      // Fast outer-edge BFS flood fill so interior cream/white shirt highlights are NEVER touched!
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;
      const push = (p) => {
        if (visited[p]) return;
        const idx = p * 4;
        if (!isStudioNeutral(idx)) return;
        visited[p] = 1;
        queue[tail++] = p;
      };

      for (let x = 0; x < w; x++) {
        push(x);
        push((h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        push(y * w);
        push(y * w + (w - 1));
      }

      while (head < tail) {
        const p = queue[head++];
        const x = p % w;
        const y = (p - x) / w;
        if (x > 0) push(p - 1);
        if (x + 1 < w) push(p + 1);
        if (y > 0) push(p - w);
        if (y + 1 < h) push(p + w);
      }

      // Also gently clear enclosed cool-neutral gap between legs (bottom 38% only)
      const legStartY = Math.floor(h * 0.62);
      for (let y = legStartY; y < h; y++) {
        for (let x = Math.floor(w * 0.34); x < Math.floor(w * 0.66); x++) {
          const p = y * w + x;
          if (visited[p]) continue;
          const idx = p * 4;
          const r = d[idx], g = d[idx + 1], b = d[idx + 2];
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (r > 215 && g > 215 && b > 215 && sat < 9) visited[p] = 1;
        }
      }

      // Remove marked background & softly feather 1px edge halo (removes white fringe on dark forest!)
      for (let p = 0; p < total; p++) {
        const idx = p * 4;
        if (visited[p]) {
          d[idx + 3] = 0;
        } else {
          const x = p % w;
          const y = (p - x) / w;
          let bgNeighbors = 0;
          if (x > 0 && visited[p - 1]) bgNeighbors++;
          if (x + 1 < w && visited[p + 1]) bgNeighbors++;
          if (y > 0 && visited[p - w]) bgNeighbors++;
          if (y + 1 < h && visited[p + w]) bgNeighbors++;
          if (bgNeighbors > 0) {
            const r = d[idx], g = d[idx + 1], b = d[idx + 2];
            const luma = r * 0.299 + g * 0.587 + b * 0.114;
            if (luma > 180) {
              d[idx + 3] = Math.round(d[idx + 3] * (bgNeighbors >= 2 ? 0.2 : 0.45));
              d[idx] = Math.round(r * 0.72);
              d[idx + 1] = Math.round(g * 0.72);
              d[idx + 2] = Math.round(b * 0.72);
            } else {
              d[idx + 3] = Math.round(d[idx + 3] * (bgNeighbors >= 3 ? 0.55 : 0.85));
            }
          }
        }
      }

      tkCtx.putImageData(frame, 0, 0);
      if (!videoReady) {
        videoReady = true;
        tkRig?.classList.add('has-video');
      }
    };

    const startVideoSafe = () => {
      if (!tkVideo || prefersReducedMotion) return;
      if (trekkerLayer.classList.contains('is-hidden') || document.hidden) {
        tkVideo.pause();
        return;
      }
      tkVideo.muted = true;
      const p = tkVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    if (tkVideo && !prefersReducedMotion) {
      tkVideo.addEventListener('loadeddata', () => {
        startVideoSafe();
        keyWhiteStudioFrame();
      });
      document.addEventListener('visibilitychange', startVideoSafe);
      startVideoSafe();
    }

    let actorW = trekkerActor.offsetWidth || 72;
    let actorH = trekkerActor.offsetHeight || 128;
    const isMobile = () => window.innerWidth < 760;

    // Cozy seat right next to the bottom-right campfire (#corner-camp)
    const getCampSeat = () => ({
      x: Math.max(12, window.innerWidth - actorW - (isMobile() ? 58 : 96)),
      y: Math.max(90, window.innerHeight - actorH - (isMobile() ? 46 : 62))
    });

    const campStart = getCampSeat();
    let currentX = campStart.x;
    let currentY = campStart.y;
    let targetX = campStart.x;
    let targetY = campStart.y;
    let pointerX = currentX - 120;
    let pointerY = currentY - 30;
    let facingLeft = false;
    let hasPointer = false;
    let isPointerNear = false;
    let idleTimer = null;
    let scrollActionTimer = null;
    let brainTimer = null;
    let isScrolling = false;
    let action = 'camp'; // 'camp' | 'walk' | 'run' | 'rest' | 'climb' | 'jump'
    let actionLockUntil = 0;

    const actionLabels = {
      camp: 'By the Fire',
      walk: 'Walking',
      run: 'Running',
      rest: 'Resting',
      climb: 'Climbing',
      jump: 'Jumping!'
    };

    const setAction = (next, labelOverride = '') => {
      if (action === next && !labelOverride) return;
      action = next;
      trekkerActor.setAttribute('data-action', next);
      trekkerActor.setAttribute('data-mode', next === 'camp' ? 'camp' : 'explore');
      if (trekkerModePill) trekkerModePill.textContent = labelOverride || actionLabels[next] || 'Exploring';
    };

    const clampX = (x) => Math.max(14, Math.min(window.innerWidth - actorW - 18, x));
    const clampY = (y) => Math.max(88, Math.min(window.innerHeight - actorH - 34, y));

    window.addEventListener('resize', () => {
      actorW = trekkerActor.offsetWidth || 58;
      actorH = trekkerActor.offsetHeight || 93;
      if (action === 'camp') {
        const seat = getCampSeat();
        targetX = seat.x;
        targetY = seat.y;
      } else {
        targetX = clampX(targetX);
        targetY = clampY(targetY);
      }
      currentX = clampX(currentX);
      currentY = clampY(currentY);
    }, { passive: true });

    const idleInvites = [
      "Let's plan our next trek together! 🏔️",
      "Let's catch up & talk trails!",
      "Let's go together on the next trail!",
      "Ready for the next summit? Say hi!"
    ];
    let inviteIdx = 0;

    const resetIdlePrompt = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!trekkerLayer.classList.contains('is-hidden')) {
          const msg = idleInvites[inviteIdx % idleInvites.length];
          inviteIdx += 1;
          showBubble(msg, true, 7500);
        }
      }, 5000);
    };

    trekkerActor.addEventListener('pointerenter', () => {
      isPointerNear = true;
      targetX = currentX;
      targetY = currentY;
      setAction('rest', 'Say Hi!');
      showBubble("Let's catch up — tap to chat!", false, 3200);
    });
    trekkerActor.addEventListener('pointerleave', () => {
      isPointerNear = false;
      scheduleNextBehavior(2400);
    });

    // Track pointer gently — never run away when user hovers close!
    window.addEventListener('pointermove', (e) => {
      hasPointer = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      resetIdlePrompt();

      const centerX = currentX + actorW / 2;
      const centerY = currentY + actorH / 2;
      const distToMouse = Math.hypot(e.clientX - centerX, e.clientY - centerY);

      if (isPointerNear || distToMouse < 105) {
        targetX = currentX;
        targetY = currentY;
      }
    }, { passive: true });

    window.addEventListener('keydown', resetIdlePrompt, { passive: true });
    window.addEventListener('touchstart', resetIdlePrompt, { passive: true });
    resetIdlePrompt();

    // Living Autonomous AI: relaxes most of the time (~55%) at right-corner campfire,
    // occasionally walks, runs, climbs, jumps, or rests freely around the site!
    const pickRandomSpot = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const safeX = [
        Math.random() * Math.max(40, vw * 0.22) + 20,
        vw - actorW - (Math.random() * Math.max(40, vw * 0.2) + 32),
        Math.random() * Math.max(80, vw - actorW - 80) + 32
      ];
      return {
        x: clampX(safeX[Math.floor(Math.random() * safeX.length)]),
        y: clampY(vh * (0.48 + Math.random() * 0.42))
      };
    };

    const scheduleNextBehavior = (delayMs) => {
      clearTimeout(brainTimer);
      if (prefersReducedMotion) return;
      brainTimer = setTimeout(runBehaviorStep, delayMs);
    };

    const runBehaviorStep = () => {
      if (isScrolling || isPointerNear || trekkerLayer.classList.contains('is-hidden') || performance.now() < actionLockUntil) {
        scheduleNextBehavior(2200);
        return;
      }

      const roll = Math.random();
      if (roll < 0.62) {
        // ~62% of the time: relax peacefully next to the right-corner campfire!
        const seat = getCampSeat();
        const distHome = Math.hypot(seat.x - currentX, seat.y - currentY);
        if (distHome > 24) {
          setAction('walk', 'Heading to Camp');
          targetX = seat.x;
          targetY = seat.y;
          scheduleNextBehavior(6500);
        } else {
          setAction('camp', 'By the Fire');
          targetX = seat.x;
          targetY = seat.y;
          scheduleNextBehavior(8500 + Math.random() * 5500);
        }
      } else if (roll < 0.78) {
        // Calm relaxed walk across the website
        const spot = pickRandomSpot();
        setAction('walk', 'Walking');
        targetX = spot.x;
        targetY = spot.y;
        scheduleNextBehavior(6800 + Math.random() * 2800);
      } else if (roll < 0.85) {
        // Gentle light jog (never frantic!)
        const spot = pickRandomSpot();
        setAction('run', 'Jogging');
        targetX = spot.x;
        targetY = spot.y;
        scheduleNextBehavior(4800 + Math.random() * 2000);
      } else if (roll < 0.91) {
        // Slow steady climb along the side edge
        const sideRight = Math.random() < 0.55;
        targetX = clampX(sideRight ? window.innerWidth - actorW - 38 : 24);
        targetY = clampY(window.innerHeight * (0.24 + Math.random() * 0.25));
        setAction('climb', 'Climbing');
        scheduleNextBehavior(5500 + Math.random() * 2000);
      } else if (roll < 0.96) {
        // Quiet rest & look around
        setAction('rest', 'Resting');
        targetX = currentX;
        targetY = currentY;
        scheduleNextBehavior(4200 + Math.random() * 2200);
      } else {
        // Gentle playful hop
        setAction('jump', 'Hop!');
        targetX = currentX;
        targetY = currentY;
        actionLockUntil = performance.now() + 900;
        scheduleNextBehavior(2400);
      }
    };

    // Start comfortably sitting beside the right-corner campfire, then come alive!
    setAction('camp', 'By the Fire');
    scheduleNextBehavior(5500);

    // Scroll-reactive speed: SLOW scroll -> walk, FAST scroll -> run, STOP -> return to living cycle!
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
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

      if (!prefersReducedMotion && dyScroll > 1 && !isPointerNear) {
        isScrolling = true;
        if (scrollSpeed > 1.35) {
          setAction('run', 'Jogging');
          spawnMark(currentX + actorW * (facingLeft ? 0.65 : 0.35), currentY + actorH - 8, 'dust');
        } else {
          setAction('walk', 'Walking');
        }

        // Gently follow scroll direction vertically while meandering calmly
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? window.scrollY / docH : 0;
        const swayX = window.innerWidth * (0.18 + (Math.sin(pct * Math.PI * 2.2) * 0.5 + 0.5) * 0.62);
        targetX = clampX(swayX);
        targetY = clampY(window.innerHeight - actorH - 68 - Math.sin(pct * Math.PI) * (window.innerHeight * 0.16));

        clearTimeout(scrollActionTimer);
        scrollActionTimer = setTimeout(() => {
          isScrolling = false;
          scheduleNextBehavior(2400);
        }, 1600);
      }

      resetIdlePrompt();
    }, { passive: true });

    if (!prefersReducedMotion) {
      const tickTrekker = (ts = 0) => {
        if (!trekkerLayer.classList.contains('is-hidden')) {
          // Render live transparent-keyed video frame (~15fps keeps phone CPUs icy cool!)
          if (tkVideo && tkVideo.readyState >= 2 && ts - lastDrawTime >= 62) {
            lastDrawTime = ts;
            // Sync subtle playback tempo with current action
            const targetRate = action === 'run' ? 1.4 : action === 'walk' ? 1.1 : 0.95;
            if (Math.abs(tkVideo.playbackRate - targetRate) > 0.05) {
              tkVideo.playbackRate = targetRate;
            }
            if (tkVideo.paused && !document.hidden) tkVideo.play?.().catch(() => {});
            keyWhiteStudioFrame();
          }

          const dx = targetX - currentX;
          const dy = targetY - currentY;
          const dist = Math.hypot(dx, dy);

          // Calm, natural human movement speeds (never zipping or jerky!)
          const speed =
            action === 'run' ? 0.02
              : action === 'climb' ? 0.013
                : action === 'walk' ? 0.011
                  : 0.014;

          currentX += dx * speed;
          currentY += dy * speed;

          // When arriving at home campfire seat, relax right beside the flames!
          if (!isScrolling && !isPointerNear && dist < 8) {
            const seat = getCampSeat();
            if (Math.hypot(seat.x - currentX, seat.y - currentY) < 16 && action !== 'camp' && action !== 'jump' && action !== 'rest') {
              setAction('camp', 'By the Fire');
            }
          }

          trekkerActor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

          // Subtle footprints while strolling or running
          const now = performance.now();
          const markDist = Math.hypot(currentX - lastPrintX, currentY - lastPrintY);
          if ((action === 'walk' || action === 'run') && dist > 6 && markDist > 26 && now - lastPrintTime > 180) {
            spawnMark(currentX + actorW * 0.5, currentY + actorH - 6, action === 'run' ? 'dust' : 'print');
            lastPrintX = currentX;
            lastPrintY = currentY;
            lastPrintTime = now;
          }

          // Smooth facing direction: face travel path when moving, face fire when camping, face cursor when resting!
          const centerX = currentX + actorW / 2;
          const headCenterY = currentY + actorH * 0.22;
          const lookDx = dist > 12 ? dx : action === 'camp' ? 80 : pointerX - centerX;
          const lookDy = action === 'camp' ? 12 : pointerY - headCenterY;

          if (Math.abs(lookDx) > 8) {
            facingLeft = lookDx < 0;
            trekkerFlip.classList.toggle('face-left', facingLeft);
          }

          // Subtle 3D perspective mouse tilt (calm, natural)
          const tiltY = Math.max(-8, Math.min(8, (lookDx / 320) * 8));
          const tiltX = Math.max(-5, Math.min(5, -(lookDy / 320) * 5));
          trekkerFlip.style.transform = `perspective(720px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg) scaleX(${facingLeft ? -1 : 1})`;
        }
        requestAnimationFrame(tickTrekker);
      };
      requestAnimationFrame(tickTrekker);
    } else {
      trekkerActor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    }

    // Friendly welcome stays subtle; idle prompt fires after 5s of stillness
    resetIdlePrompt();
  }
})();
