# 20261223-claude-v08-firstsession-001

- Change ID: 20261223-claude-v08-firstsession-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, v0.8 implementation agent (WP-03, WP-04)
- Task ID and branch: v0.8 "The Architect Update", designer brief WP-03 and WP-04; worktree branch based on claude/focused-ptolemy-0g8hln @ 4b522fb
- Base commit: 4b522fb
- Status: see ledger entry

## Work performed
- **WP-03, the first session (new companies only).** `newCompany(seed, now, { firstSession: true })` stages dungeon 1 (`engine/firstSession.ts`):
  - a Spikes trap on tiles 2–5, swapped in from elsewhere so the tile counts are unchanged;
  - the starter Goblin Grunt posted in the minion room nearest START along the route; Slime and Shaman at the Dungeon Heart;
  - the first raid's alarms at 4 / 8 / 12 (`gatesFor`; only while dungeon 1 has no raid won or lost); `tutorialMult` unchanged.
- The app uses `newPlayerCompany` (`engine/newPlayer.ts`). It rehearses the first raid with two player models (always the outer corridor; herd toward the best landing) and keeps the first seed variant where the raid is won in 12 or fewer rolls with at least one room fight and one trap hit. The dice stay the seed's real dice. Cost: about 4 variants and 30 ms on average.
  - Why: the staging rules alone give a room fight on only about 40% of seeds and drop first-raid wins from 59/60 to about 53/60.
- **Interim Supervisor.** The first raid won sets `manager = { level: 1, interim: true }` (from `finishRaid`, one fenced line).
  - `stampInterim` (called in V04App's `act`) clocks it in, so it earns from the win, not from install.
  - It earns 25% of the gold and souls, with no gems, gear or XP, under the normal offline cap.
  - It cannot be promoted. On clear, `hireManager` makes it permanent for free (400 waived) and banks its pay first.
  - Home's chip reads "Interim Supervisor · 25%". The office drawer is `ui/InterimSupervisor.tsx`.
  - Save repair keeps `interim` and `since` only when well-formed, and `firstSession` only when `true`.
- **WP-04, the coach.**
  - 7 marks became 4 chips (roll, fork, battle, report). Each chip is one note anchored above its control, with a pulsing, code-drawn paper finger on it. If the control is scrolled away or under the tab bar, the chip scrolls it into view.
  - A chip is marked seen when it appears and stays up only for its moment, so it goes when the player acts. Skip ends the tour.
  - The report chip ends the orientation. After a first win it names the Interim Supervisor.
- **Explainers wait for calm moments.**
  - `forks` and `cards` no longer open inside a raid. They queue on Home from raids 2 and 3, so the first Home visit belongs to the Interim Supervisor.
  - `CalmContext` (DungeonsScreen) blocks every explainer while Auto-path or Auto-continue runs a raid. The forks explainer reads "Auto-path chooses for you" when an autopilot is on.
  - No "affordable" card after a purchase: the treasury card is skipped once a chest has been opened, and the Strategy Board card once a node is owned.

## Evidence & reproducible steps
- `npx tsc --noEmit` clean.
- `npx vitest run --maxWorkers=2`: 60 files passed, 1 skipped; 730 tests passed, 2 skipped. The new `tests/v08-first-session.test.tsx` has 18 tests. `tests/v06-help` and `v07-help` were updated for the 4-step coach and the Home queue.
- Probe (60 seeds, before seed curation; staging rules only):
  - `first` policy: won 54/60, room fight on 22, trap hit on 49;
  - `landing` policy: won 56/60, room fight on 23, trap hit on 54;
  - old first raid: won 59/60 in 24 rolls, room fight on 0.
- After curation (100 seeds): 0 failures, an average of 3.8 extra variants, and at most 24. With the shortcut always taken, the raid is still won 87/100.
- Playwright on a fresh game at 390×844 and 360×640: 12 rolls; the roll, fork, battle and report chips appear; Roll is visible during every chip; after the win, Home shows the Interim Supervisor and its office drawer, and no explainer opens on that first Home visit.

## Outstanding decisions / defects / handoff
- Opt-in by design: tests, fixtures and the simulator still call `newCompany(seed)` unchanged, so the pacing tests are untouched. The simulator does not model the first session yet (fold it in with the WP-01 retune).
- The Incident Report still opens for 1.5–4 s per raid under Auto-continue and closes by itself, as before. No blocking explainer can open during auto.
- A coach mark goes through `act`, which buzzes once (8 ms).
- Art: the paper finger is drawn in code until the ornament atlas cell exists.
- The Home chip label wraps at 390 px. WP-05/11 are reworking that card.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-claude-v08-firstsession-001 -->`
