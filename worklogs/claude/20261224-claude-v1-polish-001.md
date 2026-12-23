# 20261224-claude-v1-polish-001

- Change ID: 20261224-claude-v1-polish-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, game UI engineer (v1.0 polish: docs/43 W1, W3, W4, W5)
- Task ID and branch: R-026, R-047, R-057, JUN-12 / R-063 and the small fixes; own worktree, reset to local `v1-int` at
  95ab56e (v0.10.3), rebased onto `v1-int` 9323a16 before committing (that range only touched the ledger, two work logs
  and `tests/e2e/offline.e2e.mjs`)
- Base commit: 9323a16
- Status: built, in review; not pushed; no version bump

## Work performed
Presentation only: no rule, engine or save-format change. `src/v04/engine` was only read. New data is local to this
browser (`dungeon-architect:v04:shift`, like the R-067 play counters) or an optional `visit:<id>` mark in the existing
`seen` list.

- **R-026 shift report** (`src/v04/ui/polish/shift.ts`, `ShiftReport.tsx`). A shift ends after 2 minutes hidden (or 2
  minutes with no heartbeat: a closed tab) or on **Clock out** (Settings, and the foot of Company HQ). The next open
  (a return to the app or a reload) files the ended shift as one card: raids won and lost, gold earned (rises only),
  heroes filed, the best moment (promotion > dungeon clear > merger > biggest win) and the next step from
  `engine/nextStep.ts`, read when the card opens. The card is the shared Drawer (focus, Back/Escape, `useDrawerHold`)
  and opens only when calm: no raid, no statement, no away sheet, memo, tour, ceremony, wallet sheet or Settings, and
  its turn in the guidance queue (new kind `report`). It never pauses Auto-continue: under Auto-continue it waits.
  A clocked-out report is held until the next open. Paper rustle + stamp on open.
- **R-047 "Since you left"** (`polish/headlines.ts`). Up to 3 lines on the away sheet above the tally: who kept which
  dungeon open and for how long (a capped shift as a fact), the best haul (2+ dungeons) or the gear that came in, and
  one thing ready (a free hire, today's Briefing or its rewards, a free Director's Chair). `GUILT_WORDS` guards Priya's
  rules in the tests. The cap line now states a fact ("Supervisors hold up to 8 hours of earnings at a time"; the copy
  half of Decision 9). The scrim scrolls (`place-items: safe center`) and a short screen drops the per-dungeon list
  when the headlines name the best haul.
- **R-057 Tips & memos and New departments** (`polish/memoLog.ts`, `TipsArchive.tsx`). The Handbook (from HQ and
  Company) has a "Tips & memos" page: every unlock memo shown after the rollout baseline, every explainer and the
  first-Home tour and orientation, in the order shown. Memos and tours have "Show me again" (closes the Handbook and
  replays the department's Spotlight tour via a window event the shell handles); explainers "Read again" inline and
  open their Handbook page. HQ shows a "New departments" tray (up to 3, newest first) for departments opened but not
  visited; a row replays its tour, "Mark all seen" clears it; a memo's Show me and an HQ department row mark a visit.
  `FIRST_HOME_TOUR(gate, again)` has a neutral line for the replay.
- **JUN-12 / R-063 desk fold** (`polish/desk.ts`, `GoalsStrip` `desk` prop, `HomeScreen`). On screens ≤ 760 px tall
  the Next party / Director's Chair and Supervisor chips, Today and Long, the to-do list, the Temp Agency / Staffing plan
  / Remodel chips and the "coming up" chip fold into one row: the Now cell (still one tap) and a 48 px "More" toggle
  (`aria-expanded`, `aria-controls`, a dot when a free claim is folded away). The choice holds for the session; a
  Spotlight step that targets anything in the panel opens it and leaves it open. Division tabs go to one line each
  when folded. Board top at 360×640: fresh 310, 3 h 363, 20 h 422 (bar at 568; was 548 / 548 / 741 below the fold).
- **Small fixes:** Remodel footer as a two-row grid (summary, then Undo | Review with the reason wrapping inside; CSS
  only in `v1-polish.css`); a rarity letter tag on gear cells (`RARITY_LETTER`: C U R E L M, A for absurd); axe
  `heading-order`: Crew's Personnel `h2`, card shrine and memo titles `h2`, the shared `Sheet` takes `level={2}` for
  the Incident Report, the statement and the away sheet, threat read and "Your calls" `h3`; the orientation coach's
  Skip 32 → 44 px (the Spotlight Skip was already 44 px); incident cards use the closest ui-kit art (`INCIDENT_ICON`:
  bell, mug, crew, Red Tape bow, winged clock, door, ledger, laurel, spark, die) instead of the memo tile until docs/48
  B5 arrives.
- Tests: new `tests/v1-polish.test.tsx` (27). `tests/v1-a11y.test.tsx`: the shrine/memo focus target is now `H2`.
- Docs: docs/43 (W1, W3, W4, W5, W6 rows; three lead calls in the decisions log), docs/42 open question 4 answered,
  docs/47 §5 and §10 items closed.

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 103 files passed, 9 skipped; 1,604 tests passed, 53 skipped (base 1,577).
- `npm run build`: OK; `[sw] 20 shell files precached`. JS 1,261.7 kB (gzip 384.5), CSS 356.6 kB (gzip 73.0).
- All 11 `art-source/*/validate.py`: PASS.
- Phone smoke (local config importing `./playwright.config.mjs`, Chromium `/opt/pw-browsers/chromium`, port 47723; not
  committed): 48/48 (phone 390×844 and small 360×640, including `a11y.e2e.mjs`).
- axe `heading-order` / `page-has-heading-one` / `empty-heading`, browser, 390×844: 0 on Dungeons, Crew, Hire, HQ, Gear
  and Company of 3h, 20h and state-outcome, on raid-battle/fork/memo/pick/build/roll, and on the statement + away
  sheet (was: Crew and every raid overlay).
- Screenshots (390×844 and 360×640, reviewed): shift report, Settings Clock out and the toast, away headlines (3 h,
  20 h), HQ New departments, Handbook Tips & memos, Dungeons fresh / 3 h / 20 h folded and open, Remodel footer (empty
  and with changes), gear rarity letters, the coach's Skip. Not captured: an incident card in a live battle (none fired
  in the 40 s sampled); its art is asserted in the unit test.

## Risks / follow-ups
- The shift report waits for a calm moment, so a player who leaves Auto-continue running may not see it until they stop.
  PRIYA-06's statement pause and "Overtime" were not built (no Auto-continue stop): a Tommy call if wanted.
- 390×844 keeps the full header; on the 20 h save its board top sits at 735 of 772. Folding there too is one constant
  (`DESK_FOLD_QUERY`).
- The room header's "?" opens a Handbook without the company, so Tips & memos shows from HQ and Company only.
- Still todo in W4: "Staff it" on threat rows. JUN-25's empty-chair glyph on 0/1 desk badges.
- Narrative owner: the new copy (shift report, headlines, Tips & memos, Clock out) is placeholder company voice.
