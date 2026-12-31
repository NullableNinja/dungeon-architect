# Four-mode game design and review materials

**[Claude · Full development handoff](claude/DEVELOPMENT_HANDOFF.md)** · 31 December 2026

Read the brief and run the [four playable references](https://github.com/NullableNinja/dungeon-architect/tree/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes) from [draft PR #180](https://github.com/NullableNinja/dungeon-architect/pull/180). This is a proof of concept for testing only. Tommy’s recorded design decisions take precedence.

**[Claude’s overview](claude/README.md)** · [How the four modes play and pay](claude/GAMEPLAY_AND_ECONOMY.md) · [Worked account](claude/GAMEPLAY_AND_ECONOMY.md#one-account-across-four-modes) · [Decision register](DESIGN.md#21-decision-register)

The folder name is a technical reference. Story and sprite labels are examples. Refer to roles in gameplay work. The world, places and cast names remain provisional. Wireframe D is a test only.

## Current scope

Focus on Dungeon Defense, Hero Expeditions, Dungeon Enterprise and the Adventurer’s Guild. [DA-057](DESIGN.md#expansion-ideas-only) reserves standalone minigames for a possible future expansion.

[DA-058](DESIGN.md#53-economic-isolation-and-conversion) sets separate growth curves. Revenue exchange and company subsidies are deferred.

**[Approved four-mode scope](claude/GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review)** · [Build order](DESIGN.md#15-development-strategy--next-steps-not-release-commitments) · [Expansion register](EXPANSIONS.md)

Tommy requested an isolated [Dungeon Enterprise playtest](claude/GAMEPLAY_AND_ECONOMY.md#dungeon-enterprise) first. The integration order still begins with [one Defense shift](claude/GAMEPLAY_AND_ECONOMY.md#first-playable-shift) using [Option D movement](DESIGN.md#hybrid-movement). DA-059 and DA-060 keep investor prestige ahead of market competition. Only businesses restart. Preserve all three other modes.

## Player choice in Town

[DA-055](DESIGN.md#player-choice-in-town) supersedes the earlier GO and rotation plan for the redesign. Enter activities directly through the illustrated world. The player decides where to spend the session and when to switch or resume. The archived wireframes predate this decision.

[DA-056](DESIGN.md#how-the-story-guides-play) gives the story a guiding role. A player may follow a lead straight away or spend the evening enjoying upgrades and come back later. The chapter example leaves the story treatment open.

## Sprite review • current direction

[Art package for Claude](art/cast/README.md) · [Review poses](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/index.html#dr01/idle) · [100 creature studies](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html)

Tommy wants Claude to handle game development and ChatGPT to focus on graphics. He expected the dungeon board, visible dice and battles. He rejected Slime & Steam and the Defense example as representations of the game. Keep both for historical reference only. The earlier kickoff and implementation suggestions are superseded. The sprite gallery is an art review, with no production approval.

**Tommy’s direction, 29 December 2026.** D is the starting point for further experiments. The game still has substantial design work ahead. Treat everything specific to the demo as provisional unless Tommy approved it separately.

[Play the D wireframe](https://nullableninja.github.io/dungeon-architect/wireframes/walk/index.html?wireframe=1d5bad8) · [Wireframe test instructions](wireframe/README.md) · [Editable entry point](wireframe/dev.html)

## Archived gameplay experiments

[Slime & Steam](play/README.md) and its Defense study document the earlier experiments. [Claude’s brief](claude/README.md) records the change of direction.

## Dungeon Enterprise · Later regional work

These studies inform priority 7. Follow the approved scope above if a document suggests extra systems.

Tommy approved independent businesses with optional supply chains, regional subsidiaries and competition involving a network of linked companies. Players choose whether to [absorb an acquisition or keep the brand](ENTERPRISE.md#absorb-or-keep-the-brand). The specific mechanics remain open for testing. No production changes are authorized by these notes.

- [How market share and acquisitions work](ENTERPRISE.md) follows one example deal and its consequences for both perspectives.
- [Business and regional catalog](ENTERPRISE_CATALOG.md) records 24 possible businesses, optional trade links, automation, staff and regional development.
- [Implementation plan for Claude and Codex](ENTERPRISE_PLAN.md) identifies existing systems to protect, the smallest playable test and its acceptance checks.

## Earlier A/B studies

The two files below document earlier explorations. Their controls, separate balances and reset behavior describe those builds only. The newer D wireframe shares a session wallet across scenes.

| Study | What to try | Decision |
|---|---|---|
| [B · Town](town.html) | Look above and below ground. Dispatch four heroes, collect income, craft boots and read both Chronicle cards. | Can a new player explain what the two halves share without a tutorial? |
| [A · Night shift](board.html) | Scout a space, turn on Auto, change speed, choose a mutation and cross the gate. | Can a returning player see the next threat and resume with one thumb? |

**Earlier proposal.** Start new players in B. In the combined preview, tap Dungeon Defense in the example region to enter A. Return with Town. Keep the shift available while visiting the guild. On later launches offer a one-tap resume at the last active location. Test direct entry to A against that approach before fixing the default.

The review pages use session memory, separate sample balances and scripted results. Switching tabs stops automatic rolls after any move in progress. Background guild time, durable saves, shared accounting, conditional combat, actual world art changes and defeat paths are outside this study. Other regions use B's short demonstration. Refresh resets everything. Placeholder art and prices are illustrative.

## Reading order for Claude and Codex

1. [Living design 0.27](DESIGN.md) carries forward Tommy's 0.16 snapshot and eight original art sheets. DA-049 retires weapon overlays. DA-050 records tone and tutorial villain. It is a redesign reference alongside the current release. Preserve existing game rules, public build and saves pending scope approval.
2. [Story treatment](STORY.md) explores one possible setting, cast and sequence of events. [Three bells](HOLLOWBELL.md) is the first paired script and continuity test. Internal spoilers. Treat drafts as proposals. Preserve existing character IDs across renames.
3. Review [the four modes and their economy](claude/GAMEPLAY_AND_ECONOMY.md) before choosing an integration scope. Keep prototype currency and timers out of runtime.
4. Codex should map existing save fields before proposing additions. Check resume mid-choice, one-time rewards across perspectives, guild dispatch snapshots, no duplicated income, inventory stats after swaps and no equipment layers on puppets. Recheck slow and fast battle playback, reduced motion and Android Back.
5. Review on 320×640, 390×844 and 430×932. Check the four destination signs for wrapping, contrast at the cave edge, thumb reach, scrollable dialogs, safe areas and text enlargement. Record actual results before implementation signoff.

## Reviewing D

Record what players tried, where they hesitated and what they expected to happen. Keep alternative solutions open. The Node smoke test below covers only the earlier A/B studies.

Run `python3 build.py` and `node smoke.cjs` in this directory for those earlier studies. Use the [wireframe instructions](wireframe/README.md) for D.
