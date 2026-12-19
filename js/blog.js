/* =========================================================================
   BLOG & LIGHTWEIGHT SAFE MARKDOWN PARSER
   ========================================================================= */
(function createBlogModule() {
  let blogPosts = [];
  let isFallbackMode = false;
  let activeBlogCat = '전체';
  let blogQuery = '';
  const mdCache = new Map();

  function getUI() {
    return window.PortfolioUI;
  }

  function getData() {
    return window.PORTFOLIO_DATA;
  }

  async function initBlog(onHashSync) {
    const { $, $$, escapeHtml } = getUI();
    const { BLOG_CATEGORIES, FALLBACK_POSTS } = getData();

    $('#blogFilters').innerHTML = BLOG_CATEGORIES.map((cat) => `
      <button type="button" class="pill-btn ${cat === activeBlogCat ? 'is-active' : ''}" data-blog-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
    `).join('');

    $('#blogFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-blog-cat]');
      if (!btn) return;
      activeBlogCat = btn.dataset.blogCat;
      $$('#blogFilters .pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderPostList();
    });

    $('#blogSearch').addEventListener('input', (e) => {
      blogQuery = e.target.value.trim().toLowerCase();
      renderPostList();
    });

    $('#postsList').addEventListener('click', (e) => {
      const card = e.target.closest('[data-post-slug]');
      if (!card) return;
      window.location.hash = `#blog/${card.dataset.postSlug}`;
    });

    $('#backToBlogBtn').addEventListener('click', () => {
      window.location.hash = '#blog';
    });

    // Local .md preview file input
    $('#localMdInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const tempPost = {
          slug: '__local_preview__',
          title: file.name.replace(/\.md$/i, ''),
          date: new Date().toISOString().slice(0, 10),
          category: '로컬 미리보기',
          tags: ['Markdown', 'Preview'],
          file: file.name
        };
        showPostReader(tempPost, text);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    // Try live static fetch from ./posts/posts.json, fallback cleanly for standalone preview
    try {
      const res = await fetch('./posts/posts.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('posts.json not found');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('invalid json');
      blogPosts = data;
      isFallbackMode = false;
      $('#blogModeText').textContent = `posts/posts.json 연동됨 · 총 ${blogPosts.length}편`;
    } catch {
      blogPosts = FALLBACK_POSTS;
      isFallbackMode = true;
      $('#blogModeText').textContent = '샘플 미리보기 모드 · 배포 시 posts/posts.json 자동 연동';
    }

    renderPostList();
    if (window.location.hash.startsWith('#blog/') && typeof onHashSync === 'function') {
      onHashSync();
    }
  }

  function renderPostList() {
    const { $, escapeHtml } = getUI();
    const filtered = blogPosts.filter((p) => {
      const catOk = activeBlogCat === '전체' || p.category === activeBlogCat;
      const hay = `${p.title} ${p.excerpt || ''} ${(p.tags || []).join(' ')} ${p.category}`.toLowerCase();
      return catOk && (!blogQuery || hay.includes(blogQuery));
    });

    const list = $('#postsList');
    if (!filtered.length) {
      list.innerHTML = `<div class="glass-card empty-state">조건에 맞는 글이 없습니다.</div>`;
      return;
    }

    list.innerHTML = filtered.map((p) => `
      <article class="glass-card post-card" data-post-slug="${escapeHtml(p.slug)}" tabindex="0" role="button">
        <div class="post-meta-top">
          <span class="post-cat">${escapeHtml(p.category)}</span>
          <span>${escapeHtml(p.date)}</span>
        </div>
        <h3 class="post-title">${escapeHtml(p.title)}</h3>
        <p class="post-excerpt">${escapeHtml(p.excerpt || '')}</p>
        <div class="tag-row" style="margin-top:4px;">
          ${(p.tags || []).map((t) => `<span class="item-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </article>
    `).join('');
  }

  async function openPostBySlug(slug) {
    const { FALLBACK_MD } = getData();
    const post = blogPosts.find((p) => p.slug === slug);
    if (!post) {
      showBlogList();
      return;
    }

    let mdText = mdCache.get(post.file);
    if (!mdText) {
      if (isFallbackMode) {
        mdText = FALLBACK_MD[post.file] || '# 내용을 찾을 수 없습니다.';
      } else {
        try {
          const res = await fetch(`./posts/${post.file}`, { cache: 'no-store' });
          if (!res.ok) throw new Error('md load failed');
          mdText = await res.text();
        } catch {
          mdText = FALLBACK_MD[post.file] || '# 마크다운 파일을 불러오지 못했습니다.\n\n`posts/' + post.file + '` 경로를 확인해 주세요.';
        }
      }
      mdCache.set(post.file, mdText);
    }

    showPostReader(post, mdText);
  }

  function showBlogList() {
    const { $ } = getUI();
    $('#blogReaderView').hidden = true;
    $('#blogListView').hidden = false;
    $('#reading-progress').classList.remove('is-visible');
    $('#reading-progress').style.width = '0%';
  }

  function showPostReader(post, markdown) {
    const { $, $$, escapeHtml, copyText } = getUI();
    $('#blogListView').hidden = true;
    $('#blogReaderView').hidden = false;

    $('#readerMeta').innerHTML = `
      <span class="post-cat">${escapeHtml(post.category)}</span>
      <span>${escapeHtml(post.date)}</span>
      <span>${escapeHtml(post.file || '')}</span>
    `;
    $('#readerTitle').textContent = post.title;
    $('#readerTags').innerHTML = (post.tags || []).map((t) => `<span class="item-tag">${escapeHtml(t)}</span>`).join('');

    const { html, toc } = parseMarkdownSafe(markdown);
    $('#readerContent').innerHTML = html;

    // Bind copy buttons inside fenced code blocks
    $$('.copy-code-btn', $('#readerContent')).forEach((btn) => {
      btn.addEventListener('click', () => {
        const codeEl = btn.closest('.code-block-wrap')?.querySelector('pre code');
        if (codeEl) copyText(codeEl.textContent, '코드가 복사되었습니다');
      });
    });

    // Render TOC
    const tocEl = $('#readerToc');
    if (!toc.length) {
      tocEl.innerHTML = `<li style="font-size:0.8rem; color:var(--text-muted);">소제목이 없습니다.</li>`;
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

  /* Lightweight XSS-safe Markdown parser */
  function parseMarkdownSafe(rawMd) {
    const { escapeHtml } = getUI();
    const normalized = String(rawMd || '').replace(/\r\n/g, '\n');
    const codeBlocks = [];

    // 1. Extract fenced code blocks before escaping
    const withPlaceholders = normalized.replace(/```([^\n]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: (lang || 'code').trim(), code });
      return `@@CODEBLOCK_${idx}@@`;
    });

    const lines = withPlaceholders.split('\n');
    const out = [];
    const toc = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Code block placeholder
      const cbMatch = line.trim().match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        const block = codeBlocks[Number(cbMatch[1])];
        out.push(
          `<div class="code-block-wrap">
            <div class="code-block-head">
              <span>${escapeHtml(block.lang)}</span>
              <button type="button" class="copy-code-btn">Copy</button>
            </div>
            <pre><code>${escapeHtml(block.code.replace(/\n$/, ''))}</code></pre>
          </div>`
        );
        i += 1;
        continue;
      }

      // Blank line
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Horizontal rule
      if (/^\s*---+\s*$/.test(line)) {
        out.push('<hr />');
        i += 1;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (hMatch) {
        const depth = hMatch[1].length;
        const text = hMatch[2].trim();
        const id = `sec-${toc.length + 1}`;
        if (depth >= 2) toc.push({ id, depth, text });
        out.push(`<h${depth} id="${id}">${renderInline(text)}</h${depth}>`);
        i += 1;
        continue;
      }

      // Blockquote
      if (line.trim().startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        out.push(`<blockquote>${qLines.map(renderInline).join('<br />')}</blockquote>`);
        continue;
      }

      // Table
      if (line.includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
        const parseRow = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }
        out.push(
          `<table><thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>` +
          `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
        );
        continue;
      }

      // Unordered list
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^@@CODEBLOCK_\d+@@$/.test(lines[i].trim()) &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !lines[i].trim().startsWith('>') &&
        !/^\s*[-*]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i])
      ) {
        pLines.push(lines[i].trim());
        i += 1;
      }
      out.push(`<p>${pLines.map(renderInline).join(' ')}</p>`);
    }

    return { html: out.join('\n'), toc };
  }

  function renderInline(raw) {
    const { escapeHtml } = getUI();
    let s = escapeHtml(raw);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return s;
  }

  window.PortfolioBlog = {
    initBlog,
    openPostBySlug,
    showBlogList,
    updateReadingProgress
  };
})();
