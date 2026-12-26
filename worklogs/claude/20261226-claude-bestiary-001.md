# 20261226-claude-bestiary-001

- Change ID: 20261226-claude-bestiary-001
- Date/time (timezone): 2026-12-26 UTC
- Actor / role: Claude, Bestiary + story designer (content and lore), sent by the lead
- Task ID and branch: Bestiary, story spine and audio brief · claude/bestiary-story
- Base commit / target branch: 4ca53a0, with claude/redesign-v2 merged in (a28c97e) for the kit / claude/bestiary-story
- Scope / owned paths: docs/75_BESTIARY_AND_STORY.md, docs/76_AUDIO_BRIEF.md, docs/proposals/bestiary/** (bestiary.json, tools/, shots/), docs/proposals/redesign-v2/bestiary/** (bestiary/, story-beat/), PROJECT_LEDGER.md, this log. No src/, no package.json, no gh-pages.
- Status: proposal ready for Tommy's review; gem amounts draft pending the economy designer and the monetization planner

## Work performed
- Read AGENTS.md, CLAUDE.md, the ledger, docs 10, 43 (2026-12-26 decisions), 51, 55, 57, the Redesign v2 LANGUAGE.md, ROOMS.md and kit; the content files (monsters, adventurers, parties, directors, dungeons) and engine data (types, data07, album, lifetime, nemesis, unlocks, sound).
- Merged origin/claude/redesign-v2 twice (9fc424f, then a28c97e) to use the kit and the glossary rows (Bestiary, Dossier, Page) the orchestrator added.
- Wrote bestiary.json (schema v1, about 15,600 words): 32 monster dossiers, 13 Lord board biographies, 13 site reports, 8 class wanted posters with HR complaints, 3 champions, the Nemesis, 12 story parties + 7 proposed (doc 57), the 13-beat story spine with the cycle-two hook, 26 pages with gem amounts, the layer rules, the live-stat sources and the art needs.
- Wrote doc 75 (structure, layers, save fields, migration backfill, page and gem table, pacing from the golden saves, story spine, content counts, art list, build estimate, decisions) and doc 76 (the music brief: cue list, loop lengths, adaptive rules, 13 boss signatures, delivery spec, four sourcing routes with rough costs).
- Built two kit prototypes: bestiary/bestiary (12 states: home fresh/3h/20h, Mezzanine page, one monster through five real saves at every layer, Knight wanted poster, Grundel board biography, page-complete ceremony) and bestiary/story-beat (D1, D7, D13 memos). Generator and validator in docs/proposals/bestiary/tools.

## Evidence & reproducible steps
- `python3 -I docs/proposals/bestiary/tools/validate.py .` → PASS: 32 monsters, 13 lords, 13 sites, 26 pages, 610 new gems (ids match monsters/dungeons/adventurers/parties.json; every art path exists; no exclamation marks or emoji in copy).
- `python3 docs/proposals/bestiary/tools/build_prototype.py .` rebuilds both rooms byte-identically from bestiary.json and the golden saves (tests/fixtures/saves, seed golden-a).
- Playwright (pre-installed Chromium) on file://, every state at 390×844: no console errors. Kit live checks pass on home fresh/3h/20h, the page grid and dossier L0/L1. Remaining "check" rows: word budget and C7 on the reading screens (dossier L2–L4, poster, biography; exception requested in doc 75 §9), and the ceremony state's HUD/tomato rows (the room's one type is `list`).
- Pacing measured with the extractor (doc 75 §5): Day One completes by the 1 h save; at 20 h five new pages are ready, worth 110 gems.

## Coordination
- Sent to the orchestrator (session_019NhYc7GTnWroWWSymHyLQF): prototype paths, glossary rows (since added at orch-009), the Case Files move, and a request for the intro designer's session id.
- Sent the draft gem table to the economy designer (session_019NhYc4CAjpysj5pShEqjom) and the monetization planner (session_019NhYc6j6tNZTdhXbRkTdab). No replies at commit time; amounts are marked draft.

## Outstanding decisions / defects / handoff
- Tommy: doc 75 §12 (Case Files into the Bestiary, 610 gems, Emeritus pays none, the layer-3 rule, the story canon, the proposed parties, the Ground Floor split, the gear wing) and doc 76 §8 (sourcing route, budget, palette, music on by default).
- The narrative owner: voice pass on bestiary.json (every entry status "draft").
- The lead: build per doc 75 §11 (4–5 bursts) after Tommy's decisions.
- Counters marked † in the prototype don't exist yet; they're estimated from company totals.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-bestiary-001 -->`
