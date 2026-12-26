# 20261226-claude-redesign-l1-011

- Change ID: 20261226-claude-redesign-l1-011
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: the lead's edge test: does the current Town art look better without the baked die-cut edge? · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at 0dd25f8 · hand-back to the lead (@parent); no PR
- Scope: docs only: new `lane1/town-a2-noedge/` (index.html, shots, two before/after comparisons), `_shared/street.js` (a `noedge` option), `_shared/street.css` (takings amount no-wrap), refreshed shots for a1–a3, README. No src/, no tools/, no art-source changes (the masters are only referenced).
- Status: answered — clearly better.

## What was done
- Found the un-baked masters: `art-source/town-library/<id>/<id>-base.png` (what tools/process-v05-art.py `town()` reads before tools/bake-paper-outline.py). Measured the 3 px edge ring: masters average RGB 137/77/58 (tavern) — dark paper, no outline of their own; the baked runtime tavern averages 221/210/199 (white).
- street.js `noedge`: facades, lamps and signposts load from the masters; lit windows keep the runtime overlays (same 2× canvas, same boxes).
- town-a2-noedge = A2 After hours with `noedge: true`; same lighting, plates and beam. Shots fresh/3h/20h at 390×844 (2×) and side-by-side comparisons (baked left, un-baked right).

## Tests
- review.cjs: town-a2 and town-a2-noedge 7 states each, fails 0, banned 0, errors 0.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-011 -->`
