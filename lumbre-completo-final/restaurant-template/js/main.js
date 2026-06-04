/**
 * ============================================================
 * RESTAURANT TEMPLATE — main.js  (Fase 2)
 * ============================================================
 * Inicialización de todos los módulos.
 * Fase 2 añade: footer dinámico desde config, nav drawer
 * mejorado, location links, y redes sociales.
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', async () => {

  // ── 1. IDIOMA — debe ir primero ──────────────────────────
  await I18n.init();

  // ── 2. NAV ───────────────────────────────────────────────
  initNav();

  // ── 3. LANG SWITCHER ─────────────────────────────────────
  initLangSwitcher();

  // ── 4. MENÚ DINÁMICO ─────────────────────────────────────
  await initMenu();

  // ── 5. RESERVAS ──────────────────────────────────────────
  initReservation();
  _buildReservationContact();

  // ── 6. TESTIMONIOS ───────────────────────────────────────
  initTestimonials();

  // ── 7. UBICACIÓN ─────────────────────────────────────────
  _buildLocationInfo();

  // ── 8. FOOTER DINÁMICO ───────────────────────────────────
  initFooter();

  // ── 5. SCROLL REVEAL ─────────────────────────────────────
  initScrollReveal();

  // ── 6. WHATSAPP ──────────────────────────────────────────
  if (SITE_CONFIG.features.whatsappFloat) {
    initWhatsappFloat();
  }
  initWhatsappButtons();

  // ── 7. COOKIE BANNER ─────────────────────────────────────
  if (SITE_CONFIG.features.cookieBanner) {
    initCookieBanner();
  }

  // ── 8. SCHEMA.ORG ────────────────────────────────────────
  injectStructuredData();

  // ── 9. AÑO DE COPYRIGHT ──────────────────────────────────
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── 10. REACT A CAMBIOS DE IDIOMA ────────────────────────
  document.addEventListener('langchange', () => {
    updateFooterHours();
    updateWhatsappLinks();
    _buildReservationHours();
    _buildLocationHours();
  });

  // Módulos de fases siguientes (descomenta cuando corresponda):
  // initMenu();           // Fase 4
  // initGallery();        // Fase 3
  // initReservation();    // Fase 5
  // initTestimonials();   // Fase 6

});


/* ============================================================
 * NAV
 * ============================================================ */

function initNav() {
  const nav      = document.querySelector('.nav');
  const menuBtn  = document.querySelector('.nav__toggle');
  const drawer   = document.querySelector('.nav__links');
  const navLinks = document.querySelectorAll('.nav__link');

  if (!nav) return;

  // ── Sticky scroll ────────────────────────────────────────
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Drawer móvil ─────────────────────────────────────────
  function openDrawer() {
    drawer?.classList.add('is-open');
    menuBtn?.classList.add('is-active');
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer?.classList.remove('is-open');
    menuBtn?.classList.remove('is-active');
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  menuBtn?.addEventListener('click', () => {
    const isOpen = drawer?.classList.contains('is-open');
    isOpen ? closeDrawer() : openDrawer();
  });

  // Cerrar al hacer clic en un link
  navLinks.forEach(link => link.addEventListener('click', closeDrawer));

  // Cerrar al hacer clic fuera del drawer
  document.addEventListener('click', (e) => {
    if (drawer?.classList.contains('is-open') && !nav.contains(e.target)) {
      closeDrawer();
    }
  });

  // Cerrar con Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ── Activo por scroll ─────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle(
          'is-active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(s => observer.observe(s));
}


/* ============================================================
 * LANG SWITCHER
 * ============================================================ */

function initLangSwitcher() {
  const switcher = document.querySelector('.lang-switcher');
  if (!switcher) return;

  const list    = switcher.querySelector('.lang-switcher__list');
  const trigger = switcher.querySelector('.lang-switcher__trigger');
  const display = document.getElementById('lang-current');

  if (!list) return;

  // Construir botones de idioma desde config
  list.innerHTML = '';
  SITE_CONFIG.i18n.supportedLangs.forEach(lang => {
    const cfg = SITE_CONFIG.i18n.langLabels[lang];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-switcher__btn';
    btn.setAttribute('data-lang-btn', lang);
    btn.setAttribute('aria-current', lang === I18n.getLang() ? 'true' : 'false');
    btn.innerHTML = `<span class="lang-flag" aria-hidden="true">${cfg.flag}</span>
                     <span class="lang-label">${cfg.label}</span>`;
    btn.addEventListener('click', () => {
      I18n.setLang(lang);
      closeSwitcher();
    });
    list.appendChild(btn);
  });

  // Dropdown toggle
  function openSwitcher() {
    switcher.classList.add('is-open');
    trigger?.setAttribute('aria-expanded', 'true');
  }
  function closeSwitcher() {
    switcher.classList.remove('is-open');
    trigger?.setAttribute('aria-expanded', 'false');
  }

  trigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    switcher.classList.contains('is-open') ? closeSwitcher() : openSwitcher();
  });

  document.addEventListener('click', (e) => {
    if (!switcher.contains(e.target)) closeSwitcher();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSwitcher();
  });

  // Actualizar display cuando cambia el idioma
  document.addEventListener('langchange', (e) => {
    const lang = e.detail.lang;
    const cfg  = SITE_CONFIG.i18n.langLabels[lang];
    if (display && cfg) {
      display.textContent = `${cfg.flag} ${cfg.short}`;
    }
    // Actualizar aria-current en cada botón
    list.querySelectorAll('[data-lang-btn]').forEach(btn => {
      btn.setAttribute(
        'aria-current',
        btn.getAttribute('data-lang-btn') === lang ? 'true' : 'false'
      );
      btn.classList.toggle('is-active', btn.getAttribute('data-lang-btn') === lang);
    });
  });
}


/* ============================================================
 * FOOTER DINÁMICO
 * Rellena horarios, dirección, redes sociales y teléfono
 * desde SITE_CONFIG — sin hardcodear nada en el HTML.
 * ============================================================ */

function initFooter() {
  _buildFooterSocial();
  updateFooterHours();
  _buildFooterContact();
}

// Iconos SVG inline para redes sociales (sin dependencias externas)
const SOCIAL_ICONS = {
  instagram: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,
  facebook:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
  tripadvisor: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-2-9a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>`,
  google:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.805 10.023H12v3.977h5.617C17.1 16.418 15.193 18 12 18c-3.314 0-6-2.686-6-6s2.686-6 6-6c1.627 0 3.09.649 4.18 1.7l2.83-2.83C17.232 3.11 14.753 2 12 2 6.477 2 2 6.477 2 12s4.477 10 10 10c5.522 0 10-4.477 10-10 0-.652-.068-1.289-.195-1.977z"/></svg>`,
};

function _buildFooterSocial() {
  const container = document.getElementById('footer-social');
  if (!container) return;

  const social = SITE_CONFIG.social;
  container.innerHTML = '';

  Object.entries(social).forEach(([platform, url]) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.className = 'footer__social-link';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', platform.charAt(0).toUpperCase() + platform.slice(1));
    a.innerHTML = SOCIAL_ICONS[platform] || platform;
    container.appendChild(a);
  });
}

function updateFooterHours() {
  const container = document.getElementById('footer-hours');
  if (!container) return;

  const lang = I18n.getLang();
  container.innerHTML = '';

  SITE_CONFIG.openingHours.forEach(block => {
    const li = document.createElement('li');
    li.className = `footer__hours-item${block.closed ? ' is-closed' : ''}`;

    const days  = block.days?.[lang] || block.days?.es || '';
    let timesHtml = '';

    if (block.closed) {
      timesHtml = `<span class="times">${I18n.t('location.closed')}</span>`;
    } else {
      const parts = [];
      if (block.lunch)  parts.push(block.lunch);
      if (block.dinner) parts.push(block.dinner);
      timesHtml = `<span class="times">${parts.join(' · ')}</span>`;
    }

    li.innerHTML = `<span class="days">${days}</span>${timesHtml}`;
    container.appendChild(li);
  });
}

function _buildLocationInfo() {
  // Dirección
  const addrEl = document.getElementById('loc-address');
  if (addrEl) addrEl.textContent = SITE_CONFIG.address.full;

  // Teléfono
  const phoneEl = document.getElementById('loc-phone');
  if (phoneEl) {
    phoneEl.href        = `tel:${SITE_CONFIG.phoneRaw}`;
    phoneEl.textContent = SITE_CONFIG.phone;
  }

  // Email
  const emailEl = document.getElementById('loc-email');
  if (emailEl) {
    emailEl.href        = `mailto:${SITE_CONFIG.email}`;
    emailEl.textContent = SITE_CONFIG.email;
  }

  // Link Google Maps
  const mapsLink = document.getElementById('maps-link');
  if (mapsLink) mapsLink.href = SITE_CONFIG.googleMapsUrl;

  // Mapa embed o placeholder
  const mapEl = document.getElementById('location-map');
  if (mapEl && SITE_CONFIG.features.googleMapsEmbed && SITE_CONFIG.googleMapsEmbed) {
    mapEl.innerHTML = `
      <iframe
        src="${SITE_CONFIG.googleMapsEmbed}"
        width="100%"
        height="100%"
        style="border:0;"
        allowfullscreen=""
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        title="Mapa del restaurante"
      ></iframe>`;
  }

  // Horarios
  _buildLocationHours();
}

function _buildLocationHours() {
  const container = document.getElementById('loc-hours');
  if (!container) return;

  const lang = I18n.getLang();
  container.innerHTML = '';

  SITE_CONFIG.openingHours.forEach(block => {
    const li = document.createElement('li');
    li.className = `location__hours-item${block.closed ? ' is-closed' : ''}`;
    const days = block.days?.[lang] || block.days?.es || '';
    let times = '';
    if (block.closed) {
      times = I18n.t('location.closed');
    } else {
      const parts = [];
      if (block.lunch)  parts.push(block.lunch);
      if (block.dinner) parts.push(block.dinner);
      times = parts.join(' · ');
    }
    li.innerHTML = `<span class="days">${days}</span><span class="times">${times}</span>`;
    container.appendChild(li);
  });
}

function _buildReservationContact() {
  // Teléfono en sección reservas
  const phoneEl = document.getElementById('res-phone-link');
  if (phoneEl) {
    phoneEl.href        = `tel:${SITE_CONFIG.phoneRaw}`;
    phoneEl.textContent = SITE_CONFIG.phone;
  }
  // Horarios
  _buildReservationHours();
}

function _buildReservationHours() {
  const container = document.getElementById('res-hours');
  if (!container) return;

  const lang = I18n.getLang();
  container.innerHTML = '';

  SITE_CONFIG.openingHours.forEach(block => {
    const li = document.createElement('li');
    li.className = `reservations__hours-item${block.closed ? ' is-closed' : ''}`;
    const days = block.days?.[lang] || block.days?.es || '';
    let times = '';
    if (block.closed) {
      times = I18n.t('location.closed');
    } else {
      const parts = [];
      if (block.lunch)  parts.push(block.lunch);
      if (block.dinner) parts.push(block.dinner);
      times = parts.join(' · ');
    }
    li.innerHTML = `<span>${days}</span><span>${times}</span>`;
    container.appendChild(li);
  });
}

function _buildFooterContact() {
  // Teléfono
  const phoneEl = document.getElementById('footer-phone');
  if (phoneEl) {
    phoneEl.href        = `tel:${SITE_CONFIG.phoneRaw}`;
    phoneEl.textContent = SITE_CONFIG.phone;
  }

  // Email
  const emailEl = document.getElementById('footer-email');
  if (emailEl) {
    emailEl.href        = `mailto:${SITE_CONFIG.email}`;
    emailEl.textContent = SITE_CONFIG.email;
  }

  // Dirección + link a Maps
  const addrEl = document.getElementById('footer-address-text');
  if (addrEl) addrEl.textContent = SITE_CONFIG.address.full;

  const mapsLink = document.getElementById('footer-maps-link');
  if (mapsLink) mapsLink.href = SITE_CONFIG.googleMapsUrl;

  // También en la sección de ubicación (si existe)
  const locPhone = document.getElementById('loc-phone');
  if (locPhone) {
    locPhone.href        = `tel:${SITE_CONFIG.phoneRaw}`;
    locPhone.textContent = SITE_CONFIG.phone;
  }
  const locEmail = document.getElementById('loc-email');
  if (locEmail) {
    locEmail.href        = `mailto:${SITE_CONFIG.email}`;
    locEmail.textContent = SITE_CONFIG.email;
  }
  const locAddr = document.getElementById('loc-address');
  if (locAddr) locAddr.textContent = SITE_CONFIG.address.full;

  const mapsMainLink = document.getElementById('maps-link');
  if (mapsMainLink) mapsMainLink.href = SITE_CONFIG.googleMapsUrl;

  // Teléfono en sección reservas
  const resPhone = document.querySelector('.reservations__phone-link');
  if (resPhone) {
    resPhone.href        = `tel:${SITE_CONFIG.phoneRaw}`;
    resPhone.textContent = SITE_CONFIG.phone;
  }
}


/* ============================================================
 * WHATSAPP
 * ============================================================ */

function _waHref(lang) {
  const msg = SITE_CONFIG.whatsappMessage[lang]
           || SITE_CONFIG.whatsappMessage['es'];
  return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function updateWhatsappLinks() {
  const lang = I18n.getLang();
  const href = _waHref(lang);
  document.querySelectorAll('[data-whatsapp-link]').forEach(el => {
    el.href = href;
  });
  const floatBtn = document.querySelector('.btn-whatsapp-float');
  if (floatBtn) floatBtn.href = href;
}

function initWhatsappFloat() {
  const btn = document.querySelector('.btn-whatsapp-float');
  if (!btn) return;

  btn.setAttribute('data-whatsapp-link', '');
  updateWhatsappLinks();

  // Mostrar/ocultar según scroll
  const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 300);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initWhatsappButtons() {
  // Botones de reserva por WhatsApp dentro de la página
  document.querySelectorAll('[id="wa-reserve-btn"], .btn--whatsapp').forEach(el => {
    el.setAttribute('data-whatsapp-link', '');
  });
  updateWhatsappLinks();
}


/* ============================================================
 * SCROLL REVEAL
 * ============================================================ */

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-fade');
  if (!els.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
}


/* ============================================================
 * COOKIE BANNER
 * ============================================================ */

function initCookieBanner() {
  const COOKIE_KEY = 'rt_cookies_accepted';
  if (localStorage.getItem(COOKIE_KEY)) return;

  const banner    = document.querySelector('.cookie-banner');
  const acceptBtn = banner?.querySelector('[data-cookie-accept]');
  const rejectBtn = banner?.querySelector('[data-cookie-reject]');

  if (!banner) return;

  setTimeout(() => banner.classList.add('is-visible'), 1800);

  function dismiss(value) {
    localStorage.setItem(COOKIE_KEY, value);
    banner.classList.remove('is-visible');
  }

  acceptBtn?.addEventListener('click', () => dismiss('accepted'));
  rejectBtn?.addEventListener('click', () => dismiss('rejected'));
}


/* ============================================================
 * SCHEMA.ORG JSON-LD
 * ============================================================ */

function injectStructuredData() {
  const cfg = SITE_CONFIG;

  const hoursSchema = cfg.openingHours
    .filter(b => !b.closed && b.schema)
    .flatMap(b => b.schema);

  const schema = {
    '@context':    'https://schema.org',
    '@type':       'Restaurant',
    'name':        cfg.restaurantName,
    'servesCuisine': cfg.cuisine,
    'priceRange':  cfg.priceRange,
    'url':         cfg.seo.siteUrl,
    'telephone':   cfg.phoneRaw,
    'email':       cfg.email,
    'address': {
      '@type':          'PostalAddress',
      'streetAddress':  cfg.address.street,
      'addressLocality':cfg.address.city,
      'addressRegion':  cfg.address.region,
      'postalCode':     cfg.address.postalCode,
      'addressCountry': cfg.address.countryCode
    },
    'openingHours': hoursSchema,
    'image':        `${cfg.seo.siteUrl}/${cfg.seo.ogImage}`,
    'sameAs':       Object.values(cfg.social).filter(Boolean)
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema, null, 2);
  document.head.appendChild(script);
}
