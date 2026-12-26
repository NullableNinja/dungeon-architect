# 20261226-claude-redesign-l3-008

- Change ID: 20261226-claude-redesign-l3-008
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3, the economy designer's draft ladder and Partners; branch claude/redesign-v2-lane3
- Base commit / target branch: 0999a98 / claude/redesign-v2-lane3
- Scope / owned paths:
  - docs/proposals/redesign-v2/lane3/: shared/l3.js, gear, forge, hq-desk, wallet;
  - kit and LANGUAGE.md, refreshed unchanged from claude/redesign-v2 cf03dac;
  - PROJECT_LEDGER.md and this log.
- Status: ready for review

## Work performed
- The draft ladder (doc 70 main option, LANGUAGE §3b) goes into shared/l3.js as LADDER: takings, level cap, grade and rank cap per dungeon.
  - Grades unlock: uncommon D3, rare D5, epic D7, legendary D9, mythic D11, absurd D13.
  - Level caps follow the table: 15 / 30 / 45 … 160.
- Magnitudes (N10): every gold amount, with bones folded in, is moved by one factor per save, M = the ladder takings at the frontier ÷ today's takings.
  - 3h (D3): M = 188.
  - 20h (D13): M = 6.7e30, so gold reads 4.72aa.
  - Prices keep their minutes-of-income cost.
  - Power, souls, gems, stats and affixes are not rescaled.
- Partners use the economy designer's draft B:
  - +3% each;
  - offer ⌊(D−3)^2.2⌋, which is 158 at D13;
  - chip "Partners 0 · offer +158", or "Investors: D5" before D5;
  - "worth it now" when a sale doubles the bonus.
- Lock chips use the kit's "… at Dungeon N" form.
- The In-tray takings line is built from the numbers, so it gets the magnitude.
- Gear notes record that the 3h save predates the ladder: it holds two Rare items before D5.

## Evidence & reproducible steps
- review.cjs: lane3 forge, gear, hq-desk, treasury and wallet all at fails 0, banned 0, errors 0. The review outputs are not committed.
- tools/check.cjs: every state passes, apart from the noted C1 = 0 and the ceremony HUD checks.

## Outstanding decisions / defects / handoff
- Everything here is draft numbers pending Tommy.
- K.fmt aa suffixes render, e.g. 4.72aa and 180Dc.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-008 -->`
