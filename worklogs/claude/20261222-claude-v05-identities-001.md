# 20261222-claude-v05-identities-001

- Change ID: 20261222-claude-v05-identities-001
- Date/time (timezone): 2026-12-22 14:26 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 72be041
- Status: see ledger entry

## Work performed
- Monsters now have persistent identities (name, appearance from the 192-look monster library, personality stat quirk) decided once in the tavern (you hire exactly who is shown), kept in saves, assigned stably to older saves, and shown in tavern, crew, stations, battle and level-up cards. Monster strips (216, lazy, ~22 KB each) via the art pipeline; per-monster battle motion (goblin swing, slime squash/absorb, mimic chomp, ogre punch with shake, caster glows and coloured projectiles). 24 office staff appear where their jobs exist (HR recruiter, forge worker, payroll, maintenance, security, couriers, appraiser, managers, promotion applause); unbuilt roles documented in docs/23_SUPPORT_STAFF_BACKLOG.md. Tommy's request: the gear picker separates Available from Worn by other monsters, labels 'Take from <name>', and confirms the move. First raid is a gentler tutorial; two free hires; low-staff warning and first-time welcome on the map.

## Evidence & reproducible steps
- npm test all green (see run); phone playtest: first raid won, zero console errors; screenshots reviewed (map, tavern, crew, stations, battle, outcome).

## Outstanding decisions / defects / handoff
- Commit the art production brief and ChatGPT prompt when drafted; final review; publish.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v05-identities-001 -->`
