/* ============ MAIN ============ */
'use strict';

const hasPointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

// ── Loader ────────────────────────────────────────────────────────────────────
const loader = document.getElementById('loader');
window.addEventListener('load', () => setTimeout(() => loader.classList.add('hidden'), 1400));

// ── Scroll Progress (guard div by zero) ──────────────────────────────────────
const progress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollable = document.body.scrollHeight - window.innerHeight;
  progress.style.width = (scrollable > 0 ? window.scrollY / scrollable * 100 : 0) + '%';
}, { passive: true });

// ── Custom Cursor (mouse-only devices) ───────────────────────────────────────
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');
if (hasPointer && cursor && cursorDot) {
  let cx = 0, cy = 0, dx = 0, dy = 0;

  document.addEventListener('mousemove', e => {
    dx = e.clientX; dy = e.clientY;
    cursorDot.style.left = dx + 'px';
    cursorDot.style.top  = dy + 'px';
  });

  let rafCursor;
  (function animCursor() {
    cx += (dx - cx) * 0.14;
    cy += (dy - cy) * 0.14;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
    rafCursor = requestAnimationFrame(animCursor);
  })();

  document.querySelectorAll('a, button, .glass-card, .magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });
}

// ── Nav: mobile hamburger toggle ─────────────────────────────────────────────
const navToggle    = document.querySelector('.nav-toggle');
const navLinksList = document.querySelector('.nav-links');
if (navToggle && navLinksList) {
  navToggle.addEventListener('click', () => {
    const open = navLinksList.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
    navToggle.textContent = open ? '✕' : '☰';
  });
  navLinksList.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinksList.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = '☰';
    });
  });
}

// ── Nav: scroll alpha ─────────────────────────────────────────────────────────
const nav = document.querySelector('.glass-nav');
window.addEventListener('scroll', () => {
  nav.style.setProperty('--nav-alpha', window.scrollY > 40 ? '0.10' : '0.07');
}, { passive: true });

// ── Active Nav Link (fixed: also removes on exit) ────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');
const secObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    const link = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
    if (link) link.classList.toggle('active', e.isIntersecting);
  });
}, { threshold: 0.25 }); // lowered from 0.45 for mobile
sections.forEach(s => secObserver.observe(s));

// ── Scroll Reveal (unobserve after visible; on mobile use slide-up for all) ──
const isMobile = window.innerWidth <= 900;
if (isMobile) {
  // replace directional slides with slide-up so elements don't get stuck
  document.querySelectorAll('.slide-left, .slide-right').forEach(el => {
    el.classList.remove('slide-left', 'slide-right');
    el.classList.add('slide-up');
  });
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target); // stop watching once revealed
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }); // lower threshold for mobile

document.querySelectorAll('.slide-up, .slide-left, .slide-right')
  .forEach(el => revealObserver.observe(el));

// ── Glass Card: specular highlight (cache glow element) ──────────────────────
if (hasPointer) {
  document.querySelectorAll('.glass-card').forEach(card => {
    const glow = card.querySelector('.card-glow'); // cached once
    if (!glow) return;
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width  * 100).toFixed(1) + '%';
      const my = ((e.clientY - r.top)  / r.height * 100).toFixed(1) + '%';
      glow.style.background =
        `radial-gradient(circle 130px at ${mx} ${my}, rgba(255,255,255,0.13) 0%, transparent 70%)`;
    });
    card.addEventListener('mouseleave', () => { glow.style.background = ''; });
  });
}

// ── Blob Parallax: move mesh-bg container (not individual blobs) ──────────────
// This keeps the CSS keyframe animation intact on the blobs themselves.
if (hasPointer) {
  const meshBg = document.querySelector('.mesh-bg');
  let bx = 0, by = 0, bmx = 0, bmy = 0;

  document.addEventListener('mousemove', e => {
    bmx = (e.clientX / window.innerWidth  - 0.5) * 30;
    bmy = (e.clientY / window.innerHeight - 0.5) * 20;
  });

  (function animBlobs() {
    bx += (bmx - bx) * 0.04;
    by += (bmy - by) * 0.04;
    meshBg.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px)`;
    requestAnimationFrame(animBlobs);
  })();
}

// ── Magnetic Elements (mouse-only) ───────────────────────────────────────────
if (hasPointer) {
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const mx = ((e.clientX - r.left - r.width  / 2) * 0.24).toFixed(1);
      const my = ((e.clientY - r.top  - r.height / 2) * 0.24).toFixed(1);
      el.style.transform = `translate(${mx}px, ${my}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

// ── Hero parallax on scroll (reduced motion safe) ────────────────────────────
const heroContent = document.querySelector('.hero-content');
if (heroContent && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroContent.style.transform = `translateY(${(y * 0.22).toFixed(1)}px)`;
    // Only fade out; never set opacity via inline style for reduced-motion users
    heroContent.style.opacity = Math.max(0, 1 - y / 500).toFixed(3);
  }, { passive: true });
}
