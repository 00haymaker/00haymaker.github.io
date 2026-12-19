/* =========================================================================
   APP — Shared UI helpers, Modals, Scroll Reveal, Hash Router & Bootstrap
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

function safeUrl(rawUrl) {
  const str = String(rawUrl ?? '').trim();
  if (!str) return '#';
  if (/^(https?:\/\/|mailto:|\.?\/|#)/i.test(str)) return str;
  return '#';
}

let toastTimer = null;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2200);
}

function copyText(text, okMsg) {
  const resolvedMsg = okMsg || window.PortfolioI18n?.t('toast.copied') || 'Copied';
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(resolvedMsg)).catch(() => fallbackCopy(text, resolvedMsg));
  } else {
    fallbackCopy(text, resolvedMsg);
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
    showToast(window.PortfolioI18n?.t('toast.copyFailed') || 'Copy failed');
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

window.PortfolioUI = { $, $$, escapeHtml, safeUrl, showToast, copyText, openModal, closeModal };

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

  $$('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${tab}`);
  });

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
document.addEventListener('DOMContentLoaded', async () => {
  window.initStarfield?.();
  initModalsAndChrome();
  initScrollReveal();

  await window.PortfolioI18n?.init();
  await Promise.all([
    window.PortfolioHome?.initHome(),
    window.PortfolioProjects?.initProjects(),
    window.PortfolioBlog?.initBlog(handleRoute)
  ]);

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
});
