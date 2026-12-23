# 20261224-claude-audit-jun-001

- Change ID: 20261224-claude-audit-jun-001
- Date/time (timezone): 2026-12-23 (America/Chicago); 2026-12-23 UTC
- Actor / role: Claude sub-agent, "Jun" persona (senior UX designer and accessibility specialist), overnight audit
- Task ID and branch: overnight game audit (Tommy: tips and guidance, "click here" prompts, several perspectives); worktree branch `worktree-agent-ab1d0019a3fc94878`, reset to `origin/claude/focused-ptolemy-0g8hln`
- Base commit: b050baa (live v0.9.1 plus the Vera, Marcus and Priya audits)
- Status: see ledger entry

## Work performed
- Read AGENTS.md, docs/35 (feature rollout) and docs/37 (theme case study), plus the Vera, Marcus and Priya audits. This audit builds on them and does not repeat them.
- Played the game in Playwright Chromium:
  - **viewports:** 390×844 and 360×640 (isMobile, hasTouch), 768×1024, 1280×800 (keyboard), 844×390 landscape, and 200% text (root 32 px);
  - **fresh company by hand:** hire, Incident Report, the four-chip guided raid, the Home after raid 1, the Staffing plan;
  - **raid fixtures:** roll, fork, build, memo, pick, battle and outcome;
  - **golden saves:** 0.5h, 1h, 3h, 8h, 20h, state-buyout and state-item-audit, with every tab scrolled and every popup logged;
  - **memo:** a scratch copy of 1h.json with `unlocks:baseline` set, to see a department memo (fixtures not edited).
- **Measured:**
  - axe-core, installed in /tmp/axe only, 30+ runs;
  - an in-page metrics script (text under 12 px, targets, names);
  - pixel contrast sampling;
  - a token contrast matrix;
  - colour-vision simulation of the board legend (CIELAB ΔE);
  - keyboard Tab order and dialog focus probes.
- **Read code:**
  - the help system (`help/Coach.tsx`, `Help.tsx`, `seen.ts`, `handbook.ts`, `content/handbook.json`);
  - `engine/unlocks.ts`, `Unlocks.tsx`, `engine/goals.ts`, `AwayGoals.tsx`;
  - `HomeScreen.tsx`, `StaffingPlan.tsx`, `TavernScreen.tsx`, `GearScreen.tsx`, `CrewScreen.tsx`, `V04App.tsx`, `paper.tsx`;
  - `theme09.css` and `index.html`.
- **Wrote `docs/audits/2026-12-24-jun-ux-a11y.md`.** It contains:
  - a 28-row confusion map and a critique of the existing guidance;
  - a guidance-system design: principles, the Spotlight tap-here pointer with micro-tours for 25 moments and departments, the "What should I do next?" helper with mock panels, 24 mock tips, and "why can't I?" copy for 12 disabled buttons;
  - IA, clarity, accessibility and responsive sections with measurements;
  - 30 findings JUN-01…30 and a ranked top 10.
- No app code changed. No tests added (design and audit only).

## Evidence & reproducible steps
- **Build and serve:** `npm ci && npm run build && npx vite preview --port 4223`.
- **Scripts** (scratchpad, not committed), in `/tmp/claude-0/s/497567161513/scratchpad/junpw/`:
  - `drive.cjs`, `play.cjs`, `tour.cjs`, `sample.cjs`, `px.py`, `measure.js`, `focus.cjs`, `focus2.cjs`;
  - each takes `FIXTURE` (a golden save injected before app start), `VW`/`VH` and `MOBILE`.
- **Screenshots and JSON:** about 190 PNGs plus `axe-*.json` and `measure-*.json` in `/tmp/claude-0/s/497567161513/scratchpad/jun/`.
- **Key measurements:**
  - **Dialog focus:** drawers are `aria-modal` but focus stays on the opener and Tab reaches the background; the Incident Report leaves focus on BODY.
  - **Names:** wallet buttons are named "410"/"1"/"9.7K"/"0".
  - **axe:** `label-content-name-mismatch` ×8 on fresh Home; `aria-allowed-role` ×118 (3h) and ×200 (20h) on Gear.
  - **Text size:** tab labels 10.56 px, labels 9.92 px, board sticky notes 8.96 px.
  - **Contrast:** tomato small text 4.46:1, focus ring on basalt 2.94:1.
  - **CVD:** tritan Hero aid vs Perk ring ΔE 17.
  - **Glossary:** `<Term>` used 0 times.
  - **Leaks:** the Temp Agency is offered in the Staffing plan on a fresh company.
  - **Wrong explainers:** "Rank 3 opens the Forge" (Forge open since D1); "Rank 2 opens Fine-Tuning … Strategy Board" (Board opens at D3).
- **Counts:** 30 findings. High 6, Medium 17, Low 7. Guidance 10, IA 5, Clarity 5, Accessibility 7, Responsive 3. 28 presentation only.

## Outstanding decisions / defects / handoff
- **Tommy:**
  - JUN-14: gate the Temp Agency in the Staffing plan, or open it from the start as the empty-boss-desk answer. This is a rollout decision.
  - JUN-03: remapping the Fine-Tuning explainer to the Strategy Board.
  - Everything else is presentation, for the lead developer.
- **Copy:** JUN-02 and JUN-07 Handbook pages, and the mock copy in §3, go to the narrative owner for voice.
- **Not done:** no VoiceOver or TalkBack run, no physical device, no first-time player test. The Daily Briefing, Divisions, Item Audit and Case Files screens were opened and code-read, not played through.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-audit-jun-001 -->`
