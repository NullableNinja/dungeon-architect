# 20261227-codex-row2-landscape-7-001

- Change ID: 20261227-codex-row2-landscape-7-001
- Date: 2026-12-27 UTC
- Actor: Codex, landscape art and art QA
- Branch: `codex/row2-landscape-7`

## Scope

Base `codex/row2-landscape-6`. The original ImageGen masters were registered to the existing stage floor, with one textured paper material hue per biome.

- **Arcane Tower** has observatory desk, The Grant Office, The Enchanted Mailroom, The Ethics Committee Nook, arcane door, The Summoning Circle, The Peer Review Lectern, The Hall of Mirrors.
- **Level B13** has The Pay Machine, The Attendant’s Booth, The Lost Ticket Office, The Valet Stand, The Barrier Gate, The Car Wash, The Clamp Pound, The Loading Bay.
- **The Hold Line** has The Team Leader’s Desk, The Quality Monitoring Booth, The Script Library, The Survey Kiosk, The Escalation Suite, The Training Room, The Hold Music Studio, The Wallboard Hall.
- **The Server Pits** has The Helpdesk, The Ticket Spike Wall, The Patch Bench, The Backup Tape Cage, The Network Core, The Firewall, The Lava Chiller, The Server Cathedral.
- **Inhuman Resources** has The Reception Desk, The Exit Interview Booth, The Benefits Counter, The Wellness Corner, The Disciplinary Hearing, The Team-Building Hall, The Policy Library, The Trust Fall Platform.
- **The Brand Pit** has The Social Media Desk, The Focus Group Mirror, The Swag Cupboard, The Jingle Booth, The Pitch Room, The Photo Studio, The Neon Workshop, The Launch Stage.
- **Hall of Litigation** has The Clerk’s Counter, The Notary Desk, The Evidence Locker, The Witness Stand, The Courtroom, The Jury Box, The Sealing Chamber, The Archive of Precedent.
- **The Executive Floor** has The Assistant's Desk, The Cocktail Bar, The Private Lift, The Trophy Cabinet, The Boardroom, The Putting Green, The Helipad Lobby, The Portrait Gallery.
- **Postal Division** has counter, The Weighing Station, The Pneumatic Exchange, The Returns Desk, registered mail gate, Pigeonhole Canyon, The Stamp Press, The Customs Hall.
- **Kitchen Division** has range, The Expo Window, The Spice Pantry, The Staff Meal Table, dining room door, The Banquet Hall, The Butchery, The Grill Pit.

## Verification

- The checked-in stage validator passed all 80 changed images. The proof compared 160 affected variants, verified preserved files against their committed baseline and checked the complete 240-slot inventory. The largest difference between the scene horizon and its registered floor row is 21 px. The highest strong open-floor edge share is 0.1392%. The closest same-kind variant pair differs by 21.54/255.
- The official biome and stage writers checked 322 distinct outputs and produced exactly 80 960 × 640 runtime stages. The existing runtime IDs, camera slots and floor coordinates were preserved.
- The 80 phone-size composition crops and affected per-biome contact sheets served as visual evidence.
