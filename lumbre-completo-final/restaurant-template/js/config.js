/**
 * ============================================================
 * RESTAURANT TEMPLATE — config.js
 * ============================================================
 * Central configuration file. To adapt this template to a
 * new restaurant, edit ONLY this file, the lang/*.json files,
 * and replace images. No need to touch HTML or other JS files.
 * ============================================================
 */

const SITE_CONFIG = {

  // ── IDENTITY ──────────────────────────────────────────────
  restaurantName: "Lumbre",
  tagline: {
    es: "Cocina mediterránea · Producto de temporada",
    en: "Mediterranean cuisine · Seasonal produce",
    fr: "Cuisine méditerranéenne · Produits de saison"
  },
  founded: "2019",
  cuisine: "Mediterranean",
  priceRange: "€€",  // Used in Schema.org structured data

  // ── CONTACT ───────────────────────────────────────────────
  phone: "+34 600 000 000",
  phoneRaw: "+34600000000",         // For tel: links (no spaces)
  whatsapp: "+34600000000",         // For wa.me/ links
  whatsappMessage: {                // Pre-filled WhatsApp message
    es: "Hola, me gustaría hacer una reserva.",
    en: "Hello, I'd like to make a reservation.",
    fr: "Bonjour, je souhaite faire une réservation."
  },
  email: "hola@lumbre.es",

  // ── LOCATION ──────────────────────────────────────────────
  address: {
    street: "Calle Mayor, 12",
    city: "Madrid",
    region: "Comunidad de Madrid",
    country: "España",
    countryCode: "ES",
    postalCode: "28013",
    full: "Calle Mayor, 12, 28013 Madrid, España"
  },
  googleMapsUrl: "https://maps.google.com/?q=Calle+Mayor+12+Madrid",
  googleMapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!...", // Replace with real embed URL

  // ── OPENING HOURS ─────────────────────────────────────────
  // Uses Schema.org format for SEO structured data
  openingHours: [
    { days: { es: "Martes – Viernes", en: "Tuesday – Friday", fr: "Mardi – Vendredi" },
      lunch: "13:00 – 16:00", dinner: "20:00 – 23:30",
      schema: ["Tu-Fr 13:00-16:00", "Tu-Fr 20:00-23:30"] },
    { days: { es: "Sábado", en: "Saturday", fr: "Samedi" },
      lunch: "13:00 – 16:30", dinner: "20:00 – 00:00",
      schema: ["Sa 13:00-16:30", "Sa 20:00-00:00"] },
    { days: { es: "Domingo", en: "Sunday", fr: "Dimanche" },
      lunch: "13:00 – 16:30", dinner: null,
      schema: ["Su 13:00-16:30"] },
    { days: { es: "Lunes", en: "Monday", fr: "Lundi" },
      closed: true,
      schema: [] }
  ],

  // ── SOCIAL MEDIA ──────────────────────────────────────────
  social: {
    instagram: "https://instagram.com/lumbre.restaurante",
    facebook: "https://facebook.com/lumbre.restaurante",
    tripadvisor: "",   // Optional — leave empty to hide link
    google: ""         // Google Business profile URL
  },

  // ── SEO ───────────────────────────────────────────────────
  seo: {
    siteUrl: "https://www.lumbre.es",
    ogImage: "img/og-image.jpg",    // 1200×630px recommended
    twitterHandle: "@lumbre_madrid",
    googleAnalyticsId: "",          // e.g. "G-XXXXXXXXXX"
  },

  // ── I18N ──────────────────────────────────────────────────
  i18n: {
    defaultLang: "es",
    supportedLangs: ["es", "en", "fr"],
    langLabels: {
      es: { label: "Español", flag: "🇪🇸", short: "ES" },
      en: { label: "English", flag: "🇬🇧", short: "EN" },
      fr: { label: "Français", flag: "🇫🇷", short: "FR" }
    }
  },

  // ── FEATURES FLAGS ────────────────────────────────────────
  // Toggle features on/off without touching HTML
  features: {
    reservationForm: true,          // Show inline reservation form
    whatsappFloat: true,            // Show floating WhatsApp button
    newsletter: false,              // Newsletter signup in footer
    cookieBanner: true,             // GDPR cookie consent banner
    googleMapsEmbed: false,         // true = embed, false = link only
  }

};

// Freeze to prevent accidental mutation
Object.freeze(SITE_CONFIG);
