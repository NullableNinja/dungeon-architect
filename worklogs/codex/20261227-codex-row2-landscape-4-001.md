# 20261227-codex-row2-landscape-4-001

- Change ID: 20261227-codex-row2-landscape-4-001
- Date: 2026-12-27 UTC
- Actor: Codex, landscape art and art QA
- Branch: `codex/row2-landscape-4`

## Scope

Base `codex/portrait-stages-ps3`. The original ImageGen masters were registered to the existing stage floor, with one textured paper material hue per biome.

- **Basement** has boiler heart, The Boiler Throne, The Founding Office.
- **Crypt** has heart reliquary, The Hall of Overdue Notices, The Countess's Archive.
- **Vault** has The Vault Door, The Gold Reserve, The Compound Interest Engine.
- **Sewer** has heart pumpworks, The Cistern Sluice, The Sludge Throne.
- **Foundry** has heart furnace, The Forge Hearth, The Overtime Engine.

## Verification

- The checked-in stage validator passed the 80 affected variant slots and the complete 240-slot inventory. The largest difference between the scene horizon and its registered floor row is 18 px. The highest strong open-floor edge share is 0.0237%. The closest same-kind variant pair differs by 23.26/255.
- The official biome and stage writers checked 160 distinct outputs and produced exactly 15 960 × 640 runtime stages. The existing runtime IDs, camera slots and floor coordinates were preserved.
- The 15 phone-size composition crops and affected per-biome contact sheets served as visual evidence.
