// Managed by ccx. Do not edit — change .claude/extends/config.json instead.
//
// 커밋 메시지 규칙: `type: <gitmoji> 제목` (표준 Conventional Commits + 이모지 필수).
//   - 타입은 config-conventional 표준 11개(type-enum).
//   - 제목은 이모지로 시작해야 한다(이모지는 prepare-commit-msg 훅이 자동 삽입,
//     작성자가 직접 고른 이모지도 허용 — 예: `chore: 🙈 …`).
//   - 커밋 헤더에 티켓(`[ABC-12]`) 금지 — 티켓은 PR 제목 전용(commitlint.pr.cjs).
const { STANDARD_TYPES } = require('./.claude/extends/core/git/gitmoji-map.cjs');

// 제목 = 이모지(+수식 문자) 로 시작 + 공백 + 본문.
// \p{Extended_Pictographic} 가 이모지 본체, 뒤따르는 VS16(️)·ZWJ 시퀀스는 \S* 로 흡수.
const headerPattern = /^(\w+)(?:\([^)]*\))?!?: (\p{Extended_Pictographic}\S* .+)$/u;

module.exports = {
  extends: ['@commitlint/config-conventional'],
  parserPreset: { parserOpts: { headerPattern, headerCorrespondence: ['type', 'subject'] } },
  rules: {
    'type-enum': [2, 'always', STANDARD_TYPES],
    // 제목 대소문자: 전체 대문자(SHOUTING)만 차단. config-conventional 기본은
    // sentence/start/pascal/upper 전부 차단이라 'DESIGN.md'·'Button'·'Add x' 같은
    // 대문자 시작 제목까지 막혀 과도 → upper-case 만 남겨 완화.
    'subject-case': [2, 'never', ['upper-case']],
  },
};
