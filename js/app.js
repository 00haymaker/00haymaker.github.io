/* =========================================================================
   UI HELPERS, HOME, PROJECTS, HASH ROUTER & BOOTSTRAP
   ========================================================================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2200);
}

function copyText(text, okMsg = '복사되었습니다') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
  } else {
    fallbackCopy(text, okMsg);
  }
}

function fallbackCopy(text, okMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(okMsg);
  } catch {
    showToast('복사에 실패했습니다');
  }
  document.body.removeChild(ta);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('is-open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('is-open');
}

window.PortfolioUI = { $, $$, escapeHtml, showToast, copyText, openModal, closeModal };

function initModalsAndChrome() {
  document.addEventListener('click', (e) => {
    const closeTarget = e.target.closest('[data-close-modal]');
    if (closeTarget) {
      closeModal(closeTarget.dataset.closeModal);
      return;
    }
    if (e.target.classList.contains('modal-backdrop')) {
      e.target.classList.remove('is-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $$('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
      setMobileMenu(false);
    }
  });

  const backBtn = $('#back-to-top');
  backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    backBtn.classList.toggle('is-visible', y > 320);
    window.PortfolioBlog?.updateReadingProgress();
  }, { passive: true });

  $('#menuToggle').addEventListener('click', () => {
    const isOpen = $('#mobileNav').classList.contains('is-open');
    setMobileMenu(!isOpen);
  });

  $('#uploadGuideBtn').addEventListener('click', () => openModal('uploadGuideModal'));
}

function setMobileMenu(open) {
  $('#mobileNav').classList.toggle('is-open', open);
  $('#menuToggle').setAttribute('aria-expanded', String(open));
}

function initScrollReveal() {
  const targets = $$('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  targets.forEach((el) => io.observe(el));
}

/* =========================================================================
   HOME — TIMELINE, ACTIVITIES & FOCUS AURA
   ========================================================================= */
const selectedFocusTags = new Set();

function renderHomeContent() {
  const { EXPERIENCE_DATA, ACTIVITIES_DATA, FOCUS_TAGS } = window.PORTFOLIO_DATA;

  // Experience Timeline
  $('#experienceTimeline').innerHTML = EXPERIENCE_DATA.map((item, idx) => `
    <article class="timeline-item" data-aura-group="exp" data-tags="${escapeHtml(item.tags.join('|'))}" data-idx="${idx}">
      <div class="tl-head">
        <h3 class="tl-org">${escapeHtml(item.org)}</h3>
        <span class="tl-role">${escapeHtml(item.role)}</span>
      </div>
      <div class="tl-date">${escapeHtml(item.date)}</div>
      <p class="tl-overview">${escapeHtml(item.overview)}</p>
      ${item.bullets.length ? `
        <span class="tl-sublabel"><span class="code-mark">&lt;/&gt;</span> ${escapeHtml(item.sublabel)}</span>
        <ul class="tl-bullets">
          ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      ` : ''}
      <div class="tag-row">
        ${item.tags.map((t) => `<button type="button" class="item-tag" data-focus-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
      </div>
    </article>
  `).join('');

  // External Activities & Training
  $('#activitiesList').innerHTML = ACTIVITIES_DATA.map((item, idx) => `
    <article class="activity-item" data-aura-group="act" data-tags="${escapeHtml(item.tags.join('|'))}" data-idx="${idx}">
      <div class="act-head">
        <h3 class="act-title">${escapeHtml(item.title)}</h3>
        <span class="act-meta">${escapeHtml(item.meta)}</span>
      </div>
      <p class="act-desc">${escapeHtml(item.desc)}</p>
      <div class="tag-row">
        ${item.tags.map((t) => `<button type="button" class="item-tag" data-focus-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
      </div>
    </article>
  `).join('');

  // Focus Area Buttons
  $('#focusTagsContainer').innerHTML = FOCUS_TAGS.map((tag) => `
    <button type="button" class="focus-btn" data-focus-tag="${escapeHtml(tag)}" aria-pressed="false">${escapeHtml(tag)}</button>
  `).join('');

  // Event Delegation for toggling any Focus tag (sidebar or card chips)
  $('#view-home').addEventListener('click', (e) => {
    const tagBtn = e.target.closest('[data-focus-tag]');
    if (!tagBtn) return;
    const tag = tagBtn.dataset.focusTag;
    if (selectedFocusTags.has(tag)) {
      selectedFocusTags.delete(tag);
    } else {
      selectedFocusTags.add(tag);
    }
    applyFocusAura();
  });

  $('#focusResetBtn').addEventListener('click', () => {
    selectedFocusTags.clear();
    applyFocusAura();
  });
}

function applyFocusAura() {
  const hasSelection = selectedFocusTags.size > 0;

  // Sync sidebar buttons
  $$('#focusTagsContainer .focus-btn').forEach((btn) => {
    const active = selectedFocusTags.has(btn.dataset.focusTag);
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  let expMatches = 0;
  let actMatches = 0;

  // Highlight or dim timeline & activity cards
  $$('[data-aura-group]').forEach((card) => {
    const cardTags = card.dataset.tags.split('|').filter(Boolean);
    const matched = hasSelection && cardTags.some((t) => selectedFocusTags.has(t));

    card.classList.toggle('is-aura-highlighted', matched);
    card.classList.toggle('is-aura-dimmed', hasSelection && !matched);

    if (matched) {
      if (card.dataset.auraGroup === 'exp') expMatches += 1;
      else actMatches += 1;
    }

    // Glow matching inline chips inside the card
    $$('.item-tag', card).forEach((chip) => {
      chip.classList.toggle('is-matched', selectedFocusTags.has(chip.dataset.focusTag));
    });
  });

  // Live status indicator
  const status = $('#focusStatus');
  if (!hasSelection) {
    status.hidden = true;
  } else {
    const label = Array.from(selectedFocusTags).join(', ');
    $('#focusStatusText').textContent = `선택됨: ${label} · 강조됨: 경력 ${expMatches} · 활동 ${actMatches}`;
    status.hidden = false;
  }
}

/* =========================================================================
   PROJECTS TAB
   ========================================================================= */
let activeProjectCat = '전체';
let projectQuery = '';

function initProjects() {
  const { PROJECT_CATEGORIES } = window.PORTFOLIO_DATA;

  $('#projectFilters').innerHTML = PROJECT_CATEGORIES.map((cat) => `
    <button type="button" class="pill-btn ${cat === activeProjectCat ? 'is-active' : ''}" data-proj-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
  `).join('');

  $('#projectFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-proj-cat]');
    if (!btn) return;
    activeProjectCat = btn.dataset.projCat;
    $$('#projectFilters .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderProjects();
  });

  $('#projectSearch').addEventListener('input', (e) => {
    projectQuery = e.target.value.trim().toLowerCase();
    renderProjects();
  });

  $('#projectsGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-proj-id]');
    if (!card) return;
    openProjectDetail(card.dataset.projId);
  });

  renderProjects();
}

function renderProjects() {
  const { PROJECTS_DATA } = window.PORTFOLIO_DATA;
  const filtered = PROJECTS_DATA.filter((p) => {
    const catOk = activeProjectCat === '전체' || p.category === activeProjectCat;
    const text = `${p.title} ${p.summary} ${p.stack.join(' ')} ${p.category}`.toLowerCase();
    return catOk && (!projectQuery || text.includes(projectQuery));
  });

  const grid = $('#projectsGrid');
  if (!filtered.length) {
    grid.innerHTML = `<div class="glass-card empty-state" style="grid-column:1/-1;">조건에 맞는 프로젝트가 없습니다.</div>`;
    return;
  }

  grid.innerHTML = filtered.map((p) => `
    <article class="glass-card project-card" data-proj-id="${escapeHtml(p.id)}" tabindex="0" role="button" aria-label="${escapeHtml(p.title)} 상세 보기">
      <div class="proj-meta">
        <span class="proj-cat">${escapeHtml(p.category)}</span>
        <span class="status-badge">${escapeHtml(p.status)}</span>
      </div>
      <h3 class="proj-title">${escapeHtml(p.title)}</h3>
      <p class="proj-summary">${escapeHtml(p.summary)}</p>
      <div class="proj-footer">
        <div class="tag-row">
          ${p.stack.map((s) => `<span class="item-tag">${escapeHtml(s)}</span>`).join('')}
        </div>
        <span class="proj-detail-hint">상세 →</span>
      </div>
    </article>
  `).join('');
}

function openProjectDetail(id) {
  const { PROJECTS_DATA } = window.PORTFOLIO_DATA;
  const p = PROJECTS_DATA.find((item) => item.id === id);
  if (!p) return;
  $('#projModalCat').textContent = `${p.category} · ${p.status}`;
  $('#projModalTitle').textContent = p.title;
  $('#projModalDesc').textContent = p.detail;
  $('#projModalBullets').innerHTML = p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');
  $('#projModalStack').innerHTML = p.stack.map((s) => `<span class="item-tag is-matched">${escapeHtml(s)}</span>`).join('');
  openModal('projectModal');
}

/* =========================================================================
   HASH ROUTER — Static GitHub Pages safe navigation
   ========================================================================= */
function handleRoute() {
  const rawHash = window.location.hash || '#home';
  setMobileMenu(false);

  let tab = 'home';
  let blogSlug = null;

  if (rawHash.startsWith('#projects')) {
    tab = 'projects';
  } else if (rawHash.startsWith('#blog/')) {
    tab = 'blog';
    blogSlug = decodeURIComponent(rawHash.slice('#blog/'.length));
  } else if (rawHash.startsWith('#blog')) {
    tab = 'blog';
  }

  // Update view panels
  $$('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${tab}`);
  });

  // Update desktop & mobile nav highlights
  $$('[data-nav]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.nav === tab);
  });

  if (tab === 'blog') {
    if (blogSlug) {
      window.PortfolioBlog?.openPostBySlug(blogSlug);
    } else {
      window.PortfolioBlog?.showBlogList();
    }
  } else {
    $('#reading-progress').classList.remove('is-visible');
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* =========================================================================
   BOOTSTRAP
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  window.initStarfield?.();
  initModalsAndChrome();
  renderHomeContent();
  initProjects();
  window.PortfolioBlog?.initBlog(handleRoute);
  initScrollReveal();

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
});
