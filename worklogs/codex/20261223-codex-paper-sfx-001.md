# 20261223-codex-paper-sfx-001

- Change ID: 20261223-codex-paper-sfx-001
- Date/time (timezone): 2026-12-23 UTC
- Actor / role: Codex, procedural gameplay audio
- Task ID and branch: Doc 33 C1, codex/v08-paper-sfx
- Base commit / target branch: 1913026, claude/focused-ptolemy-0g8hln
- Scope / owned paths: src/v04/audio/paperSfx.ts, src/v04/audio/README.md, tests/paper-sfx.test.ts, tools/sfx-audition.html, PROJECT_LEDGER.md, this work log
- Status: Ready for review

## Work performed

- Delivered all 18 document IDs as original synthesized cues. Each call schedules into the supplied output with deterministic timing and noise, normalized volume and pitch, and bounded source durations. Chest, seal and foil cues vary with rarity.
- Added a standalone Vite audition page. Its buttons request audio from a click or keyboard activation and use each cue's minimum gap. The game retains control of actual Sound preference, throttling and trigger placement.

## Evidence & reproducible steps

- `npx vitest run tests/paper-sfx.test.ts` exited 0, with `Test Files  1 passed (1)` and `Tests  40 passed (40)`. The fake verifies cue catalog, output connections, gain bounds, start/stop times, seeded buffers, zero-volume behavior, rarity variation, offset and pitch normalization.
- `npm run build` exited 0. `tsc --noEmit` and Vite build completed. Vite reports its app bundle size advisory.
- `npm test` exited 0, with `Test Files  62 passed | 1 skipped (63)` and `Tests  837 passed | 2 skipped (839)`.
- On `npm run dev`, headless Chromium at 390×844 opened `/tools/sfx-audition.html`, exposed 18 working cue buttons and seven rarity options, and activated the real context with no page errors. OfflineAudioContext rendered common and legendary forms of every cue at both 44.1 kHz and 48 kHz. Measured peak samples were 0.023–0.180, with zero samples above 0.000001 outside the cue intervals.

## Outstanding decisions / defects / handoff

- Claude owns the caller wiring from doc 33 C1. Verify first-tap activation on physical iOS and that Sound off blocks new playback.
- Review relative loudness and character on a phone. In particular, check audibility of the dice taps and campfire crackles and balance the foil and alarm tails against other game sounds. Device listening was not performed.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261223-codex-paper-sfx-001 -->`
