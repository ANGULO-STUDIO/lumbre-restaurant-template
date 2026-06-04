/**
 * ============================================================
 * RESTAURANT TEMPLATE — i18n.js
 * ============================================================
 * Lightweight i18n engine. No dependencies.
 *
 * HOW IT WORKS:
 * 1. Loads a JSON file from /lang/{langCode}.json
 * 2. Finds all elements with [data-i18n] attribute
 * 3. Replaces their content with the matching translation key
 * 4. Also handles [data-i18n-attr] for attributes (alt, placeholder, aria-label…)
 * 5. Saves language preference in localStorage
 *
 * USAGE IN HTML:
 *   <h1 data-i18n="hero.title"></h1>
 *   <input data-i18n-attr="placeholder:reservations.form.namePlaceholder">
 *   <img data-i18n-attr="alt:about.imgAlt">
 *   <button aria-label="" data-i18n-attr="aria-label:nav.menuToggle"></button>
 *
 * ADD A NEW LANGUAGE:
 *   1. Create /lang/de.json with the same key structure
 *   2. Add the language to SITE_CONFIG.i18n.supportedLangs
 *   3. Add a flag + label to SITE_CONFIG.i18n.langLabels
 *   4. Nothing else needed.
 * ============================================================
 */

const I18n = (() => {

  // ── STATE ─────────────────────────────────────────────────
  let _currentLang = null;
  let _translations = {};
  const STORAGE_KEY = 'rt_lang';

  // ── PRIVATE: Deep get by dot-notation key ─────────────────
  // e.g. get('hero.ctaPrimary') → "Reservar mesa"
  function _get(key) {
    return key.split('.').reduce((obj, part) => {
      return obj && obj[part] !== undefined ? obj[part] : null;
    }, _translations);
  }

  // ── PRIVATE: Apply translations to all [data-i18n] nodes ──
  function _applyTranslations() {
    // Text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const value = _get(key);
      if (value !== null && typeof value === 'string') {
        // Preserve child elements — only update text nodes
        // For simple elements: set textContent
        // For elements with child nodes: use innerHTML carefully
        el.textContent = value;
      } else if (value === null) {
        console.warn(`[i18n] Missing key: "${key}" for lang "${_currentLang}"`);
      }
    });

    // Attributes: data-i18n-attr="attrName:translation.key"
    // Multiple attributes: data-i18n-attr="placeholder:key1 aria-label:key2"
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
      const pairs = el.getAttribute('data-i18n-attr').split(' ');
      pairs.forEach(pair => {
        const [attr, key] = pair.split(':');
        const value = _get(key);
        if (value !== null && typeof value === 'string') {
          el.setAttribute(attr, value);
        }
      });
    });

    // HTML lang attribute + dir for RTL support
    const meta = _translations.meta;
    if (meta) {
      document.documentElement.lang = meta.lang || _currentLang;
      document.documentElement.dir = meta.dir || 'ltr';
    }

    // Page title
    const pageTitle = _get('meta.pageTitle');
    if (pageTitle) document.title = pageTitle;

    // Meta description
    const desc = _get('meta.pageDescription');
    if (desc) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', desc);
    }

    // OG tags
    const ogTitle = _get('meta.ogTitle');
    if (ogTitle) {
      let og = document.querySelector('meta[property="og:title"]');
      if (og) og.setAttribute('content', ogTitle);
    }
    const ogDesc = _get('meta.ogDescription');
    if (ogDesc) {
      let og = document.querySelector('meta[property="og:description"]');
      if (og) og.setAttribute('content', ogDesc);
    }
  }

  // ── PRIVATE: Update language switcher UI ──────────────────
  function _updateSwitcherUI(lang) {
    const config = SITE_CONFIG.i18n.langLabels[lang];
    if (!config) return;

    // Update active state on all lang buttons
    document.querySelectorAll('[data-lang-btn]').forEach(btn => {
      const isActive = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    // Update compact switcher display (flag + short code)
    const display = document.getElementById('lang-current');
    if (display) {
      display.textContent = `${config.flag} ${config.short}`;
    }
  }

  // ── PRIVATE: Add hreflang link tags for SEO ───────────────
  function _updateHreflang(lang) {
    // Remove existing hreflang tags
    document.querySelectorAll('link[hreflang]').forEach(el => el.remove());

    const siteUrl = SITE_CONFIG.seo.siteUrl;
    SITE_CONFIG.i18n.supportedLangs.forEach(l => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = l;
      link.href = `${siteUrl}?lang=${l}`;
      document.head.appendChild(link);
    });

    // x-default points to default language
    const xDefault = document.createElement('link');
    xDefault.rel = 'alternate';
    xDefault.hreflang = 'x-default';
    xDefault.href = siteUrl;
    document.head.appendChild(xDefault);
  }

  // ── PUBLIC API ────────────────────────────────────────────

  /**
   * Load a language and apply translations.
   * @param {string} lang - Language code (e.g. 'es', 'en', 'fr')
   * @returns {Promise<void>}
   */
  async function setLang(lang) {
    const supported = SITE_CONFIG.i18n.supportedLangs;

    // Fallback to default if unsupported
    if (!supported.includes(lang)) {
      console.warn(`[i18n] Language "${lang}" not supported. Falling back to "${SITE_CONFIG.i18n.defaultLang}".`);
      lang = SITE_CONFIG.i18n.defaultLang;
    }

    // Avoid reloading the same language
    if (lang === _currentLang) return;

    try {
      const response = await fetch(`lang/${lang}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      _translations = await response.json();
      _currentLang = lang;

      localStorage.setItem(STORAGE_KEY, lang);
      _applyTranslations();
      _updateSwitcherUI(lang);
      _updateHreflang(lang);

      // Emit custom event so other modules can react
      document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));

    } catch (err) {
      console.error(`[i18n] Failed to load language "${lang}":`, err);
    }
  }

  /**
   * Get a single translation string by key (for use in JS).
   * @param {string} key - Dot-notation key e.g. 'nav.home'
   * @returns {string}
   */
  function t(key) {
    const value = _get(key);
    if (value === null) {
      console.warn(`[i18n] Missing key: "${key}"`);
      return key; // Return key as fallback
    }
    return value;
  }

  /**
   * Get an array by key (for testimonials, hours, etc.)
   * @param {string} key - Dot-notation key
   * @returns {Array}
   */
  function tArray(key) {
    const value = _get(key);
    return Array.isArray(value) ? value : [];
  }

  /**
   * Get current active language code.
   * @returns {string}
   */
  function getLang() {
    return _currentLang;
  }

  /**
   * Detect language from: URL param → localStorage → browser → default
   * @returns {string}
   */
  function detectLang() {
    // 1. URL param: ?lang=en
    const urlParam = new URLSearchParams(window.location.search).get('lang');
    if (urlParam && SITE_CONFIG.i18n.supportedLangs.includes(urlParam)) return urlParam;

    // 2. Saved preference
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SITE_CONFIG.i18n.supportedLangs.includes(saved)) return saved;

    // 3. Browser language
    const browserLang = (navigator.language || '').split('-')[0].toLowerCase();
    if (SITE_CONFIG.i18n.supportedLangs.includes(browserLang)) return browserLang;

    // 4. Default
    return SITE_CONFIG.i18n.defaultLang;
  }

  /**
   * Initialize i18n: detect language and load it.
   * @returns {Promise<void>}
   */
  async function init() {
    const lang = detectLang();
    await setLang(lang);
  }

  // Expose public API
  return { init, setLang, getLang, t, tArray, detectLang };

})();
