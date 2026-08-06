// Managed by ccx. Do not edit — change .claude/extends/config.json instead.
//
// pre-commit(lint-staged): 변경(staged) 파일만 Biome 로 lint+format.
// (전체 스캔은 CI 몫 — 로컬은 빠르게, .claude/rules/git.md 게이트 계층 참조)
export default {
  '*.{js,jsx,ts,tsx,cjs,mjs,json,jsonc,css}': [
    'biome check --write --no-errors-on-unmatched --files-ignore-unknown=true',
  ],
};
