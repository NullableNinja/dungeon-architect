# 20261225-claude-v1-backlog-007

- Change ID: 20261225-claude-v1-backlog-007
- Date/time (timezone): 2026-12-25 (UTC)
- Actor / role: Claude, engineer (v1.0 backlog team)
- Task ID and branch: second merge of `origin/claude/v1-next` (f5a823a: v0.24.0 QA fixes, the pop-up family, art and copy wiring, Competitor Analysis leftovers) into v1-backlog (bbe4a9a), at the coordinator's request. A merge, not a rebase.
- Status: merged and re-gated; not pushed.

## Conflicts and how they were resolved
- **`engine/linePools.ts` × the wire team's class voices.** `partyQuotes(c, info, lead?, retry = 0)` keeps both:
  - generated parties alternate the lead class's lines with the generic pool;
  - a story party on a retried slot still says its retry lines.
  - The imports keep both sides.
- **`engine/raid.ts`.** `partyQuotes(c, party, rolled[0]?.classId, replay ? 0 : d.slotLosses ?? 0)`.
- **`ui/V04App.tsx`.** The promotion ceremony is now a Takeover with its own CTA (incoming). Its cameos keep the per-visit keys `promo-a#` and `promo-b#`, and the duplicate old "Back to work" button is dropped.
- **`ui/juice/StatementJuice.tsx`.** It now uses the incoming Takeover, and the confetti is still imported from `reward/RewardHost` (it stays in the first-load chunk).
- **`reward/RewardReveal.tsx`** auto-merged: the reveal is now a Takeover with the inked stamp art, and stays in the lazy chunk.
- **Docs.** `PROJECT_LEDGER.md` keeps both sides' entries. `docs/43` keeps the incoming sudden-death decision row and this branch's streak row.

## Evidence (merged tree)
- tsc: 0.
- Full vitest (`--maxWorkers=2`): 176 files, 2431 passed, 130 skipped, 0 failed.
- `LONG_GUARDS=1 npx vitest run tests/v10-balance.test.ts tests/pkgA-balance.test.ts`: 55/55 (676 s).
- Build: OK. `art-source/*/validate.py`: 16/16 PASS.
- Phone e2e, port 4853 (local config, `/opt/pw-browsers/chromium`, `--retries=1 --trace off`): 107 passed, 1 skipped, 0 flaky.
- Entry chunk: f5a823a 1,833.58 kB raw (554.01 gzip) → merged 1,615.02 kB raw (525.35 gzip), −218.6 kB (−11.9%). Neither the pop-up family nor the wiring pulled the Handbook or the reveal back in: the only importer of `help/handbook` is `HandbookDrawer.tsx`, and the only importer of `RewardReveal` is `lazyScreens.ts`.
- Lazy chunks: HandbookDrawer 32.5 kB, RewardReveal 9.1 kB.
- CSS: byte-identical to f5a823a's (`index-Dosw-oHu.css`).
