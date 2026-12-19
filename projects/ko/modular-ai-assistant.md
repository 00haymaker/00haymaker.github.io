단일 스크립트 대신 UI 오버레이, 명령 라우팅, LLM 게이트웨이 계층을 분리해 확장과 테스트가 용이하도록 설계한 모듈형 데스크톱 어시스턴트입니다.

### 주요 구성 및 특징
- CharacterOverlay UI와 중앙 Orchestrator 상태 관리 분리
- kiwipiepy 기반 로컬 한국어 의도 분류·라우팅 처리
- LLMGateway 추상화 계층을 통한 Gemini API 연동
