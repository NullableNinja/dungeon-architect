# 20270101-claude-fh-shift-004

- Change ID: 20270101-claude-fh-shift-004
- Date/time (timezone): 2027-01-01 UTC
- Actor / role: Claude, lead (integration)
- Cherry-picked onto claude/fh-shift: H1 708d3b71 (combat adapter), S5 7ada3d0e + 763783d1 (stage, offer cards, report), K1 6378d897 + c6fe17b1 (shell, build:shift).
- Integration:
  - The shell fights with production combat (shiftCombatPort) by default; the placeholder stays for tests.
  - The battle phase plays S5's BattleStage from the same pure fight the engine applies (same crew, seed, mutations, traps); the stage's Continue applies the fight, so the game never fights behind the player.
  - BattleStage gains autoContinue: it continues by itself a beat after the verdict under Auto and for routine raids; invasions wait for Continue when Auto is off.
  - Offers use S5's OfferCards; the report uses S5's ShiftReport against the profile before banking.
  - Renamed the shell's slot class sh-stage to sh-slot (it clashed with the battle stage's own sh-stage styles).
  - e2e: offers found in .sh-slot, battles skipped with the stage's Skip, the report's primary is "Another shift".
- Evidence: tsc clean for src/shift; vitest src/shift 32 passed, 1 skipped (opt-in sim); shift e2e at 320/390/430 3/3 passed (1.1 min).
