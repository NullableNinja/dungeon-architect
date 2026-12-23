# 20261224-claude-audit-priya-001

- Change ID: 20261224-claude-audit-priya-001
- Date/time (timezone): 2026-12-23 (America/Chicago); 2026-12-23 UTC
- Actor / role: Claude sub-agent, "Priya" persona (live-ops and retention designer), overnight audit
- Task ID and branch: overnight game audit (Tommy: fun, the "X factor", tips and guidance, several perspectives); worktree branch `worktree-agent-abe8a5e38be67b332`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: 00f1bfb (live v0.9.1 plus the Vera and Marcus audits). v0.10 was built from local `v10-int` at a0487f7 in a detached scratch worktree and played on a second preview port; no v0.10 code was changed.
- Status: see ledger entry

## Work performed
- Read AGENTS.md, docs/02, 17, 35, 37, the Marcus audit (built on, not repeated) and docs/40 on `v10-int`.
- Played the game in Playwright Chromium (390×844, isMobile, hasTouch):
  - a fresh company by hand: first hire, the guided first raid, raids 2–3;
  - the same company under Auto-continue at 4×, about 10 minutes, with a save-state watcher;
  - golden saves 8h, 20h and state-buyout (loaded before app start with an init script);
  - v0.10 at 3h and 8h by hand with Skip disabled (stances, the Red Tape complaint, Workplace Incidents).
- Read code for what the eye can't check:
  - `sound.ts`: `win` and `lose` are defined and never played; the roll uses `card`;
  - `DungeonsScreen.tsx`: the dungeon clear is one paragraph;
  - `daily.ts`: the streak resets on a missed day;
  - `data05.ts`: offline cap 8 h, or 12 h from rank 4; dungeon names cap at "III";
  - `monsterLooks.json`: 336 looks across 32 types, no collection screen;
  - `album.ts`, `goals.ts`, `away.ts`, `RaidView.tsx`, `Unlocks` and the reward reveal.
- Wrote `docs/audits/2026-12-24-priya-retention.md`. It has:
  - the reference-game gap table: Monopoly GO, Capybara Go, Royal Match, Coin Master, Archero/Survivor.io, AFK Arena and Cookie Clicker;
  - the juice audit (18 moments plus a sound inventory), the session-loop map, collection and goals, social, and ethics;
  - 26 findings PRIYA-01…26 and the ranked X factor plan with a build order.
- No gameplay code changed. No tests were added (design only).

## Evidence & reproducible steps
- Build and serve: `npm ci && npm run build && npx vite preview --port 4222`. For v0.10: `git worktree add --detach <dir> v10-int`, `npx vite build` and `npx vite preview --port 4223` there.
- **Scripts** (scratchpad, not committed), all under `/tmp/claude-0/s/497567161513/scratchpad/pw/`:
  - `drive.cjs`: a step runner;
  - `play.cjs`: a scripted hand or auto play loop with keyword screenshots;
  - `watch.cjs`: reads the saved raid stage every 2 s.
  - Each takes `PORT` and `FIXTURE` (a golden save injected with `addInitScript` before the app starts).
- Screenshots: 148 PNGs in `/tmp/claude-0/s/497567161513/scratchpad/priya/`; the ones cited are listed in the report appendix.
- **Measured:**
  - 24-tile raid at 4× under Auto-continue ≈ 75 s (watcher log);
  - the away sheet holds Auto-continue mid-raid by design (v0.9.1 `useDrawerHold`), confirmed as the cause of a 138 s pause;
  - a fresh company lost D1 raid 3 more than once with the Mini-boss desk unstaffed.
- **Counts:** 26 findings: High 8, Medium 13, Low 5. Juice 9, Loop 5, Collection 4, Hook 3, Event 2, Social 2, Ethics 1. 14 presentation only.

## Outstanding decisions / defects / handoff
- **Approvals:** rule-changing findings need Tommy's approval: PRIYA-04 (rollout move, with MARCUS-06), -05 set rewards, -07, -08, -09, -10, -15, -18, -20, -21, -24, -25. Presentation-only findings (01, 02, 03, 06, 11, 12, 13, 14, 16, 17, 19, 22, 23, 26) can go to the lead for a v0.10.x pass.
- **Ordering:** PRIYA-08, -09 and -24 should be simulated after the MARCUS-01/-02/-15 balance pass, so new rewards and directives don't feed the trap-chain runaway.
- **Not done:** no real-player test, no device test, and sound was not heard (read from code). Fun is Tommy's call.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-priya-001 -->`
