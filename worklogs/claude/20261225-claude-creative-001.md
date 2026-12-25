# 20261225-claude-creative-001

- Change ID: 20261225-claude-creative-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude (Creative Director sub-agent for the v1 redesign: theme, experience and ChatGPT package keeper)
- Task ID and branch: worktree branch `worktree-agent-a91313619d0846fa2`, reset to local `v1-int` at 882a6cb (v0.11.0). One commit; not pushed; version unchanged.
- Base commit / target branch: 882a6cb / v1-int
- Scope / owned paths: docs/51_CREATIVE_DIRECTION.md (new), docs/52_CHATGPT_V1_PACKAGE.md (new), docs/CHATGPT_QUEUE.md (item 11, one note), docs/style/character-audit/ (new: reference sheets, pilot references, audit scripts), this work log, PROJECT_LEDGER.md. No product code.
- Status: ready for review (first pass; later passes review each package's audits and prototypes)

## Work performed
- **Charter (doc 51):** theme pillars, 14 mobile-feel rules from Tommy's playtest and the Rogue Legend reference (patterns only), 10 art rules, 9 copy-voice rules with shipped examples, 6 "betterment" tests with how to measure each, Priya's five ethics rules plus the standing ones, a one-page pass/fail checklist with verdict definitions, an empty review log.
- **Character style audit (doc 51 §8):** every character file in `src/v04/art/v05` (monsters 360, characters 216, adventurers 8, portraits 3, directors 12, investors 6) measured for fine detail, edge density, paper pieces, gold share and pieces, off-warm accent, head share, fill, silhouette depth and outline rings; sheets built and looked at; in-game check at 390×844.
- **Verdict:** harmonise via a two-treatment hero pilot; do not redo the monsters; redo the champion busts regardless. Style bible (doc 51 §9) with do/don't and reference files.
- **ChatGPT package (doc 52):** §1 character pilot (files, sizes, manifest, validator, prompts, attachments), §2 doc 48 carry-over with B7 Nemesis trophy and B8 stamp, §3 board art direction draft (the pop-up diorama, composable kits for any board shape), §4 item 5 proposed HOLD, §5 item 8 palette correction, §6–9 package sections ready to fill, §10 rollout plan.
- **Queue:** item 11 READY (the lead flips it to GO), one note on items 5, 8, 10.

## Evidence & reproducible steps
- `npm ci` OK; `npm run build` OK (for the in-game check only).
- Metrics: `python3 -I docs/style/character-audit/scripts/{metrics,palette,pieces,chunk}.py` with `CD_OUT=<dir>` (the session ran the same scripts from the scratchpad). Medians in doc 51 §8.1, e.g. gold pieces heroes 18 vs monsters 10–12; paper pieces 165 vs 130–154; fine detail 13.4 vs 11.5–13.1; fill height 0.74 everywhere; off-warm accent core monsters 11% vs heroes 2%.
- In-game: `npx vite preview --port 4793`, Playwright (Chromium `/opt/pw-browsers/chromium`, 390×844, DPR 2) with golden saves `raid-roll` (Autopilot Auto-continue to the first battle) and `20h` (Next raid, the D13 Champion VS card); screenshots copied into `docs/style/character-audit/07-*.webp`, `08-*.webp`. Driver scripts in the session scratchpad (not committed). Preview stopped afterwards.
- Sheets looked at: `01-overview`, `03-palettes`, `04-proportion-grid`, `05-faces`, `06-real-size`, `07-ingame-champion-vs-card`, `08-ingame-battle-d2`, `09-board-and-stage`, `pilot-reference`, `pilot-reference-champion`.
- `python3 scripts/check_ledger.py --staged`: see the ledger entry.

## Outstanding decisions / defects / handoff
- Tommy: pick the pilot treatment (P-A house style, P-B mascot, or keep the heroes) once ChatGPT delivers; P-A also proposes a cool hero faction palette (ivory, sky, navy).
- Lead: flip queue item 11 to GO; confirm or reject the item 5 HOLD; extend `tools/bake-paper-outline.py` to directors, investors, champion busts and office staff (they have no baked edge, only the 2–3 px CSS stack); the `_2` hero variants are fallback-only and the most ornate files (no redraw needed).
- Board team: doc 52 §3 is a draft to reconcile with doc 53.
- Next pass: review each package's audits and prototypes against doc 51 §7, add their art and copy needs to doc 52 §6–9, verdicts in doc 51 §10.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-claude-creative-001 -->`
- Commit message contains the change ID.
