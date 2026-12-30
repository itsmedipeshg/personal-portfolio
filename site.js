/* ==========================================================================
   Shared Lightweight Script for Editorial Pages (Home, About, Portfolio, Blog)
   Handles mobile nav, copy email, EmailJS form, and Portfolio detail modal.
   ========================================================================== */

(() => {
  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Copy email button
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copyEmail || 'itsmedipeshg@gmail.com';
      try {
        await navigator.clipboard.writeText(val);
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch {
        btn.textContent = val;
      }
    });
  });

  // Live EmailJS contact form (same verified keys as Personal Space)
  const EMAILJS_CONFIG = {
    publicKey: 'O97xzqbiBR_S9_27x',
    serviceId: 'service_ab8fxxd',
    templateId: 'template_tr9ubsh',
    recipientEmail: 'itsmedipeshg@gmail.com'
  };

  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (form && statusEl) {
    const submitBtn = form.querySelector('button[type="submit"]');
    let ready = false;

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
        statusEl.classList.add('error');
        statusEl.textContent = 'Please add your name, a valid email address, and a short message.';
        return;
      }

      const fullMessage = phone ? `Phone / WhatsApp: ${phone}\n\n${message}` : message;
      const params = {
        from_name: name,
        from_email: email,
        from_phone: phone || 'Not provided',
        reply_to: email,
        website: website || 'Not provided',
        goal,
        message: fullMessage,
        to_email: EMAILJS_CONFIG.recipientEmail
      };

      if (typeof window.emailjs !== 'undefined') {
        try {
          if (!ready) {
            window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
            ready = true;
          }
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
          }
          statusEl.classList.remove('error');
          statusEl.textContent = 'Sending your message...';

          await window.emailjs.send(
            EMAILJS_CONFIG.serviceId,
            EMAILJS_CONFIG.templateId,
            params
          );

          statusEl.textContent = `Thanks, ${name}. Your message has been sent to Dipesh — expect a reply soon.`;
          form.reset();
        } catch {
          statusEl.classList.add('error');
          statusEl.innerHTML = `Could not send automatically right now. Please email <a href="mailto:${EMAILJS_CONFIG.recipientEmail}">${EMAILJS_CONFIG.recipientEmail}</a> directly.`;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Message';
          }
        }
      } else {
        const subject = encodeURIComponent(`[Portfolio] ${goal} — ${name}`);
        const body = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nPhone / WhatsApp: ${phone || 'Not provided'}\nWebsite: ${website || 'Not provided'}\nGoal: ${goal}\n\n${message}`
        );
        statusEl.classList.remove('error');
        statusEl.innerHTML = `Email service is loading — <a href="mailto:${EMAILJS_CONFIG.recipientEmail}?subject=${subject}&body=${body}">send via your email app →</a>`;
      }
    });
  }

  // Portfolio filtering & detail modal
  const projects = {
    'nepal-footprint': {
      meta: 'Travel & Trekking • nepalfootprintholiday.com • 2026 – Present',
      title: 'Nepal Footprint Holiday',
      lead: 'Ongoing freelance SEO focused on Nepal trekking and mountain expedition content, technical crawl health, structured data, and AI search readiness.',
      challenge: 'A broken blog pagination system was hiding newer trekking posts from both visitors and search engines, alongside orphaned pages, broken internal links, and pricing inconsistencies that reduced crawlability and user trust.',
      actions: [
        'Identified and resolved the broken blog pagination system to restore visibility of newer posts',
        'Audited and fixed orphaned pages, broken internal links, and pricing inconsistencies',
        'Optimized and refreshed older trekking & expedition content targeting high-intent Nepal package keywords',
        'Implemented TravelAgency/LocalBusiness, Product/TouristTrip (with ratings), FAQ, HowTo, and Breadcrumb schema',
        'Configured robots.txt and deployed llms.txt to strengthen AI-driven search visibility'
      ]
    },
    drivingdesk: {
      meta: 'SaaS & Booking • drivingdesk.com • 2025 (6 Months)',
      title: 'Drivingdesk',
      lead: 'End-to-end SEO strategy, technical setup, and long-term content roadmap for a newly launched SaaS booking platform.',
      challenge: 'Launching a brand-new SaaS domain meant zero historical search equity, no analytics/indexing foundation, and no structured content roadmap for booking-related queries.',
      actions: [
        'Developed the launch SEO strategy for the new website',
        'Conducted keyword research across service pages, landing pages, and booking-related queries',
        'Authored SEO-friendly articles and service content with clean on-page structure',
        'Set up technical SEO foundations including analytics, indexing, and XML sitemap configuration',
        'Planned a sustainable long-term content strategy for compounding organic traffic'
      ]
    },
    'himalayan-glory': {
      meta: 'Travel & Trekking • travelhimalayan.com • 2024 – 2025',
      title: 'Himalayan Glory Travels and Tours',
      lead: 'Complete on-page and technical SEO optimization centered on Kailash Mansarovar Yatra content and destination search visibility.',
      challenge: 'Competitive pilgrimage and Himalayan travel queries required deeper topical relevance, cleaner internal linking, stronger metadata CTR, and smoother mobile usability.',
      actions: [
        'Performed keyword research for travel packages and destination-based queries',
        'Wrote SEO-optimized travel articles targeting high-intent Kailash Mansarovar Yatra searches',
        'Structured blog content with proper headings, internal links, and natural keyword placement',
        'Optimized meta titles and descriptions to improve click-through rates',
        'Completed indexing, sitemap, crawlability, and mobile usability checks while tracking trends in Search Console'
      ]
    }
  };

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll('[data-project-cat]').forEach((row) => {
        row.classList.toggle('is-hidden', cat !== 'all' && row.dataset.projectCat !== cat);
      });
    });
  });

  const modal = document.getElementById('detail-modal');
  const openDetail = (id) => {
    const p = projects[id];
    if (!p || !modal) return;
    document.getElementById('d-meta').textContent = p.meta;
    document.getElementById('d-title').textContent = p.title;
    document.getElementById('d-lead').textContent = p.lead;
    document.getElementById('d-challenge').textContent = p.challenge;
    document.getElementById('d-actions').innerHTML = p.actions.map((a) => `<li>${a}</li>`).join('');
    if (typeof modal.showModal === 'function') modal.showModal();
  };

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const bindProjectButtons = () => {
    document.querySelectorAll('[data-open-project]').forEach((el) => {
      el.addEventListener('click', () => openDetail(el.dataset.openProject));
    });
  };
  bindProjectButtons();

  // Live CMS Hydration from data/site-content.json (preserves static HTML for SEO crawlers!)
  fetch(`data/site-content.json?t=${Math.floor(Date.now() / 30000)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;

      // 1. Update Home Hero / Profile if present
      if (data.profile) {
        const p = data.profile;
        const heroTitle = document.querySelector('.home-hero .display-title');
        if (heroTitle && p.heroTitleHtml) heroTitle.innerHTML = p.heroTitleHtml;
        const heroLead = document.querySelector('.home-hero .lead');
        if (heroLead && p.heroLead) heroLead.textContent = p.heroLead;
        const eyebrow = document.querySelector('.home-hero .label-forest');
        if (eyebrow && p.eyebrow) eyebrow.textContent = p.eyebrow;
        const metaWrap = document.querySelector('.hero-meta');
        if (metaWrap && p.roleMeta) {
          metaWrap.innerHTML = `<span><strong>Role:</strong> ${esc(p.roleMeta)}</span><span><strong>Focus:</strong> ${esc(p.focusMeta || '')}</span><span><strong>Education:</strong> ${esc(p.educationMeta || '')}</span>`;
        }
        if (p.email) {
          document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
            a.href = `mailto:${p.email}`;
            if (a.textContent.includes('@')) a.textContent = p.email;
          });
          document.querySelectorAll('[data-copy-email]').forEach((b) => { b.dataset.copyEmail = p.email; });
        }
        if (p.phone) {
          const telDigits = p.phone.replace(/[^\d+]/g, '');
          document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
            a.href = `tel:${telDigits}`;
            a.textContent = p.phone;
          });
        }
        if (p.whatsappNumber) {
          const waDigits = p.whatsappNumber.replace(/\D/g, '');
          document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
            a.href = `https://wa.me/${waDigits}?text=Hi%20Dipesh%2C%20I%20visited%20dipeshghimire3.com.np%20and%20would%20like%20to%20discuss%20SEO%20%2F%20AI%20Visibility.`;
          });
        }
      }

      // 2. Sync Portfolio Projects into modal map + Portfolio / Home Work Lists
      if (Array.isArray(data.projects) && data.projects.length) {
        data.projects.forEach((proj) => {
          projects[proj.id] = {
            meta: `${proj.category || ''} • ${proj.subtitle || ''} • ${proj.period || ''}`,
            title: proj.title,
            lead: proj.summary,
            challenge: proj.challenge || '',
            actions: Array.isArray(proj.actions) ? proj.actions : []
          };
        });

        const isPortfolioPage = Boolean(document.getElementById('detail-modal'));
        const workList = document.querySelector('.work-list');
        if (workList && isPortfolioPage) {
          workList.innerHTML = data.projects
            .map(
              (proj) => `
            <article class="work-row" id="${esc(proj.id)}" data-project-cat="${esc(proj.category)}">
              <div class="work-meta">${esc(proj.period)}<br />${esc(proj.subtitle)}</div>
              <div>
                <h2 class="work-title">${esc(proj.title)}</h2>
                <p class="work-summary">${esc(proj.summary)}</p>
                <div class="tag-row">
                  ${(proj.tags || []).map((t, idx) => `<span class="tag${idx === (proj.tags || []).length - 1 ? ' tag-amber' : ''}">${esc(t)}</span>`).join('')}
                </div>
              </div>
              <button type="button" class="btn btn-outline" data-open-project="${esc(proj.id)}">Details</button>
            </article>`
            )
            .join('');
          bindProjectButtons();
          const allCountBtn = document.querySelector('[data-filter="all"]');
          if (allCountBtn) allCountBtn.textContent = `All Projects (${data.projects.length})`;
        } else if (workList && !isPortfolioPage) {
          // Home page Selected Work snapshot (top 3)
          workList.innerHTML = data.projects
            .slice(0, 3)
            .map(
              (proj) => `
            <a href="portfolio.html#${esc(proj.id)}" class="work-row">
              <div class="work-meta">${esc(proj.period)}<br />${esc(proj.subtitle)}</div>
              <div>
                <h3 class="work-title">${esc(proj.title)}</h3>
                <p class="work-summary">${esc(proj.summary)}</p>
                <div class="tag-row">
                  ${(proj.tags || []).slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
                </div>
              </div>
              <span class="link-arrow">Read &rarr;</span>
            </a>`
            )
            .join('');
        }
      }

      // 3. Hydrate Blog Posts on blog.html
      if (Array.isArray(data.blogPosts) && data.blogPosts.length) {
        const blogContainer = document.querySelector('.band-alt .narrow');
        const templateBox = blogContainer?.querySelector('.template-box');
        if (blogContainer && templateBox) {
          blogContainer.querySelectorAll('.post-card').forEach((n) => n.remove());
          const html = data.blogPosts
            .map(
              (post) => `
            <article class="post-card">
              <div class="post-meta">
                <span>${esc(post.date)}</span><span>&bull;</span>
                <span>${esc(post.category)}</span><span>&bull;</span>
                <span>${esc(post.readTime)}</span>
              </div>
              <h2 class="post-title">${esc(post.title)}</h2>
              <div class="post-body">
                ${String(post.body || '').split(/\n\s*\n/).map((para) => `<p>${esc(para)}</p>`).join('')}
              </div>
              <div class="tag-row" style="margin-top: 14px;">
                ${(post.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
              </div>
            </article>`
            )
            .join('');
          templateBox.insertAdjacentHTML('beforebegin', html);
        }
      }
    })
    .catch(() => {
      // Silently keep static SEO HTML if JSON is unreachable
    });

  document.getElementById('d-close')?.addEventListener('click', () => modal?.close());
  document.getElementById('d-close-2')?.addEventListener('click', () => modal?.close());
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
})();
