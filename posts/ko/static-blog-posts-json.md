# Jekyll 없이 다국어 정적 사이트(JSON + ko/en/ja .md) 운영하기

이 사이트는 빌드 도구 없이 **GitHub Pages에 그대로 올려 동작하는 순수 정적 다국어 구조**입니다.

## 1. 동작 흐름

1. `js/i18n.js`가 URL 파라미터(`?lang=en`) → `localStorage` → 기본값(`ko`) 순으로 언어를 고릅니다.
2. `i18n/{lang}.json`을 불러와 상단 메뉴·검색창·모달 같은 고정 UI 문구를 바꿉니다.
3. 각 구역은 목록 `.json`을 읽은 뒤, `ko/`, `en/`, `ja/` 폴더의 `.md` 파일을 불러옵니다. 번역 파일이 없으면 자동으로 `ko → en → ja` 순으로 원문을 표시하고 상단에 안내 배지를 띄웁니다.

## 2. posts.json 추가 예시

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

### 로컬에서 미리 확인할 때

브라우저는 `file://` 경로에서 `fetch()`를 차단하므로 VS Code의 **Live Preview** 또는 **Live Server**를 띄워 확인하세요.
