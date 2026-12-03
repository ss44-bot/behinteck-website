'use strict';

(function () {
  const btns = document.querySelectorAll('[data-mode-btn]');
  const panels = document.querySelectorAll('[data-mode-panel]');
  if (!btns.length) return;

  function setMode(mode) {
    btns.forEach((b) => b.classList.toggle('active', b.dataset.modeBtn === mode));
    panels.forEach((p) => { p.hidden = p.dataset.modePanel !== mode; });
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('view', mode);
      window.history.replaceState({}, '', url);
    } catch (_) {}
  }

  const initial = new URLSearchParams(window.location.search).get('view') || 'grid';
  setMode(initial);
  btns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.modeBtn)));
})();

// 3. Purposeful Scroll Reveal (Respects prefers-reduced-motion)
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
})();

// 4. Transparent -> Glass Header & Layered Parallax
(function () {
  const header = document.querySelector('.site-header');
  const parallax = document.querySelectorAll('.parallax-layer');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onScroll() {
    const y = window.scrollY || 0;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-transparent', y <= 40 && document.body.dataset.page === 'home');
    }
    if (!reduced && parallax.length) {
      parallax.forEach((el) => {
        const speed = Number(el.dataset.speed || 0.15);
        el.style.transform = `translateY(${Math.min(48, y * speed)}px)`;
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// 5. Mobile Navigation Drawer Toggle + Escape Key + Body Scroll Lock
(function () {
  const btn = document.getElementById('mobile-nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      btn.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && nav.classList.contains('is-open')) setOpen(false);
  });
})();

// 6. Phase 3B Motion Typography (Mask Reveal)
(function () {
  document.documentElement.classList.add('js-ready');
  const masks = document.querySelectorAll('.mask-reveal');
  if (!masks.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    masks.forEach((m) => m.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  masks.forEach((m) => io.observe(m));
})();
