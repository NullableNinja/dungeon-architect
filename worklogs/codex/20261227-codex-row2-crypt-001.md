# 20261227-codex-row2-crypt-001

- Change ID: 20261227-codex-row2-crypt-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and stage integration QA
- Branch: `codex/row2-crypt-backgrounds`
- Base: `0caf6362` on `codex/row2-basement-backgrounds`
- Status: ready for Claude's review

## Artwork

Tommy’s row 2 graphics established stronger paper shapes and workplace-specific backdrops. In the Crypt Annex, overdue contracts pile up under a seal press, urns and bones are counted at an inventory scale, and missed paperwork waits in the shift-handover tray. The Overflow Ossuary keeps its overfilled drawers behind nested arches. The Director's Archive places a jade folded-paper Heart above a sarcophagus desk with a master ledger and seal press.

The dedicated Crypt v1 source compiles to the existing `crypt-battle` ID. The old v0.4 fallback checksum matches its prior bytes. The other sources use their established slots. The worktree diff covers the Crypt battle-stage art, source validation, generated art data and its receipts. PS2's separate portrait scenes are outside this batch.

## Evidence

- The checked-in stage processor encoded the five changed 960 × 640 WebPs from the Crypt source view. The v0.4 fallback retained its original SHA-256.
- `python3 -I art-source/biome-library/stages/validate.py --biome crypt` passed all 16 slots, open floors, measured horizons and scene differences. Two unchanged older gate estimates emitted their inherited diagnostic notes.
- The actual renderer selected all four D2 ordinary IDs in the tile-residue check and selected v2 for the final gate.
- Chromium at 390 × 844 loaded the native D2 room and final-gate assets. Both previous/repaint pairs matched pixel-for-pixel outside the arena.
- The final-gate comparison captures an actual combat action using the same held playback frame for both graphics.

The five measured floors are 647, 644, 634, 668 and 649 from source height 1024. The strongest open-floor edge share is 0.0005%, and the minimum same-kind difference among the four ordinary-room thumbnails is 23.05/255. The Crypt contact sheet uses the same four scene slots and the close phone crop retains the central writing desk, weighing scale or open aisle for each subject.

## Review

This PR depends on [#97](https://github.com/NullableNinja/dungeon-architect/pull/97) and targets its Basement branch so only the Crypt changes appear here. After #97 lands, retarget this PR to `claude/v1-a1` before integration.

## Commit record

`<!-- change: 20261227-codex-row2-crypt-001 -->`
