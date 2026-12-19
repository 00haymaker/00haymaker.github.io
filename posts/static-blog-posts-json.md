# Jekyll 없이 순수 HTML·CSS·JS와 posts.json으로 글 올리기

이 블로그는 빌드 도구 없이 **GitHub Pages에 그대로 올려 동작하는 정적 구조**로 만들어져 있습니다.

## 1. 동작 흐름

1. 브라우저가 `./posts/posts.json`을 `fetch()`로 읽어 목록을 렌더링합니다.
2. 사용자가 글을 클릭하면 해시 주소(`#blog/글-슬러그`)로 이동합니다.
3. 해당 글의 `.md` 파일을 불러와 안전한 경량 마크다운 파서로 HTML로 변환합니다.

## 2. posts.json 추가 예시

```json
{
  "slug": "my-first-analysis",
  "title": "첫 번째 분석 글",
  "date": "2026-12-20",
  "category": "보안 분석",
  "tags": ["보안", "웹 보안"],
  "excerpt": "한 줄 요약입니다.",
  "file": "my-first-analysis.md"
}
```

### 로컬에서 미리 확인할 때

브라우저는 `file://` 경로에서 `fetch()` 요청을 차단합니다. VS Code의 **Live Preview** 또는 **Live Server**를 띄워 확인하거나, 우측 상단의 **.md 미리보기 테스트** 버튼을 눌러 로컬 마크다운 파일을 바로 띄워 볼 수 있습니다.
