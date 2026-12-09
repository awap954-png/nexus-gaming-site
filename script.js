/**
 * NEXUS - Gaming Website Interactions
 * Handles: sticky header, mobile nav, scroll reveal, counters,
 * game filtering, modal, newsletter, and back-to-top.
 */
(() => {
  'use strict';

  // ---------- Header scroll ----------
  const header = document.getElementById('site-header');
  const backToTop = document.getElementById('back-to-top');

  function handleScroll() {
    const scrolled = window.scrollY > 20;
    if (header) header.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ---------- Mobile navigation ----------
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav__link[href^="#"]'));

  function openNav() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.add('active');
    navMenu.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }

  function closeNav() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('active');
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) closeNav();
      else openNav();
    });

    // Close when clicking a nav link
    navLinks.forEach(link => {
      link.addEventListener('click', () => closeNav());
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.classList.contains('open')) return;
      const target = e.target;
      if (target instanceof Node && !navMenu.contains(target) && !navToggle.contains(target)) {
        closeNav();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 900) {
          closeNav();
        }
      }, 100);
    });
  }

  // ---------- Smooth scroll for in-page anchors ----------
  // (Native smooth scroll handles most cases; this adds header offset safety for browsers that jump.)
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;

    // Let the browser handle it via CSS scroll-behavior; just close nav.
    // For consistent offset on some browsers, we do a manual scroll.
    e.preventDefault();
    const headerHeight = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });

    // Update hash without a jump
    history.pushState(null, '', href);
  });

  // ---------- Active nav link on scroll ----------
  const sections = Array.from(document.querySelectorAll('section[id]'));

  function updateActiveLink() {
    const offset = (header ? header.offsetHeight : 0) + 140;
    let currentId = '';

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (window.scrollY >= top - offset && window.scrollY < top + height - offset) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === `#${currentId}`;
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // ---------- Scroll reveal ----------
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el, index) => {
      // Stagger cards within the same grid a bit
      const parent = el.parentElement;
      if (parent && (parent.classList.contains('games-grid') || parent.classList.contains('features-grid'))) {
        const siblings = Array.from(parent.children).filter(c => c.classList.contains('reveal'));
        const idx = siblings.indexOf(el);
        el.style.transitionDelay = `${Math.min(idx * 0.08, 0.4)}s`;
      }
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // ---------- Animated counters ----------
  const counters = Array.from(document.querySelectorAll('.stat__value[data-count]'));

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-count') || '0');
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;

      // Show decimal for non-integers, integer otherwise
      if (Number.isInteger(target)) {
        el.textContent = Math.round(value).toString();
      } else {
        el.textContent = value.toFixed(1);
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = Number.isInteger(target) ? String(target) : target.toFixed(1);
      }
    }

    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(counter => counterObserver.observe(counter));
  } else {
    counters.forEach(counter => {
      const target = counter.getAttribute('data-count');
      if (target) counter.textContent = target;
    });
  }

  // ---------- Games filter ----------
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const gameCards = Array.from(document.querySelectorAll('.game-card[data-category]'));
  const gamesEmpty = document.getElementById('games-empty');

  function applyFilter(filter) {
    let visibleCount = 0;

    gameCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const match = filter === 'all' || category === filter;
      card.classList.toggle('is-hidden', !match);
      if (match) visibleCount += 1;
    });

    if (gamesEmpty) {
      gamesEmpty.classList.toggle('show', visibleCount === 0);
    }
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach(b => b.classList.toggle('active', b === btn));
      applyFilter(filter);
    });
  });

  // ---------- Game modal ----------
  const modal = document.getElementById('game-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalDismiss = document.getElementById('modal-dismiss');
  const modalCta = document.getElementById('modal-cta');
  const modalTitle = document.getElementById('modal-title');
  const modalText = document.getElementById('modal-text');
  const modalMeta = document.getElementById('modal-meta');
  const playButtons = Array.from(document.querySelectorAll('.game-card__play[data-game]'));

  let lastFocusedElement = null;

  function getGameDetails(card) {
    const title = card.querySelector('.game-card__title')?.textContent?.trim() || 'Game';
    const desc = card.querySelector('.game-card__desc')?.textContent?.trim() || '';
    const genre = card.querySelector('.game-card__genre')?.textContent?.trim() || '';
    const rating = card.querySelector('.game-card__rating span')?.textContent?.trim() || '';
    const price = card.querySelector('.game-card__price')?.textContent?.trim() || '';
    return { title, desc, genre, rating, price };
  }

  function openModal(card) {
    if (!modal) return;
    const { title, desc, genre, rating, price } = getGameDetails(card);

    if (modalTitle) modalTitle.textContent = title;
    if (modalText) {
      modalText.textContent = desc
        ? `${desc} Full game page is coming soon — subscribe to get launch updates and early access.`
        : 'Full game details are coming soon. Subscribe to get notified.';
    }
    if (modalMeta) {
      modalMeta.innerHTML = '';
      const items = [
        genre ? { label: 'Genre', value: genre } : null,
        rating ? { label: 'Rating', value: `${rating} / 10` } : null,
        price ? { label: 'Price', value: price } : null
      ].filter(Boolean);

      items.forEach(item => {
        const pill = document.createElement('span');
        pill.className = 'modal__pill';
        pill.innerHTML = `<span class="modal__pill-label">${item.label}:</span> ${item.value}`;
        modalMeta.appendChild(pill);
      });
    }

    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus the close button for accessibility
    window.requestAnimationFrame(() => {
      if (modalClose) modalClose.focus();
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  playButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.game-card');
      if (card) openModal(card);
    });
  });

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalDismiss) modalDismiss.addEventListener('click', closeModal);
  if (modalCta) {
    modalCta.addEventListener('click', () => {
      // Let the anchor navigate, but close the modal
      closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // Trap focus inside modal when open
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !modal || !modal.classList.contains('open')) return;
    const focusable = Array.from(modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'))
      .filter(el => el instanceof HTMLElement && !el.hasAttribute('disabled'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ---------- Newsletter form ----------
  const form = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('email');
  const note = document.getElementById('newsletter-note');

  function showNote(message, type) {
    if (!note) return;
    note.textContent = message;
    note.classList.remove('is-error', 'is-success');
    if (type) note.classList.add(type);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = emailInput ? emailInput.value.trim() : '';

      if (!value) {
        showNote('Please enter your email address.', 'is-error');
        if (emailInput) emailInput.focus();
        return;
      }

      // Basic email validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        showNote('Please enter a valid email address.', 'is-error');
        if (emailInput) emailInput.focus();
        return;
      }

      // Simulated success (no backend)
      showNote('Welcome to the squad! You\'re on the list for the latest drops.', 'is-success');
      form.reset();
    });

    if (emailInput) {
      emailInput.addEventListener('input', () => {
        // Clear error state while typing
        if (note && note.classList.contains('is-error')) {
          showNote('Join 50,000+ players already in the loop.', null);
        }
      });
    }
  }

  // ---------- Footer placeholders ----------
  const placeholders = Array.from(document.querySelectorAll('.footer__placeholder[data-msg]'));
  placeholders.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const msg = link.getAttribute('data-msg') || 'Coming soon.';
      // Reuse the newsletter note area as a subtle toast alternative by showing a quick alert-like inline message
      // Simple, self-contained feedback:
      const existing = document.querySelector('.footer-toast');
      if (existing) existing.remove();

      const toast = document.createElement('div');
      toast.className = 'footer-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.textContent = msg;
      document.body.appendChild(toast);

      requestAnimationFrame(() => toast.classList.add('show'));
      window.setTimeout(() => {
        toast.classList.remove('show');
        window.setTimeout(() => toast.remove(), 300);
      }, 2200);
    });
  });

  // ---------- Back to top ----------
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Parallax-ish hero pointer effect (subtle) ----------
  const heroCardFrame = document.querySelector('.hero-card__frame');
  const heroVisual = document.querySelector('.hero__visual');

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  if (heroCardFrame && heroVisual && !prefersReducedMotion()) {
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateY = -4 + x * 6;
      const rotateX = 2 - y * 6;
      heroCardFrame.style.transform = `perspective(1000px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateY(-4px)`;
    });

    heroVisual.addEventListener('mouseleave', () => {
      heroCardFrame.style.transform = '';
    });
  }
})();
