/**
 * CLAVEX FRONTEND — App Principal
 * =================================
 * Inicialización global, navegación, header scroll,
 * menú móvil, scroll reveal y utilidades generales.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── HEADER SCROLL ──────────────────────────── */
  const header = document.getElementById('main-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
  }

  /* ─── HAMBURGER MENU ─────────────────────────── */
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    // Cerrar menú al hacer clic en un enlace
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ─── SCROLL REVEAL GENERAL ──────────────────── */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ─── SMOOTH SCROLL PARA ANCLAS ──────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ─── NAV LINK ACTIVO AL SCROLLEAR ──────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 110) current = s.id;
    });
    navLinks.forEach(a => {
      const href = a.getAttribute('href');
      a.classList.toggle('nav-active', href === `#${current}`);
    });
  }, { passive: true });

  /* ─── TOAST GLOBAL ───────────────────────────── */
  window.mostrarToast = function(mensaje, tipo = 'ok') {
    let toast = document.getElementById('global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'global-toast';
      toast.style.cssText = `
        position:fixed;bottom:5rem;right:1.5rem;z-index:9999;
        background:#141414;border:1px solid;border-radius:10px;
        padding:.8rem 1.2rem;font-family:var(--font-cond);
        font-size:.9rem;font-weight:600;color:#f8fafc;
        display:flex;align-items:center;gap:.6rem;
        box-shadow:0 8px 32px rgba(0,0,0,.5);
        transform:translateX(120%);transition:transform .4s cubic-bezier(.34,1.56,.64,1);
        max-width:280px;
      `;
      document.body.appendChild(toast);
    }

    const color = tipo === 'ok' ? '#16a34a' : tipo === 'error' ? '#ef4444' : '#f97316';
    toast.style.borderColor = color;
    toast.innerHTML = `<span style="width:8px;height:8px;background:${color};border-radius:50%;flex-shrink:0"></span>${mensaje}`;

    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
    });

    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
    }, 3500);
  };

});
