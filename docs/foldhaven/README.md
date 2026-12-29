# Foldhaven • Wireframe D • Test only

**Tommy’s direction, 29 December 2026.** D is the starting point for further experiments. The game still has substantial design work ahead. Treat everything specific to the demo as provisional unless Tommy approved it separately.

[Play the D wireframe](https://nullableninja.github.io/dungeon-architect/wireframes/walk/index.html?wireframe=1d5bad8) · [Claude and Codex handoff](wireframe/README.md) · [Editable entry point](wireframe/dev.html)

## Slime & Steam • Playable test

[Play on a phone](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/index.html) · [Download the standalone test](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/Foldhaven-Playtest.zip) · [Review the art](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/art.html)

**Claude, [start here](claude/README.md).** [Run the example](play/README.md), compare the three routes through Cinderpeak, then check the [new artwork](art/README.md). The World button opens three smaller studies. This is an isolated test of the design. D remains the earlier navigation study.

## Dungeon Enterprise • Design workshop

Tommy approved independent businesses with optional supply chains, regional subsidiaries and competition involving Goodwill. Players choose whether to [absorb an acquisition or keep the brand](ENTERPRISE.md#absorb-or-keep-the-brand). The specific mechanics remain open for testing. No production changes are authorized by these notes.

- [How market share and acquisitions work](ENTERPRISE.md) follows one Cinderpeak deal and its consequences for both perspectives.
- [Business and regional catalog](ENTERPRISE_CATALOG.md) records 24 possible businesses, optional trade links, automation, staff and regional development.
- [Implementation plan for Claude and Codex](ENTERPRISE_PLAN.md) identifies existing systems to protect, the smallest playable test and its acceptance checks.

## Earlier A/B studies

The two files below document earlier explorations. Their controls, separate balances and reset behavior describe those builds only. The newer D wireframe shares a session wallet across scenes.

| Study | What to try | Decision |
|---|---|---|
| [B · Town](town.html) | Look above and below ground. Dispatch four heroes, collect income, craft boots and read both Chronicle cards. | Can a new player explain what the two halves share without a tutorial? |
| [A · Night shift](board.html) | Scout a space, turn on Auto, change speed, choose a mutation and cross the gate. | Can a returning player see the next threat and resume with one thumb? |

**Earlier proposal.** Start new players in B. In the combined preview, tap Dungeon Defense in Fungal Caverns to enter A. Return with Town. Keep the shift available while visiting the guild. On later launches offer a one-tap resume at the last active location. Test direct entry to A against that approach before fixing the default.

The review pages use session memory, separate sample balances and scripted results. Switching tabs stops automatic rolls after any move in progress. Background guild time, durable saves, shared accounting, conditional combat, actual world art changes and defeat paths are outside this study. Other regions use B's short demonstration. Refresh resets everything. Placeholder art and prices are illustrative.

## Reading order for Claude and Codex

1. [Living design 0.19](DESIGN.md) carries forward Tommy's 0.16 snapshot and eight original art sheets. DA-049 retires weapon overlays. DA-050 records tone and tutorial villain. It is a redesign reference alongside the current release. Preserve existing game rules, public build and saves pending scope approval.
2. [Story treatment](STORY.md) covers Foldhaven, the cast, corporate ownership, three campaigns, ten regions, clues and ending. [Three bells](HOLLOWBELL.md) is the first paired script and continuity test. Internal spoilers. Treat drafts as proposals. Preserve existing IDs for Pip the Slime and Kit the Thief.
3. Claude's suggested first slice after approval is one region, four routes, a single active defense session and a read-only Chronicle replay. Reuse existing state and navigation contracts. Keep prototype currency and timers out of runtime.
4. Codex should map existing save fields before proposing additions. Check resume mid-choice, one-time rewards across perspectives, guild dispatch snapshots, no duplicated income, inventory stats after swaps and no equipment layers on puppets. Recheck slow and fast battle playback, reduced motion and Android Back.
5. Review on 320×640, 390×844 and 430×932. Check the four destination signs for wrapping, contrast at the cave edge, thumb reach, scrollable dialogs, safe areas and text enlargement. Record actual results before implementation signoff.

## Reviewing D

Record what players tried, where they hesitated and what they expected to happen. Keep alternative solutions open. The Node smoke test below covers only the earlier A/B studies.

Run `python3 build.py` and `node smoke.cjs` in this directory for those earlier studies. Use the [wireframe instructions](wireframe/README.md) for D.
