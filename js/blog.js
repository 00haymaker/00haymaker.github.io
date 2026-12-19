/* =========================================================================
   BLOG — posts/posts.json & posts/{ko,en,ja}/*.md live loader
   ========================================================================= */
(function createBlogModule() {
  const ALL_KEY = '__all__';
  let blogPosts = [];
  let activeCatKey = ALL_KEY;
  let blogQuery = '';
  let isLoaded = false;
  let loadFailed = false;
  let activeSlug = null;
  let localPreviewState = null; // { title, date, text, fileName }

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
    for (const p of blogPosts) {
      const key = getCategoryKey(p);
      if (!map.has(key)) {
        map.set(key, i18n.pickLocalized(p.category).text || key);
      }
    }
    return map;
  }

  function updateModeBadge() {
    const { $ } = getUI();
    const i18n = getI18n();
    if (!isLoaded) {
      $('#blogModeText').textContent = i18n.t('blog.loading');
      return;
    }
    if (loadFailed) {
      $('#blogModeText').textContent = i18n.t('blog.loadFailedBadge');
      return;
    }
    $('#blogModeText').textContent = i18n.t('blog.connected', { count: blogPosts.length });
  }

  function renderFilters() {
    const { $, $$, escapeHtml } = getUI();
    const i18n = getI18n();
    const container = $('#blogFilters');
    if (loadFailed) {
      container.innerHTML = '';
      return;
    }

    const catMap = getCategoryLabelMap();
    const entries = [[ALL_KEY, i18n.t('common.all')], ...Array.from(catMap.entries())];

    container.innerHTML = entries.map(([key, label]) => `
      <button type="button" class="pill-btn ${key === activeCatKey ? 'is-active' : ''}" data-blog-cat-key="${escapeHtml(key)}">${escapeHtml(label)}</button>
    `).join('');

    container.onclick = (e) => {
      const btn = e.target.closest('[data-blog-cat-key]');
      if (!btn) return;
      activeCatKey = btn.dataset.blogCatKey;
      $$('#blogFilters .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderPostList();
    };
  }

  function renderPostList() {
    const { $, escapeHtml } = getUI();
    const i18n = getI18n();
    const list = $('#postsList');

    if (loadFailed) {
      list.innerHTML = `
        <div class="glass-card empty-state">
          <p class="data-error">${i18n.t('blog.loadErrorHtml')}</p>
        </div>
      `;
      return;
    }

    const filtered = blogPosts.filter((p) => {
      const catOk = activeCatKey === ALL_KEY || getCategoryKey(p) === activeCatKey;
      const title = i18n.pickLocalized(p.title).text;
      const excerpt = i18n.pickLocalized(p.excerpt).text;
      const cat = i18n.pickLocalized(p.category).text;
      const tags = i18n.pickLocalizedArray(p.tags).items;
      const hay = `${title} ${excerpt} ${tags.join(' ')} ${cat}`.toLowerCase();
      return catOk && (!blogQuery || hay.includes(blogQuery));
    });

    if (!filtered.length) {
      list.innerHTML = `<div class="glass-card empty-state">${escapeHtml(i18n.t('blog.empty'))}</div>`;
      return;
    }

    list.innerHTML = filtered.map((p) => {
      const title = i18n.pickLocalized(p.title).text;
      const excerpt = i18n.pickLocalized(p.excerpt).text;
      const cat = i18n.pickLocalized(p.category).text;
      const tags = i18n.pickLocalizedArray(p.tags).items;
      return `
        <article class="glass-card post-card" data-post-slug="${escapeHtml(p.slug)}" tabindex="0" role="button">
          <div class="post-meta-top">
            <span class="post-cat">${escapeHtml(cat)}</span>
            <span>${escapeHtml(p.date || '')}</span>
          </div>
          <h3 class="post-title">${escapeHtml(title)}</h3>
          <p class="post-excerpt">${escapeHtml(excerpt)}</p>
          <div class="tag-row" style="margin-top:4px;">
            ${tags.map((t) => `<span class="item-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
        </article>
      `;
    }).join('');
  }

  async function openPostBySlug(slug) {
    if (!isLoaded) return;
    const i18n = getI18n();
    const post = blogPosts.find((p) => p.slug === slug);
    if (!post) {
      showBlogList();
      return;
    }

    localPreviewState = null;
    activeSlug = slug;

    const mdRes = await i18n.fetchLocalizedMarkdown('./posts', post.file);
    if (activeSlug !== slug) return;

    const mdText = mdRes.missingAll
      ? `# ${i18n.t('blog.mdNotFoundTitle')}\n\n${i18n.t('blog.mdNotFoundHint', { path: mdRes.expectedUrl })}`
      : mdRes.text;

    const displayPath = mdRes.missingAll ? mdRes.expectedUrl : `posts/${mdRes.lang}/${post.file}`;
    const meta = {
      title: i18n.pickLocalized(post.title).text,
      date: post.date || '',
      category: i18n.pickLocalized(post.category).text,
      tags: i18n.pickLocalizedArray(post.tags).items,
      fileLabel: displayPath,
      fallbackLang: mdRes.isFallback ? mdRes.lang : null
    };

    showPostReader(meta, mdText);
  }

  function renderLocalPreview() {
    if (!localPreviewState) return;
    const i18n = getI18n();
    showPostReader(
      {
        title: localPreviewState.title,
        date: localPreviewState.date,
        category: i18n.t('blog.localPreviewCategory'),
        tags: ['Markdown', 'Preview'],
        fileLabel: localPreviewState.fileName,
        fallbackLang: null
      },
      localPreviewState.text
    );
  }

  function showBlogList() {
    const { $ } = getUI();
    activeSlug = null;
    localPreviewState = null;
    $('#blogReaderView').hidden = true;
    $('#blogListView').hidden = false;
    $('#reading-progress').classList.remove('is-visible');
    $('#reading-progress').style.width = '0%';
  }

  function showPostReader(meta, markdown) {
    const { $, $$, escapeHtml } = getUI();
    const i18n = getI18n();
    const { parseMarkdownSafe, bindCodeCopyButtons } = window.MarkdownParser;

    $('#blogListView').hidden = true;
    $('#blogReaderView').hidden = false;

    $('#readerMeta').innerHTML = `
      <span class="post-cat">${escapeHtml(meta.category || '')}</span>
      <span>${escapeHtml(meta.date || '')}</span>
      <span>${escapeHtml(meta.fileLabel || '')}</span>
    `;
    $('#readerTitle').textContent = meta.title;
    $('#readerFallbackNotice').innerHTML = meta.fallbackLang ? i18n.renderFallbackBadge(meta.fallbackLang) : '';
    $('#readerTags').innerHTML = (meta.tags || []).map((t) => `<span class="item-tag">${escapeHtml(t)}</span>`).join('');

    const { html, toc } = parseMarkdownSafe(markdown);
    const contentEl = $('#readerContent');
    contentEl.innerHTML = html;
    bindCodeCopyButtons(contentEl);

    const tocEl = $('#readerToc');
    if (!toc.length) {
      tocEl.innerHTML = `<li style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(i18n.t('blog.tocEmpty'))}</li>`;
    } else {
      tocEl.innerHTML = toc.map((h) => `
        <li><a href="#${h.id}" class="toc-link depth-${h.depth}" data-toc-id="${h.id}">${escapeHtml(h.text)}</a></li>
      `).join('');
      $$('.toc-link', tocEl).forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const target = document.getElementById(link.dataset.tocId);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }

    updateReadingProgress();
  }

  function updateReadingProgress() {
    const { $ } = getUI();
    const bar = $('#reading-progress');
    const isReaderOpen = $('#view-blog').classList.contains('is-active') && !$('#blogReaderView').hidden;
    if (!isReaderOpen) {
      bar.classList.remove('is-visible');
      return;
    }
    bar.classList.add('is-visible');
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    bar.style.width = `${pct.toFixed(1)}%`;
  }

  async function initBlog(onHashSync) {
    const { $ } = getUI();
    const i18n = getI18n();

    $('#blogSearch').addEventListener('input', (e) => {
      blogQuery = e.target.value.trim().toLowerCase();
      renderPostList();
    });

    const listEl = $('#postsList');
    listEl.addEventListener('click', (e) => {
      const card = e.target.closest('[data-post-slug]');
      if (!card) return;
      window.location.hash = `#blog/${encodeURIComponent(card.dataset.postSlug)}`;
    });
    listEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-post-slug]');
      if (!card) return;
      e.preventDefault();
      window.location.hash = `#blog/${encodeURIComponent(card.dataset.postSlug)}`;
    });

    $('#backToBlogBtn').addEventListener('click', () => {
      if (window.location.hash === '#blog') {
        showBlogList();
      } else {
        window.location.hash = '#blog';
      }
    });

    $('#localMdInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        activeSlug = null;
        localPreviewState = {
          title: file.name.replace(/\.md$/i, ''),
          date: new Date().toISOString().slice(0, 10),
          text: String(reader.result || ''),
          fileName: file.name
        };
        renderLocalPreview();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    try {
      const res = await fetch('./posts/posts.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('invalid json');
      blogPosts = data.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      isLoaded = true;
      loadFailed = false;
    } catch {
      isLoaded = true;
      loadFailed = true;
    }

    updateModeBadge();
    renderFilters();
    renderPostList();

    i18n.onChange(async () => {
      updateModeBadge();
      renderFilters();
      renderPostList();
      if (localPreviewState && !$('#blogReaderView').hidden) {
        renderLocalPreview();
      } else if (activeSlug && !$('#blogReaderView').hidden) {
        await openPostBySlug(activeSlug);
      }
    });

    if (window.location.hash.startsWith('#blog/') && typeof onHashSync === 'function') {
      onHashSync();
    }
  }

  window.PortfolioBlog = {
    initBlog,
    openPostBySlug,
    showBlogList,
    updateReadingProgress
  };
})();
