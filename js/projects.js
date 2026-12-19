/* =========================================================================
   PROJECTS — projects/projects.json loader & multilingual .md detail modal
   ========================================================================= */
(function createProjectsModule() {
  const ALL_KEY = '__all__';
  let projectsData = [];
  let activeCatKey = ALL_KEY;
  let projectQuery = '';
  let currentModalId = null;
  let loadFailed = false;

  function getUI() {
    return window.PortfolioUI;
  }

  function getI18n() {
    return window.PortfolioI18n;
  }

  function getCategoryKey(p) {
    if (p.categoryKey) return String(p.categoryKey);
    if (p.category && typeof p.category === 'object') {
      return String(p.category.ko || p.category.en || p.category.ja || 'other');
    }
    return String(p.category || 'other');
  }

  function getCategoryLabelMap() {
    const i18n = getI18n();
    const map = new Map();
    for (const p of projectsData) {
      const key = getCategoryKey(p);
      if (!map.has(key)) {
        map.set(key, i18n.pickLocalized(p.category).text || key);
      }
    }
    return map;
  }

  function renderFilters() {
    const { $, $$, escapeHtml } = getUI();
    const i18n = getI18n();
    const container = $('#projectFilters');
    if (loadFailed) {
      container.innerHTML = '';
      return;
    }

    const catMap = getCategoryLabelMap();
    const entries = [[ALL_KEY, i18n.t('common.all')], ...Array.from(catMap.entries())];

    container.innerHTML = entries.map(([key, label]) => `
      <button type="button" class="pill-btn ${key === activeCatKey ? 'is-active' : ''}" data-proj-cat-key="${escapeHtml(key)}">${escapeHtml(label)}</button>
    `).join('');

    container.onclick = (e) => {
      const btn = e.target.closest('[data-proj-cat-key]');
      if (!btn) return;
      activeCatKey = btn.dataset.projCatKey;
      $$('#projectFilters .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderProjects();
    };
  }

  function renderProjects() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const grid = $('#projectsGrid');

    if (loadFailed) {
      grid.innerHTML = `
        <div class="glass-card empty-state" style="grid-column:1/-1;">
          <p class="data-error">${i18n.t('projects.loadErrorHtml')}</p>
        </div>
      `;
      return;
    }

    const filtered = projectsData.filter((p) => {
      const catKey = getCategoryKey(p);
      const catOk = activeCatKey === ALL_KEY || catKey === activeCatKey;
      const title = i18n.pickLocalized(p.title).text;
      const summary = i18n.pickLocalized(p.summary).text;
      const catLabel = i18n.pickLocalized(p.category).text;
      const hay = `${title} ${summary} ${(p.stack || []).join(' ')} ${catLabel}`.toLowerCase();
      return catOk && (!projectQuery || hay.includes(projectQuery));
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="glass-card empty-state" style="grid-column:1/-1;">${escapeHtml(i18n.t('projects.empty'))}</div>`;
      return;
    }

    grid.innerHTML = filtered.map((p) => {
      const title = i18n.pickLocalized(p.title).text;
      const summary = i18n.pickLocalized(p.summary).text;
      const cat = i18n.pickLocalized(p.category).text;
      const status = i18n.pickLocalized(p.status).text;
      return `
        <article class="glass-card project-card" data-proj-id="${escapeHtml(p.id)}" tabindex="0" role="button" aria-label="${escapeHtml(i18n.t('projects.detailAria', { title }))}">
          <div class="proj-meta">
            <span class="proj-cat">${escapeHtml(cat)}</span>
            <span class="status-badge">${escapeHtml(status)}</span>
          </div>
          <h3 class="proj-title">${escapeHtml(title)}</h3>
          <p class="proj-summary">${escapeHtml(summary)}</p>
          <div class="proj-footer">
            <div class="tag-row">
              ${(p.stack || []).map((s) => `<span class="item-tag">${escapeHtml(s)}</span>`).join('')}
            </div>
            <span class="proj-detail-hint">${escapeHtml(i18n.t('projects.detailHint'))}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  async function openProjectDetail(id) {
    const { $, escapeHtml, safeUrl, openModal } = getUI();
    const i18n = getI18n();
    const { parseMarkdownSafe, bindCodeCopyButtons } = window.MarkdownParser;
    const p = projectsData.find((item) => item.id === id);
    if (!p) return;

    currentModalId = id;
    const cat = i18n.pickLocalized(p.category).text;
    const status = i18n.pickLocalized(p.status).text;
    const title = i18n.pickLocalized(p.title).text;

    $('#projModalCat').textContent = `${cat} · ${status}`;
    $('#projModalTitle').textContent = title;
    $('#projModalStack').innerHTML = (p.stack || []).map((s) => `<span class="item-tag is-matched">${escapeHtml(s)}</span>`).join('');
    $('#projModalRepoLink').href = safeUrl(p.repoUrl || 'https://github.com/00haymaker');

    const fallbackEl = $('#projModalFallbackNotice');
    const bodyEl = $('#projModalBody');
    fallbackEl.innerHTML = '';
    bodyEl.innerHTML = `<p class="data-loading">${escapeHtml(i18n.t('projects.loadingDetail'))}</p>`;
    openModal('projectModal');

    let mdHtml = '';
    if (p.file) {
      const mdRes = await i18n.fetchLocalizedMarkdown('./projects', p.file);
      if (currentModalId !== id) return;
      if (mdRes.missingAll) {
        mdHtml = parseMarkdownSafe(i18n.t('common.mdLoadError', { path: mdRes.expectedUrl })).html;
      } else {
        mdHtml = parseMarkdownSafe(mdRes.text).html;
        if (mdRes.isFallback) fallbackEl.innerHTML = i18n.renderFallbackBadge(mdRes.lang);
      }
    } else {
      mdHtml = parseMarkdownSafe(i18n.pickLocalized(p.summary).text).html;
    }

    bodyEl.innerHTML = mdHtml;
    bindCodeCopyButtons(bodyEl);
  }

  async function initProjects() {
    const { $ } = getUI();
    const i18n = getI18n();

    $('#projectSearch').addEventListener('input', (e) => {
      projectQuery = e.target.value.trim().toLowerCase();
      renderProjects();
    });

    const grid = $('#projectsGrid');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-proj-id]');
      if (!card) return;
      openProjectDetail(card.dataset.projId);
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-proj-id]');
      if (!card) return;
      e.preventDefault();
      openProjectDetail(card.dataset.projId);
    });

    try {
      const res = await fetch('./projects/projects.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('invalid json');
      projectsData = data;
      loadFailed = false;
    } catch {
      loadFailed = true;
    }

    renderFilters();
    renderProjects();

    i18n.onChange(async () => {
      renderFilters();
      renderProjects();
      const modal = document.getElementById('projectModal');
      if (modal?.classList.contains('is-open') && currentModalId) {
        await openProjectDetail(currentModalId);
      }
    });
  }

  window.PortfolioProjects = { initProjects };
})();
