# 20261226-claude-final-qa-013

- Change ID: 20261226-claude-final-qa-013
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (QA lead)
- Task ID and branch: round 2 (the open Mediums, at the lead's request): report, doc 65 and gates · `claude/v1-final-qa`
- Base commit / target branch: gates on 39b1b0b · hand-back to the lead
- Scope: docs only. `docs/audits/2026-12-26-v029-final-qa.md` gets the round 2 table, the updated verdict, counts and gates. `docs/65_V1_GAP.md` §5: C6 and C8 lines updated.
- Status: ready for review.

## Round 2
- `-006`: merge of origin/claude/v1-next (7199c74).
- `-007`: VQ29-01.
- `-008` and `-012`: REX29-02 (the shield, then narrowed).
- `-009`: REX29-03.
- `-010`: FQ-01.
- `-011`: C8-08.
- Every Medium from the pass is now fixed. Only Lows and the VQ29-06 rule call stay open.

## Gates on 39b1b0b
- `npx tsc --noEmit` 0.
- `npx vitest run`: 2539 passed / 180 skipped / 0 failed.
- `npm run build`: OK.
- Full phone e2e (`tests/e2e/*.e2e.mjs`, local config, webServer `npx vite preview --port 4873 --strictPort --bypass-lock`, `--retries=1 --trace off`): 155 passed / 1 skipped / 0 flaky.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts tests/pkgA-balance.test.ts tests/v2-battle-replay.test.ts`: 62/62.
- The first round-2 run, on 9b13fea, failed 6 small-phone e2e tests. The cause and fix are in `-012`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-final-qa-013 -->`
