/**
 * ============================================================
 * RESTAURANT TEMPLATE — menu.js  (Fase 4 — fix i18n)
 * ============================================================
 */

async function initMenu() {
  try {
    const response = await fetch('data/menu.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Esperar a que i18n tenga las traducciones cargadas
    await waitForI18n();

    renderMenuTabs(data.categories);
    renderMenuCards(data.items, 'all');
    initMenuFilter(data.items);

    // Re-renderizar al cambiar idioma
    document.addEventListener('langchange', () => {
      const activeTab = document.querySelector('.menu__tab.is-active');
      const activeCategory = activeTab?.getAttribute('data-category') || 'all';
      renderMenuCards(data.items, activeCategory);
      updateTabLabels(data.categories);
    });

  } catch (err) {
    console.error('[menu] Error:', err);
  }
}

// Espera hasta que i18n tenga una traducción real cargada
function waitForI18n() {
  return new Promise(resolve => {
    const check = () => {
      const test = I18n.t('dishes.s1.name');
      if (test && test !== 'dishes.s1.name') {
        resolve();
      } else {
        setTimeout(check, 50);
      }
    };
    check();
  });
}

function renderMenuTabs(categories) {
  const tabsContainer = document.querySelector('.menu__tabs');
  if (!tabsContainer) return;

  tabsContainer.innerHTML = '';

  const allBtn = _createTab('all', I18n.t('menu.categories.all'), true);
  tabsContainer.appendChild(allBtn);

  categories.forEach(cat => {
    const label = I18n.t(cat.i18nKey);
    const btn   = _createTab(cat.id, label, false);
    tabsContainer.appendChild(btn);
  });
}

function updateTabLabels(categories) {
  const allTab = document.querySelector('.menu__tab[data-category="all"]');
  if (allTab) allTab.textContent = I18n.t('menu.categories.all');

  categories.forEach(cat => {
    const tab = document.querySelector(`.menu__tab[data-category="${cat.id}"]`);
    if (tab) tab.textContent = I18n.t(cat.i18nKey);
  });
}

function _createTab(categoryId, label, isActive) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `menu__tab${isActive ? ' is-active' : ''}`;
  btn.setAttribute('role', 'tab');
  btn.setAttribute('data-category', categoryId);
  btn.setAttribute('aria-selected', String(isActive));
  btn.textContent = label;
  return btn;
}

function renderMenuCards(items, category) {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  const filtered = category === 'all'
    ? items
    : items.filter(item => item.category === category);

  grid.style.opacity = '0';
  grid.style.transform = 'translateY(8px)';

  setTimeout(() => {
    grid.innerHTML = '';
    filtered.forEach((item, index) => {
      const card = _createMenuCard(item, index);
      grid.appendChild(card);
    });
    grid.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    grid.style.opacity    = '1';
    grid.style.transform  = 'translateY(0)';
  }, 180);
}

function _createMenuCard(item, index) {
  const article = document.createElement('article');
  article.className = 'menu-card';
  article.style.animationDelay = `${index * 60}ms`;

  const name         = I18n.t(`dishes.${item.id}.name`);
  const desc         = I18n.t(`dishes.${item.id}.desc`);
  const currency     = I18n.t('menu.currency') || '€';
  const featuredLabel = item.featured ? I18n.t('menu.featuredBadge') : '';
  const badgeHTML    = item.featured ? `<span class="menu-card__badge">${featuredLabel}</span>` : '';

  const imgHTML = item.image
    ? `<img src="${item.image}" alt="${name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">`
    : `<div class="menu-card__placeholder" style="background:linear-gradient(135deg,${item.color} 0%,${_lightenColor(item.color)} 100%)" aria-hidden="true">
        <div class="menu-card__placeholder-icon">${_getCategoryIcon(item.category)}</div>
       </div>`;

  article.innerHTML = `
    <div class="menu-card__img">
      ${imgHTML}
      ${item.featured ? '<div class="menu-card__featured-ribbon" aria-hidden="true"></div>' : ''}
    </div>
    </div>
    <div class="menu-card__body">
      <div class="menu-card__category-dot menu-card__category-dot--${item.category}" aria-hidden="true"></div>
      <h3 class="menu-card__name">${name}</h3>
      <p class="menu-card__desc">${desc}</p>
      <div class="menu-card__footer">
        <span class="menu-card__price">${item.price} ${currency}</span>
        ${badgeHTML}
      </div>
    </div>
  `;

  return article;
}

function _getCategoryIcon(category) {
  const icons = {
    starters: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path d="M8 12s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
    mains:    `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>`,
    desserts: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2"><path d="M12 2a5 5 0 0 1 5 5c0 5-5 11-5 11S7 12 7 7a5 5 0 0 1 5-5z"/><circle cx="12" cy="7" r="1.5" fill="rgba(255,255,255,0.5)"/></svg>`,
    drinks:   `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2"><path d="M8 2h8l-1 7H9L8 2z"/><path d="M9 9c0 5 3 9 3 9s3-4 3-9"/><line x1="6" y1="22" x2="18" y2="22"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`
  };
  return icons[category] || icons.mains;
}

function _lightenColor(hex) {
  try {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    const lighten = v => Math.min(255, v + 40).toString(16).padStart(2, '0');
    return `#${lighten(r)}${lighten(g)}${lighten(b)}`;
  } catch {
    return hex;
  }
}

function initMenuFilter(items) {
  const tabsContainer = document.querySelector('.menu__tabs');
  if (!tabsContainer) return;

  tabsContainer.addEventListener('click', (e) => {
    const tab = e.target.closest('.menu__tab');
    if (!tab) return;

    tabsContainer.querySelectorAll('.menu__tab').forEach(t => {
      t.classList.remove('is-active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');

    const category = tab.getAttribute('data-category');
    renderMenuCards(items, category);
  });
}
