# 20261226-claude-redesign-l1-010

- Change ID: 20261226-claude-redesign-l1-010
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: the lead's follow-up after Tommy's verdict on the street art · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at 43fae62 · hand-back to the lead (@parent); no PR
- Scope: docs only: `lane1/TOWN_ART_REQUEST.md` (rewritten as the main deliverable), the three street variants' labels, README. No src/, no art-source changes.
- Status: ready for the lead to queue for ChatGPT.

## Changes
- TOWN_ART_REQUEST.md is now a paste-ready ChatGPT queue item: art direction (adult dusk diorama, muted palette, painted light, no white outlines, characters unchanged), three word-only references, one shared camera (900 px facades, ground line on the bottom edge, eye level 300 px, storey and step heights, a blank hanging sign plate per facade), the S1–S3 asset table with sizes and layers (13 facades incl. a merged `memo`, sky, three skyline layers, road, lamp, fog, embers, props), files/manifest v2 (`edge: false`, `sign` box), validator extensions (900 px, no white rim, sign box, seamless strips with a 512 px seam crop), a contact sheet and phone crop per batch, and a copy-paste prompt. Matches doc 59, art-source/town-library and tools/process-v05-art.py `town()` conventions.
- Engineering note for the lead: the processor bakes the 9 px white edge on every Town base (bake-paper-outline.py); skip it for `edge: false`, add the skyline/fog strips, carry `sign` boxes into artLibrary.json.
- town-a1/a2/a3 relabelled "layout and lighting, final art pending" (title, summary, page title).

## Tests
- review.cjs: town-a1/a2/a3 fails 0, banned 0, errors 0.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-010 -->`
