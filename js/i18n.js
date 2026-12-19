/* =========================================================================
   I18N — Multi-language manager (KO / EN / JA), URL & localStorage sync,
          dynamic Noto Sans JP loader, localized JSON & .md fallback loader
   ========================================================================= */
(function createI18nModule() {
  const SUPPORTED_LANGS = ['ko', 'en', 'ja'];
  const DEFAULT_LANG = 'ko';
  const STORAGE_KEY = 'portfolio_lang';
  const JA_FONT_ID = 'font-noto-sans-jp';
  const JA_FONT_HREF = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap';

  let currentLang = DEFAULT_LANG;
  const dictCache = new Map();
  const mdUrlCache = new Map(); // url -> string | null (null means 404/failed)
  const listeners = new Set();

  function isValidLang(code) {
    return SUPPORTED_LANGS.includes(String(code || '').toLowerCase());
  }

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (isValidLang(urlLang)) return urlLang;
    } catch {
      // ignore
    }
    try {
      const saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      if (isValidLang(saved)) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_LANG;
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }

  function syncUrlLang(lang) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore on restricted protocols
    }
  }

  function ensureJaFont(lang) {
    if (lang !== 'ja') return;
    if (document.getElementById(JA_FONT_ID)) return;
    const link = document.createElement('link');
    link.id = JA_FONT_ID;
    link.rel = 'stylesheet';
    link.href = JA_FONT_HREF;
    document.head.appendChild(link);
  }

  async function loadDict(lang) {
    if (dictCache.has(lang)) return dictCache.get(lang);
    try {
      const res = await fetch(`./i18n/${lang}.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      dictCache.set(lang, json);
      return json;
    } catch {
      if (lang !== DEFAULT_LANG) return loadDict(DEFAULT_LANG);
      return {};
    }
  }

  function getByPath(obj, path) {
    return String(path || '')
      .split('.')
      .reduce((acc, part) => (acc && Object.prototype.hasOwnProperty.call(acc, part) ? acc[part] : undefined), obj);
  }

  function interpolate(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );
  }

  function t(key, vars = {}) {
    const active = dictCache.get(currentLang) || {};
    const fallback = dictCache.get(DEFAULT_LANG) || {};
    let val = getByPath(active, key);
    if (val === undefined) val = getByPath(fallback, key);
    if (val === undefined) return key;
    return interpolate(val, vars);
  }

  function getLangName(langCode) {
    return t(`langName.${langCode}`);
  }

  function getFallbackOrder(preferred = currentLang) {
    return [preferred, ...SUPPORTED_LANGS.filter((l) => l !== preferred)];
  }

  function pickLocalized(value, preferred = currentLang) {
    if (value === null || value === undefined) {
      return { text: '', resolvedLang: preferred, isFallback: false };
    }
    if (typeof value === 'string') {
      return { text: value, resolvedLang: preferred, isFallback: false };
    }
    if (typeof value === 'object' && !Array.isArray(value)) {
      for (const code of getFallbackOrder(preferred)) {
        const candidate = value[code];
        if (typeof candidate === 'string' && candidate.trim() !== '') {
          return { text: candidate, resolvedLang: code, isFallback: code !== preferred };
        }
      }
      return { text: '', resolvedLang: preferred, isFallback: false };
    }
    return { text: String(value), resolvedLang: preferred, isFallback: false };
  }

  function pickLocalizedArray(value, preferred = currentLang) {
    if (Array.isArray(value)) {
      return { items: value, resolvedLang: preferred, isFallback: false };
    }
    if (value && typeof value === 'object') {
      for (const code of getFallbackOrder(preferred)) {
        const candidate = value[code];
        if (Array.isArray(candidate) && candidate.length > 0) {
          return { items: candidate, resolvedLang: code, isFallback: code !== preferred };
        }
      }
      return { items: [], resolvedLang: preferred, isFallback: false };
    }
    return { items: [], resolvedLang: preferred, isFallback: false };
  }

  async function fetchCachedText(url) {
    if (mdUrlCache.has(url)) return mdUrlCache.get(url);
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        mdUrlCache.set(url, null);
        return null;
      }
      const text = await res.text();
      mdUrlCache.set(url, text);
      return text;
    } catch {
      mdUrlCache.set(url, null);
      return null;
    }
  }

  async function fetchLocalizedMarkdown(baseDir, rawFile, preferred = currentLang) {
    const cleaned = String(rawFile || '').trim().replace(/^\.\//, '');
    if (!cleaned) {
      return { text: '', lang: preferred, isFallback: false, missingAll: true, expectedUrl: '' };
    }

    const dir = String(baseDir || '').replace(/\/$/, '');
    const order = getFallbackOrder(preferred);
    const expectedUrl = `${dir}/${preferred}/${cleaned}`;

    for (const code of order) {
      const url = `${dir}/${code}/${cleaned}`;
      const content = await fetchCachedText(url);
      if (content !== null) {
        return {
          text: content,
          lang: code,
          isFallback: code !== preferred,
          missingAll: false,
          url,
          expectedUrl
        };
      }
    }

    return { text: '', lang: preferred, isFallback: false, missingAll: true, url: expectedUrl, expectedUrl };
  }

  function renderFallbackBadge(sourceLang) {
    const esc = window.PortfolioUI?.escapeHtml || ((s) => String(s));
    const msg = t('common.fallbackNotice', { lang: getLangName(sourceLang) });
    return `<div class="lang-fallback-badge">${esc(msg)}</div>`;
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    const titleText = t('meta.title');
    if (titleText && titleText !== 'meta.title') document.title = titleText;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      const descText = t('meta.description');
      if (descText && descText !== 'meta.description') metaDesc.setAttribute('content', descText);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.dataset.langBtn === currentLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function bindSwitcher() {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.langBtn);
      });
    });
  }

  async function setLang(nextLang) {
    const code = String(nextLang || '').toLowerCase();
    if (!isValidLang(code) || code === currentLang) return;

    currentLang = code;
    saveLang(currentLang);
    syncUrlLang(currentLang);
    ensureJaFont(currentLang);
    await loadDict(currentLang);
    applyStaticTranslations();

    for (const fn of listeners) {
      try {
        await fn(currentLang);
      } catch (err) {
        console.error('i18n listener error:', err);
      }
    }
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
  }

  async function init() {
    currentLang = detectInitialLang();
    saveLang(currentLang);
    syncUrlLang(currentLang);
    ensureJaFont(currentLang);

    // Preload default dict (for fallback keys) + active dict
    await loadDict(DEFAULT_LANG);
    if (currentLang !== DEFAULT_LANG) {
      await loadDict(currentLang);
    }

    applyStaticTranslations();
    bindSwitcher();
    return currentLang;
  }

  window.PortfolioI18n = {
    SUPPORTED_LANGS,
    init,
    setLang,
    getLang: () => currentLang,
    t,
    getLangName,
    pickLocalized,
    pickLocalizedArray,
    fetchLocalizedMarkdown,
    renderFallbackBadge,
    onChange,
    applyStaticTranslations
  };
})();
