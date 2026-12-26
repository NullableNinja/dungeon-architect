# 20261226-claude-redesign-l3-001

- Change ID: 20261226-claude-redesign-l3-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 Lane 3 designer (gear and money)
- Task ID and branch: Redesign v2 Lane 3 audit; branch claude/redesign-v2-lane3
- Base commit / target branch: 7e901f9 (v0.30.0) / claude/redesign-v2-lane3 (no PR; the orchestrator integrates)
- Scope / owned paths: docs/proposals/redesign-v2/lane3/ (AUDIT.md, before/, tools/), PROJECT_LEDGER.md, this log. No src/, no package.json, no gh-pages.
- Status: audit ready for review; prototypes wait for the orchestrator's kit (branch claude/redesign-v2 not on the remote yet at the time of this commit)

## Work performed
- Audited the Lane 3 rooms (Gear, the Forge, the Treasury, the HQ desk, the wallet) on the local v0.30.0 build at 390×844 on the fresh, 3h and 20h golden saves.
- Took 25 "before" screenshots (lane3/before/, WebP q72).
- Listed 36 confusion points: G1–G9, F1–F6, T1–T6, H1–H5, W1–W4.
- Counted taps for the key tasks, and measured the render cost at 4× CPU.
- Main findings:
  - the stockroom's 200 cap silently sells loot (a 2-item crate revealed 1 item; Claim all's +8 gear showed 4);
  - Optimise spent 407 of 410 gold at 3h;
  - the item file has no Equip button and no comparison;
  - the wallet lists 4 of 9 resources;
  - the HQ tile "Competitor Analysis · vouchers" counts Exit Interview vouchers, not Travel Vouchers;
  - the Forge keeps 1,587 DOM nodes for a folded list.

## Evidence & reproducible steps
- `npm ci && npm run build` exit 0 (tsc + vite). `npx vite preview --port 4883 --strictPort`.
- Walkthroughs: `node docs/proposals/redesign-v2/lane3/tools/walk.cjs <save> <prefix> '<steps json>'` (Playwright, the pre-installed Chromium). `AWAY=1` keeps the fixture's lastActive, so the away sheet shows.
- Perf: `node docs/proposals/redesign-v2/lane3/tools/perf.cjs`; 20h save, CPU throttle 4, DPR 2, 3 runs. Medians: Gear open 154 ms / 1,602 nodes, Inventory 195 ms, Forge 100 ms / 1,587 nodes, Optimise 119 ms, HQ 98 ms, wallet 67 ms.
- Not done: physical device, sound, or a screen reader pass. The perf numbers have no GPU and are only for comparing builds with each other.

## Outstanding decisions / defects / handoff
- Rule-change proposals are flagged in AUDIT.md §4 for Tommy:
  - a loading dock instead of auto-selling at the cap;
  - a gold floor for Optimise;
  - moving contracts out of the Treasury;
  - renaming Exit Interview vouchers;
  - dropping the "+" from the HUD coins.
- Next: wait for the kit (`docs/proposals/redesign-v2/kit/`, `LANGUAGE.md` on claude/redesign-v2), then build the five prototypes.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l3-001 -->`
- Commit message must contain the change ID.
