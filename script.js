/**
 * YECTLIN | BY MAVERED — LUXURY DIGITAL ARCHITECTURE
 * Core Scripts: GSAP Animations, ScrollTrigger, Kinetic Canvas, Interactive Cards & Magnetic Cursor
 */

// ==========================================================================
// CONFIGURACIÓN DE CONTACTO DIRECTO DE MAVERED
// ==========================================================================
// Coloca tu número de WhatsApp con código de país (ejemplo México: '5215512345678')
// Si se deja vacío '', abrirá la ventana de chat de WhatsApp con el mensaje pre-cargado.
const YECTLIN_CONFIG = {
  whatsappNumber: '5215514152961',
  emailContact: ''
};

let yectlinLenis = null;

function hasAnyOpenModal() {
  const modalIds = [
    'quoteModal',
    'dossierModal',
    'caseStudyDrawer'
  ];
  const modalOpen = modalIds.some((id) => document.getElementById(id)?.classList.contains('is-open'));
  const mobileOpen = document.querySelector('.mobile-menu-drawer')?.classList.contains('is-open');
  return modalOpen || mobileOpen;
}

function pauseSmoothScroll() {
  if (yectlinLenis) yectlinLenis.stop();
  document.body.style.overflow = 'hidden';
}

function resumeSmoothScroll() {
  if (!hasAnyOpenModal()) {
    document.body.style.overflow = '';
    if (yectlinLenis) yectlinLenis.start();
  }
}

const SITE_DATA_STORAGE_KEY = 'yectlin_site_data_v1';
let currentSiteData = null;
let metricsCounterHasRun = false;
let activePortfolioFilter = 'all';
const boundWeakTargets = new WeakSet();

const DEFAULT_PUBLIC_CONFIG = {
  tier1Price: '1,500',
  tier1Title: 'Página Web de Presentación',
  tier1Time: '4 a 6 días hábiles',
  tier2Price: '2,900',
  tier2Title: 'Web Completa & Catálogo',
  tier2Time: '7 a 12 días hábiles',
  tier3Price: '5,500',
  tier3Title: 'Sistema Web a Medida',
  tier3Time: '14 a 20 días hábiles',
  whatsappNumber: '5215514152961',
  emailContact: ''
};

function getFactorySiteData() {
  if (typeof window.YECTLIN_SITE_DATA === 'object' && window.YECTLIN_SITE_DATA && Array.isArray(window.YECTLIN_SITE_DATA.projects)) {
    const cloned = JSON.parse(JSON.stringify(window.YECTLIN_SITE_DATA));
    cloned.config = { ...DEFAULT_PUBLIC_CONFIG, ...(cloned.config || {}) };
    return cloned;
  }
  return {
    updatedAt: 0,
    config: { ...DEFAULT_PUBLIC_CONFIG },
    metrics: {
      autoCountProjects: true,
      extraPrivateProjects: 0,
      manualProjectsCount: 2,
      projectsPrefix: '+',
      trustClientsCount: '+2',
      uptimePercent: '99.9',
      customCodePercent: '100',
      loadTimeSeconds: '1.2',
      trustLabel: 'Proyectos reales en operación desarrollados directamente por MAVERED, sin intermediarios.'
    },
    projects: []
  };
}

function loadSiteData() {
  const diskData = getFactorySiteData();
  let localData = null;
  try {
    const raw = localStorage.getItem(SITE_DATA_STORAGE_KEY);
    if (raw) localData = JSON.parse(raw);
  } catch (e) {}

  if (localData && typeof localData === 'object' && Array.isArray(localData.projects)) {
    if (window.location.protocol === 'file:' || (localData.updatedAt || 0) >= (diskData.updatedAt || 0)) {
      localData.config = { ...diskData.config, ...(localData.config || {}) };
      localData.metrics = { ...(diskData.metrics || {}), ...(localData.metrics || {}) };
      currentSiteData = localData;
      return currentSiteData;
    }
  }
  currentSiteData = diskData;
  return currentSiteData;
}

function isLocalAdminServer() {
  return window.location.protocol !== 'file:' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname || '');
}

async function fetchPublicSiteData() {
  if (!isLocalAdminServer()) return;
  try {
    const res = await fetch('/api/site-data', { method: 'GET', cache: 'no-store' });
    if (!res.ok) return;
    const serverJson = await res.json();
    if (serverJson && typeof serverJson === 'object' && Array.isArray(serverJson.projects)) {
      const currentTs = currentSiteData ? (currentSiteData.updatedAt || 0) : 0;
      if ((serverJson.updatedAt || 0) >= currentTs) {
        serverJson.config = { ...DEFAULT_PUBLIC_CONFIG, ...(serverJson.config || {}) };
        currentSiteData = serverJson;
        applySiteDataToDOM(currentSiteData);
      }
    }
  } catch (e) {}
}

function computeDisplayProjectCount(data) {
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const visibleCount = projects.filter((p) => p.visible !== false).length;
  const metrics = data?.metrics || {};
  const extraPriv = Math.max(0, parseInt(metrics.extraPrivateProjects || 0, 10) || 0);
  const autoCount = metrics.autoCountProjects !== false;
  const rawTotal = autoCount
    ? visibleCount + extraPriv
    : Math.max(0, parseInt(metrics.manualProjectsCount || 0, 10) || 0);
  const prefix = typeof metrics.projectsPrefix === 'string' ? metrics.projectsPrefix : '+';
  return {
    visibleCount,
    extraPriv,
    totalCount: rawTotal,
    prefix,
    formatted: `${prefix}${rawTotal}`
  };
}

function sanitizeSafeUrl(raw, allowRelative = false) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (allowRelative && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return '';
}

function buildProjectPreviewMarkup(project) {
  const safeImg = sanitizeSafeUrl(project.previewImage, true);
  if (safeImg) {
    return `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(project.title)}" loading="lazy">`;
  }

  if (project.previewStyle === 'dashboard') {
    return `
      <div class="project-preview-scene" style="background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);">
        <svg width="100%" height="220" viewBox="0 0 500 240" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="500" height="240" rx="12" fill="#121212" stroke="rgba(255,255,255,0.08)"/>
          <rect x="20" y="20" width="100" height="200" rx="8" fill="#1E1E1E"/>
          <rect x="35" y="40" width="70" height="10" rx="3" fill="#E12D39"/>
          <rect x="35" y="70" width="70" height="8" rx="2" fill="rgba(255,255,255,0.2)"/>
          <rect x="35" y="95" width="70" height="8" rx="2" fill="rgba(255,255,255,0.2)"/>
          <rect x="35" y="120" width="70" height="8" rx="2" fill="rgba(255,255,255,0.2)"/>
          <rect x="135" y="20" width="105" height="65" rx="8" fill="#1E1E1E"/>
          <circle cx="155" cy="40" r="10" fill="#16A085" fill-opacity="0.2"/>
          <rect x="150" y="58" width="55" height="12" rx="3" fill="#FFFFFF"/>
          <rect x="250" y="20" width="105" height="65" rx="8" fill="#1E1E1E"/>
          <circle cx="270" cy="40" r="10" fill="#E12D39" fill-opacity="0.2"/>
          <rect x="265" y="58" width="55" height="12" rx="3" fill="#FFFFFF"/>
          <rect x="365" y="20" width="115" height="65" rx="8" fill="#1E1E1E"/>
          <circle cx="385" cy="40" r="10" fill="#3498DB" fill-opacity="0.2"/>
          <rect x="380" y="58" width="60" height="12" rx="3" fill="#FFFFFF"/>
          <rect x="135" y="95" width="345" height="125" rx="8" fill="#1E1E1E"/>
          <path d="M155 180 Q 210 130 260 160 T 360 120 T 450 140" fill="none" stroke="#16A085" stroke-width="3"/>
          <circle cx="360" cy="120" r="4" fill="#16A085"/>
        </svg>
      </div>`;
  }

  if (project.previewStyle === 'editorial') {
    return `
      <div class="project-preview-scene" style="background: radial-gradient(circle, #2A1A12 0%, #151110 100%);">
        <svg width="100%" height="220" viewBox="0 0 500 240" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="500" height="240" rx="12" fill="#1A1816" stroke="rgba(255,255,255,0.08)"/>
          <circle cx="250" cy="120" r="70" fill="none" stroke="#E12D39" stroke-width="1.5" stroke-dasharray="6 6"/>
          <circle cx="250" cy="120" r="45" fill="none" stroke="#16A085" stroke-width="2"/>
          <circle cx="250" cy="120" r="8" fill="#E12D39"/>
          <rect x="40" y="30" width="80" height="6" rx="2" fill="rgba(255,255,255,0.4)"/>
          <rect x="380" y="30" width="80" height="6" rx="2" fill="#16A085"/>
          <text x="250" y="210" text-anchor="middle" fill="#F7F6F2" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" letter-spacing="3">${escapeHtml((project.title || 'YECTLIN').toUpperCase().slice(0, 26))}</text>
        </svg>
      </div>`;
  }

  if (project.previewStyle === 'terminal') {
    const slug = (project.title || 'yectlin-core').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `
      <div class="project-preview-scene" style="background: radial-gradient(circle, #0F172A 0%, #050B14 100%);">
        <svg width="100%" height="220" viewBox="0 0 500 240" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="500" height="240" rx="12" fill="#0A0F1D" stroke="rgba(59, 130, 246, 0.2)"/>
          <rect x="0" y="0" width="500" height="36" rx="12" fill="#131C31"/>
          <circle cx="25" cy="18" r="5" fill="#EF4444"/>
          <circle cx="42" cy="18" r="5" fill="#F59E0B"/>
          <circle cx="59" cy="18" r="5" fill="#10B981"/>
          <text x="85" y="22" fill="#94A3B8" font-family="monospace" font-size="11">${escapeHtml(slug)} --node :8080</text>
          <rect x="25" y="55" width="215" height="75" rx="8" fill="#131D33" stroke="rgba(59, 130, 246, 0.3)"/>
          <text x="40" y="80" fill="#60A5FA" font-family="monospace" font-size="12">QUERY_LATENCY: 0.12ms</text>
          <text x="40" y="105" fill="#34D399" font-family="monospace" font-size="12">STATUS: 100% OPERATIVO</text>
          <rect x="260" y="55" width="215" height="75" rx="8" fill="#131D33" stroke="rgba(59, 130, 246, 0.3)"/>
          <text x="275" y="80" fill="#F3F4F6" font-family="monospace" font-size="12">DATOS CIFRADOS</text>
          <text x="275" y="105" fill="#F59E0B" font-family="monospace" font-size="12">YECTLIN ENGINE</text>
          <rect x="25" y="145" width="450" height="70" rx="8" fill="#131D33"/>
          <path d="M40 190 L90 170 L140 185 L190 160 L240 175 L290 155 L340 165 L390 150 L450 160" fill="none" stroke="#60A5FA" stroke-width="2.5"/>
          <circle cx="450" cy="160" r="4" fill="#60A5FA"/>
        </svg>
      </div>`;
  }

  // Default: 'auto' architectural browser preview with real domain/URL or protected label
  const isLocked = Boolean(project.isPrivateDemo);
  const cleanDomain = isLocked
    ? 'acceso-privado.yectlin'
    : ((project.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || 'proyecto.yectlin.com');
  const statusTag = isLocked
    ? '<span style="font-size:0.62rem; color:#FBBF24; font-weight:700;">🔒 Protegido</span>'
    : '<span style="font-size:0.62rem; color:#34D399; font-weight:700;">● SSL</span>';
  return `
    <div class="project-preview-scene" style="padding: 1.45rem; background: radial-gradient(circle at top right, #1D2432 0%, #0E1015 100%);">
      <div class="project-preview-auto">
        <div class="auto-mock-chrome">
          <div style="display:flex; gap:5px;">
            <span class="mock-dot mock-dot-red" style="width:7px;height:7px;"></span>
            <span class="mock-dot mock-dot-yellow" style="width:7px;height:7px;"></span>
            <span class="mock-dot mock-dot-green" style="width:7px;height:7px;"></span>
          </div>
          <span class="auto-mock-url">🔒 ${escapeHtml(cleanDomain)}</span>
          ${statusTag}
        </div>
        <div class="auto-mock-canvas">
          <div>
            <div class="auto-mock-kicker">${escapeHtml(project.categoryLabel || 'Arquitectura Web Yectlin')}</div>
            <div class="auto-mock-title">${escapeHtml(project.title)}</div>
          </div>
          <div class="auto-mock-bars">
            <div class="auto-mock-card"><span style="width:78%;"></span><small></small></div>
            <div class="auto-mock-card"><span style="width:92%;"></span><small style="background:rgba(225,45,57,0.75);"></small></div>
            <div class="auto-mock-card"><span style="width:65%;"></span><small></small></div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderDynamicPortfolio(data) {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const visibleProjects = projects.filter((p) => p.visible !== false);

  // Update portfolio filter buttons dynamically
  const allCountEl = document.getElementById('portfolioAllCount');
  if (allCountEl) {
    allCountEl.textContent = `Todas las Soluciones (${visibleProjects.length})`;
  }

  const countsByKey = {};
  visibleProjects.forEach((p) => {
    const k = p.filterKey || 'web';
    countsByKey[k] = (countsByKey[k] || 0) + 1;
  });

  const filterBar = document.getElementById('portfolioFilterBar');
  if (filterBar) {
    filterBar.querySelectorAll('.portfolio-filter-btn').forEach((btn) => {
      const f = btn.getAttribute('data-filter');
      if (f === 'all') {
        btn.style.display = 'inline-flex';
      } else {
        btn.style.display = countsByKey[f] ? 'inline-flex' : 'none';
      }
    });
    if (activePortfolioFilter !== 'all' && !countsByKey[activePortfolioFilter]) {
      activePortfolioFilter = 'all';
      filterBar.querySelectorAll('.portfolio-filter-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-filter') === 'all');
      });
    }
  }

  if (visibleProjects.length === 0) {
    grid.innerHTML = `
      <div class="portfolio-empty-state">
        <span class="eyebrow"><span class="eyebrow-dot"></span>Obras Bajo Demanda</span>
        <h3 style="margin-top: 0.75rem; font-size: 1.45rem;">Portafolio Privado en Actualización</h3>
        <p style="color: #6B7280; max-width: 520px; margin: 0.5rem auto 1.25rem;">
          Solicita acceso a nuestros casos de éxito recientes y demostraciones en vivo directamente con MAVERED.
        </p>
      </div>`;
    return;
  }

  grid.innerHTML = visibleProjects.map((project) => {
    const safeTitle = escapeHtml(project.title);
    const safeCat = escapeHtml(project.categoryLabel || 'Proyecto Web');
    const safeYear = escapeHtml(project.year || '2026');
    const safeDesc = escapeHtml(project.desc || '');
    const safeBadge = escapeHtml(project.badge || 'En Producción');
    const safeFilter = escapeHtml(project.filterKey || 'web');
    const isLocked = Boolean(project.isPrivateDemo);
    const safeUrl = isLocked ? '' : sanitizeSafeUrl(project.url, false);
    const tags = Array.isArray(project.tags) ? project.tags : [];

    const badgeMarkup = isLocked
      ? `<span class="project-badge-pill is-locked">
           <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
           ${safeBadge || 'Demo Privada'}
         </span>`
      : project.badgeLive
        ? `<span class="project-badge-pill" style="border-color: rgba(52, 211, 153, 0.4); background: rgba(16, 185, 129, 0.2);">
             <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#10B981; box-shadow:0 0 8px #10B981;"></span>
             ${safeBadge}
           </span>`
        : `<span class="project-badge-pill">${safeBadge}</span>`;

    const mediaBoxAttrs = safeUrl
      ? `class="project-image-box" data-open-project-url="${escapeHtml(safeUrl)}" style="cursor:pointer;" title="Haz clic para visitar ${safeTitle}"`
      : `class="project-image-box" data-open-drawer="${escapeHtml(project.id)}" style="cursor:pointer;"`;

    let actionsMarkup = '';
    if (isLocked) {
      const waDigits = (YECTLIN_CONFIG.whatsappNumber || '5215514152961').replace(/[^0-9]/g, '');
      const waBase = waDigits ? `https://wa.me/${waDigits}` : 'https://wa.me/';
      const waText = encodeURIComponent(`¡Hola MAVERED! Vi ${project.title} en Yectlin y me gustaría solicitar acceso para ver una demo o cotizar uno similar.`);
      actionsMarkup = `
        <a href="${waBase}?text=${waText}" target="_blank" rel="noopener" class="btn-project-hybrid-demo is-lock-btn" style="text-decoration:none;">
          <span class="btn-text">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <span>Pedir Demo por WhatsApp &rarr;</span>
          </span>
        </a>
        <div class="project-secondary-links">
          <button class="project-link-action" data-open-drawer="${escapeHtml(project.id)}" type="button">
            <span>Caso Técnico</span>
          </button>
        </div>`;
    } else if (safeUrl) {
      actionsMarkup = `
        <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener" class="btn-project-hybrid-demo" style="text-decoration:none;">
          <span class="btn-text">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            <span>Visitar Sitio en Vivo ↗</span>
          </span>
        </a>
        <div class="project-secondary-links">
          <button class="project-link-action" data-open-drawer="${escapeHtml(project.id)}" type="button">
            <span>Caso Técnico</span>
          </button>
        </div>`;
    } else {
      actionsMarkup = `
        <button class="btn-project-hybrid-demo" data-open-drawer="${escapeHtml(project.id)}" type="button">
          <span class="btn-text">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            <span>Inspeccionar Caso &amp; Solución</span>
          </span>
        </button>`;
    }

    const safePrice = escapeHtml(project.estimatedPrice || '');
    const safeWhy = escapeHtml(project.whyCost || '');

    const lockNoticeMarkup = isLocked
      ? `<div class="project-lock-notice">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
           <span>Herramienta protegida: solicita acceso de demostración directa por WhatsApp.</span>
         </div>`
      : '';

    return `
      <article class="project-card" data-category="${safeFilter}" data-project-id="${escapeHtml(project.id)}">
        <div ${mediaBoxAttrs}>
          ${badgeMarkup}
          ${buildProjectPreviewMarkup(project)}
        </div>
        <div class="project-info">
          <div class="project-meta-row">
            <span class="project-category">${safeCat}</span>
            <span class="project-year">${safeYear}</span>
          </div>
          <h3 class="project-title">${safeTitle}</h3>
          ${safePrice ? `<div class="project-price-pill">Costo estimado: <strong>${safePrice}</strong></div>` : ''}
          <p class="project-desc">${safeDesc}</p>
          ${safeWhy ? `<div class="project-why-box"><strong>¿Por qué tiene este costo?</strong> ${safeWhy}</div>` : ''}
          ${lockNoticeMarkup}
          <div class="project-tech-stack">
            ${tags.map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`).join('')}
          </div>
          <div class="project-dual-actions">
            ${actionsMarkup}
          </div>
        </div>
      </article>`;
  }).join('');

  applyActivePortfolioFilter();
}

function applyActivePortfolioFilter() {
  const projectCards = document.querySelectorAll('.portfolio-grid .project-card');
  projectCards.forEach((card) => {
    const category = card.getAttribute('data-category');
    if (activePortfolioFilter === 'all' || category === activePortfolioFilter) {
      card.style.display = 'flex';
      card.style.opacity = '1';
    } else {
      card.style.display = 'none';
    }
  });
}

function applySiteDataToDOM(data) {
  if (!data) return;
  const counts = computeDisplayProjectCount(data);
  const metrics = data.metrics || {};

  // 1. Metrics Strip Numbers
  const projectsNumEl = document.querySelector('.metric-number[data-metric="projects"]');
  const projectsPrefixEl = document.getElementById('metricProjectsPrefix');
  const uptimeEl = document.querySelector('.metric-number[data-metric="uptime"]');
  const customEl = document.querySelector('.metric-number[data-metric="custom"]');
  const speedEl = document.querySelector('.metric-number[data-metric="speed"]');

  if (projectsPrefixEl) projectsPrefixEl.textContent = counts.prefix;
  if (projectsNumEl) {
    projectsNumEl.setAttribute('data-target', String(counts.totalCount));
    if (metricsCounterHasRun) projectsNumEl.textContent = String(counts.totalCount);
  }
  if (uptimeEl && metrics.uptimePercent) {
    uptimeEl.setAttribute('data-target', String(metrics.uptimePercent));
    if (metricsCounterHasRun) uptimeEl.textContent = String(metrics.uptimePercent);
  }
  if (customEl && metrics.customCodePercent) {
    customEl.setAttribute('data-target', String(metrics.customCodePercent));
    if (metricsCounterHasRun) customEl.textContent = String(metrics.customCodePercent);
  }
  if (speedEl && metrics.loadTimeSeconds) {
    speedEl.setAttribute('data-target', String(metrics.loadTimeSeconds));
    if (metricsCounterHasRun) speedEl.textContent = String(metrics.loadTimeSeconds);
  }

  // 3. Precios, títulos, tiempos y contacto desde site-data
  if (data.config) {
    applyLiveConfigToDOM(data.config);
  }

  // 4. Re-render Dynamic Portfolio Cards & Refresh Interactions
  renderDynamicPortfolio(data);

  if (typeof initCardSpotlightHover === 'function') initCardSpotlightHover();
  if (typeof refreshMagneticTargets === 'function') refreshMagneticTargets();
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
}

document.addEventListener('DOMContentLoaded', () => {
  // Register GSAP plugins
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  loadSiteData();
  applySiteDataToDOM(currentSiteData);
  fetchPublicSiteData();

  window.addEventListener('storage', (e) => {
    if (e.key === SITE_DATA_STORAGE_KEY && e.newValue) {
      loadSiteData();
      applySiteDataToDOM(currentSiteData);
    }
  });

  initContactConfig();
  initLenisScroll();
  initHeroCanvas();
  initHeaderScroll();
  initCardSpotlightHover();
  initMagneticButtons();
  initMetricsCounter();
  initModalInteractions();
  initMobileMenu();
  initLiveClock();
  initCaseStudyDrawer();
  initHeroCodeTypewriter();
  initFaqAccordion();
  initPortfolioFilters();
  initExecutiveDossier();
  initGsapScrollAnimations();
  initHeroEntrance();
});

/* ==========================================================================
   0. LENIS SMOOTH SCROLL + GSAP TICKER SYNC
   ========================================================================== */
function initLenisScroll() {
  if (typeof Lenis === 'undefined') return;

  yectlinLenis = new Lenis({
    lerp: 0.08,
    wheelMultiplier: 0.9,
    smoothWheel: true
  });

  if (typeof ScrollTrigger !== 'undefined') {
    yectlinLenis.on('scroll', ScrollTrigger.update);
  }

  if (typeof gsap !== 'undefined') {
    gsap.ticker.add((time) => {
      yectlinLenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    function rafLoop(time) {
      yectlinLenis.raf(time);
      requestAnimationFrame(rafLoop);
    }
    requestAnimationFrame(rafLoop);
  }

  // Smooth anchor scrolling using Lenis
  document.querySelectorAll('a[href^="#"]:not([data-open-modal]):not([data-sv-scroll])').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl && yectlinLenis) {
        e.preventDefault();
        yectlinLenis.scrollTo(targetEl, { offset: -20 });
      }
    });
  });
}

/* ==========================================================================
   0B. HERO ENTRANCE REVEAL (INSTANT LOAD WITHOUT PRELOADER)
   ========================================================================== */
function initHeroEntrance() {
  if (typeof gsap === 'undefined') return;

  const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

  heroTl
    .from('.hero-meta-strip', {
      opacity: 0,
      y: 16,
      duration: 0.55,
      clearProps: 'all'
    })
    .from('.hero-title .reveal-line', {
      opacity: 0,
      yPercent: 45,
      rotateX: -18,
      stagger: 0.08,
      duration: 0.65,
      clearProps: 'all'
    }, '-=0.45')
    .from('.hero-description', {
      opacity: 0,
      y: 16,
      duration: 0.55,
      clearProps: 'all'
    }, '-=0.5')
    .from('.hero-cta-group', {
      opacity: 0,
      y: 14,
      duration: 0.5,
      clearProps: 'all'
    }, '-=0.45')
    .from('.hero-trust-bar', {
      opacity: 0,
      y: 12,
      duration: 0.45,
      clearProps: 'all'
    }, '-=0.4')
    .from('.hero-visual-card', {
      opacity: 0,
      scale: 0.97,
      y: 18,
      duration: 0.65,
      clearProps: 'all'
    }, '-=0.55')
    .from('.floating-stat-badge', {
      opacity: 0,
      y: 14,
      scale: 0.95,
      stagger: 0.08,
      duration: 0.5,
      ease: 'back.out(1.4)',
      clearProps: 'all'
    }, '-=0.45');
}

/* Helper para sincronizar enlaces directos de WhatsApp en toda la página */
function formatWaDisplay(numStr) {
  const digits = String(numStr || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  const local10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (local10.length === 10) {
    return `${local10.slice(0, 2)} ${local10.slice(2, 6)} ${local10.slice(6)}`;
  }
  return digits;
}

function initContactConfig() {
  const waLinks = document.querySelectorAll('a[href*="wa.me"]');
  const digits = (YECTLIN_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  const baseWa = digits ? `https://wa.me/${digits}` : 'https://wa.me/';

  waLinks.forEach((link) => {
    const currentHref = link.getAttribute('href') || '';
    if (currentHref.includes('text=')) {
      const parts = currentHref.split('text=');
      link.setAttribute('href', `${baseWa}?text=${parts[1]}`);
    } else {
      const defaultText = encodeURIComponent('¡Hola MAVERED! Vengo del sitio web de Yectlin y me gustaría cotizar un desarrollo de software.');
      link.setAttribute('href', `${baseWa}?text=${defaultText}`);
    }
  });

  const formattedLabel = formatWaDisplay(digits);
  if (formattedLabel) {
    document.querySelectorAll('[data-wa-number-label]').forEach((el) => {
      el.textContent = formattedLabel;
    });
  }
}

/* ==========================================================================
   2. HERO CANVAS 2.0: MALLA ARQUITECTÓNICA TENOCHTITLAN ISOMÉTRICA
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let isHeroVisible = true;
  let animTime = 0;

  const mouse = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, active: false };
  const vertices = [];
  const edges = [];

  const spacingX = 76;
  const spacingY = Math.round(spacingX * (Math.sqrt(3) / 2));

  function buildArchitecturalMesh() {
    vertices.length = 0;
    edges.length = 0;

    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;

    const cols = Math.ceil(width / spacingX) + 3;
    const rows = Math.ceil(height / spacingY) + 3;

    const grid = [];
    for (let r = -1; r < rows; r++) {
      const rowArr = [];
      const xShift = r % 2 === 0 ? 0 : spacingX * 0.5;
      for (let c = -1; c < cols; c++) {
        const ox = c * spacingX + xShift;
        const oy = r * spacingY;
        const idx = vertices.length;
        vertices.push({
          ox,
          oy,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          r,
          c,
          glow: 0,
          accentType: (r + c) % 3 === 0 ? 'crimson' : 'jade'
        });
        rowArr.push(idx);
      }
      grid.push(rowArr);
    }

    // Build isometric architectural lattice + Tenochtitlan geometric crossbars
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const curr = grid[r][c];
        // Horizontal girder
        if (c + 1 < grid[r].length) {
          edges.push([curr, grid[r][c + 1], (r + c) % 2 === 0 ? 'crimson' : 'jade']);
        }
        // Isometric diagonals to next row
        if (r + 1 < grid.length) {
          const isEven = (r - 1) % 2 === 0;
          const leftNeighborCol = isEven ? c - 1 : c;
          const rightNeighborCol = isEven ? c : c + 1;

          if (leftNeighborCol >= 0 && leftNeighborCol < grid[r + 1].length) {
            edges.push([curr, grid[r + 1][leftNeighborCol], 'jade']);
          }
          if (rightNeighborCol >= 0 && rightNeighborCol < grid[r + 1].length) {
            edges.push([curr, grid[r + 1][rightNeighborCol], 'crimson']);
          }
        }
      }
    }
  }

  buildArchitecturalMesh();
  window.addEventListener('resize', buildArchitecturalMesh);

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.targetX = e.clientX - rect.left;
    mouse.targetY = e.clientY - rect.top;
    mouse.active = (
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    );
  }, { passive: true });

  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      isHeroVisible = entry.isIntersecting;
    });
  }, { threshold: 0.05 });
  heroObserver.observe(canvas.parentElement);

  function renderMesh() {
    requestAnimationFrame(renderMesh);
    if (!isHeroVisible) return;

    animTime += 0.018;
    ctx.clearRect(0, 0, width, height);

    if (mouse.active) {
      if (mouse.x < -5000) {
        mouse.x = mouse.targetX;
        mouse.y = mouse.targetY;
      } else {
        mouse.x += (mouse.targetX - mouse.x) * 0.1;
        mouse.y += (mouse.targetY - mouse.y) * 0.1;
      }
    }

    const influenceRadius = 240;

    // 1. Update vertex tension waves & illumination
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i];
      let targetX = v.ox;
      let targetY = v.oy;
      let targetGlow = 0;

      // Subtle living architectural pulse wave
      const ambientWave = Math.sin(v.ox * 0.012 + v.oy * 0.012 - animTime) * 1.6;
      targetY += ambientWave;

      if (mouse.active) {
        const dx = v.ox - mouse.x;
        const dy = v.oy - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < influenceRadius) {
          const proximity = 1 - dist / influenceRadius;
          const waveRipple = Math.sin(dist * 0.045 - animTime * 3.2) * 5.5 * proximity;
          const pushForce = proximity * 14 + waveRipple;
          const angle = Math.atan2(dy, dx);

          targetX = v.ox + Math.cos(angle) * pushForce;
          targetY = v.oy + Math.sin(angle) * pushForce;
          targetGlow = Math.pow(proximity, 1.35);
        }
      }

      v.x += (targetX - v.x) * 0.12;
      v.y += (targetY - v.y) * 0.12;
      v.glow += (targetGlow - v.glow) * 0.14;
    }

    // 2. Draw structural isometric lattice lines
    ctx.lineWidth = 0.75;
    for (let i = 0; i < edges.length; i++) {
      const a = vertices[edges[i][0]];
      const b = vertices[edges[i][1]];
      const edgeType = edges[i][2];
      const edgeGlow = Math.max(a.glow, b.glow);

      if (edgeGlow > 0.03) {
        const alpha = 0.055 + edgeGlow * 0.42;
        ctx.strokeStyle = edgeType === 'crimson'
          ? `rgba(225, 45, 57, ${alpha.toFixed(3)})`
          : `rgba(22, 160, 133, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.75 + edgeGlow * 1.1;
      } else {
        ctx.strokeStyle = 'rgba(30, 30, 30, 0.05)';
        ctx.lineWidth = 0.65;
      }

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // 3. Draw illuminated architectural vertices & geometric crosshairs
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i];
      if (v.glow > 0.08) {
        const isCrimson = v.accentType === 'crimson';
        const rgb = isCrimson ? '225, 45, 57' : '22, 160, 133';
        const alpha = 0.25 + v.glow * 0.72;

        // Glow halo
        ctx.fillStyle = `rgba(${rgb}, ${(v.glow * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 4 + v.glow * 8, 0, Math.PI * 2);
        ctx.fill();

        // Precision diamond core
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        const r = 1.8 + v.glow * 1.8;
        ctx.beginPath();
        ctx.moveTo(v.x, v.y - r);
        ctx.lineTo(v.x + r, v.y);
        ctx.lineTo(v.x, v.y + r);
        ctx.lineTo(v.x - r, v.y);
        ctx.closePath();
        ctx.fill();

        // Architectural stepped crosshair on high-energy nodes
        if (v.glow > 0.45) {
          ctx.strokeStyle = `rgba(${rgb}, ${(v.glow * 0.65).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          const arm = 5 + v.glow * 3;
          ctx.beginPath();
          ctx.moveTo(v.x - arm, v.y);
          ctx.lineTo(v.x - 3, v.y);
          ctx.moveTo(v.x + 3, v.y);
          ctx.lineTo(v.x + arm, v.y);
          ctx.stroke();
        }
      } else if ((v.r + v.c) % 4 === 0) {
        ctx.fillStyle = 'rgba(30, 30, 30, 0.14)';
        ctx.beginPath();
        ctx.arc(v.x, v.y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  renderMesh();
}

/* ==========================================================================
   3. HEADER SCROLL & GLASSMORPHISM
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }, { passive: true });
}

/* ==========================================================================
   4. GSAP & SCROLLTRIGGER CHOREOGRAPHY
   ========================================================================== */
function initGsapScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  // Parallax on Hero elements
  gsap.to('.hero-copy', {
    scrollTrigger: {
      trigger: '.hero-section',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    },
    y: 80,
    opacity: 0.45
  });

  gsap.to('.hero-visual-card', {
    scrollTrigger: {
      trigger: '.hero-section',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    },
    y: -55
  });

  // 6.1 Filosofía Editorial: Word-by-Word Text Scrubbing
  const quoteEl = document.querySelector('blockquote.filosofia-body-quote');
  if (quoteEl) {
    const rawText = quoteEl.textContent.trim();
    const tokens = rawText.split(/\s+/);
    quoteEl.innerHTML = tokens
      .map((word) => `<span class="scrub-word">${escapeHtml(word)}</span>`)
      .join(' ');

    const wordSpans = quoteEl.querySelectorAll('.scrub-word');
    gsap.fromTo(
      wordSpans,
      { opacity: 0.25 },
      {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.filosofia-quote-card',
          start: 'top 78%',
          end: 'bottom 48%',
          scrub: 0.6
        }
      }
    );
  }

  gsap.from('.filosofia-quote-card', {
    scrollTrigger: {
      trigger: '.filosofia-section',
      start: 'top 82%',
      once: true
    },
    opacity: 0,
    x: -40,
    duration: 1.0,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  gsap.from('.pillar-item', {
    scrollTrigger: {
      trigger: '.pillars-list',
      start: 'top 82%',
      once: true
    },
    opacity: 0,
    y: 36,
    stagger: 0.16,
    duration: 0.9,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  // 6.2 Sobre MAVERED: Sticky Profile Card + Blur Stagger for 4 Numbered Point Cards
  gsap.from('.mavered-profile-card', {
    scrollTrigger: {
      trigger: '.about-mavered-section',
      start: 'top 80%',
      once: true
    },
    opacity: 0,
    x: -40,
    duration: 1.0,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  gsap.from('.mavered-point-card', {
    scrollTrigger: {
      trigger: '.mavered-points-grid',
      start: 'top 82%',
      once: true
    },
    opacity: 0,
    y: 32,
    filter: 'blur(8px)',
    stagger: 0.15,
    duration: 0.85,
    ease: 'power3.out',
    clearProps: 'filter,transform,opacity'
  });

  gsap.from('.mavered-extra-block', {
    scrollTrigger: {
      trigger: '.mavered-points-grid',
      start: 'bottom 88%',
      once: true
    },
    opacity: 0,
    y: 28,
    stagger: 0.12,
    duration: 0.8,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  // 6.3 Paquetes Plus: 3-Column Staggered Entrance + Stock-Ticker Price Odometer
  gsap.from('.plus-packages-grid .package-card', {
    scrollTrigger: {
      trigger: '.plus-packages-grid',
      start: 'top 80%',
      once: true
    },
    opacity: 0,
    y: 65,
    rotationX: 6,
    rotationZ: (i) => (i === 0 ? -1.4 : i === 2 ? 1.4 : 0),
    transformPerspective: 1000,
    stagger: 0.16,
    duration: 1.0,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  const packageAmounts = document.querySelectorAll('.plus-packages-grid .plus-amount[data-price-tier]');
  if (packageAmounts.length) {
    ScrollTrigger.create({
      trigger: '.plus-packages-grid',
      start: 'top 78%',
      once: true,
      onEnter: () => {
        packageAmounts.forEach((el, idx) => {
          const rawText = el.textContent.trim();
          const targetVal = parseInt(rawText.replace(/[^\d]/g, ''), 10);
          if (!Number.isFinite(targetVal) || targetVal <= 0) return;

          const startVal = Math.round(targetVal * 0.35);
          const tickerObj = { val: startVal };

          el._tickerTween = gsap.to(tickerObj, {
            val: targetVal,
            duration: 1.15,
            delay: idx * 0.12,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = Math.round(tickerObj.val).toLocaleString('en-US');
            },
            onComplete: () => {
              el.textContent = targetVal.toLocaleString('en-US');
            }
          });
        });
      }
    });
  }

  // 6.4 Comparativa Simple: Entrada de las 2 tarjetas + destello en Yectlin
  const benchmarkShell = document.querySelector('.benchmark-card-shell');
  const compareCards = document.querySelectorAll('.simple-compare-card');
  if (compareCards.length) {
    gsap.from(compareCards, {
      scrollTrigger: {
        trigger: '.simple-compare-grid',
        start: 'top 84%',
        once: true
      },
      opacity: 0,
      y: 28,
      stagger: 0.16,
      duration: 0.78,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      onStart: () => {
        if (benchmarkShell) benchmarkShell.classList.add('is-sweeping');
      }
    });
  }

  // Guarantees Grid
  gsap.from('.guarantee-card', {
    scrollTrigger: {
      trigger: '.guarantees-grid',
      start: 'top 84%',
      once: true
    },
    opacity: 0,
    y: 42,
    stagger: 0.14,
    duration: 0.9,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });

  // Portfolio Projects
  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '.portfolio-grid',
      start: 'top 82%',
      once: true
    },
    opacity: 0,
    y: 60,
    stagger: 0.18,
    duration: 1.0,
    ease: 'power3.out',
    clearProps: 'transform,opacity'
  });
}

/* ==========================================================================
   5. SPOTLIGHT SHADER + MICRO-TILT 3D CON INERCIA (LINEAR / VERCEL GRADE)
   ========================================================================== */
function initCardSpotlightHover() {
  const spotlightCards = document.querySelectorAll('.package-card, .project-card, .mavered-point-card, .guarantee-card');
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  const canUseGsapTilt = typeof gsap !== 'undefined' && !isTouchDevice;

  spotlightCards.forEach((card) => {
    if (card.dataset.spotlightBound) return;
    card.dataset.spotlightBound = '1';

    const has3dTilt = canUseGsapTilt && (
      card.classList.contains('plus-tier-card') || card.classList.contains('project-card')
    );

    let rotXTo = null;
    let rotYTo = null;
    let yTo = null;
    let isHovered = false;

    if (has3dTilt) {
      gsap.set(card, { transformPerspective: 1100 });
      rotXTo = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      rotYTo = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' });
      yTo = gsap.quickTo(card, 'y', { duration: 0.45, ease: 'power3.out' });
    }

    card.addEventListener('mouseenter', () => {
      isHovered = true;
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      if (has3dTilt && isHovered) {
        const normX = ((x / rect.width) - 0.5) * 2;
        const normY = ((y / rect.height) - 0.5) * 2;
        const maxDeg = 3.5;

        rotYTo(normX * maxDeg);
        rotXTo(-normY * maxDeg);
        yTo(-6);
      }
    });

    card.addEventListener('mouseleave', () => {
      isHovered = false;
      if (has3dTilt) {
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          y: 0,
          duration: 0.8,
          ease: 'elastic.out(1, 0.5)',
          overwrite: 'auto'
        });
      }
    });
  });
}

/* ==========================================================================
   6. BOTONES Y ELEMENTOS MAGNÉTICOS CON PROXIMIDAD (60PX) + PARALLAX INTERNO
   ========================================================================== */
let magneticItemsList = [];

function refreshMagneticTargets() {
  if (window.matchMedia('(pointer: coarse)').matches || typeof gsap === 'undefined') return;
  const magneticTargets = document.querySelectorAll(
    '.btn-primary, .btn-nav-cta, .btn-nav-dossier, .btn-project-hybrid-demo, .logo-glyph'
  );
  magneticItemsList = [];
  magneticTargets.forEach((el) => {
    const textEl = el.querySelector('.btn-text');
    magneticItemsList.push({
      el,
      textEl,
      active: false,
      xTo: gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' }),
      yTo: gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' }),
      textXTo: textEl ? gsap.quickTo(textEl, 'x', { duration: 0.4, ease: 'power3.out' }) : null,
      textYTo: textEl ? gsap.quickTo(textEl, 'y', { duration: 0.4, ease: 'power3.out' }) : null
    });
  });
}

function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches || typeof gsap === 'undefined') return;

  refreshMagneticTargets();

  window.addEventListener('mousemove', (e) => {
    const mx = e.clientX;
    const my = e.clientY;

    for (let i = 0; i < magneticItemsList.length; i++) {
      const item = magneticItemsList[i];
      const rect = item.el.getBoundingClientRect();

      if (rect.width === 0 || rect.height === 0) {
        if (item.active) {
          item.active = false;
          gsap.set(item.el, { x: 0, y: 0 });
          if (item.textEl) gsap.set(item.textEl, { x: 0, y: 0 });
        }
        continue;
      }

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = mx - cx;
      const dy = my - cy;
      const dist = Math.hypot(dx, dy);

      // Active if within 60px from center OR within padded button footprint for wide CTAs
      const inRadius = dist < 60;
      const inWidePill = (
        Math.abs(dx) <= rect.width / 2 + 24 &&
        Math.abs(dy) <= rect.height / 2 + 28
      );

      if (inRadius || inWidePill) {
        item.active = true;
        const pullX = Math.max(-44, Math.min(44, dx));
        const pullY = Math.max(-36, Math.min(36, dy));

        item.xTo(pullX * 0.28);
        item.yTo(pullY * 0.28);
        if (item.textXTo && item.textYTo) {
          item.textXTo(pullX * 0.15);
          item.textYTo(pullY * 0.15);
        }
      } else if (item.active) {
        item.active = false;
        gsap.to(item.el, {
          x: 0,
          y: 0,
          duration: 0.75,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto'
        });
        if (item.textEl) {
          gsap.to(item.textEl, {
            x: 0,
            y: 0,
            duration: 0.75,
            ease: 'elastic.out(1, 0.4)',
            overwrite: 'auto'
          });
        }
      }
    }
  }, { passive: true });
}

/* ==========================================================================
   7. LIVE METRICS COUNTER ANIMATION
   ========================================================================== */
function initMetricsCounter() {
  const metricElements = document.querySelectorAll('.metric-number');
  if (!metricElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !metricsCounterHasRun) {
        metricsCounterHasRun = true;
        metricElements.forEach((el) => {
          const target = parseFloat(el.getAttribute('data-target') || 0);
          const decimals = target % 1 !== 0 ? 1 : 0;
          const duration = 2200;
          const startTime = performance.now();

          function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentVal = easeProgress * target;

            el.textContent = currentVal.toFixed(decimals);

            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              el.textContent = target.toFixed(decimals);
            }
          }
          requestAnimationFrame(updateCounter);
        });
      }
    });
  }, { threshold: 0.3 });

  const metricsStrip = document.querySelector('.metrics-strip');
  if (metricsStrip) observer.observe(metricsStrip);
}

/* ==========================================================================
   8. COTIZADOR MODAL & TIER SELECTION
   ========================================================================== */
function initModalInteractions() {
  const modal = document.getElementById('quoteModal');
  const openBtns = document.querySelectorAll('[data-open-modal]');
  const closeBtns = document.querySelectorAll('[data-close-modal]');
  const serviceSelect = document.getElementById('serviceTierSelect');

  if (!modal) return;

  function openModal(tier = '') {
    modal.classList.add('is-open');
    pauseSmoothScroll();
    if (tier && serviceSelect) {
      serviceSelect.value = tier;
    }
  }

  function closeModal() {
    modal.classList.remove('is-open');
    resumeSmoothScroll();
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const selectedTier = btn.getAttribute('data-tier') || '';
      openModal(selectedTier);
    });
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Handle form submission via WhatsApp & quiet server/local lead capture
  const form = document.getElementById('projectQuoteForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const tier = document.getElementById('serviceTierSelect').value;
      const msg = document.getElementById('clientMessage').value.trim();

      submitPublicLead({
        name,
        email: '',
        tier,
        msg,
        date: new Date().toLocaleString('es-MX', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      });

      const whatsappText = encodeURIComponent(
        `¡Hola Yectlin (by MAVERED)! 👋\n\nMi nombre es *${name}*.\nEstoy interesado en el *${tier}*.\n\nDetalles del proyecto:\n"${msg}"\n\n¿Podemos revisar mi proyecto por aquí?`
      );

      // WhatsApp direct agency dispatch URL (uses YECTLIN_CONFIG)
      const baseWa = YECTLIN_CONFIG.whatsappNumber 
        ? `https://wa.me/${YECTLIN_CONFIG.whatsappNumber.replace(/[^0-9]/g, '')}`
        : 'https://wa.me/';
      const waUrl = `${baseWa}?text=${whatsappText}`;
      
      const submitBtn = form.querySelector('.modal-submit-btn');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = `<span>Enviando y guardando cotización...</span>`;

      setTimeout(() => {
        window.open(waUrl, '_blank');
        submitBtn.innerHTML = `<span>✓ ¡Registrado &amp; WhatsApp Listo!</span>`;
        setTimeout(() => {
          closeModal();
          form.reset();
          submitBtn.innerHTML = originalText;
        }, 1200);
      }, 600);
    });
  }
}

/* ==========================================================================
   9. MOBILE NAVIGATION MENU
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-nav-toggle');
  const drawer = document.querySelector('.mobile-menu-drawer');
  const links = document.querySelectorAll('.mobile-menu-links a');

  if (!toggleBtn || !drawer) return;

  function toggleMenu() {
    toggleBtn.classList.toggle('is-active');
    drawer.classList.toggle('is-open');
    if (drawer.classList.contains('is-open')) {
      pauseSmoothScroll();
    } else {
      resumeSmoothScroll();
    }
  }

  toggleBtn.addEventListener('click', toggleMenu);

  links.forEach((link) => {
    link.addEventListener('click', () => {
      toggleBtn.classList.remove('is-active');
      drawer.classList.remove('is-open');
      resumeSmoothScroll();
    });
  });
}

/* ==========================================================================
   10. LIVE MEXICO CITY CLOCK IN FOOTER
   ========================================================================== */
function initLiveClock() {
  const clockElement = document.getElementById('mexicoTimeClock');
  if (!clockElement) return;

  function updateClock() {
    try {
      const now = new Date();
      const options = {
        timeZone: 'America/Mexico_City',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      const formatter = new Intl.DateTimeFormat('es-MX', options);
      clockElement.textContent = `${formatter.format(now)} CDMX`;
    } catch (e) {
      clockElement.textContent = 'En Línea';
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ==========================================================================
   12. CASE STUDY SLIDE-OVER DRAWER CONTROLLER (DYNAMIC)
   ========================================================================== */
function initCaseStudyDrawer() {
  const drawer = document.getElementById('caseStudyDrawer');
  const closeBtn = document.getElementById('drawerCloseBtn');
  const drawerCtaBtn = document.getElementById('drawerCtaBtn');

  if (!drawer) return;

  const legacyAliasMap = {
    nexo: 'proj_nexo',
    aura: 'proj_aura',
    kratos: 'proj_kratos'
  };

  let currentTier = '';

  function resolveProjectDrawerData(projectId) {
    const normalizedId = legacyAliasMap[projectId] || projectId;
    const list = currentSiteData?.projects || [];
    const found = list.find((p) => p.id === normalizedId || p.id === projectId);
    if (!found) return null;

    const cleanUrl = found.isPrivateDemo ? '' : sanitizeSafeUrl(found.url, false);
    const d = found.drawer || {};
    return {
      category: found.categoryLabel || 'Proyecto Web',
      title: cleanUrl ? `${found.title} (${cleanUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')})` : found.title,
      url: cleanUrl,
      metric1: d.metric1 || '100/100',
      label1: d.label1 || 'Google Lighthouse',
      metric2: d.metric2 || '< 0.9s',
      label2: d.label2 || 'Velocidad de Carga',
      metric3: d.metric3 || '24/7',
      label3: d.label3 || 'Disponibilidad',
      challenge: d.challenge || found.desc || 'Desarrollar una plataforma rápida, exclusiva y orientada a conversión real sin plantillas genéricas.',
      solution: d.solution || found.desc || 'Arquitectura a medida construida por Yectlin | by MAVERED con código 100% propietario.',
      pills: Array.isArray(found.tags) && found.tags.length ? found.tags : ['Código Propietario', 'Carga Instantánea'],
      tierSelect: d.tierSelect || 'Nivel 2 - Web Completa & Catálogo'
    };
  }

  function openDrawer(projectId) {
    const data = resolveProjectDrawerData(projectId);
    if (!data) return;

    currentTier = data.tierSelect;
    const catEl = document.getElementById('drawerCategory');
    const titleEl = document.getElementById('drawerTitle');
    const m1 = document.getElementById('drawerMetric1');
    const l1 = document.getElementById('drawerLabel1');
    const m2 = document.getElementById('drawerMetric2');
    const l2 = document.getElementById('drawerLabel2');
    const m3 = document.getElementById('drawerMetric3');
    const l3 = document.getElementById('drawerLabel3');
    const ch = document.getElementById('drawerChallenge');
    const sol = document.getElementById('drawerSolution');

    if (catEl) catEl.textContent = data.category;
    if (titleEl) titleEl.textContent = data.title;
    if (m1) m1.textContent = data.metric1;
    if (l1) l1.textContent = data.label1;
    if (m2) m2.textContent = data.metric2;
    if (l2) l2.textContent = data.label2;
    if (m3) m3.textContent = data.metric3;
    if (l3) l3.textContent = data.label3;
    if (ch) ch.textContent = data.challenge;
    if (sol) sol.textContent = data.solution;

    const pillsContainer = document.getElementById('drawerStackPills');
    if (pillsContainer) {
      pillsContainer.innerHTML = data.pills.map(p => `<span class="drawer-feature-pill">${escapeHtml(p)}</span>`).join('');
    }

    const demoBtn = document.getElementById('drawerDemoBtn');
    if (demoBtn) {
      if (data.url) {
        demoBtn.href = data.url;
        demoBtn.querySelector('span').textContent = 'Visitar Sitio en Vivo ↗';
      } else {
        const waBase = YECTLIN_CONFIG.whatsappNumber 
          ? `https://wa.me/${YECTLIN_CONFIG.whatsappNumber.replace(/[^0-9]/g, '')}`
          : 'https://wa.me/';
        const waMsg = encodeURIComponent(`¡Hola MAVERED! 👋\n\nVi el proyecto *${data.title}* en Yectlin y me gustaría conversar por chat para conocer cómo funciona una solución similar.`);
        demoBtn.href = `${waBase}?text=${waMsg}`;
        demoBtn.querySelector('span').textContent = 'Pedir Demostración Privada';
      }
    }

    drawer.classList.add('is-open');
    pauseSmoothScroll();
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    resumeSmoothScroll();
  }

  // Event delegation for dynamically rendered cards
  document.addEventListener('click', (e) => {
    const drawerTrigger = e.target.closest('[data-open-drawer]');
    if (drawerTrigger) {
      e.preventDefault();
      const id = drawerTrigger.getAttribute('data-open-drawer');
      openDrawer(id);
      return;
    }

    const urlBoxTrigger = e.target.closest('[data-open-project-url]');
    if (urlBoxTrigger && !e.target.closest('a, button')) {
      const targetUrl = sanitizeSafeUrl(urlBoxTrigger.getAttribute('data-open-project-url'), false);
      if (targetUrl) window.open(targetUrl, '_blank', 'noopener');
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  if (drawerCtaBtn) {
    drawerCtaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeDrawer();
      const quoteModal = document.getElementById('quoteModal');
      const serviceSelect = document.getElementById('serviceTierSelect');
      if (quoteModal) {
        quoteModal.classList.add('is-open');
        pauseSmoothScroll();
        if (serviceSelect && currentTier) {
          serviceSelect.value = currentTier;
        }
      }
    });
  }
}

/* ==========================================================================
   13. HERO LIVE CODE TYPEWRITER ENGINE + LIVE COMPILATION STATUS BAR
   ========================================================================== */
function initHeroCodeTypewriter() {
  const container = document.getElementById('heroCodeBody');
  const replayBtn = document.getElementById('replayTerminalBtn');
  const statusBar = document.getElementById('heroConsoleStatusBar');
  const buildTimeEl = document.getElementById('consoleBuildTime');
  const statusLabelEl = document.getElementById('consoleStatusLabel');
  if (!container) return;

  const codeLines = [
    { num: '01', html: '<span class="code-kw">const</span> <span class="code-fn">tuProyecto</span> = {' },
    { num: '02', html: '&nbsp;&nbsp;<span class="code-prop">estudio</span>: <span class="code-str">\'Yectlin\'</span>,' },
    { num: '03', html: '&nbsp;&nbsp;<span class="code-prop">creador</span>: <span class="code-str">\'MAVERED\'</span>,' },
    { num: '04', html: '&nbsp;&nbsp;<span class="code-prop">loQueRecibes</span>: [' },
    { num: '05', html: '&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-str">\'Velocidad de carga en menos de 1 segundo\'</span>,' },
    { num: '06', html: '&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-str">\'Panel de control hecho a tu operación\'</span>,' },
    { num: '07', html: '&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-str">\'Diseño exclusivo sin plantillas repetidas\'</span>,' },
    { num: '08', html: '&nbsp;&nbsp;&nbsp;&nbsp;<span class="code-str">\'Propiedad total sin rentas mensuales\'</span>' },
    { num: '09', html: '&nbsp;&nbsp;],' },
    { num: '10', html: '&nbsp;&nbsp;<span class="code-prop">resultado</span>: <span class="code-str">\'Más clientes y operaciones automatizadas\'</span>' },
    { num: '11', html: '};' },
    { num: '12', html: '<span class="code-com">// ✓ Proyecto listo para publicar en tu negocio</span>' }
  ];

  let typingTimeout = null;

  function setCompilingState(compiling) {
    if (!statusBar) return;
    if (compiling) {
      statusBar.classList.add('is-compiling');
      if (buildTimeEl) buildTimeEl.textContent = '⏳ Preparando vista...';
      if (statusLabelEl) statusLabelEl.textContent = 'Cargando';
    } else {
      statusBar.classList.remove('is-compiling');
      if (buildTimeEl) buildTimeEl.textContent = '✓ Carga < 1s';
      if (statusLabelEl) statusLabelEl.textContent = 'Listo para publicar';
    }
  }

  function runTypewriter() {
    if (typingTimeout) clearTimeout(typingTimeout);
    container.innerHTML = '';
    setCompilingState(true);

    let currentLineIndex = 0;

    function typeNextLine() {
      if (currentLineIndex < codeLines.length) {
        const item = codeLines[currentLineIndex];
        const lineEl = document.createElement('div');
        lineEl.className = 'code-line';
        lineEl.innerHTML = `<span class="line-num">${item.num}</span><span>${item.html}</span><span class="typing-cursor"></span>`;

        // Remove previous cursor
        const prevCursor = container.querySelector('.typing-cursor');
        if (prevCursor) prevCursor.remove();

        container.appendChild(lineEl);
        currentLineIndex++;
        typingTimeout = setTimeout(typeNextLine, 120);
      } else {
        setCompilingState(false);
        // Keep blinking cursor on last line
        const lastCursor = container.querySelector('.typing-cursor');
        if (!lastCursor) {
          const cursorEl = document.createElement('span');
          cursorEl.className = 'typing-cursor';
          container.lastElementChild?.appendChild(cursorEl);
        }
      }
    }

    typeNextLine();
  }

  // Trigger typewriter immediately on load
  setTimeout(runTypewriter, 120);

  if (replayBtn) {
    replayBtn.addEventListener('click', (e) => {
      e.preventDefault();
      runTypewriter();
    });
  }
}

/* ==========================================================================
   15. FAQ ACCORDION CONTROLLER
   ========================================================================== */
function initFaqAccordion() {
  const faqBtns = document.querySelectorAll('.faq-question-btn');
  faqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;

      const isOpen = item.classList.contains('is-open');

      // Close other open items
      document.querySelectorAll('.faq-item.is-open').forEach(openItem => {
        if (openItem !== item) openItem.classList.remove('is-open');
      });

      item.classList.toggle('is-open', !isOpen);
    });
  });
}

/* ==========================================================================
   16. FILTRADO DE PROYECTOS ("ÚNETE A NUESTRA FAMILIA")
   ========================================================================== */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      activePortfolioFilter = btn.getAttribute('data-filter') || 'all';
      applyActivePortfolioFilter();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
  });
}

/* ==========================================================================
   17. SINCRONIZACIÓN EN VIVO DE PRECIOS, TÍTULOS Y CONTACTO (READ-ONLY)
   ========================================================================== */
function getLiveConfig() {
  const cfg = (currentSiteData && currentSiteData.config) ? currentSiteData.config : {};
  return { ...DEFAULT_PUBLIC_CONFIG, ...cfg };
}

function applyLiveConfigToDOM(cfgInput) {
  const cfg = { ...DEFAULT_PUBLIC_CONFIG, ...(cfgInput || {}) };

  [1, 2, 3].forEach((n) => {
    const priceVal = cfg[`tier${n}Price`];
    const titleVal = cfg[`tier${n}Title`];
    const timeVal = cfg[`tier${n}Time`];

    if (priceVal) {
      document.querySelectorAll(`[data-price-tier="${n}"]`).forEach((el) => {
        if (el._tickerTween) {
          el._tickerTween.kill();
          el._tickerTween = null;
        }
        el.textContent = priceVal;
      });
    }
    if (titleVal) {
      document.querySelectorAll(`[data-tier-title="${n}"]`).forEach((el) => {
        el.textContent = titleVal;
      });
    }
    if (timeVal) {
      document.querySelectorAll(`[data-tier-time="${n}"]`).forEach((el) => {
        el.textContent = timeVal;
      });
    }
  });

  YECTLIN_CONFIG.whatsappNumber = (cfg.whatsappNumber || '5215514152961').trim();
  initContactConfig();
}

function submitPublicLead(leadPayload) {
  if (isLocalAdminServer()) {
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadPayload)
    }).catch(() => {});
    return;
  }
  try {
    const raw = localStorage.getItem('yectlin_leads');
    const leads = raw ? JSON.parse(raw) : [];
    const safeLeads = Array.isArray(leads) ? leads : [];
    safeLeads.unshift({
      id: 'lead_' + Date.now(),
      status: 'Nuevo',
      ...leadPayload
    });
    localStorage.setItem('yectlin_leads', JSON.stringify(safeLeads.slice(0, 120)));
  } catch (e) {}
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==========================================================================
   20. FEATURE 4: PÍLDORA FLOTANTE STICKY DE CONVERSIÓN ("DIRECTO CON MAVERED")
   ========================================================================== */
function initStickyConversionBar() {
  const bar = document.getElementById('stickyConversionBar');
  const dismissBtn = document.getElementById('stickyDismissBtn');
  const waLink = document.getElementById('stickyWaLink');

  if (!bar) return;

  // Sincronizar enlace directo a WhatsApp
  if (waLink) {
    const defaultMsg = encodeURIComponent('¡Hola MAVERED! 👋 Estoy revisando Yectlin y me gustaría consultar disponibilidad para cotizar mi proyecto.');
    const baseWa = YECTLIN_CONFIG.whatsappNumber 
      ? `https://wa.me/${YECTLIN_CONFIG.whatsappNumber.replace(/[^0-9]/g, '')}`
      : 'https://wa.me/';
    waLink.setAttribute('href', `${baseWa}?text=${defaultMsg}`);
  }

  // Comprobar si el usuario la cerró en esta sesión
  let isDismissed = sessionStorage.getItem('yectlin_sticky_dismissed') === 'true';

  function handleScroll() {
    if (isDismissed) return;
    if (window.scrollY > 480) {
      bar.classList.add('is-visible');
    } else {
      bar.classList.remove('is-visible');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      bar.classList.remove('is-visible');
      isDismissed = true;
      sessionStorage.setItem('yectlin_sticky_dismissed', 'true');
    });
  }
}

/* ==========================================================================
   21. FEATURE 5: DOSSIER EJECUTIVO // FICHA TÉCNICA DESCARGABLE EN PDF
   ========================================================================== */
function initExecutiveDossier() {
  const modal = document.getElementById('dossierModal');
  const backdrop = document.getElementById('dossierBackdrop');
  const closeBtn = document.getElementById('closeDossierBtn');
  const printBtn = document.getElementById('btnPrintDossier');
  const dossierWaLink = document.getElementById('dossierWaLink');

  const openTriggers = [
    document.getElementById('btnNavDossier'),
    document.getElementById('btnMobileDossier'),
    document.getElementById('btnFooterDossier'),
    document.getElementById('stickyDossierBtn')
  ];

  if (!modal) return;

  function openDossier() {
    // Cerrar menú móvil si estaba abierto
    const mobileDrawer = document.querySelector('.mobile-menu-drawer');
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      mobileDrawer.classList.remove('is-open');
      if (mobileToggle) {
        mobileToggle.classList.remove('is-active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      }
    }

    modal.classList.add('is-open');
    pauseSmoothScroll();

    // Actualizar precios en vivo desde config
    const cfg = getLiveConfig();
    const t1 = modal.querySelectorAll('[data-price-tier="1"]');
    const t2 = modal.querySelectorAll('[data-price-tier="2"]');
    const t3 = modal.querySelectorAll('[data-price-tier="3"]');
    t1.forEach(el => el.textContent = cfg.tier1Price);
    t2.forEach(el => el.textContent = cfg.tier2Price);
    t3.forEach(el => el.textContent = cfg.tier3Price);

    // Sincronizar enlace de WhatsApp dentro del documento
    if (dossierWaLink) {
      const waMsg = encodeURIComponent('¡Hola MAVERED! Acabo de revisar la Ficha Técnica / Dossier de Yectlin y me gustaría iniciar una conversación sobre mi proyecto.');
      const baseWa = YECTLIN_CONFIG.whatsappNumber 
        ? `https://wa.me/${YECTLIN_CONFIG.whatsappNumber.replace(/[^0-9]/g, '')}`
        : 'https://wa.me/';
      dossierWaLink.setAttribute('href', `${baseWa}?text=${waMsg}`);
    }
  }

  function closeDossier() {
    modal.classList.remove('is-open');
    resumeSmoothScroll();
  }

  openTriggers.forEach(btn => {
    if (btn) btn.addEventListener('click', openDossier);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDossier);
  if (backdrop) backdrop.addEventListener('click', closeDossier);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeDossier();
    }
  });

  // Disparador de Impresión / Guardar como PDF
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

