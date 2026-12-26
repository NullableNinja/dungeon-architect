# 20261226-claude-redesign-orch-001

- Change ID: 20261226-claude-redesign-orch-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Redesign v2 orchestrator (design phase)
- Task ID and branch: Redesign v2 phase 1 (the language and the kit) · claude/redesign-v2
- Base commit / target branch: 7e901f9 (v0.30.0) / claude/redesign-v2
- Scope / owned paths: docs/proposals/redesign-v2/{LANGUAGE.md,AUDIT.md,ROOMS.md,kit/**}, PROJECT_LEDGER.md, this log
- Status: ready for the lanes; design proposal, nothing built into the game

## Work performed
- Confusion and optimization audit of v0.30.0 at 390×844 with the fresh, 3 h and 20 h golden saves (AUDIT.md: F-01..F-20, perf table, words/numbers, taps).
- LANGUAGE.md: 15 clarity rules (10 starred for the lanes), glossary and place names, number formats, six-room layout grammar, header/nav/back rules, type/colour/spacing from the existing tokens, motion, per-screen performance budget, accessibility floor, prototype checklist.
- Kit: kit.css (Package D system.css unchanged + v2 k-* grammar + prototype chrome), kit.js (phone, state switcher, before/after, annotations, live checks, shared chrome builders and number formats), template/index.html (worked example), art/ (core art copied from pkg-D shared and src/v04/art/v05 ui + town bases; sizes.js), before/ (37 live screenshots + forge), tools/snap.cjs.
- ROOMS.md: room ids and lane ownership so cross-links work.

## Evidence & reproducible steps
- npm ci; npm run build (tsc + vite) exit 0; npx vite preview --port 4173.
- Playwright crawl of fresh/3h/20h (scratchpad script, results summarised in AUDIT.md §3–5); node kit/tools/snap.cjs 20h kit/before/forge-20h.webp nav:HQ "^The Forge" → dom 1587, long task 67 ms, 458 KB.
- Template opened from file:// in headless Chromium, states 20h, 20h + sheet, empty: no console errors; live checks all pass except words 83/60 on the 20h state (flagged as "check", by design).
- python3 scripts/check_ledger.py --staged: see commit.
- Not done: Town building interiors could not be crawled headlessly (AUDIT F-18 possible sideways-shift bug, unverified by hand).

## Outstanding decisions / defects / handoff
- Lanes copy kit/template; orchestrator reviews in phase 2. Rule changes in LANGUAGE.md need Tommy's approval where marked.
- F-18 (sideways shift) needs a manual repro by the lead or lane 1.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-orch-001 -->`
