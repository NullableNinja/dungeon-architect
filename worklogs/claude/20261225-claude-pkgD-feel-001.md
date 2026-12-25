# 20261225-claude-pkgD-feel-001

- Change ID: 20261225-claude-pkgD-feel-001
- Date/time (timezone): 2026-12-25 UTC
- Actor / role: Claude, front-end engineer (Package D feel and the HQ desk, sub-agent of the lead)
- Task ID and branch: Package D feel step 1, collect and the odometer (docs/proposals/pkg-D §6, prototype 04); worktree branch worktree-agent-acedf2bcac5bb8a7b
- Base commit / target branch: 0cd5b60 (v0.19.0) / claude/focused-ptolemy-0g8hln (the lead merges; not pushed)
- Scope / owned paths: src/v04/ui/system/{Odometer.tsx, collect.ts, feel.css, feel.ts}; src/v04/ui/shell/Hud.tsx; src/v04/ui/AwayGoals.tsx (the away sheet's collect, the goals strip's collect); tests/v1-odometer.test.tsx. Shared-file touches: V04App.tsx (the HQ pill's collect, two imports), RaidView.tsx (the raid wallet line only), away.css (dead chit rules removed), tests/fixtures/css-baseline.json.
- Status: done

## Work performed
- **One Odometer** (`system/Odometer.tsx`): rolling digit columns moved by the Web Animations API (transform only; the 0–9 strip is CSS content, so the DOM text is only a visually hidden copy of the final value). 400 + 160·log10|Δ| ms up (capped at 1,200), 250 ms down with a red tint, a 2% dip and a descending tick; full digits below 100K (`odoText`), so a +27 rolls 45,000 → 45,027; the unit letter flips when the shape changes. Reduced motion: no roll, a 300 ms highlight, the sounds stay. Pack 2's `odometer_tick` (up to 8, rising pitch) and `odometer_land` are wired for the HUD gold and the raid wallet.
- **The wallet hold**: `holdOdometer(keys)` keeps the HUD number still while a collect's chits are in the air; the first landing releases it; a safety timer always does.
- **Collect** (`system/collect.ts`, `collect(spec, pay)`): the press haptic, the source burst (rows 80 ms apart), the "+N" at the source, up to 10 chits (cap 12) on ±40 px arcs, 450 ms, 30 ms apart; each landing bumps its stub (1.06, the last 1.12) one semitone up (cap 8); the first landing starts the odometer and fires the tick haptic; "+46.0K · 56 min of work" under the wallet for 1.5 s. The engine pays one frame after the paint (`afterPaint`). Reduced motion: no travel or hold, the "+N" fades in place.
- Used by the away sheet's Collect all (the sheet falls only after the last chit lands), the goals strip's Collect, and the HQ pill (quick action). The HUD (gold and souls) and the raid wallet (gold and souls) are odometers.
- **Spend**: the HUD odometer ticks down, and a "−N" floats at the control the player just pressed (`recentPress()` in feel.ts records the last touched or clicked control). Covers training and every other gold spend without touching each button.
- The old `Odometer` and `flyChits` in AwayGoals now delegate to the system; away.css loses its dead `.v8-chit` / `.v8-odo` rules (baseline lowered).

## Evidence & reproducible steps
- `npx vitest run tests/v1-odometer.test.tsx` 11/11 (odoText, rollMs, the column plan, the final value is the only text, the hold, the sounds, collect pays after the paint and holds until the first landing, reduced motion).
- The 17 test files that render the HUD, the away sheet, the goals strip or the raid: 305/305.
- Screenshots (DSF 2, 390 × 844 and 360 × 640, the 8 h golden save, animations slowed ×0.12 through CDP to catch the flight): scratchpad pkgD-feel/01-*.png. Seen: chits arcing from the haul to the stubs, the digits mid-roll, the caption under the wallet; 0 text under 12 px and 0 targets under 44 px on the away sheet.
- Full gates: see the commit's gate run in the ledger entry.

## Open
- The income bars on supervisor rows (Package B's cycle times) and the first paycheck popup (variant D) are not built.
