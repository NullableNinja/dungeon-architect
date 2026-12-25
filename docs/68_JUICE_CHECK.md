# 68 · Juice check (v1.0 C7, burst B8)

**Status:** READY FOR REVIEW · 2026-12-25 · change `20261225-claude-v1-explain-001`. Presentation only: no rule, save or balance change.

C7 (docs/43): every big moment has sound, motion and a payoff, with a reduced-motion version. This is the checklist for the eight C7 moments plus the permanent supervisor, audited on the `fresh`, `3h` and `20h` golden saves (`tests/fixtures/saves/`).

**How it was checked.** Sound is checked through the `onSfx` hook in `src/v04/ui/sound.ts` (every cue that would reach the speaker is reported while Sound is on), not by ear. Motion is checked through the component's own animated state (`data-done="false"` on the reveal, the `jc-still` class off) and reduced motion through Settings › Motion = Reduced (`setMotionChoice('reduced')`, which also sets `html[data-motion="reduced"]`, the global 1 ms animation rule in `system/system.css`). Evidence: `tests/v1-explain.test.tsx` (B8 blocks, per save) plus the existing `tests/v1-juice.test.tsx`, `tests/v08-reward.test.tsx` and `tests/v1-a11y.test.tsx`. Nobody has listened on a phone yet: that is Tommy's playtest.

| Moment | Where | Sound (full) | Motion | Reduced motion | fresh | 3h | 20h | Evidence |
|---|---|---|---|---|---|---|---|---|
| Clear | Grand Opening, `juice/StatementJuice.tsx` | `rankup`, `stamp`, `seal_crack`, `coin_shower`, `page_turn` | wax seal stamps CLEARED, confetti | `jc-still`, `rankup` + `stamp` at 0 ms, no confetti | ✓ | ✓ | ✓ | v1-juice R-008 (any save; it is the raid's outcome) |
| Hire | Welcome aboard polaroid, `juice/WelcomeAboard.tsx` | `paper_rustle`, `stamp` (+`foil_flash` new species) | polaroid drops, taped at a tilt | `jc-still`, `stamp` at 0 ms | ✓ | ✓ | ✓ | v1-juice R-014 |
| Merge | Merger reveal, `reward/RewardReveal.tsx` | `merger_slam`, `foil_flash`, `stamp` | slam, stars fill, stat line | finished card at once, `merger_slam` at 0 ms | ✓ | ✓ | ✓ | v1-explain B8 audit, v1-juice R-028 |
| Promotion | the Board's letter, `Ceremony` in `V04App.tsx` | `paper_rustle`, `seal_crack`, `review_stamp` (**fixed**) | letter, pin pressed like a seal, PROMOTED stamp, confetti | `review_stamp` at 0 ms | ✓ | ✓ | ✓ | v1-explain B8 audit |
| Chest | chest reveal, `reward/RewardReveal.tsx` | `chest_open`, `card_flip` per card | card flips rarest last, tally | finished card at once, `chest_open` at 0 ms | ✓ | ✓ | ✓ | v1-explain B8 audit, v08-reward |
| Card | card shrine, `PickOverlay` in `RaidView.tsx` | `card` on the pick | cards deal in (`v4-deal`, 90 ms stagger) | global 1 ms animation rule | ✓ | ✓ | ✓ | code read; v1-a11y (dialog and focus) |
| Champion | Champion incoming, `juice/RaidJuice.tsx` | `alarm_bell`, `stamp` at 520 ms | VS card, polaroids slide in | `jc-still`, `stamp` at 0 ms | ✓ | ✓ | ✓ | v1-juice R-027 |
| Case File | page claim, `CaseFiles.tsx` → shared reveal | `coin` tap, `stamp`, `coin_tick` tally | CASE CLOSED stamp, gem tally counts up | finished card at once, `stamp` at 0 ms | — | ✓ | ✓ | v1-explain B8 audit (fresh has no Case Files yet: they open at the Dungeon 2 clear) |
| Permanent supervisor | `InterimSupervisor.tsx`, `empire/BranchOffices.tsx` → shared reveal | `review_stamp` (sound pack 2) (**new**) | card rises, PERMANENT stamp | finished card at once, `review_stamp` at 0 ms | — | ✓ | ✓ | v1-explain B8 (interim save) and audit (fresh has not cleared Dungeon 1, so its Interim cannot be made permanent yet) |

✓ = the moment is reachable from that save and passed; — = not reachable from that save.

## Findings and fixes

1. **Promotion was silent when it showed.** A rank comes from XP as a side effect of whatever action earned it, so the only sound was that action's own tap; the letter then waits in the overlay queue for a calm moment and appeared with no sound of its own. Fixed: the letter plays its own cues when it shows (`PROMOTION_CUES`, `PROMOTION_CUES_REDUCED` in `V04App.tsx`).
2. **The shared reveal ignored Settings › Motion.** `RewardReveal` read only the OS setting, so "Reduced" in Settings still ran the full chest, merge and claim animation. Fixed: it reads `juice/motion.prefersReducedMotion()` (Settings, then the OS), like every other ceremony.
3. **Case File claim sound works.** The claim plays the tap's `coin`, the CASE CLOSED `stamp` and up to eight `coin_tick`s. No fix needed.
4. **Making a supervisor permanent had no moment** (only the generic `level` blip). Added `permanentMoment` (`reward/moments.ts`): the existing shared reveal with a PERMANENT stamp and pack 2's `review_stamp` (`RewardMoment.cue`). Both buttons use it: the Interim Supervisor office and the Branch Offices row.

## Left

- A by-ear check on a phone (volume balance, `review_stamp` over the confetti) at Tommy's playtest.
- The reveal host (`RewardHost`) is not yet on the shell `useOverlay` queue. The pop-up family owns that conversion; the permanent moment rides on it unchanged.
