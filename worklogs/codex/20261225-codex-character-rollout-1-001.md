# 20261225-codex-character-rollout-1-001

- Change ID: 20261225-codex-character-rollout-1-001
- Date/time: 2026-12-25 UTC
- Actor / role: Codex, source art production and QA
- Task ID and branch: queue item 16, Doc 52 §10, rollout 1 of 6, `codex/v1-character-rollout-1`
- Base commit / target branch: `6af5b2b`, `claude/focused-ptolemy-0g8hln`
- Scope / owned paths: three existing source sheets under `art-source/v05/character-library` and `art-source/portrait-library/portraits_01.webp`, plus this log and the ledger
- Status: ready for review

## Work performed

- Redrew Knight A, Knight B and Mage A against the original pose pairs and the merged P-B pilot. Preserved the twelve look identities per sheet, both poses, class silhouettes, equipment and all manifest positions. Knight and mage poses remain left-facing, with thrusts and raised spell casts visible at board scale.
- Reused the approved P-B `knight_a_01` pair and paladin bust. Redrew the archmage and bard as rounder cardstock busts with the original costumes, hair, face and accessories. Packed the three busts in the original portrait atlas cells and kept the other 13 cells transparent.
- Generated the Knight A and Mage A atlases in two three-row groups each, and Knight B in a whole-atlas pass. The Knight B generator returned a low-alpha matte that was separable from all 24 figures. Removed that matte before building the transparent atlas. Reduced excess warm trim in the mage sprites and busts while preserving the spell silhouettes and main costume colors.

## Evidence and reproduction

- Read-only source check using the unchanged hero manifest and the pilot validator's frame checks: all 18 sheet layouts, 216 appearances and 432 mapped slots; all 72 new hero cells and all three portrait cells passed lossless RGBA, transparent margin, pose size and baseline checks. All hero heights are 190 px, baseline 225. All portrait baselines are 236. Max measured gold per hero source sheet ranged from 2.79% to 3.77%.
- Read-only existing runtime slice and bake functions: 36 two-pose strips preserve their source cells pixel-exactly and the radius-9 outline fits all 72 poses and three busts.
- `python3 -I art-source/portrait-library/validate.py` passed with three champion busts and 13 transparent cells.
- `node node_modules/vitest/vitest.mjs run tests/v05-art.test.ts --maxWorkers=2` passed 19/19.
- Compared original and redraw pairs at 57 and 85 px on cream and basalt, with a temporary baked-style edge in the proof only. Source files have no white cutout edge. The local proofs and per-cell measurements are under `/workspace/scratch/dungeon-character-rollout/batch1/`.

## Outstanding decisions / handoff

- This is source art. Claude still needs to process the integration branch and review the portraits and poses in a phone battle and party strip.
- Remaining five rollout batches are tracked by the same queue item. No runtime code, runtime asset or manifest changes are included here.

## Commit record

- PROJECT_LEDGER.md change marker: `<!-- change: 20261225-codex-character-rollout-1-001 -->`
