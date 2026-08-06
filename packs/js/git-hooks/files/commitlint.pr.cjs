// Managed by ccx. Do not edit — change .claude/extends/config.json instead.
//
// PR 제목 규칙: `[PREFIX-n] <gitmoji> 제목` — 커밋(type: emoji 제목)과 달리
// PR 제목은 티켓으로 작업을 묶는 지점이다(squash 머지 시 이 제목이 main 커밋이 된다).
//   - ticketPrefix 설정 + ticketRequired 참 → 티켓 필수.
//   - ticketPrefix 설정 + ticketRequired 거짓 → 티켓 선택.
//   - ticketPrefix 미설정 → 티켓 없이 `<gitmoji> 제목`.
// 이모지는 표준 gitmoji 11종(type ↔ gitmoji 맵).
const {
  EMOJIS,
  TICKET_PREFIX,
  TICKET_REQUIRED,
} = require('./.claude/extends/core/git/gitmoji-map.cjs');

const alt = EMOJIS.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

let ticketPart = '';
let hasTicketGroup = false;
if (TICKET_PREFIX) {
  const group = `\\[(${TICKET_PREFIX}-\\d+)\\] `;
  ticketPart = TICKET_REQUIRED ? group : `(?:${group})?`;
  hasTicketGroup = true;
}

const headerPattern = new RegExp(`^${ticketPart}(${alt}) (.+)$`, 'u');
const headerCorrespondence = hasTicketGroup ? ['ticket', 'type', 'subject'] : ['type', 'subject'];

module.exports = {
  extends: ['@commitlint/config-conventional'],
  parserPreset: { parserOpts: { headerPattern, headerCorrespondence } },
  rules: {
    'type-enum': [2, 'always', EMOJIS],
    'type-case': [0], // 이모지는 대소문자 개념 없음
    'subject-case': [2, 'never', ['upper-case']],
  },
};
