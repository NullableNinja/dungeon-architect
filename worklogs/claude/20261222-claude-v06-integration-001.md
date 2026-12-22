# 20261222-claude-v06-integration-001

- Change ID: 20261222-claude-v06-integration-001
- Date/time (timezone): 2026-12-22 15:34 (America/Chicago)
- Actor / role: Claude, lead developer / integrator
- Task ID and branch: V05-RAID-BOARD (DEC-038); claude/focused-ptolemy-0g8hln
- Base commit: 45418eb
- Status: see ledger entry

## Work performed
- Integrated v0.6. Claude: the dungeon floor plan as the Home screen (tap rooms/traps/corridors/boss rooms to staff or upgrade in drawers, dungeon switcher, All-dungeons portfolio, supervisor drawer with hire/collect/promote, horned OPEN FOR RAIDS), shared FloorPlan component, ManageDrawer with filtered StaffPicker (available first, opt-in moves, downed greyed, Fill with best), build and restaff from the raid board between rolls, Incident Report intro, Quarterly Statement outcome with stamps and ledger, ticker line, party drawer, Crew auto-equip and Keep-my-loadout pin, bones/gems in the wallet, Handbook row with replay orientation. Engine agent: Forge (bone upgrades, affixes, reforge, salvage, auto-merge), Treasury (gold Supply Crate, gem Rare/Legendary chests with pity), bones from board actions, gems (clears, champions, promotions, supervisors), supervisor levels with ×2 milestones and manager souls, mid-raid restaffing rule. Onboarding agent: handbook/coach/explainers/glossary with handbook.json loader. Gear agent: Gear tab (Inventory, Forge, Treasury with chest reveal).

## Evidence & reproducible steps
- npm test 37 files / 407 tests; tsc clean; browser 390×844: home, staffing drawer, incident report, raid with coach, gear, treasury, company — zero page errors. 30 h sim (engine agent): first win 0.06 h, dungeon 1 0.78 h, rank 3 3.07 h, dungeon 5 9.0 h, dungeon 10 19.8 h, 18 dungeons by 30 h.

## Outstanding decisions / defects / handoff
- Final whole-branch review, fixes, publish v0.6.

## Commit record
- PROJECT_LEDGER.md change marker: `<!-- change: 20261222-claude-v06-integration-001 -->`
