/* ========================================
   AutoServis Trenčín — Main JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Page Loader ── */
  const loader = document.querySelector('.page-loader');
  if (loader) {
    const hide = () => loader.classList.add('hidden');
    window.addEventListener('load', () => setTimeout(hide, 100));
    setTimeout(hide, 2000);
  }

  /* ── Page exit transitions ── */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') ||
        href.startsWith('tel:') || href.startsWith('mailto:') ||
        link.getAttribute('target') === '_blank') return;
    e.preventDefault();
    const dest = link.href;
    document.documentElement.classList.add('page-exit');
    setTimeout(() => { window.location.href = dest; }, 320);
  }, true);

  /* ── bfcache fix ── */
  window.addEventListener('pageshow', (e) => {
    if (e.persisted || document.documentElement.classList.contains('page-exit')) {
      document.documentElement.classList.remove('page-exit');
      document.body.style.opacity = '';
    }
  });

  /* ── Navbar scroll ── */
  const navbar = document.querySelector('.navbar');
  const isInner = document.querySelector('.page-header');
  const updateNav = () => {
    if (isInner) { navbar.classList.add('scrolled'); return; }
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* ── Mobile menu ── */
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  const navOverlay = document.querySelector('.nav-overlay');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      if (navOverlay) navOverlay.classList.toggle('active', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    const closeMenu = () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      if (navOverlay) navOverlay.classList.remove('active');
      document.body.style.overflow = '';
    };
    if (navOverlay) navOverlay.addEventListener('click', closeMenu);
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  }

  /* ── Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const offset = navbar ? navbar.offsetHeight : 0;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
      }
    });
  });

  /* ── Scroll animations ── */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in-up');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

  /* ── Re-observe dynamically added cards (from sheets.js) ── */
  const mutObs = new MutationObserver(() => {
    document.querySelectorAll('.animate-on-scroll:not(.observed)').forEach(el => {
      el.classList.add('observed');
      observer.observe(el);
    });
  });
  const grid = document.getElementById('services-cards') || document.getElementById('services-table');
  if (grid) mutObs.observe(grid, { childList: true });

  /* ── Back to top ── */
  const btt = document.querySelector('.back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => btt.classList.toggle('visible', window.scrollY > 500), { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Active nav link ── */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html') || (page === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ── Card spotlight (service cards) ── */
  function attachSpotlight() {
    document.querySelectorAll('.service-card').forEach(card => {
      if (card._spotlight) return;
      card._spotlight = true;
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--mx', '-999px');
        card.style.setProperty('--my', '-999px');
      });
    });
  }
  attachSpotlight();
  // Reattach after sheets renders cards
  const cardsEl = document.getElementById('services-cards');
  if (cardsEl) new MutationObserver(attachSpotlight).observe(cardsEl, { childList: true });

  /* ── Contact form ── */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('.form-control').forEach(f => {
        f.classList.remove('error');
        const err = f.parentNode.querySelector('.form-error');
        if (err) err.classList.remove('visible');
      });

      const name  = form.querySelector('#name');
      const phone = form.querySelector('#phone');
      const email = form.querySelector('#email');
      const msg   = form.querySelector('#message');
      const gdpr  = form.querySelector('#gdpr');

      if (name  && !name.value.trim())  { showErr(name,  'Zadajte meno'); valid = false; }
      if (phone && !phone.value.trim()) { showErr(phone, 'Zadajte telefón'); valid = false; }
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        showErr(email, 'Neplatný email'); valid = false;
      }
      if (gdpr && !gdpr.checked) { valid = false; }

      if (valid) {
        form.style.display = 'none';
        const succ = document.querySelector('.form-success');
        if (succ) succ.classList.add('visible');
      }
    });

    form.querySelectorAll('.form-control').forEach(f => {
      f.addEventListener('input', () => {
        f.classList.remove('error');
        const err = f.parentNode.querySelector('.form-error');
        if (err) err.classList.remove('visible');
      });
    });
  }

  function showErr(input, msg) {
    input.classList.add('error');
    const el = input.parentNode.querySelector('.form-error');
    if (el) { el.textContent = msg; el.classList.add('visible'); }
  }

});
