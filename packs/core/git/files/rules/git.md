<!-- Managed by ccx -->

# Git 커밋/PR 규약 (ccx 관리)

> **커밋 컨벤션은 전 스택 공통**(`core/git`). husky/commitlint/스크립트/CI 워크플로 **구현은 Node 전용 `js/git-hooks`** 모듈이 배포한다(JVM 등 비-Node 스택은 컨벤션만 적용, 훅은 스택 도구로).
> 직접 수정 금지 — 값은 `.claude/extends/config.json`을 바꾸고 `ccx core git update`(컨벤션)·`ccx js git-hooks update`(훅)로 갱신, `ccx <pack> <module> doctor`로 점검.

## 커밋 메시지 — `type: <gitmoji> 제목`

입력은 **표준 conventional `type: 제목`**으로만. prepare-commit-msg 훅이 타입을 유지한 채
gitmoji를 삽입한다. 작성자가 이모지를 직접 골라도 된다(그대로 존중).

```text
입력:  feat: 로그인 화면 추가     → 변환:  feat: ✨ 로그인 화면 추가
입력:  chore: 🙈 스크린샷 무시    → 변환 없음 (직접 고른 이모지 존중)
```

**커밋 헤더에 티켓 금지** — `[ABC-12]`는 훅이 제거하고 commitlint이 거부한다.
티켓은 PR 제목에서만 쓴다(아래). squash 머지 시 PR 제목이 main의 커밋이 되므로,
티켓 추적은 PR 단위로 묶인다(개별 커밋은 깨끗하게).

## type → gitmoji (표준 11개 — 훅 자동 삽입 기본값)

| type | gitmoji | | type | gitmoji |
|------|---------|-|------|---------|
| feat | ✨ | | test | ✅ |
| fix | 🐛 | | build | 📦 |
| refactor | ♻️ | | ci | 👷 |
| perf | ⚡ | | chore | 🔧 |
| style | 💄 | | revert | ⏪ |
| docs | 📝 | | | |

타입은 표준 11개만 허용(type-enum). 이모지는 필수이며 자유 선택 가능(임의 이모지 허용).

## PR 제목 — `[TICKET-n] gitmoji 제목`

커밋과 달리 PR 제목은 **티켓으로 작업을 묶는 지점**이다. CI(`commit-standards.yml`)가
전용 config(`commitlint.pr.cjs`)로 강제한다.

- `ticketPrefix` 설정 + `ticketRequired: true` → `[ABC-12] ✨ 제목` (티켓 필수)
- `ticketPrefix` 설정 + `ticketRequired: false` → 티켓 선택
- `ticketPrefix` 미설정 → `✨ 제목`

이모지는 표준 11개만(PR 제목은 규약 표 기준).

## 게이트 계층 — 로컬은 빠르게, CI는 무겁게

| 레이어 | 어디서 | 무엇을 | 실패 시 |
|--------|--------|--------|---------|
| `pre-commit` | 로컬(husky) | lint-staged — 변경 파일만 Biome lint+format | 커밋 차단 |
| `commit-msg` | 로컬(husky) | commitlint — `type: <gitmoji> 제목` 형식 | 커밋 차단 |
| `pre-push` | 로컬(husky) | typecheck + test (90초 이내 유지) | push 차단 |
| PR title CI | GitHub Actions | `commitlint.pr.cjs` — `[TICKET] gitmoji 제목` | PR 머지 차단 |
| commit CI | GitHub Actions | PR 범위 전체 커밋 commitlint | PR 머지 차단 |

### DO
- hook 실패는 **원인을 해결**한다. 무거운 검증(E2E·빌드·Lighthouse)은 CI로 위임한다.
- pre-push가 90초를 넘으면 검사를 CI로 이관한다(개발 흐름 보호).
- 단일 책임 커밋 — 린트 수정과 기능을 섞지 않는다.

### DON'T
- **`--no-verify`·`-n`·`HUSKY=0` 우회 금지** — 사용자가 명시 지시한 경우만 예외.
- hook 안에서 자동 커밋 생성 금지(이력 오염) · hook에서 `git push` 등 원격 작업 금지.
- 실패 원인을 ignore/주석으로 숨기지 않는다 — 정식 예외는 `biome.json` overrides로.

## 설정 (`.claude/extends/config.json`)

```jsonc
{ "ticketPrefix": "", "ticketRequired": false, "packageManager": "auto",
  "prTitleCheck": true, "commitMsgCiCheck": true }
```

- `ticketPrefix`/`ticketRequired` — **PR 제목·브랜치 전용**(커밋에는 티켓이 붙지 않는다).
- `commitMsgCiCheck` — PR 범위 커밋 메시지 CI 검사(기본 켜짐).
