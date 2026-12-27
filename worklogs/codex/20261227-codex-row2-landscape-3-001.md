# 20261227-codex-row2-landscape-3-001

- Change ID: 20261227-codex-row2-landscape-3-001
- Date: 2026-12-27 UTC
- Actor: Codex, landscape art and art QA
- Branch: `codex/row2-landscape-3`

## Scope

Base `codex/row2-landscape-2`. The original ImageGen masters were registered to the existing stage floor, with one textured paper material hue per biome.

- **Hall of Litigation** has The Law Library,The Contract Stacks,The Deposition Room,The Corridor of Appeals,The Infernal Contract.
- **The Executive Floor** has The Open-Plan Lounge,The Golf Simulator,The Wine Cellar,The Glass Corridor,The Penthouse Terrace over the lava lake.
- **Postal Division** has sorting hall,The Parcel Belt,The Dead Letter Office,The Franking Room,The Eternal Queue.
- **Kitchen Division** has line,The Walk-in Cooler,The Pot Wash,The Pastry Station,The Hellfire Rotisserie.

## Verification

- The checked-in stage validator passed the 64 affected variant slots and the complete 240-slot inventory. The largest difference between the scene horizon and its registered floor row is 21 px. The highest strong open-floor edge share is 0.0264%. The closest same-kind variant pair differs by 22.14/255.
- The official biome and stage writers checked 130 distinct outputs and produced exactly 20 960 × 640 runtime stages. The existing runtime IDs, camera slots and floor coordinates were preserved.
- The 20 phone-size composition crops and affected per-biome contact sheets served as visual evidence.
