# 20261222-claude-v06-forge-design-001

- Change ID: 20261222-claude-v06-forge-design-001
- Date/time (timezone): 2026-12-22 15:19 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 4432ae8
- Status: see ledger entry

## Work performed
- Tommy moved Forge & Treasury into v0.6. Design §17: bones from every board action, gems from clears/champions/promotions/managers, Treasury chests (gold Supply Crate, gem Rare and Legendary with pity), Forge (bone upgrades, auto-merge, affixes, reforge, salvage), supervisor levels and manager souls, plus the exact engine/UI contract for parallel work.

## Evidence & reproducible steps
- Docs only.

## Outstanding decisions / defects / handoff
- Parallel build: engine agent (Forge & Treasury + supervisors), onboarding agent, then Forge/Treasury UI; Claude builds the home screen, drawers and raid layout and integrates.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v06-forge-design-001 -->`
