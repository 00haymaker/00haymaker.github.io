# Jekyll なしで多言語静的サイト（JSON + ko/en/ja .md）を運用する

このサイトはビルドツールを使わず、**GitHub Pages にそのまま配置して動く純粋な多言語静的構成**です。

## 1. 動作の流れ

1. `js/i18n.js` が `?lang=` パラメータ → `localStorage` → デフォルト（`ko`）の順で言語を判定します。
2. `i18n/{lang}.json` を読み込み、メニュー・検索窓・モーダル・エラー表示などの固定 UI 文言を更新します。
3. 各セクションは一覧 `.json` を読み込んだ後、`ko/`・`en/`・`ja/` フォルダの `.md` を取得します。未翻訳のファイルは自動的に `ko → en → ja` の順で原文を表示し、案内バッジを出します。

## 2. posts.json 追加例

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

### ローカルでの確認方法

ブラウザは `file://` 上の `fetch()` をブロックするため、VS Code の **Live Preview** または **Live Server** を使って確認してください。
