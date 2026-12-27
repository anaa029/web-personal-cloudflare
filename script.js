/**
 * Página Web Personal — Lógica interactiva principal
 * Vanilla JS sin dependencias: tema claro/oscuro, menú móvil accesible,
 * resaltado de sección activa, filtro de proyectos, copia de correo y animaciones sutiles.
 */

(function () {
  'use strict';

  /* ---------- 1. Año dinámico en el footer ---------- */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 2. Estado del header al hacer scroll ---------- */
  const header = document.getElementById('site-header');
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ---------- 3. Cambio de tema claro / oscuro ---------- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const syncThemeMeta = (isDark) => {
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#120f0e' : '#edeae3');
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
      );
    }
  };

  const applyTheme = (theme, persist = true) => {
    const isDark = theme === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    syncThemeMeta(isDark);
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch (err) {
        // Ignorar si el almacenamiento está restringido
      }
    }
  };

  syncThemeMeta(document.documentElement.getAttribute('data-theme') === 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
      applyTheme(currentlyDark ? 'light' : 'dark');
    });
  }

  /* ---------- 4. Menú móvil responsive accesible ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  const setMenuOpen = (open) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    mobileNav.hidden = !open;
    mobileNav.classList.toggle('is-open', open);
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- 5. Navegación activa según la sección visible ---------- */
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link], [data-mobile-link]'));
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && trackedSections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
            if (matches) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- 6. Filtro interactivo de proyectos ---------- */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter') || 'todos';

        filterButtons.forEach((item) => {
          const isActive = item === btn;
          item.classList.toggle('is-active', isActive);
          item.setAttribute('aria-pressed', String(isActive));
        });

        projectCards.forEach((card) => {
          const categories = (card.getAttribute('data-category') || '').split(/\s+/);
          const shouldShow = selected === 'todos' || categories.includes(selected);
          card.classList.toggle('is-hidden', !shouldShow);
          if (shouldShow) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  /* ---------- 7. Animaciones sutiles al hacer scroll ---------- */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealElements.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ---------- 8. Copiar correo electrónico al portapapeles ---------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  let feedbackTimeout = null;

  const showFeedback = (message) => {
    if (!copyFeedback) return;
    copyFeedback.textContent = message;
    clearTimeout(feedbackTimeout);
    feedbackTimeout = window.setTimeout(() => {
      copyFeedback.textContent = '';
    }, 3000);
  };

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || '';
      if (!email) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'absolute';
          tempInput.style.left = '-9999px';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        showFeedback(`Correo copiado: ${email}`);
      } catch (err) {
        showFeedback(`Puedes escribir a: ${email}`);
      }
    });
  }
})();
