# 20261227-codex-row2-basement-001

- Change ID: 20261227-codex-row2-basement-001
- Date: 2026-12-27 UTC
- Actor: Codex, source art and integration QA
- Branch: `codex/row2-basement-backgrounds`
- Target: `claude/v1-a1`
- Status: ready for Claude's review

## Work performed

Tommy chose row 2's painted-cardstock treatment. This batch replaces the four Basement room backdrops and the Dungeon Heart scene selected for Dungeon 1. The approved copier and payroll artwork were reframed for the 1536 × 1024 source plate. The Boiler Annex runs maintenance sheets through a paper punch. The Mop Closet Bullpen gives the mops an office cubicle. The Fuse Room has a misfit plug and its own maintenance in-trays.

Each source is opaque RGB WebP encoded at quality 90. The established art processor creates the 960 × 640 runtime assets and refreshes the generated manifest and cache. The changes preserve art IDs and deterministic scene selection. The contact sheets show the new assets within the existing Basement scene library.

## Runtime coverage

Dungeon 1's final fight selects `basement-boss_final-v3` for every board. Dungeon 1 room tile 1 selects `basement-battle-v4`, the approved Copy Room stage. The run title The Copy Room comes from room order. A title can therefore appear with different art depending on the board's tile index. This batch covers all four ordinary Basement room slots, including the unqualified default stage. Later dungeons that share the Basement kit can also draw the refreshed slots.

## Evidence

- Base revision `ea3c4832`, fetched from `claude/v1-a1` before the commit.
- The checked-in stage processor ran against a one-biome manifest view and encoded five changed WebPs. The emitted files are opaque 960 × 640 RGB WebPs with the registered floor fractions.
- `python3 -I art-source/biome-library/stages/validate.py --biome basement` passed all 16 slots, including the floor, horizon and thumbnail difference checks. The validator regenerated the Basement and all-biome contact sheets.
- The current engine rendered all four variant selections across 512 deterministic first-session seeds. In v1–v4 order the counts were 157, 107, 54 and 194. The final gate selected v3.
- Native 390 × 844 captures were still running when this work log was recorded. The source contact sheet and runtime manifest are the completed visual checks in this commit.
- The focused Vitest run was still in progress when this work log was recorded.

The five source floors are y665, 652, 674, 650, and 653. The largest strong-edge share below an open floor is 0.2311%. The nearest normal-room thumbnail pair differs by 22.88/255 against the validator's 20/255 minimum. The Boiler Annex and Fuse Room received grounding refinements so their manifest rows describe the visible wall-to-floor seam.

## Handoff

The existing alternate Heart variants and all mini- and mid-boss stages are outside this batch. Browser review used the shipped fighter assets and the existing battle controls at 390 × 844 in a disposable Chromium context. The browser fixture uses controlled synthetic saves. Physical-device play and integration approval are pending.

## Commit record

`<!-- change: 20261227-codex-row2-basement-001 -->`
