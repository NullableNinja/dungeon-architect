# 20261224-claude-v1-guidance-001

- Change ID: 20261224-claude-v1-guidance-001
- Date/time (timezone): 2026-12-23 (America/Chicago)
- Actor / role: Claude, guidance team (onboarding and guidance UX) under the lead developer
- Task ID and branch: docs/43 W4 "Guidance and clarity" (C6); worktree branch off claude/focused-ptolemy-0g8hln
- Base commit: 134bfc1 (v0.9.2 + doc 43)
- Status: see ledger entry

## Work performed
Presentation only: no rule, price or rate changed; nothing new is required in a save (one optional `seen` mark, `spot:first-home`). No emoji (cues are drawn SVG ticks and crosses). Styled through the theme09 tokens. Other teams' files (raid.ts, BattleView, ceremonies, sounds) untouched; nav-team files (V04App, HomeScreen) got only small mount points.

- **R-049 next-step helper.** `src/v04/engine/nextStep.ts`: a pure ranking. Free blockers first (idle monsters while desks are empty, an empty frontier boss desk, an empty Director's Chair, a finished Briefing objective, Collect all), then the smaller free wins (Interim, promotion, free hire, free training level, unworn upgrades, Case Files page), then Get Stronger's paid fixes (the same `apply`), then the cheapest upgrade with the gold to go, then "Win raids". The Now cell shows row 1 (only row 1 is ranked per render: ≤1.2 ms on the 20 h save); "What should I do next?" under the strip opens the ranked list (`src/v04/ui/guide/NextStep.tsx`), whose Go runs the thing or a Spotlight.
- **R-050 Spotlight + R-023 one queue.** `src/v04/ui/guide/Spotlight.tsx` (dim with a cut-out ring, paper finger, one line, Next/Done, Skip, Escape, focus to the chip and back, `aria-describedby` on the control, reduced-motion safe, gives up after 10 s if the control never appears; when the next step's control appears only after a tap, the chip says "Tap the highlighted control"). `src/v04/ui/guide/queue.ts`: memos, explainers and tours take turns; the Orientation offer hides while any of them (or a drawer) is up. `tours.ts`: a micro-tour for every tiered department. "Show me" now files only its own memo row, lands on the department's Spotlight, and the remaining rows come back after the tour. A new company's first Home points at the empty boss room once.
- **R-075 / R-046.** Eight Handbook pages (Red Tape, Remodel, Temp Agency, room levels, build sites, memos, Exit Interview vouchers, Divisions), numbers read from the engine; nine glossary terms (Red Tape, Permit, Synergy, Temp, Voucher, Division, Room level, PWR, Resisted). Term mounted on the statement (Theft, Bones, voucher), the Staffing plan (PWR, temps), Remodel (Synergy, Permit) and the Temp Agency. Handbook rows wait for their department ("Opens after Dungeon 4"), via `PAGE_FEATURE`/`pageLock` in seen.ts. Term buttons now have a glossary label and a 44 px tap area. The new ids live in handbook.ts placeholders (like v0.7), not handbook.json, so the ui-kit validator lists are unchanged.
- **R-018 why-can't-I.** `src/v04/engine/whyNot.ts` + `WhyNot`: Promotion ("Train every attribute to 10 (5 to go: Might 0/10…)" / "Win 1 more raid for your review"), Fill with best available, Fill this dungeon, Fill every empty desk, room/trap upgrades and trap build ("Need N more gold"), supervisor Hire and Level up, Remodel Review, Roll during a fork/card/build/memo (the greyed button reads "Choose a corridor"), Next dungeon (label and title).
- **R-019 choice cues.** `src/v04/engine/choiceCues.ts`: forks get a tick/cross from Auto-path's own scoring, "~N% of their HP" on trap landings and an "Auto-path pick" sticker; memos get the quote's tone, the hero-damage share and an "Auto-continue pick" sticker.
- **R-007 first session.** Premise on the first Incident Report (the report now starts at its top when it is taller than the phone); the first loss points at the empty boss room with a "Staff the …" button and Spotlight; under an autopilot, "Try this one by hand" at the 3-loss wall, "Play the next raid by hand" before a new dungeon and "Play this one by hand" on a new dungeon's first Incident Report (each only turns the autopilot off).
- Tests updated for the intended changes: the fresh strip's Now cell is the empty Mini-boss room (not the free hire); "Synergy" is a glossary term now; the disabled Fill button carries its reason. e2e helpers dismiss a Spotlight tip (`dismissTip`).

## Evidence & reproducible steps
- `npx tsc --noEmit`: clean.
- `npx vitest run --maxWorkers=2`: 94 files passed, 9 skipped; 1,357 tests passed, 52 skipped (new: tests/v10-guidance.test.tsx, 20 tests, including the 8 h golden save "Post 9 idle monsters" first and no paid row above a free blocker on 10 golden saves, the Spotlight in jsdom, and V04App's "Show me" filing one row).
- `npm run build`: OK (the existing >500 kB chunk warning only).
- `art-source/*/validate.py`: 11/11 PASS.
- Phone smoke (local config importing `./playwright.config.mjs`, executablePath `/opt/pw-browsers/chromium`, port 4791; not committed): 40/40.
- 390×844 screenshots (not committed): helper panel, Spotlight steps 1–2, Handbook Red Tape page and locked contents, Promotion and Fill reasons, fork and memo cues, first Home Spotlight, first-raid premise.

## Outstanding decisions / defects / handoff
- Copy is placeholder for the narrative owner (pages, glossary, tour lines, premise, invites).
- Not built: Tips registry and "Tips & memos" archive (R-057), the "New departments" tray (the memo comes back instead), a per-tip Settings switch, "Staff it" inside the Incident Report threat rows, Resisted mounted on the card shrine (the Term button would become the e2e helper's first card).
- The nav overhaul can move `NextStepButton` and `SpotlightHost`; both are self-contained.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261224-claude-v1-guidance-001 -->`
