# 20261225-claude-chatgpt-int-tip-001 — v0.17.0 + v0.18.0 merged into chatgpt-int; CA-1 into wave 2's table

- Change ID: 20261225-claude-chatgpt-int-tip-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Merged `origin/claude/focused-ptolemy-0g8hln` 8d2d865 (v0.17.0 Competitor Analysis wave 2, v0.18.0 the Crew economy). Conflicts: the ledger only (both sides kept). `standIns.ts`, the CSS baseline and every other file merged without conflict; no leftover markers.
- **CA-1 in wave 2's stand-in table, keyed by doc 58 manifest ids:** `STAND_INS.art` (every CA-1 id -> its runtime file) now drives the eight Merger card icons (`card_<id>`, ahead of wave 2's `cards` stand-in, keeping its teal frame) and a new `days` map (day kind -> `day_<kind>`) for the day track. `visitArt.tsx` reads both (two lookups, inline sizing, no new selectors). The walk panels and secret room were already table rows.
- Still waiting for screens: logos (CSS dot), map pins, Intel/Keycard/Shred/Merger seal, tree nodes, the report kit, the Undertow CEO and bust (content `ceo.art`), the doors.
- Tests: `tests/ca1-art-wiring.test.ts` gains the Merger and day-track check (4 tests).
