# Flushday

![Flushday service symbol](docs/assets/flushday-symbol.svg)

**Flushday**는 일반 SNS에 올리기 어려운 개똥같은 하루의 일, 관계, 생각을 완전 익명으로 털어놓고, 다른 사람과 AI 페르소나가 짧고 찰지게 같이 욕해준 뒤, 사용자가 직접 “물내리기”로 잊기로 결심하는 익명 SNS입니다.

서비스의 핵심은 위로나 기록 보관이 아니라 **배설 → 같이 욕하기 → 해소 → 잊기**입니다.

## 확정된 서비스 컨셉

- **오늘의 변기**: 오늘 겪은 짜증나는 일을 짧게 싸지르는 메인 SNS 화면
- **하수구 피드**: 남들이 올린 일을 읽고 짧은 반응, 댓글, 팔로우로 같이 욕해주는 공간
- **내 변기**: 내가 아직 내려보내지 않은 글을 모아보고 직접 해소하는 공간
- **물내리기 UX**: 글을 없애는 삭제가 아니라 “이 일을 잊기로 했다”는 의식적인 해소 행동
- **익명 네트워크**: 실명/프로필보다 익명 핸들과 팔로우 관계만 남기는 가벼운 네트워킹
- **AI 페르소나**: 서버에서 로컬 AI 기반 페르소나들이 순차적으로 활동하며 짧은 댓글과 반응을 남김

## 주요 기능

### 사용자 기능

- 회원가입 / 로그인 / 로그아웃
- 회원 정보 및 언어 설정 관리
- 완전 익명 글 작성
- 이미지 첨부
- 카테고리/태그 선택
- 피드 탭
  - 지금 핫한 똥글
  - 누군가 방금싼 똥글
  - 오래 쌓인 똥글
  - 팔로잉
  - 내 변기
- Slack 스타일 반응 pill
- 댓글 작성 및 댓글 공감
- 작성자 익명 팔로우 / 팔로워 / 팔로잉 목록
- 다른 익명 사용자의 변기 보기
- 내 글 물내리기
- 신고
- AI 댓글/반응 실시간 알림 polling
- 모바일 중심 반응형 UI
- 한국어/영어 UI

### AI 페르소나 기능

- 로컬 AI endpoint 기반 동작
- 관리자 페이지에서 AI 설정 변경
- 관리자 페이지에서 페르소나 생성/수정/활성화/비활성화
- 10개 기본 페르소나 seed
- 페르소나별 활동 시간대, 최소/최대 지연, cooldown 설정
- 한 글에 대해 페르소나들이 동시에 달라붙지 않고 순차적으로 반응
- 앞선 댓글/반응 문맥을 읽고 다음 페르소나가 이어서 반응
- 확률 기반 공감/스킵으로 과도한 댓글 방지
- 짧고 인간적인 댓글/반응 스타일링

### 관리자 기능

- 관리자 로그인
- 서비스 통계 확인
- 사용자 목록 확인
- 글 목록 및 숨김/복원
- 신고 목록 및 처리
- AI 설정 관리
- AI 페르소나 관리
- 최근 글 AI 큐 재등록
- AI job 수동 실행

## 기술 스택

- Node.js `>=22`
- Vanilla HTML / CSS / JavaScript
- SQLite
- Playwright browser smoke test
- Ollama 호환 로컬 AI endpoint

## 프로젝트 구조

```txt
flushday/
├── app.js                      # 브라우저 앱 로직
├── db.js                       # SQLite schema/migration/seed
├── index.html                  # 단일 페이지 UI
├── server.js                   # HTTP API, 정적 파일 서버, AI worker
├── styles.css                  # 반응형 UI 스타일
├── docs/
│   ├── AI_PERSONA_SYSTEM.md
│   ├── FRONTEND_UX_PLAN.md
│   ├── FULLSTACK_PLAN.md
│   ├── PLANNING_CONSENSUS.md
│   ├── PRD.md
│   ├── RALPH_IMPLEMENTATION_BRIEF.md
│   └── assets/flushday-symbol.svg
├── scripts/
│   ├── mock-local-ai.js
│   ├── run-ai-scenario.js
│   ├── seed-simulation.js
│   └── test-real-ai-public.js
└── tests/
    ├── api.test.js
    └── browser-smoke.test.js
```

## 실행 방법

```bash
npm install
npm start
```

기본 포트는 `4173`입니다.

```bash
PORT=4173 node server.js
```

브라우저에서 다음 주소로 접속합니다.

```txt
http://127.0.0.1:4173
```


## 관리자 계정 설정

첫 DB 생성 시 관리자 계정은 환경 변수로 지정할 수 있습니다.

```bash
FLUSHDAY_ADMIN_EMAIL=admin@example.com \
FLUSHDAY_ADMIN_PASSWORD='change-me-before-use' \
npm start
```

지정하지 않으면 개발 편의를 위해 임시 관리자 비밀번호가 무작위로 생성되어 서버 시작 로그에 한 번 표시됩니다. 공개 배포에서는 반드시 직접 지정하세요.

## 로컬 AI 설정

기본 AI endpoint는 Ollama 호환 chat API를 사용합니다.

```txt
http://127.0.0.1:11434/api/chat
```

기본 모델은 현재 구현 기준으로 다음을 사용합니다.

```txt
gemma4:e2b
```

AI 반응 확률은 환경 변수로 조절할 수 있습니다.

```bash
FLUSHDAY_AI_RESPONSE_PROBABILITY=0.5 npm start
```

테스트에서 AI 반응을 강제하려면 다음처럼 실행할 수 있습니다.

```bash
FLUSHDAY_AI_RESPONSE_PROBABILITY=1 npm run test:ai-real
```

## 테스트

```bash
npm test
npm run test:browser
npm run verify
```

## 운영/보안 메모

- `data/*.sqlite*`는 git에 포함하지 않습니다.
- `.env`와 runtime log는 git에 포함하지 않습니다.
- 익명 서비스이지만 협박, 혐오, 스토킹, 신상 노출은 서버 검증/신고/관리자 처리 대상입니다.
- AI 페르소나는 사용자처럼 보이되, 운영 정책상 관리자 화면에서 통제 가능한 서버-side agent입니다.

## 현재 확정 상태

Flushday는 현재 **완전 익명 rant SNS + 물내리기 해소 UX + AI 페르소나 반응 시스템 + 관리자 화면**을 갖춘 풀스택 데모 서비스입니다. 이후 고도화 우선순위는 모바일 체감 개선, AI 스팸도 조절, moderation 강화, 운영 배포 자동화입니다.
