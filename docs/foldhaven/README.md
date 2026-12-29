# Foldhaven • design review

Tommy, start with [Foldhaven.html](Foldhaven.html). Download the raw file and open it in a modern browser. No server, account or dependencies. The two tabs are review controls. They would disappear in a production build.

## Two ways into the same game

| Study | What to try | Decision |
|---|---|---|
| [B · Town](town.html) | Look above and below ground. Dispatch four heroes, collect income, craft boots and read both Chronicle cards. | Can a new player explain what the two halves share without a tutorial? |
| [A · Night shift](board.html) | Scout a space, turn on Auto, change speed, choose a mutation and cross the gate. | Can a returning player see the next threat and resume with one thumb? |

**Recommended combination.** Start new players in B. In the combined preview, tap Dungeon Defense in Fungal Caverns to enter A. Return with Town. Keep the shift available while visiting the guild. On later launches offer a one-tap resume at the last active location. Test direct entry to A against that approach before fixing the default.

The review pages use session memory, separate sample balances and scripted results. Switching tabs stops automatic rolls after any move in progress. Background guild time, durable saves, shared accounting, conditional combat, actual world art changes and defeat paths are outside this study. Other regions use B's short demonstration. Refresh resets everything. Placeholder art and prices are illustrative.

## Reading order for Claude and Codex

1. [Living design 0.17](DESIGN.md) carries forward Tommy's 0.16 snapshot and eight original art sheets. DA-049 retires weapon overlays. DA-050 records tone and tutorial villain. It is a redesign reference alongside the current release. Preserve existing game rules, public build and saves pending scope approval.
2. [Story treatment](STORY.md) covers Foldhaven, the cast, corporate ownership, three campaigns, ten regions, clues and ending. [Three bells](HOLLOWBELL.md) is the first paired script and continuity test. Internal spoilers. Treat drafts as proposals. Preserve existing IDs for Pip the Slime and Kit the Thief.
3. Claude's suggested first slice after approval is one region, four routes, a single active defense session and a read-only Chronicle replay. Reuse existing state and navigation contracts. Keep prototype currency and timers out of runtime.
4. Codex should map existing save fields before proposing additions. Check resume mid-choice, one-time rewards across perspectives, guild dispatch snapshots, no duplicated income, inventory stats after swaps and no equipment layers on puppets. Recheck slow and fast battle playback, reduced motion and Android Back.
5. Review on 320×640, 390×844 and 430×932. Check the four destination signs for wrapping, contrast at the cave edge, thumb reach, scrollable dialogs, safe areas and text enlargement. Record actual results before implementation signoff.

## Next session

- Choose town-first, shift-first or the recommended combination. Try both tabs without using the guide.
- Decide whether Marn and Vale feel like the right leads and whether Penworthy should keep the nickname Pip.
- Read the bell scene twice. Does the second telling change who you blame? Decide how far apart to place the accounts.
- Keep the villain's fate open until the protagonists have earned a choice.

Run `python3 build.py` then `node smoke.cjs` from this directory to rebuild and exercise the offline study. The smoke test uses a simulated DOM and immediate timers. It cannot validate browser layout, movement or device feel.
