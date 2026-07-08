/**
 * Personal Portfolio — Enhanced Scripts
 * Scroll-driven parallax · Cursor glow · Staggered reveals · Reduced motion
 */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollObserver();
  initSmoothScroll();
  initHeroParallax();
  initCursorGlow();
  initLightbox();
});

/* ============================================================
   1. Sticky Navigation + Mobile Menu
   ============================================================ */

function initNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  if (!nav || !toggle || !links) return;

  /* Sticky background on scroll */
  function updateNavState() {
    const scrolled = window.scrollY > 60;
    nav.classList.toggle('nav--scrolled', scrolled);
  }

  window.addEventListener('scroll', updateNavState, { passive: true });
  updateNavState();

  /* Mobile menu toggle */
  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('nav__links--open');
    toggle.setAttribute('aria-expanded', isOpen);
  });

  /* Close menu on link click */
  links.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('nav__links--open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* Close when clicking outside */
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && links.classList.contains('nav__links--open')) {
      links.classList.remove('nav__links--open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ============================================================
   2. Scroll-Triggered Reveal Animations
   ============================================================ */

function initScrollObserver() {
  const revealElements = document.querySelectorAll('.reveal, .reveal-stagger');
  if (revealElements.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target.classList.contains('reveal-stagger')) {
            entry.target.classList.add('reveal-stagger--visible');
          } else if (entry.target.classList.contains('reveal')) {
            entry.target.classList.add('reveal--visible');
          }
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px',
    }
  );

  revealElements.forEach(el => observer.observe(el));
}

/* ============================================================
   3. Smooth Scroll for Anchor Links
   ============================================================ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  });
}

/* ============================================================
   4. Hero Parallax — Scroll-driven depth on rings
   ============================================================ */

function initHeroParallax() {
  const rings = document.querySelectorAll('.hero__ring');
  if (rings.length === 0) return;

  // Respect reduced motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  function updateParallax() {
    const scrollY = window.scrollY;
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const heroHeight = hero.offsetHeight;

    // Only apply while hero is (partially) visible
    if (scrollY > heroHeight) return;

    const progress = scrollY / heroHeight; // 0 → 1

    // Outer ring: slow drift downward + slight scale
    if (rings[0]) {
      const y = progress * 60; // move down 60px max
      const scale = 1 + progress * 0.08;
      rings[0].style.transform = `translateY(calc(-50% + ${y}px)) scale(${scale})`;
    }

    // Inner ring: faster drift upward
    if (rings[1]) {
      const y = progress * -40;
      rings[1].style.transform = `translateY(calc(-50% + ${y}px))`;
    }

    // Accent ring: opposite direction
    if (rings[2]) {
      const y = progress * -50;
      const scale = 1 - progress * 0.05;
      rings[2].style.transform = `translate(calc(-50% + ${y * 0.5}px), calc(-50% + ${y}px)) scale(${scale})`;
    }
  }

  window.addEventListener('scroll', updateParallax, { passive: true });
  updateParallax();
}

/* ============================================================
   5. Ambient Cursor Glow
   ============================================================ */

function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  // Only on desktop
  if (window.innerWidth < 1024) {
    glow.style.display = 'none';
    return;
  }

  // Respect reduced motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    glow.style.display = 'none';
    return;
  }

  let rafId = null;
  let mouseX = -1000;
  let mouseY = -1000;
  let currentX = -1000;
  let currentY = -1000;

  // Track mouse position
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  // Hide glow when mouse leaves
  document.addEventListener('mouseleave', () => {
    mouseX = -1000;
    mouseY = -1000;
  });

  // Smooth follow via requestAnimationFrame
  function animate() {
    // Lerp toward mouse position for smooth following
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;

    glow.style.left = `${currentX}px`;
    glow.style.top = `${currentY}px`;

    // Fade out when mouse is off-screen
    const isVisible = mouseX > 0 && mouseY > 0;
    glow.style.opacity = isVisible ? '1' : '0';

    rafId = requestAnimationFrame(animate);
  }

  animate();

  // Cleanup on page navigation
  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
}

/* ============================================================
   6. Lightbox Gallery
   ============================================================ */

function initLightbox() {
  const items = document.querySelectorAll('.detail-process__item');
  if (items.length === 0) return;

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const btnClose = document.getElementById('lightboxClose');
  const btnPrev = document.getElementById('lightboxPrev');
  const btnNext = document.getElementById('lightboxNext');

  if (!lightbox || !lightboxImg || !btnClose) return;

  const gallery = [];
  items.forEach(item => {
    const img = item.querySelector('.detail-process__thumb img');
    const title = item.querySelector('.detail-process__label h3');
    const desc = item.querySelector('.detail-process__label p');
    if (img) {
      gallery.push({
        src: img.src,
        alt: img.alt,
        caption: title ? title.textContent + (desc ? ' · ' + desc.textContent : '') : img.alt,
      });
    }
  });

  let currentIndex = 0;

  function open(index) {
    if (index < 0 || index >= gallery.length) return;
    currentIndex = index;
    const item = gallery[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentIndex + 1} / ${gallery.length}`;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxImg.focus();
  }

  function close() {
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function prev() {
    open((currentIndex - 1 + gallery.length) % gallery.length);
  }

  function next() {
    open((currentIndex + 1) % gallery.length);
  }

  // Click items
  items.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  // Controls
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
  btnNext.addEventListener('click', (e) => { e.stopPropagation(); next(); });

  // Click outside to close
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (lightbox.getAttribute('aria-hidden') === 'true') return;
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowLeft') { prev(); }
    else if (e.key === 'ArrowRight') { next(); }
  });

  // Touch swipe
  let touchStartX = 0;
  let touchEndX = 0;
  lightbox.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const delta = touchStartX - touchEndX;
    if (Math.abs(delta) > 50) {
      delta > 0 ? next() : prev();
    }
  }, { passive: true });
}
