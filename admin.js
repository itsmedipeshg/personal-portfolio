/* ==========================================================================
   Dipesh Ghimire — GitHub-Backed Static CMS Admin Logic
   Zero server required. Token stays strictly in browser localStorage.
   Publishes data/site-content.json straight to GitHub -> Vercel auto-deploys.
   ========================================================================== */

(() => {
  const DRAFT_KEY = 'dipesh-cms-draft-v1';
  const GH_KEY = 'dipesh-cms-gh-v1';

  const statusBar = document.getElementById('status-bar');
  const statusText = document.getElementById('status-text');
  const ghBadge = document.getElementById('gh-conn-badge');

  let content = { profile: {}, projects: [], blogPosts: [], travelStories: [] };

  const setStatus = (msg, tone = '') => {
    if (!statusBar || !statusText) return;
    statusBar.className = `status-bar${tone ? ` ${tone}` : ''}`;
    statusText.textContent = msg;
  };

  const escapeAttr = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const getGhConfig = () => {
    const fallback = {
      owner: 'itsmedipeshg',
      repo: 'personal-portfolio',
      branch: 'main',
      path: 'data/site-content.json',
      token: ''
    };
    try {
      const saved = JSON.parse(localStorage.getItem(GH_KEY) || '{}');
      return { ...fallback, ...saved };
    } catch {
      return fallback;
    }
  };

  const updateGhBadge = () => {
    const cfg = getGhConfig();
    if (!ghBadge) return;
    ghBadge.textContent = cfg.token
      ? `GitHub: Connected (${cfg.owner}/${cfg.repo})`
      : 'GitHub: Not connected (Draft / Export mode)';
  };

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
    });
  });

  // Render Profile Fields
  const profileKeys = [
    'name', 'eyebrow', 'heroTitleHtml', 'heroLead', 'roleMeta', 'focusMeta',
    'educationMeta', 'location', 'email', 'phone', 'whatsappNumber', 'linkedin', 'github'
  ];

  const renderProfile = () => {
    profileKeys.forEach((k) => {
      const el = document.getElementById(`p-${k}`);
      if (el) el.value = content.profile?.[k] ?? '';
    });
  };

  const syncProfileFromDom = () => {
    content.profile = content.profile || {};
    profileKeys.forEach((k) => {
      const el = document.getElementById(`p-${k}`);
      if (el) content.profile[k] = el.value.trim();
    });
  };

  const updateCounts = () => {
    document.getElementById('count-projects').textContent = String(content.projects.length);
    document.getElementById('count-blog').textContent = String(content.blogPosts.length);
    document.getElementById('count-travel').textContent = String(content.travelStories.length);
  };

  // Render Projects
  const renderProjects = () => {
    const list = document.getElementById('projects-list');
    if (!list) return;
    list.innerHTML = content.projects
      .map(
        (p, i) => `
      <div class="item-card" data-proj-idx="${i}">
        <div class="item-card-head">
          <strong>${escapeAttr(p.title || 'Untitled Project')}</strong>
          <button type="button" class="btn-danger" data-del-proj="${i}">Delete</button>
        </div>
        <div class="grid-3">
          <div class="field"><label>Title</label><input data-pf="title" value="${escapeAttr(p.title)}" /></div>
          <div class="field"><label>Category</label>
            <select data-pf="category">
              <option value="travel" ${p.category === 'travel' ? 'selected' : ''}>travel</option>
              <option value="saas" ${p.category === 'saas' ? 'selected' : ''}>saas</option>
              <option value="ecommerce" ${p.category === 'ecommerce' ? 'selected' : ''}>ecommerce</option>
              <option value="other" ${p.category === 'other' ? 'selected' : ''}>other</option>
            </select>
          </div>
          <div class="field"><label>Period</label><input data-pf="period" value="${escapeAttr(p.period)}" /></div>
        </div>
        <div class="grid-2">
          <div class="field"><label>ID (slug)</label><input data-pf="id" value="${escapeAttr(p.id)}" /></div>
          <div class="field"><label>Subtitle / Domain</label><input data-pf="subtitle" value="${escapeAttr(p.subtitle)}" /></div>
        </div>
        <div class="field"><label>Summary</label><textarea rows="2" data-pf="summary">${escapeAttr(p.summary)}</textarea></div>
        <div class="field"><label>Challenge (Modal)</label><textarea rows="2" data-pf="challenge">${escapeAttr(p.challenge)}</textarea></div>
        <div class="field"><label>Tags (comma-separated)</label><input data-pf="tags" value="${escapeAttr((p.tags || []).join(', '))}" /></div>
        <div class="field"><label>Actions / Deliverables (one per line)</label><textarea rows="4" data-pf="actions">${escapeAttr((p.actions || []).join('\n'))}</textarea></div>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-del-proj]').forEach((b) => {
      b.addEventListener('click', () => {
        syncAllFromDom();
        content.projects.splice(Number(b.dataset.delProj), 1);
        renderAll();
      });
    });
    updateCounts();
  };

  // Render Blog Posts
  const renderBlog = () => {
    const list = document.getElementById('blog-list');
    if (!list) return;
    list.innerHTML = content.blogPosts
      .map(
        (p, i) => `
      <div class="item-card" data-blog-idx="${i}">
        <div class="item-card-head">
          <strong>${escapeAttr(p.title || 'Untitled Post')}</strong>
          <button type="button" class="btn-danger" data-del-blog="${i}">Delete</button>
        </div>
        <div class="grid-3">
          <div class="field"><label>Date</label><input data-bf="date" value="${escapeAttr(p.date)}" placeholder="JANUARY 2027" /></div>
          <div class="field"><label>Category</label><input data-bf="category" value="${escapeAttr(p.category)}" placeholder="TECHNICAL SEO" /></div>
          <div class="field"><label>Read Time</label><input data-bf="readTime" value="${escapeAttr(p.readTime)}" placeholder="4 MIN READ" /></div>
        </div>
        <div class="field"><label>Title</label><input data-bf="title" value="${escapeAttr(p.title)}" /></div>
        <div class="field"><label>Body (blank line = new paragraph)</label><textarea rows="5" data-bf="body">${escapeAttr(p.body)}</textarea></div>
        <div class="field"><label>Tags (comma-separated)</label><input data-bf="tags" value="${escapeAttr((p.tags || []).join(', '))}" /></div>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-del-blog]').forEach((b) => {
      b.addEventListener('click', () => {
        syncAllFromDom();
        content.blogPosts.splice(Number(b.dataset.delBlog), 1);
        renderAll();
      });
    });
    updateCounts();
  };

  // Render Travel Stories
  const renderTravel = () => {
    const list = document.getElementById('travel-list');
    if (!list) return;
    list.innerHTML = content.travelStories
      .map(
        (t, i) => `
      <div class="item-card" data-travel-idx="${i}">
        <div class="item-card-head">
          <strong>${escapeAttr(t.title || 'Untitled Trail Story')}</strong>
          <button type="button" class="btn-danger" data-del-travel="${i}">Delete</button>
        </div>
        <div class="grid-3">
          <div class="field"><label>Badge</label><input data-tf="badge" value="${escapeAttr(t.badge)}" placeholder="Trekking" /></div>
          <div class="field"><label>Date</label><input data-tf="date" value="${escapeAttr(t.date)}" placeholder="APR 2027" /></div>
          <div class="field"><label>Best Season</label><input data-tf="season" value="${escapeAttr(t.season)}" placeholder="Oct–Nov" /></div>
        </div>
        <div class="field"><label>Story Title</label><input data-tf="title" value="${escapeAttr(t.title)}" /></div>
        <div class="field"><label>Story Summary</label><textarea rows="3" data-tf="summary">${escapeAttr(t.summary)}</textarea></div>
        <div class="grid-2">
          <div class="field"><label>Stat 1 (e.g. Max Altitude)</label><input data-tf="altitude" value="${escapeAttr(t.altitude)}" placeholder="4,130 m" /></div>
          <div class="field"><label>Stat 2 (e.g. Distance)</label><input data-tf="distance" value="${escapeAttr(t.distance)}" placeholder="42 km" /></div>
        </div>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-del-travel]').forEach((b) => {
      b.addEventListener('click', () => {
        syncAllFromDom();
        content.travelStories.splice(Number(b.dataset.delTravel), 1);
        renderAll();
      });
    });
    updateCounts();
  };

  const syncAllFromDom = () => {
    syncProfileFromDom();

    content.projects = Array.from(document.querySelectorAll('[data-proj-idx]')).map((card) => {
      const get = (k) => card.querySelector(`[data-pf="${k}"]`)?.value.trim() || '';
      return {
        id: get('id') || `project-${Date.now()}`,
        title: get('title'),
        category: get('category') || 'travel',
        period: get('period'),
        subtitle: get('subtitle'),
        summary: get('summary'),
        challenge: get('challenge'),
        tags: get('tags').split(',').map((s) => s.trim()).filter(Boolean),
        actions: get('actions').split('\n').map((s) => s.trim()).filter(Boolean)
      };
    });

    content.blogPosts = Array.from(document.querySelectorAll('[data-blog-idx]')).map((card, idx) => {
      const get = (k) => card.querySelector(`[data-bf="${k}"]`)?.value.trim() || '';
      return {
        id: content.blogPosts[idx]?.id || `post-${Date.now()}-${idx}`,
        date: get('date'),
        category: get('category'),
        readTime: get('readTime'),
        title: get('title'),
        body: get('body'),
        tags: get('tags').split(',').map((s) => s.trim()).filter(Boolean)
      };
    });

    content.travelStories = Array.from(document.querySelectorAll('[data-travel-idx]')).map((card, idx) => {
      const get = (k) => card.querySelector(`[data-tf="${k}"]`)?.value.trim() || '';
      const existing = content.travelStories[idx] || {};
      return {
        ...existing,
        id: existing.id || `story-${Date.now()}-${idx}`,
        badge: get('badge'),
        date: get('date'),
        title: get('title'),
        summary: get('summary'),
        altitude: get('altitude'),
        distance: get('distance'),
        season: get('season'),
        altitudeLabel: existing.altitudeLabel || 'Elevation',
        distanceLabel: existing.distanceLabel || 'Distance',
        seasonLabel: existing.seasonLabel || 'Season'
      };
    });
  };

  const renderAll = () => {
    renderProfile();
    renderProjects();
    renderBlog();
    renderTravel();
    updateCounts();
  };

  // Add item buttons
  document.getElementById('add-project-btn')?.addEventListener('click', () => {
    syncAllFromDom();
    content.projects.unshift({
      id: `project-${Date.now()}`,
      title: 'New SEO Project',
      category: 'travel',
      period: '2027',
      subtitle: 'domain.com',
      summary: 'Short project summary...',
      challenge: 'What needed fixing...',
      tags: ['Technical SEO'],
      actions: ['Completed technical audit']
    });
    renderProjects();
  });

  document.getElementById('add-blog-btn')?.addEventListener('click', () => {
    syncAllFromDom();
    const now = new Date();
    const monthYear = now.toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
    content.blogPosts.unshift({
      id: `post-${Date.now()}`,
      date: monthYear,
      category: 'SEO / GEO',
      readTime: '3 MIN READ',
      title: 'New Blog Post Title',
      body: 'Write your first paragraph here.\n\nLeave a blank line for a new paragraph.',
      tags: ['SEO', 'GEO']
    });
    renderBlog();
  });

  document.getElementById('add-travel-btn')?.addEventListener('click', () => {
    syncAllFromDom();
    const now = new Date();
    const label = now.toLocaleString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
    content.travelStories.unshift({
      id: `story-${Date.now()}`,
      badge: 'Trekking',
      date: label,
      title: 'New Trail Story',
      summary: 'Route highlights, weather, elevation, and lessons from the trail...',
      altitude: '3,200 m',
      distance: '18 km',
      season: 'Oct–Nov',
      altitudeLabel: 'Max Alt.',
      distanceLabel: 'Distance',
      seasonLabel: 'Best Season'
    });
    renderTravel();
  });

  // Save draft locally
  document.getElementById('save-draft-btn')?.addEventListener('click', () => {
    syncAllFromDom();
    localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
    setStatus('Draft saved in your browser! Click "Publish Live to GitHub" when ready to go live.', 'ok');
  });

  // Export JSON
  document.getElementById('export-btn')?.addEventListener('click', () => {
    syncAllFromDom();
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-content.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus('Downloaded site-content.json backup!', 'ok');
  });

  // Import JSON
  document.getElementById('import-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      content = {
        profile: parsed.profile || {},
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : [],
        travelStories: Array.isArray(parsed.travelStories) ? parsed.travelStories : []
      };
      renderAll();
      setStatus(`Imported ${file.name}. Review changes and click Publish Live to GitHub.`, 'ok');
    } catch {
      setStatus('Invalid JSON file. Please pick a valid site-content.json export.', 'err');
    }
  });

  // GitHub Settings
  const loadGhForm = () => {
    const cfg = getGhConfig();
    document.getElementById('gh-owner').value = cfg.owner;
    document.getElementById('gh-repo').value = cfg.repo;
    document.getElementById('gh-branch').value = cfg.branch;
    document.getElementById('gh-path').value = cfg.path;
    document.getElementById('gh-token').value = cfg.token;
    updateGhBadge();
  };

  document.getElementById('save-gh-btn')?.addEventListener('click', () => {
    const cfg = {
      owner: document.getElementById('gh-owner').value.trim(),
      repo: document.getElementById('gh-repo').value.trim(),
      branch: document.getElementById('gh-branch').value.trim() || 'main',
      path: document.getElementById('gh-path').value.trim() || 'data/site-content.json',
      token: document.getElementById('gh-token').value.trim()
    };
    localStorage.setItem(GH_KEY, JSON.stringify(cfg));
    updateGhBadge();
    setStatus('GitHub publishing settings saved locally in your browser!', 'ok');
  });

  document.getElementById('clear-gh-btn')?.addEventListener('click', () => {
    const cfg = getGhConfig();
    cfg.token = '';
    localStorage.setItem(GH_KEY, JSON.stringify(cfg));
    document.getElementById('gh-token').value = '';
    updateGhBadge();
    setStatus('Token removed from browser storage.', '');
  });

  document.getElementById('test-gh-btn')?.addEventListener('click', async () => {
    const cfg = getGhConfig();
    if (!cfg.token) return setStatus('Paste your GitHub Fine-Grained Token and click Save GitHub Settings first.', 'err');
    try {
      setStatus('Testing GitHub connection...');
      const res = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}`, {
        headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const repo = await res.json();
      setStatus(`Connected to ${repo.full_name} (default branch: ${repo.default_branch}). Ready to publish!`, 'ok');
    } catch (err) {
      setStatus(`Connection failed (${err.message}). Check token permissions (Contents: Read & Write).`, 'err');
    }
  });

  // Base64 helper supporting full UTF-8 (emoji, Nepali, dashes)
  const toBase64Utf8 = (str) => {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  };

  // Publish Live to GitHub -> Triggers Automatic Vercel Deploy!
  document.getElementById('publish-btn')?.addEventListener('click', async () => {
    syncAllFromDom();
    const cfg = getGhConfig();
    if (!cfg.token) {
      document.querySelector('[data-tab="settings"]')?.click();
      return setStatus('Connect your GitHub Fine-Grained Token in the "GitHub Connect" tab to publish live (or use Export JSON).', 'err');
    }

    const publishBtn = document.getElementById('publish-btn');
    if (publishBtn) { publishBtn.disabled = true; publishBtn.textContent = 'Publishing...'; }
    setStatus(`Publishing ${cfg.path} to ${cfg.owner}/${cfg.repo} (${cfg.branch})...`);

    try {
      const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.path}`;
      const headers = {
        Authorization: `Bearer ${cfg.token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      };

      // Fetch current file SHA if it exists
      let sha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, { headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      const bodyJson = JSON.stringify(content, null, 2) + '\n';
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: `CMS update: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
          content: toBase64Utf8(bodyJson),
          branch: cfg.branch,
          ...(sha ? { sha } : {})
        })
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        throw new Error(errData.message || `HTTP ${putRes.status}`);
      }

      localStorage.removeItem(DRAFT_KEY);
      setStatus('Published live to GitHub! Vercel will automatically update dipeshghimire3.com.np in ~15–20 seconds.', 'ok');
    } catch (err) {
      setStatus(`Publish failed: ${err.message}`, 'err');
    } finally {
      if (publishBtn) { publishBtn.disabled = false; publishBtn.textContent = 'Publish Live to GitHub'; }
    }
  });

  // Load live data/site-content.json (with draft fallback)
  const loadLiveContent = async (ignoreDraft = false) => {
    try {
      const res = await fetch(`data/site-content.json?t=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const live = await res.json();
      const draft = !ignoreDraft ? localStorage.getItem(DRAFT_KEY) : null;
      if (draft) {
        content = JSON.parse(draft);
        setStatus('Loaded your saved browser draft. Publish Live to push it to GitHub & Vercel.', '');
      } else {
        content = live;
        setStatus('Loaded live data/site-content.json. Make edits and click Publish Live to GitHub!', 'ok');
      }
      renderAll();
    } catch (err) {
      setStatus(`Could not load data/site-content.json (${err.message}).`, 'err');
    }
  };

  document.getElementById('reset-content-btn')?.addEventListener('click', () => {
    localStorage.removeItem(DRAFT_KEY);
    loadLiveContent(true);
  });

  loadGhForm();
  loadLiveContent(false);
})();
