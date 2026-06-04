/**
 * ============================================================
 * RESTAURANT TEMPLATE — testimonials.js  (Fase 6)
 * ============================================================
 * Carrusel de testimonios con:
 * - Flechas anterior / siguiente
 * - Dots de navegación
 * - Autoplay cada 5 segundos
 * - Pausa al hacer hover
 * - Swipe táctil en móvil
 * - Textos desde i18n
 * ============================================================
 */

function initTestimonials() {
  const track    = document.getElementById('testimonials-track');
  const dotsWrap = document.getElementById('testimonials-dots');
  const prevBtn  = document.getElementById('t-prev');
  const nextBtn  = document.getElementById('t-next');
  const carousel = document.getElementById('testimonials-carousel');

  if (!track) return;

  // Cargar testimonios desde i18n
  const items = I18n.tArray('testimonials.items');
  if (!items.length) return;

  let current  = 0;
  let autoplay = null;
  let visibleCount = _getVisibleCount();

  // ── Construir tarjetas ─────────────────────────────────
  function buildCards() {
    track.innerHTML = '';
    items.forEach((item, i) => {
      const card = document.createElement('article');
      card.className = 'testimonial-card';
      card.setAttribute('aria-label', `Testimonio ${i + 1} de ${items.length}`);

      const stars = '★'.repeat(item.rating || 5);

      card.innerHTML = `
        <div class="testimonial-card__stars" aria-label="${item.rating || 5} estrellas">
          ${stars}
        </div>
        <blockquote class="testimonial-card__text">${item.text}</blockquote>
        <footer class="testimonial-card__author">
          <div class="testimonial-card__avatar" aria-hidden="true">
            ${item.author.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>${item.author}</strong>
            <span>${item.location}</span>
          </div>
        </footer>
      `;
      track.appendChild(card);
    });
  }

  // ── Construir dots ─────────────────────────────────────
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';

    const totalDots = Math.ceil(items.length / visibleCount);
    for (let i = 0; i < totalDots; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `testimonials__dot${i === 0 ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Ir al testimonio ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  // ── Ir a slide ─────────────────────────────────────────
  function goTo(index) {
    const totalSlides = Math.ceil(items.length / visibleCount);
    current = (index + totalSlides) % totalSlides;

    const offset = current * (100 / visibleCount) * visibleCount;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Actualizar dots
    dotsWrap?.querySelectorAll('.testimonials__dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
    });
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // ── Autoplay ───────────────────────────────────────────
  function startAutoplay() {
    autoplay = setInterval(next, 5000);
  }

  function stopAutoplay() {
    clearInterval(autoplay);
  }

  // ── Swipe táctil ──────────────────────────────────────
  let touchStartX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopAutoplay();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev();
    }
    startAutoplay();
  }, { passive: true });

  // ── Eventos controles ──────────────────────────────────
  prevBtn?.addEventListener('click', () => { stopAutoplay(); prev(); startAutoplay(); });
  nextBtn?.addEventListener('click', () => { stopAutoplay(); next(); startAutoplay(); });

  carousel?.addEventListener('mouseenter', stopAutoplay);
  carousel?.addEventListener('mouseleave', startAutoplay);

  // ── Responsive ────────────────────────────────────────
  function _getVisibleCount() {
    return window.innerWidth >= 900 ? 2 : 1;
  }

  window.addEventListener('resize', () => {
    const newCount = _getVisibleCount();
    if (newCount !== visibleCount) {
      visibleCount = newCount;
      current = 0;
      buildDots();
      goTo(0);
    }
  });

  // ── Actualizar al cambiar idioma ───────────────────────
  document.addEventListener('langchange', () => {
    const newItems = I18n.tArray('testimonials.items');
    if (newItems.length) {
      stopAutoplay();
      buildCards();
      goTo(0);
      startAutoplay();
    }
  });

  // ── Init ───────────────────────────────────────────────
  buildCards();
  buildDots();
  goTo(0);
  startAutoplay();
}
