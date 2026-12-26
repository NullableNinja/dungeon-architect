# 20261226-claude-redesign-l1-009

- Change ID: 20261226-claude-redesign-l1-009
- Date/time (timezone): 2026-12-26, UTC
- Actor / role: Claude (Redesign v2, Lane 1 designer: the core loop)
- Task ID and branch: the lead's top priority after Tommy picked the street: iterate town-a hard · `claude/redesign-v2-lane1`
- Base commit / target branch: lane 1 at 0988e94 · hand-back to the lead (@parent); no PR
- Scope: docs only: new `lane1/town-a1/`, `town-a2/`, `town-a3/` (index.html + 390×844 shots), `_shared/street.js`, `street.css`, `townart.js`, `TOWN_ART_REQUEST.md`, README. No src/.
- Status: ready for Tommy's pick.

## What was done
- A street engine on existing art + CSS: layered depth and parallax; one ground line and scale (the live TOWN_ART display sizes × a per-variant factor); a CSS colour grade on facades (a masked dusk wash was tried first and dropped: CSS masks from file:// are CORS-blocked); lit windows from artLibrary.json boxes (large panels toned down); lamp glow and pools; fog; embers; brass sign plates; a beam on the next place; the street opens centred on it.
- Variants: A1 Dusk walk (×1.45, volcano glow), A2 After hours (×1.6, night grade, windows carry the light, strong beam), A3 Street level in the fog (×1.9, low camera, blurred skyline, big dark foreground lamps, bunting, heavy fog).
- Same states and real numbers as the earlier homes (fresh, 3h, 20h, busy, caught, ready, intro.b4).
- TOWN_ART_REQUEST.md: ten assets that would lift the street past CSS.

## Tests
- review.cjs: town-a1/a2/a3 7 states each, fails 0, banned 0, errors 0. Screenshots at 390×844 (2×) checked by eye for fresh and 3h side by side.
- `python3 scripts/check_ledger.py --staged`.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261226-claude-redesign-l1-009 -->`
