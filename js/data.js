/* =========================================================================
   CONFIG / DATA — 여기 배열만 수정하면 경력·활동·프로젝트를 쉽게 갱신할 수 있습니다.
   ========================================================================= */
const FOCUS_TAGS = [
  '보안',
  '모의해킹',
  '취약점 분석',
  '보안 컨설팅',
  '웹 보안',
  '리버스 엔지니어링',
  '악성코드 분석',
  '보안 개발',
  '네트워크',
  '인프라'
];

const EXPERIENCE_DATA = [
  {
    org: '시큐와우 SECUWOW',
    role: '기술보안 컨설팅 인턴 (입사 예정 · 6개월 과정)',
    date: '2026.12 합격',
    overview: '기술보안 컨설팅 인턴십 합격 후 입사 예정. 취약점 분석 원리와 실무 보안 점검 프로세스, 기술 보고서 작성 역량을 중심으로 업무를 수행할 예정입니다.',
    sublabel: '주요 예정 업무 및 학습 목표',
    bullets: [
      '보안 점검 및 취약점 분석 실무 학습 예정',
      '점검 결과 정리·대응 우선순위 문서화',
      'AI 활용 보안 분석 결과의 원리 기반 교차 검증'
    ],
    tags: ['보안', '취약점 분석', '보안 컨설팅']
  },
  {
    org: '독립 보안 실습 및 개발',
    role: 'Security Lab & Tooling',
    date: '2026 - Present',
    overview: '격리된 로컬 인프라와 휴대용 실습 기기를 직접 구축해 웹·시스템 취약점 분석, 리버스 엔지니어링, 보안 자동화 도구 개발을 병행하고 있습니다.',
    sublabel: '실습 환경 및 활동 내용',
    bullets: [
      'Docker Desktop(Nginx·App·DB) 및 Raspberry Pi 5(Kali Linux) 실습 랩 구축',
      '드림핵·PortSwigger 워게임 및 바이너리 분석 실습',
      'Python·Node.js·C++ 기반 분석·자동화 도구 및 포트폴리오 개발'
    ],
    tags: ['보안', '모의해킹', '웹 보안', '리버스 엔지니어링', '보안 개발', '인프라']
  },
  {
    org: '대한민국 육군',
    role: '통신병',
    date: '복무 완료',
    overview: '군 통신병으로 복무하며 통신 체계 운용과 기본 네트워크·장비 유지관리 경험을 쌓았습니다.',
    sublabel: '',
    bullets: [],
    tags: ['네트워크', '인프라']
  }
];

const ACTIVITIES_DATA = [
  {
    title: 'KISIA 악성코드 분석 트랙 교육 과정',
    meta: '수료 · 2026.12',
    desc: '악성코드 정적·동적 분석 원리 및 트리아지 실습 과정 수료.',
    tags: ['보안', '악성코드 분석', '리버스 엔지니어링']
  },
  {
    title: '2026 GMDSOFT 채용연계형 CTF',
    meta: '참가 · 2026',
    desc: '드림핵(Dreamhack) 플랫폼 기반 보안 문제 풀이 및 분석 실습 참가.',
    tags: ['보안', '모의해킹', '리버스 엔지니어링']
  },
  {
    title: 'PortSwigger Web Security Academy & 드림핵 워게임',
    meta: '상시 학습',
    desc: '웹 취약점 원리(인증·권한·인젝션 등) 실습 및 시스템·리버싱 워게임 풀이.',
    tags: ['보안', '모의해킹', '웹 보안', '리버스 엔지니어링']
  },
  {
    title: '공주대학교 정보보호영재교육원 중등심화 과정',
    meta: '수료 · 2015',
    desc: '정보보호 기초 이론 및 실습 과정 수료.',
    tags: ['보안', '네트워크']
  }
];

const PROJECT_CATEGORIES = ['전체', '보안·실습', '도구·자동화', '봇·서비스'];

const PROJECTS_DATA = [
  {
    id: 'local-pentest-lab',
    title: 'Local Pentest Lab',
    category: '보안·실습',
    status: '구축 중',
    summary: 'Docker Desktop(Nginx·App·DB)와 Raspberry Pi 5(Kali Linux)로 구성한 로컬 격리 취약점 진단 실습 환경.',
    detail: '외부 환경에 영향을 주지 않고 웹·인프라 취약점 발생 원리와 패치 전후 차이를 재현하기 위해 설계한 로컬 격리 실습 랩입니다.',
    bullets: [
      'Nginx 리버스 프록시 + 애플리케이션 + DB 컨테이너 분리 구성',
      'Raspberry Pi 5(Kali Linux)에서 점검 및 패킷·로그 확인 실습',
      '실습 시나리오별 재현·복구가 쉬운 격리 네트워크 설계'
    ],
    stack: ['Docker', 'Nginx', 'Kali Linux', 'Bash']
  },
  {
    id: 'rpi5-cyberdeck',
    title: 'Raspberry Pi 5 Cyberdeck',
    category: '보안·실습',
    status: '진행 중',
    summary: '7인치 터치스크린, 소형 키보드, 커스텀 3D 프린팅 케이스를 결합한 휴대용 Kali Linux 보안 실습 기기.',
    detail: '이동 중에도 독립적인 리눅스 보안 실습 환경을 즉시 구동할 수 있도록 하드웨어와 케이스를 조합해 제작 중인 휴대용 랩 기기입니다.',
    bullets: [
      'NVMe HAT 기반 저장장치 확장으로 빠른 부팅 및 실습 환경 유지',
      'SSH 원격 접속 및 로컬 랩 연동 테스트',
      '7인치 터치스크린·소형 키보드 일체형 3D 프린팅 케이스 구성'
    ],
    stack: ['Raspberry Pi 5', 'NVMe HAT', 'Kali Linux', 'SSH']
  },
  {
    id: 'modular-ai-assistant',
    title: 'Modular Desktop AI Assistant',
    category: '도구·자동화',
    status: '개발 중',
    summary: '투명 캐릭터 오버레이(CharacterOverlay), 중앙 Orchestrator, kiwipiepy 로컬 라우터, LLMGateway 구조의 Python 데스크톱 어시스턴트.',
    detail: '단일 스크립트 대신 UI 오버레이, 명령 라우팅, LLM 게이트웨이 계층을 분리해 확장과 테스트가 용이하도록 설계한 모듈형 데스크톱 어시스턴트입니다.',
    bullets: [
      'CharacterOverlay UI와 중앙 Orchestrator 상태 관리 분리',
      'kiwipiepy 기반 로컬 한국어 의도 분류·라우팅 처리',
      'LLMGateway 추상화 계층을 통한 Gemini API 연동'
    ],
    stack: ['Python', 'kiwipiepy', 'Gemini API']
  },
  {
    id: 'gi-artifact-optimizer',
    title: 'GI-Artifact-Optimizer',
    category: '도구·자동화',
    status: '리팩토링',
    summary: '데이터·엔진 분리 아키텍처로 설계 중인 성유물 조합 및 데미지 계산 최적화 도구.',
    detail: '계산 로직과 캐릭터·아이템 데이터 스키마를 분리해 유지보수성과 검증 가능성을 높이는 방향으로 리팩토링 중인 프로젝트입니다.',
    bullets: [
      'SQLite 기반 데이터 저장소와 계산 엔진 계층 분리',
      '조건별 조합 탐색 및 결과 비교 구조 설계',
      '추후 UI 확장과 테스트 자동화를 고려한 모듈 구조'
    ],
    stack: ['Python', 'SQLite']
  },
  {
    id: 'auto-chart-merger',
    title: 'Auto_Chart_Merger_v1.0',
    category: '도구·자동화',
    status: '완료',
    summary: '100개 이상의 실험 데이터 스프레드시트 차트를 일괄 병합하는 Excel VBA 자동화 도구.',
    detail: '반복적인 수작업 차트 취합 시간을 줄이기 위해 다수의 실험 데이터 시트를 자동으로 읽어 하나의 통합 시트로 병합하도록 구현한 도구입니다.',
    bullets: [
      '100개 이상의 스프레드시트 파일 순회 및 차트 자동 추출·병합',
      '반복 업무 시간 단축 및 수작업 누락 방지',
      '실사용 환경에서 바로 실행 가능한 매크로 구성'
    ],
    stack: ['Excel VBA']
  },
  {
    id: 'discord-point-bot',
    title: 'Discord Point Management Bot',
    category: '봇·서비스',
    status: '운영',
    summary: '실사용 커뮤니티 서버의 포인트·활동을 관리하는 Node.js·SQLite 기반 디스코드 봇.',
    detail: '실제 커뮤니티 서버 운영에 투입해 사용자 활동 기록과 포인트 적립·차감·조회 기능을 안정적으로 처리하는 백엔드 봇입니다.',
    bullets: [
      'SQLite 기반 트랜잭션 및 데이터 영속성 관리',
      'Discord.js 슬래시 커맨드 기반 조회·관리 기능',
      '운영 중 발생한 예외 처리 및 명령어 사용성 개선'
    ],
    stack: ['Node.js', 'Discord.js', 'SQLite']
  }
];

const BLOG_CATEGORIES = ['전체', '보안 분석', 'CVE / Issue', '실습·트러블슈팅', '개발 로그'];

const FALLBACK_POSTS = [
  {
    slug: 'docker-pentest-lab-setup',
    title: '[샘플] Docker와 Raspberry Pi 5로 로컬 취약점 실습 환경 설계하기',
    date: '2026-12-18',
    category: '실습·트러블슈팅',
    tags: ['Docker', 'Kali Linux', '실습 환경'],
    excerpt: '외부 영향 없이 안전하게 웹·인프라 취약점을 재현하고 패치 전후 차이를 비교하기 위한 로컬 격리 랩 구성 기록입니다.',
    file: 'docker-pentest-lab-setup.md'
  },
  {
    slug: 'cve-analysis-template',
    title: '[샘플] 보안 이슈(CVE) 분석 글 템플릿: 성립 조건부터 패치 검증까지',
    date: '2026-12-12',
    category: 'CVE / Issue',
    tags: ['CVE', '취약점 분석', '문서화'],
    excerpt: '단순 뉴스 요약을 넘어 성립 조건, 실제 위험도, 격리 환경 재현, 대응 우선순위를 정리하기 위한 분석 글 구조입니다.',
    file: 'cve-analysis-template.md'
  },
  {
    slug: 'static-blog-posts-json',
    title: '[샘플] Jekyll 없이 순수 HTML·CSS·JS와 posts.json으로 글 올리기',
    date: '2026-12-05',
    category: '개발 로그',
    tags: ['HTML', 'JavaScript', 'GitHub Pages'],
    excerpt: '정적 사이트에서 마크다운 파일을 자동으로 불러와 목차(TOC)와 코드 복사 버튼까지 지원하는 구조를 설명합니다.',
    file: 'static-blog-posts-json.md'
  }
];

const FALLBACK_MD = {
  'docker-pentest-lab-setup.md': `# Docker와 Raspberry Pi 5로 로컬 취약점 실습 환경 설계하기

보안 공부를 할 때 **허가되지 않은 외부 서버**를 대상으로 테스트하는 것은 절대 금물입니다. 그래서 내 PC와 휴대용 장비 안에 안전하게 초기화할 수 있는 **로컬 격리 실습 랩**을 구성해 두면 훨씬 깊이 있는 실습이 가능합니다.

## 1. 전체 구성 요약

| 구성 요소 | 역할 | 비고 |
| --- | --- | --- |
| Docker Desktop | Nginx · App · DB 컨테이너 구동 | 빠른 스냅샷 및 초기화 |
| Raspberry Pi 5 | 휴대용 Kali Linux 점검 단말 | NVMe HAT + SSH 연동 |
| 내부 브리지 네트워크 | 외부 노출 차단 격리망 | 실습 전용 대역 사용 |

## 2. 왜 컨테이너로 나누는가?

웹 애플리케이션을 단일 컨테이너로 띄우기보다 **리버스 프록시(Nginx), 앱, DB**로 분리해 두면 실제 서비스 환경과 가까운 로그 흐름을 관찰할 수 있습니다.

\`\`\`bash
# 실습 네트워크 및 컨테이너 상태 확인
docker compose ps
docker network inspect lab-isolated
\`\`\`

> 팁: 문제가 발생했을 때 패치 전 버전과 패치 후 버전의 \`docker-compose.yml\`을 분리해 두면 원인 비교가 훨씬 빨라집니다.

## 3. 앞으로 추가할 검증 항목

- Nginx 접근 로그와 앱 오류 로그 교차 분석
- 인증·인가 실패 시나리오 재현 및 방어 확인
- 반복 점검 절차를 Python 스크립트로 자동화`,

  'cve-analysis-template.md': `# 보안 이슈(CVE) 분석 글 템플릿

보안 뉴스가 나왔을 때 단순 번역·요약에 그치지 않고, **근본 원인과 대응 우선순위**까지 정리하는 표준 작성 템플릿입니다.

## 1. 핵심 정보 요약

- **CVE 번호 / CWE 유형:** CVE-XXXX-XXXXX / CWE-XXX
- **영향받는 버전:** 예) v1.0.0 ~ v1.4.2
- **성립 조건:** 특정 모듈 활성화 여부, 외부 노출 여부, 인증 필요 여부

## 2. 실제 위험도 판단

CVSS 점수만 단독으로 보기보다 아래 요소를 함께 따져 패치 우선순위를 평가합니다.

| 점검 기준 | 확인 내용 |
| --- | --- |
| 실제 악용 여부 | KEV 등재 여부 및 공식 공지 |
| 노출 범위 | 인터넷 직접 노출 / 내부망 한정 |
| 비즈니스 영향 | 인증 우회, 정보 유출, 서비스 중단 등 |

## 3. 격리 환경 재현 & 패치 검증

\`\`\`bash
# 패치 전후 응답 차이 확인 예시 (로컬 격리 환경)
curl -i http://127.0.0.1:8080/health
\`\`\`

> 공개 블로그에는 실제 IP, API 키, 악용용 페이로드 원문 대신 **발생 원리와 방어·탐지 포인트**를 중심으로 기록합니다.

## 4. 대응 및 탐지 포인트

1. **근본 조치:** 벤더가 제공한 보안 패치 버전으로 업데이트
2. **임시 완화:** 불필요한 엔드포인트 차단 또는 WAF·프록시 규칙 적용
3. **탐지 기준:** 비정상 요청 패턴 및 인증 오류 급증 로그 모니터링`,

  'static-blog-posts-json.md': `# Jekyll 없이 순수 HTML·CSS·JS와 posts.json으로 글 올리기

이 블로그는 빌드 도구 없이 **GitHub Pages에 그대로 올려 동작하는 정적 구조**로 만들어져 있습니다.

## 1. 동작 흐름

1. 브라우저가 \`./posts/posts.json\`을 \`fetch()\`로 읽어 목록을 렌더링합니다.
2. 사용자가 글을 클릭하면 해시 주소(\`#blog/글-슬러그\`)로 이동합니다.
3. 해당 글의 \`.md\` 파일을 불러와 안전한 경량 마크다운 파서로 HTML로 변환합니다.

## 2. posts.json 추가 예시

\`\`\`json
{
  "slug": "my-first-analysis",
  "title": "첫 번째 분석 글",
  "date": "2026-12-20",
  "category": "보안 분석",
  "tags": ["보안", "웹 보안"],
  "excerpt": "한 줄 요약입니다.",
  "file": "my-first-analysis.md"
}
\`\`\`

### 로컬에서 미리 확인할 때

브라우저는 \`file://\` 경로에서 \`fetch()\` 요청을 차단합니다. VS Code의 **Live Preview** 또는 **Live Server**를 띄워 확인하거나, 우측 상단의 **.md 미리보기 테스트** 버튼을 눌러 로컬 마크다운 파일을 바로 띄워 볼 수 있습니다.`
};

window.PORTFOLIO_DATA = {
  FOCUS_TAGS,
  EXPERIENCE_DATA,
  ACTIVITIES_DATA,
  PROJECT_CATEGORIES,
  PROJECTS_DATA,
  BLOG_CATEGORIES,
  FALLBACK_POSTS,
  FALLBACK_MD
};
