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

  document.querySelectorAll('[data-open-project]').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.openProject));
  });

  document.getElementById('d-close')?.addEventListener('click', () => modal?.close());
  document.getElementById('d-close-2')?.addEventListener('click', () => modal?.close());
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
})();
