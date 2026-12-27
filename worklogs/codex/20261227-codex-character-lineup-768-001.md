# 20261227-codex-character-lineup-768-001

- Change ID: 20261227-codex-character-lineup-768-001

Codex · 2026-12-27 UTC · `codex/character-lineup-768` for `claude/v1-a1` · base `ea3c4832`

Tommy approved the first five existing look IDs from the row-two action study. The source library preserves the approved lineup PNGs and two-frame strips pixel-for-pixel. The existing look pools, save IDs, stages, battle slots and controls did not change.

The processor validates source identity, the two 768 × 768 alpha cells, the real baseline and the approved idle mirror. It produces five lossless `v05/lineup/` strips outside the legacy white-edge bake. BattleView chooses them for the exact mapped appearances and retains normal idle/action selection, effects masks, cast shadows and fallback. Enlarge only the sprite artwork 150% around y720/768, with the approved y226/256 floor anchor. Head Office, roster, inventory, and other portrait contexts still use their smaller character sheets.

A1's separate `character-scale` intake now follows the same 420 px authoring reference and still produces 512 × 256 legacy strips for its outline bake. This pilot uses the approved full-size art and dark edge. A1's lazy-loaded metrics, size table and feature switch remain available to their existing callers. The canonical redraw prompt calls for a source height of about 690 px in both huge poses and at least 27 px of clear top padding while retaining their in-game height.

## Checks

- All five reviewed source PNGs have their original SHA-256 hashes. Runtime alpha and all RGB values at painted pixels equal their masters. The two pose bounds match the intake entries. Each source and runtime cell has the exact y720 exclusive baseline and 190, 295, 420, 420 or 590 px visible height.
- Standard Vite production build succeeds and emits the five lineage WebPs plus the existing lazy true-scale renderer. The new art totals 1,420,288 bytes across its five lazily requested files.
- Headless Chromium at 390 × 844 played the approved synthetic `room` and `boss` raid saves through idle and a normal action beat using the built game on A1 `38fe4aa2`, before the final ledger reconciliation with `ea3c4832`. The browser loaded all five full-size strips, confirmed the 150% transform and existing floor anchor, and found identical control and nameplate geometry when the transform was turned off for measurement. No artwork substitutions were made in the browser. The local receipt and screenshots are in `/workspace/scratch/character-lineup-qa/production/`.
- Production entry JavaScript compresses to 575,899 bytes at gzip level 9. A1 recorded 575,740 bytes before this change, already above its 575,000-byte budget. The separate true-scale renderer remains lazy.
