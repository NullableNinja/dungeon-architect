# 20261223-codex-paper-material-batch2-001

- Change ID: 20261223-codex-paper-material-batch2-001
- Date: 2026-12-23 UTC. Codex, delegated roster production. Doc 30 §5 and queue item 2. Branch `codex/paper-material-batch-2`, base `708c221` on `claude/focused-ptolemy-0g8hln`.
- Scope: `art-source/roster-library`, `art-source/fx-library`, `art-source/paper-kit`, and `art-source/ui-kit`, with this log and the project ledger.

## Work performed

- Added 14 WebPs totalling 2,232,590 bytes. `roster_01` and `roster_02` add two looks for the remaining twelve types. Across all four atlases, the 24 types now have 48 looks and 96 frames.
- Added six four-frame paper effects, the reward card back and away header, five reward impressions, three low-contrast paper surfaces and the alpha ink mask. Appended the records to the four source registries and updated their validators and galleries.
- Checked the new roster sheets at 96 px on ink and cream, and inspected the six effects at small sizes against each background. Reviewed the card, header, stamp lettering and paper textures over both shades. The crimson and manila surfaces measure about 4.5% and 6.8% luminance variation. The ink mask covers about 85%.

## Evidence and reproducible steps

- `python3 art-source/{paper-kit,roster-library,ui-kit,fx-library}/validate.py`, run individually, passed. The complete cumulative libraries validate four roster atlases, 48 looks, 96 unique roster frames, 42 FX entries and 152 occupied FX frames, 72 UI-kit entries, and both new single-image paper assets.
- `python3 -I tests/test_art_processor.py` passed both tests. `npm test` passed 798 tests with two skipped on the v0.7.1 base. `npm run typecheck` passed.
- Verified that the existing WebPs and prior manifest records match the base. Only new art files were added.

## Handoff

- Claude owns playback, reward and away-screen placement, and asset generation in the runtime. Review the source files against Doc 30 before landing. Batch 3 opens through the queue after Batch 2 merges.
- PROJECT_LEDGER.md change marker `<!-- change: 20261223-codex-paper-material-batch2-001 -->`.
