# 20261227-codex-row2-landscape-1-001

- Change ID: 20261227-codex-row2-landscape-1-001
- Date: 2026-12-27 UTC
- Actor: Codex, landscape art and game art QA
- Branch: `codex/row2-landscape-1`
- Status: ready for Claude’s review

## Scope

The topic starts at A1 `557617a9`, which already contains the reviewed Row 2 floor finish and PS2 assets. Compared with it, v1-build `7f462a89` has an older art tree. The game UI, portrait pipeline and latest A1 runtime wiring are preserved in this topic.

- **Arcane Tower** has four distinct room scenes for Crystal Library, Potion Lab, Scroll Copy Room and Spiral Stair Landing. The Orrery supplies its first selected Heart.
- **Level B13** has four distinct room scenes for Bay 13B, Trolley Graveyard, Stairwell Landing and Endless Ramp. The Ticket Barrier supplies its first selected Heart.
- **The Hold Line** has four distinct room scenes for Cubicle Farm, Headset Wall, Break-Out Booths and Endless Aisle. The Call Recording Archive supplies its first selected Heart.

The artwork uses ImageGen for each four-room master and each standalone Heart. Source packing registers the painted wall to the existing source floor coordinate and gives each biome one hue of the approved textured cardstock floor.

## Receipts

- The official landscape validator passed all 48 affected slots and the complete 240-slot manifest inventory. On the 15 new masters, the highest strong open-floor edge share is 0.0187%, the largest horizon deviation is 17 px and the smallest same-kind thumbnail difference is 22.57/255.
- Both checked-in art writers validated 96 unique outputs and emitted the 15 changed 960 × 640 runtime WebPs. All 15 stage IDs and floor coordinates are the established values. Tower’s measured ordinary v1 uses a dedicated stage source, preserving its biome-library original. Level B13 and The Hold Line retain their existing dedicated paths.
- The 15 served preview assets match their exact runtime SHA-256 receipts. The actual engine seed `row2-tower-room:0` selects `tower-battle` when the party reaches room 15. The turn-30 final alarm selects `tower-boss_final-v2`.
- The whole-app native 390 × 844 comparison timed out at “Opening the office…”; renderer follow-up is in progress.
