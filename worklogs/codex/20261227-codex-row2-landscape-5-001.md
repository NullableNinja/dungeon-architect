# 20261227-codex-row2-landscape-5-001

- Change ID: 20261227-codex-row2-landscape-5-001
- Date: 2026-12-27 UTC
- Actor: Codex, landscape art and art QA
- Branch: `codex/row2-landscape-5`

## Scope

Base `codex/portrait-stages-ps5`. The original ImageGen masters were registered to the existing stage floor, with one textured paper material hue per biome.

- **Basement** has supervisor's kiosk, The Valve Desk, The Timecard Booth, The Break Room, pressure gate, The Pump Hall, The Facilities Office, The Steam Manifold.
- **Crypt** has clerk's altar, The Reading Room, Lost and Found of Souls, The Notary's Niche, doors of arrears, The Chapel of Minutes, The Mausoleum Boardroom, The Embalming Office.
- **Vault** has teller's cage, The Loan Office, The Appraisal Desk, The Petty Cash Window, double doors, The Trading Floor, The Mint Press, The Audit Chamber.
- **Sewer** has inspection booth, The Pump Kiosk, The Flood Desk, The Lock Keeper's Hut, outflow gate, The Cistern, The Settling Tanks, The Clog Shrine.
- **Foundry** has anvil office, The Punch Clock, The Quality Control Bench, The Safety Office, gear gate, The Crane Bay, The Bellows Hall, The Shift Manager's Gantry.

## Verification

- The checked-in stage validator passed all 40 changed images. The proof compared 80 affected variants, verified preserved files against their committed baseline and checked the complete 240-slot inventory. The largest difference between the scene horizon and its registered floor row is 21 px. The highest strong open-floor edge share is 0.0297%. The closest same-kind variant pair differs by 21.49/255.
- The official biome and stage writers checked 160 distinct outputs and produced exactly 40 960 × 640 runtime stages. The existing runtime IDs, camera slots and floor coordinates were preserved.
- The 40 phone-size composition crops and affected per-biome contact sheets served as visual evidence.
