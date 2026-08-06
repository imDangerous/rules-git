#!/usr/bin/env node
// Managed by ccx. Do not edit — change .claude/extends/config.json instead.
//
// prepare-commit-msg: `type: 제목` → `type: <gitmoji> 제목` (타입 유지 + 이모지 삽입).
//   - 이모지를 작성자가 이미 넣었으면(`feat: 🔧 제목`) 그대로 존중한다.
//   - 커밋 헤더의 티켓(`[ABC-12] `)은 제거한다 — 티켓은 PR 제목 전용(브랜치→PR로 묶음).
//   - scope/breaking 표기는 보존한다(`feat(api)!: 제목` → `feat(api)!: ✨ 제목`).
//   - merge/revert/squash/fixup 은 변환하지 않는다(idempotent).
//
// 이 훅은 "표시용" 변환만 한다. 어떤 오류(맵 로드 실패, 의존성 누락 등)로도
// 커밋을 막지 않는다(fail-open) — 형식 검증은 commit-msg(commitlint)가 담당한다.
const fs = require('node:fs');

try {
  const { GITMOJI } = require('./gitmoji-map.cjs');

  const [msgPath, source] = process.argv.slice(2);
  if (!msgPath) process.exit(0);
  if (source === 'merge' || source === 'squash') process.exit(0);

  const raw = fs.readFileSync(msgPath, 'utf8');
  const lines = raw.split('\n');
  const i = lines.findIndex((l) => l.trim() && !l.startsWith('#'));
  if (i === -1) process.exit(0);

  const header = lines[i];
  if (/^(Merge|Revert|fixup!|squash!|amend!)/.test(header)) process.exit(0);

  // 티켓 제거: 커밋에는 티켓을 남기지 않는다(티켓은 PR 제목에서만).
  let work = header.replace(/^\[[A-Za-z][A-Za-z0-9]*-\d+\]\s+/, '');

  const cm = work.match(/^(\w+)((?:\([^)]*\))?!?):\s+(.+)$/);
  if (cm) {
    const [, type, modifiers, subject] = cm;
    const emoji = GITMOJI[type.toLowerCase()];
    // 알 수 없는 타입이거나 subject 가 이미 이모지로 시작하면 그대로 둔다.
    if (emoji && !/^\p{Extended_Pictographic}/u.test(subject)) {
      work = `${type}${modifiers}: ${emoji} ${subject}`;
    }
  }

  if (work !== header) {
    lines[i] = work;
    fs.writeFileSync(msgPath, lines.join('\n'));
  }
} catch {
  // 표시용 변환 실패는 커밋을 막지 않는다. 최종 형식은 commitlint(commit-msg)이 검증한다.
  process.exit(0);
}
