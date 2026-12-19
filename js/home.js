/* =========================================================================
   HOME — Multilingual home/*.json + {ko,en,ja}/*.md & stable-key Focus Aura
   ========================================================================= */
(function createHomeModule() {
  const selectedFocusTags = new Set(); // stores language-independent keys
  let cachedProfile = null;
  let cachedEducation = null;
  let cachedTagsMap = {};
  let cachedExpItems = [];
  let cachedActItems = [];
  let loadFlags = { profile: false, education: false, experience: false, activities: false };
  let eventsBound = false;

  function getUI() {
    return window.PortfolioUI;
  }

  function getI18n() {
    return window.PortfolioI18n;
  }

  async function fetchJson(url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`${url} (${res.status})`);
    return res.json();
  }

  function getTagLabel(tagKey) {
    const entry = cachedTagsMap[tagKey];
    if (!entry) return tagKey;
    return getI18n().pickLocalized(entry).text || tagKey;
  }

  function githubIconSvg() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
    </svg>`;
  }

  function showLoadError(targetId, pathLabel) {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.innerHTML = `<p class="data-error">${getI18n().t('common.loadErrorHtml', { path: pathLabel })}</p>`;
  }

  async function renderProfile() {
    const { $, escapeHtml, safeUrl } = getUI();
    const i18n = getI18n();
    const { parseMarkdownSafe } = window.MarkdownParser;
    const hero = $('#profileHero');
    if (!hero || !cachedProfile) return;

    const p = cachedProfile;
    const badge = i18n.pickLocalized(p.badge).text;
    const name = i18n.pickLocalized(p.name).text;

    let bioHtml = '';
    let fallbackBadge = '';
    if (p.bioFile) {
      const mdRes = await i18n.fetchLocalizedMarkdown('./home', p.bioFile);
      if (mdRes.missingAll) {
        bioHtml = parseMarkdownSafe(i18n.t('common.mdLoadError', { path: mdRes.expectedUrl })).html;
      } else {
        bioHtml = parseMarkdownSafe(mdRes.text).html;
        if (mdRes.isFallback) fallbackBadge = i18n.renderFallbackBadge(mdRes.lang);
      }
    }

    const actionsHtml = (p.actions || []).map((act) => {
      const cls = act.variant === 'primary' ? 'btn btn-primary' : 'btn';
      const extAttrs = act.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      const icon = act.icon === 'github' ? githubIconSvg() : '';
      const label = i18n.pickLocalized(act.label).text;
      return `<a class="${cls}" href="${escapeHtml(safeUrl(act.href))}"${extAttrs}>${icon}${escapeHtml(label)}</a>`;
    }).join('');

    hero.innerHTML = `
      ${badge ? `
        <div class="role-badge">
          <span class="dot" aria-hidden="true"></span>
          <span>${escapeHtml(badge)}</span>
        </div>
      ` : ''}
      <h1 class="hero-heading">
        ${escapeHtml(name)}
        ${p.handle ? `<span class="handle">· ${escapeHtml(p.handle)}</span>` : ''}
      </h1>
      ${fallbackBadge}
      <div class="hero-summary">${bioHtml}</div>
      ${actionsHtml ? `<div class="hero-actions">${actionsHtml}</div>` : ''}
    `;
  }

  function renderEducation() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const container = $('#educationContent');
    if (!container || !cachedEducation) return;

    const schoolsHtml = (cachedEducation.schools || []).map((item) => {
      const school = i18n.pickLocalized(item.school).text;
      const major = i18n.pickLocalized(item.major).text;
      const date = i18n.pickLocalized(item.date).text;
      return `
        <div class="edu-item">
          <span class="edu-school">${escapeHtml(school)}</span>
          <span class="edu-major">${escapeHtml(major)}</span>
          ${date ? `<span class="edu-date">${escapeHtml(date)}</span>` : ''}
        </div>
      `;
    }).join('');

    const certsPicked = i18n.pickLocalizedArray(cachedEducation.certifications);
    const certsTitle = i18n.pickLocalized(cachedEducation.certificationsTitle).text;
    const certsHtml = certsPicked.items.length ? `
      <div class="sidebar-divider"></div>
      <p class="cert-subtitle">${escapeHtml(certsTitle)}</p>
      <ul class="cert-list">
        ${certsPicked.items.map((c) => `<li>${escapeHtml(i18n.pickLocalized(c).text)}</li>`).join('')}
      </ul>
    ` : '';

    container.innerHTML = `<div class="edu-list">${schoolsHtml}</div>${certsHtml}`;
  }

  async function fetchLocalizedListMarkdowns(baseDir, items) {
    const i18n = getI18n();
    const entries = await Promise.all(
      items.map(async (item) => {
        if (!item.file) return ['', null];
        const res = await i18n.fetchLocalizedMarkdown(baseDir, item.file);
        return [item.file, res];
      })
    );
    return new Map(entries);
  }

  async function renderExperience() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const { parseMarkdownSafe, bindCodeCopyButtons } = window.MarkdownParser;
    const container = $('#experienceTimeline');
    if (!container) return;

    if (!cachedExpItems.length) {
      container.innerHTML = `<p class="data-loading">${i18n.t('home.expEmptyHtml')}</p>`;
      return;
    }

    const mdMap = await fetchLocalizedListMarkdowns('./home/experience', cachedExpItems);

    container.innerHTML = cachedExpItems.map((item, idx) => {
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const org = i18n.pickLocalized(item.org).text;
      const role = i18n.pickLocalized(item.role).text;
      const date = i18n.pickLocalized(item.date).text;

      let bodyHtml = '';
      let fallbackBadge = '';
      if (item.file) {
        const mdRes = mdMap.get(item.file);
        if (mdRes && !mdRes.missingAll) {
          bodyHtml = parseMarkdownSafe(mdRes.text).html;
          if (mdRes.isFallback) fallbackBadge = i18n.renderFallbackBadge(mdRes.lang);
        } else {
          bodyHtml = parseMarkdownSafe(i18n.t('common.mdLoadError', { path: mdRes?.expectedUrl || item.file })).html;
        }
      } else if (item.overview) {
        bodyHtml = parseMarkdownSafe(i18n.pickLocalized(item.overview).text).html;
      }

      return `
        <article class="timeline-item" data-aura-group="exp" data-tags="${escapeHtml(tags.join('|'))}" data-idx="${idx}">
          <div class="tl-head">
            <h3 class="tl-org">${escapeHtml(org)}</h3>
            <span class="tl-role">${escapeHtml(role)}</span>
          </div>
          <div class="tl-date">${escapeHtml(date)}</div>
          ${fallbackBadge}
          ${bodyHtml ? `<div class="home-md">${bodyHtml}</div>` : ''}
          ${tags.length ? `
            <div class="tag-row">
              ${tags.map((tKey) => `<button type="button" class="item-tag" data-focus-tag="${escapeHtml(tKey)}">${escapeHtml(getTagLabel(tKey))}</button>`).join('')}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    bindCodeCopyButtons(container);
  }

  async function renderActivities() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const { parseMarkdownSafe, bindCodeCopyButtons } = window.MarkdownParser;
    const container = $('#activitiesList');
    if (!container) return;

    if (!cachedActItems.length) {
      container.innerHTML = `<p class="data-loading">${i18n.t('home.actEmptyHtml')}</p>`;
      return;
    }

    const mdMap = await fetchLocalizedListMarkdowns('./home/activities', cachedActItems);

    container.innerHTML = cachedActItems.map((item, idx) => {
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const title = i18n.pickLocalized(item.title).text;
      const meta = i18n.pickLocalized(item.meta).text;

      let bodyHtml = '';
      let fallbackBadge = '';
      if (item.file) {
        const mdRes = mdMap.get(item.file);
        if (mdRes && !mdRes.missingAll) {
          bodyHtml = parseMarkdownSafe(mdRes.text).html;
          if (mdRes.isFallback) fallbackBadge = i18n.renderFallbackBadge(mdRes.lang);
        } else {
          bodyHtml = parseMarkdownSafe(i18n.t('common.mdLoadError', { path: mdRes?.expectedUrl || item.file })).html;
        }
      } else if (item.desc) {
        bodyHtml = parseMarkdownSafe(i18n.pickLocalized(item.desc).text).html;
      }

      return `
        <article class="activity-item" data-aura-group="act" data-tags="${escapeHtml(tags.join('|'))}" data-idx="${idx}">
          <div class="act-head">
            <h3 class="act-title">${escapeHtml(title)}</h3>
            <span class="act-meta">${escapeHtml(meta)}</span>
          </div>
          ${fallbackBadge}
          ${bodyHtml ? `<div class="home-md">${bodyHtml}</div>` : ''}
          ${tags.length ? `
            <div class="tag-row">
              ${tags.map((tKey) => `<button type="button" class="item-tag" data-focus-tag="${escapeHtml(tKey)}">${escapeHtml(getTagLabel(tKey))}</button>`).join('')}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    bindCodeCopyButtons(container);
  }

  function extractFocusTags() {
    const seen = new Set();
    const keys = [];
    for (const item of [...cachedExpItems, ...cachedActItems]) {
      for (const raw of (item.tags || [])) {
        const key = String(raw || '').trim();
        if (key && !seen.has(key)) {
          seen.add(key);
          keys.push(key);
        }
      }
    }
    return keys;
  }

  function renderFocusTags() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const container = $('#focusTagsContainer');
    if (!container) return;

    const tagKeys = extractFocusTags();
    if (!tagKeys.length) {
      container.innerHTML = `<span class="focus-hint" style="margin:0;">${i18n.t('home.focusEmptyHtml')}</span>`;
      return;
    }

    container.innerHTML = tagKeys.map((key) => `
      <button type="button" class="focus-btn" data-focus-tag="${escapeHtml(key)}" aria-pressed="false">${escapeHtml(getTagLabel(key))}</button>
    `).join('');
  }

  function applyFocusAura() {
    const { $, $$ } = getUI();
    const i18n = getI18n();
    const hasSelection = selectedFocusTags.size > 0;

    $$('#focusTagsContainer .focus-btn').forEach((btn) => {
      const active = selectedFocusTags.has(btn.dataset.focusTag);
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    let expMatches = 0;
    let actMatches = 0;

    $$('[data-aura-group]').forEach((card) => {
      const cardTags = card.dataset.tags.split('|').filter(Boolean);
      const matched = hasSelection && cardTags.some((t) => selectedFocusTags.has(t));

      card.classList.toggle('is-aura-highlighted', matched);
      card.classList.toggle('is-aura-dimmed', hasSelection && !matched);

      if (matched) {
        if (card.dataset.auraGroup === 'exp') expMatches += 1;
        else actMatches += 1;
      }

      $$('.item-tag', card).forEach((chip) => {
        chip.classList.toggle('is-matched', selectedFocusTags.has(chip.dataset.focusTag));
      });
    });

    const status = $('#focusStatus');
    if (!hasSelection) {
      status.hidden = true;
    } else {
      const label = Array.from(selectedFocusTags).map(getTagLabel).join(', ');
      $('#focusStatusText').textContent = i18n.t('home.focusStatus', {
        tags: label,
        exp: expMatches,
        act: actMatches
      });
      status.hidden = false;
    }
  }

  async function renderAll() {
    if (loadFlags.profile) {
      await renderProfile();
    } else {
      showLoadError('profileHero', 'home/profile.json');
    }

    if (loadFlags.education) {
      renderEducation();
    } else {
      showLoadError('educationContent', 'home/education.json');
    }

    await Promise.all([
      loadFlags.experience ? renderExperience() : showLoadError('experienceTimeline', 'home/experience.json'),
      loadFlags.activities ? renderActivities() : showLoadError('activitiesList', 'home/activities.json')
    ]);

    renderFocusTags();
    applyFocusAura();
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;
    const { $ } = getUI();

    $('#view-home').addEventListener('click', (e) => {
      const tagBtn = e.target.closest('[data-focus-tag]');
      if (!tagBtn) return;
      const key = tagBtn.dataset.focusTag;
      if (selectedFocusTags.has(key)) {
        selectedFocusTags.delete(key);
      } else {
        selectedFocusTags.add(key);
      }
      applyFocusAura();
    });

    $('#focusResetBtn').addEventListener('click', () => {
      selectedFocusTags.clear();
      applyFocusAura();
    });
  }

  async function initHome() {
    bindEvents();

    const [profileRes, eduRes, tagsRes, expRes, actRes] = await Promise.allSettled([
      fetchJson('./home/profile.json'),
      fetchJson('./home/education.json'),
      fetchJson('./home/tags.json'),
      fetchJson('./home/experience.json'),
      fetchJson('./home/activities.json')
    ]);

    if (profileRes.status === 'fulfilled') {
      cachedProfile = profileRes.value;
      loadFlags.profile = true;
    }
    if (eduRes.status === 'fulfilled') {
      cachedEducation = eduRes.value;
      loadFlags.education = true;
    }
    if (tagsRes.status === 'fulfilled' && tagsRes.value && typeof tagsRes.value === 'object') {
      cachedTagsMap = tagsRes.value;
    }
    if (expRes.status === 'fulfilled' && Array.isArray(expRes.value)) {
      cachedExpItems = expRes.value;
      loadFlags.experience = true;
    }
    if (actRes.status === 'fulfilled' && Array.isArray(actRes.value)) {
      cachedActItems = actRes.value;
      loadFlags.activities = true;
    }

    await renderAll();
    getI18n().onChange(() => renderAll());
  }

  window.PortfolioHome = { initHome };
})();
