# Running a Multilingual Static Site (JSON + ko/en/ja .md) Without Jekyll

This site runs directly on **GitHub Pages** with no static site generator or build step.

## 1. How It Works

1. `js/i18n.js` selects the active language using `?lang=` query param → `localStorage` → default (`ko`).
2. `i18n/{lang}.json` updates all static UI labels (navigation, search placeholders, modals, errors, toasts).
3. Each section reads its `.json` index and fetches the matching Markdown file from `ko/`, `en/`, or `ja/`. If a translation file is missing, it falls back in `ko → en → ja` order and displays a subtle notice badge.

## 2. Example Entry in posts.json

```json
{
  "slug": "my-first-analysis",
  "title": { "ko": "첫 번째 분석 글", "en": "First Analysis", "ja": "最初の分析" },
  "date": "2026-12-20",
  "categoryKey": "security-analysis",
  "category": { "ko": "보안 분석", "en": "Security Analysis", "ja": "セキュリティ分析" },
  "tags": { "ko": ["보안", "웹 보안"], "en": ["Security", "Web"], "ja": ["セキュリティ", "Web"] },
  "excerpt": { "ko": "한 줄 요약", "en": "Short summary", "ja": "短い概要" },
  "file": "my-first-analysis.md"
}
```

### Testing Locally

Because browsers block `fetch()` under `file://`, preview with VS Code **Live Preview** or **Live Server**.
