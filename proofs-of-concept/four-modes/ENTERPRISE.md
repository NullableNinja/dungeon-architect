# Dungeon Enterprise · Playtest 1.0

> **Proof of concept · For testing only.** These examples describe this experiment. See the [scope and review guidance](README.md).

This is a separate, playable design experiment for Dungeon Architect. All shop names, side stories, amounts, timings, staffing rules and reset details are provisional. The live game and its save format are independent.

## Run the game

Enter from the workshop on the world map or visit enterprise.html. For consistent save behavior, serve the play directory from one stable origin. There is no build step or backend. All runtime assets are included.

The game autosaves locally. Settings lets you export and import a JSON copy. A manual import restores the exact exported snapshot. The normal offline clock runs at 1× for up to 24 hours. Unsaved changes can disappear if you clear site data. Only one tab should write at a time.

## Suggested playtest

1. Start with 64 Revenue. Compare buying a Slime Farm upgrade with spending 55 on a supervisor. See whether you can tell how much your next batch pays, how to grow more quickly and which shops need attention.
2. Open the Potion Distillery. Both linked businesses should benefit. Check the net effect by tapping the Slime Farm name. Try each bulk quantity and see if the cost stays clear.
3. Use the flask to save a checkpoint automatically on your first scenario, grant or time skip. After trying a preset, choose Restore my company to return to the instant before testing. The sandbox uses a single checkpoint. A second scenario replaces the first scenario and retains your original checkpoint.
4. Try Rival buyout twice with the same competitor. Absorb for capacity or keep the specialist for better contract prices. Compare waiting customers, market income and the cost of expanding capacity. Can you reach 100% without a buyout?
5. Try Investor offer. Compare playing on with accepting the restart. The restart keeps investors, elapsed time, restart count and lifetime Revenue. It clears local cash, operations, regional ownership and contracts. Does the next run justify restoring the same supervisors?
6. Try All regions. Swipe the Moonveil street and bring the final two businesses online. Settle 15 minutes and three hours in Test Lab. Compare the pace against a regular run. Time skips are production simulations. They do not simulate player decisions.
7. Record any surprises under Test Lab → Playtest notes & report. The downloaded JSON includes the current company, recent activity and your notes. No telemetry is sent. The file is also importable as a standalone snapshot.

## Handoff

- play/engine.js contains the simulation and all tuning constants. See API.md. Run node tests/economy.cjs from the extracted root for the model checks.
- play/game.js owns the clock, storage, visuals, sound, navigation, sandbox and playtest reports. The storage key is da.poc.four-modes.enterprise.2.
- play/enterprise.html and play/world.css contain the responsive shell. The mobile street pans independently of the upgrade list.
- play/assets contains the project character sprites, UI icons, three original illustrated streets and the two local fonts. Font licenses accompany the files.

The player can ignore local competition or choose to restart. The first offer begins at 250,000 earned Revenue and gives five investors. Each adds 10% of base income. Future offers scale with the existing multiplier. Cash grants are excluded. There is no Gold exchange, multiplayer service, server clock. Adventure Gold and mastery are separate from this economy. Prices and profits use JavaScript numbers with compact rounding. Very large balances lose small increments. The 3,000-level limit and investor ceiling are prototype safeguards.

For a production pass, compare the first offer against the time to unlock Cinder Ridge, test whether retaining a specialist always dominates at high capacity, and measure how much busywork a restart brings back. Use the normal clock when measuring real session length.
