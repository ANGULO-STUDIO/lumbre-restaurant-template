/**
 * ============================================================
 * RESTAURANT TEMPLATE — reservation.js  (Fase 5)
 * ============================================================
 * Gestiona el formulario de reserva.
 * Al enviar, abre WhatsApp con los datos del formulario
 * ya redactados en el idioma activo.
 * Sin backend necesario.
 * ============================================================
 */

function initReservation() {
  const form     = document.getElementById('reservation-form');
  const submitBtn = document.getElementById('res-submit');
  if (!form) return;

  // Fecha mínima = hoy
  const dateInput = document.getElementById('res-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // Envío del formulario
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!_validateForm(form)) return;

    // Construir mensaje de WhatsApp con los datos
    const waUrl = _buildWhatsAppUrl();
    if (!waUrl) return;

    // Mostrar mensaje de éxito
    _showSuccess();

    // Abrir WhatsApp en nueva pestaña
    setTimeout(() => {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }, 600);
  });

  // Limpiar error al escribir en un campo
  form.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('input', () => _clearFieldError(input));
    input.addEventListener('change', () => _clearFieldError(input));
  });
}


/* ── Validación ───────────────────────────────────────────── */

function _validateForm(form) {
  let isValid = true;

  const fields = [
    { id: 'res-name',   errorKey: 'reservations.form.nameError'   },
    { id: 'res-phone',  errorKey: 'reservations.form.phoneError'  },
    { id: 'res-date',   errorKey: 'reservations.form.dateError'   },
    { id: 'res-time',   errorKey: 'reservations.form.timeError'   },
    { id: 'res-guests', errorKey: 'reservations.form.guestsError' },
  ];

  fields.forEach(({ id, errorKey }) => {
    const input = document.getElementById(id);
    if (!input) return;

    if (!input.value.trim()) {
      _showFieldError(input, I18n.t(errorKey));
      isValid = false;
    } else {
      _clearFieldError(input);
    }
  });

  return isValid;
}

function _showFieldError(input, message) {
  input.classList.add('is-error');
  const errorEl = input.closest('.form-group')?.querySelector('.form-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

function _clearFieldError(input) {
  input.classList.remove('is-error');
  const errorEl = input.closest('.form-group')?.querySelector('.form-error');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
  }
}


/* ── Construir URL de WhatsApp ────────────────────────────── */

function _buildWhatsAppUrl() {
  const name     = document.getElementById('res-name')?.value.trim()   || '';
  const phone    = document.getElementById('res-phone')?.value.trim()  || '';
  const date     = document.getElementById('res-date')?.value          || '';
  const time     = document.getElementById('res-time')?.value          || '';
  const guests   = document.getElementById('res-guests')?.value        || '';
  const comments = document.getElementById('res-comments')?.value.trim() || '';

  // Formatear fecha de forma legible
  const dateFormatted = date
    ? new Date(date + 'T12:00:00').toLocaleDateString(I18n.getLang(), {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      })
    : '';

  // Construir mensaje según idioma activo
  const lang = I18n.getLang();
  let message = '';

  if (lang === 'en') {
    message = `Hello! I'd like to make a reservation at ${SITE_CONFIG.restaurantName}.\n\n`;
    message += `👤 Name: ${name}\n`;
    message += `📞 Contact: ${phone}\n`;
    message += `📅 Date: ${dateFormatted}\n`;
    message += `🕐 Time: ${time}\n`;
    message += `👥 Guests: ${guests}\n`;
    if (comments) message += `💬 Comments: ${comments}\n`;
    message += `\nThank you!`;
  } else if (lang === 'fr') {
    message = `Bonjour ! Je souhaite réserver chez ${SITE_CONFIG.restaurantName}.\n\n`;
    message += `👤 Nom : ${name}\n`;
    message += `📞 Contact : ${phone}\n`;
    message += `📅 Date : ${dateFormatted}\n`;
    message += `🕐 Heure : ${time}\n`;
    message += `👥 Personnes : ${guests}\n`;
    if (comments) message += `💬 Commentaires : ${comments}\n`;
    message += `\nMerci !`;
  } else {
    // Español por defecto
    message = `¡Hola! Me gustaría reservar en ${SITE_CONFIG.restaurantName}.\n\n`;
    message += `👤 Nombre: ${name}\n`;
    message += `📞 Contacto: ${phone}\n`;
    message += `📅 Fecha: ${dateFormatted}\n`;
    message += `🕐 Hora: ${time}\n`;
    message += `👥 Personas: ${guests}\n`;
    if (comments) message += `💬 Comentarios: ${comments}\n`;
    message += `\n¡Gracias!`;
  }

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encoded}`;
}


/* ── Mensaje de éxito ─────────────────────────────────────── */

function _showSuccess() {
  const form       = document.getElementById('reservation-form');
  const successEl  = document.getElementById('form-success');
  const submitBtn  = document.getElementById('res-submit');

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = I18n.t('reservations.form.submitting');
  }

  setTimeout(() => {
    // Ocultar formulario, mostrar éxito
    if (form) form.style.display = 'none';
    if (successEl) {
      successEl.classList.remove('hidden');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 400);
}
