/* =========================================================================
   MARKDOWN — Shared XSS-safe lightweight parser & code copy button binder
   ========================================================================= */
(function createMarkdownModule() {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderInline(raw) {
    let s = escapeHtml(raw);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    return s;
  }

  function isTableDivider(line) {
    return /^\|?[\s:|-]+\|[\s:|-]+\|?$/.test(String(line || '').trim());
  }

  function parseMarkdownSafe(rawMd) {
    const normalized = String(rawMd || '').replace(/\r\n/g, '\n');
    const codeBlocks = [];
    const copyLabel = window.PortfolioI18n?.t('common.copyCode') || 'Copy';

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

      const cbMatch = line.trim().match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        const block = codeBlocks[Number(cbMatch[1])];
        out.push(
          `<div class="code-block-wrap">
            <div class="code-block-head">
              <span>${escapeHtml(block.lang)}</span>
              <button type="button" class="copy-code-btn">${escapeHtml(copyLabel)}</button>
            </div>
            <pre><code>${escapeHtml(block.code.replace(/\n$/, ''))}</code></pre>
          </div>`
        );
        i += 1;
        continue;
      }

      if (!line.trim()) {
        i += 1;
        continue;
      }

      if (/^\s*---+\s*$/.test(line)) {
        out.push('<hr />');
        i += 1;
        continue;
      }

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

      if (line.trim().startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        out.push(`<blockquote>${qLines.map(renderInline).join('<br />')}</blockquote>`);
        continue;
      }

      if (line.includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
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

      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^@@CODEBLOCK_\d+@@$/.test(lines[i].trim()) &&
        !/^\s*---+\s*$/.test(lines[i]) &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !lines[i].trim().startsWith('>') &&
        !(lines[i].includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1])) &&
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

  function bindCodeCopyButtons(rootEl) {
    if (!rootEl) return;
    const copyFn = window.PortfolioUI?.copyText;
    rootEl.querySelectorAll('.copy-code-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const codeEl = btn.closest('.code-block-wrap')?.querySelector('pre code');
        const msg = window.PortfolioI18n?.t('toast.codeCopied') || 'Copied';
        if (codeEl && copyFn) copyFn(codeEl.textContent, msg);
      });
    });
  }

  window.MarkdownParser = { parseMarkdownSafe, renderInline, bindCodeCopyButtons };
})();
