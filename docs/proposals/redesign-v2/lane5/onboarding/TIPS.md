# Lane 5 guide: the tip list after Dungeon 1

**Status:** draft v1, 2026-12-26 UTC, Redesign v2 Lane 5. **Words:** functional drafts for the narrative owner (doc 10).
**Hand-off (ROOMS.md):** the D1 intro (`intro/`, beats `intro.b0` … `intro.b11`) owns Dungeon 1 end to end. This
list starts where `intro.b11` ("Ready for Dungeon 2") ends. Lane 1 owns where a tip appears in its rooms (Next card,
`K.coach`, `K.ready`). A tip is one line, either a Next card or a one-line coach mark, never a page.

## Rules every tip keeps

1. **Quiet during D1.** From `intro.b0` until `intro.b11` the walkthrough is the only guide voice. The tips below, the
   "What should I do next?" helper, unlock memos and Spotlight tours stay silent. The Menu and Handbook stay open but
   quiet: the helper card reads "Your walkthrough is running · Skip tour".
2. **One at a time.** Never two tips on screen. A tip that triggers while another shows waits in the queue, and a
   raid, a ceremony or a sheet the player opened always comes first (C9).
3. **Self-teaching at unlock.** One highlighted target, one line, and the player does it. The tip clears when the
   player does it, or after one Skip. It never returns once done.
4. **Never a page, never a memo stack.** The old "New department opened" memo becomes this one line. The Handbook
   page is behind the room's "?".
5. **Ready for Dungeon N outranks every tip** (LANGUAGE L3).

## The tips (post-D1)

Triggers are the live unlock rules (`src/v04/engine/unlocks.ts`). The D1 intro may move a D1-clear unlock later; if it
does, the tip moves with it unchanged.

| Id | Trigger | Room · surface | Target | Words (one line) |
|---|---|---|---|---|
| `guide.ready` | the crew out-powers the next dungeon's boss (L3) | Town / Dungeons · `K.ready` (Lane 1) | Dungeons tab | Ready for Dungeon {n} · your crew out-powers its boss ×{mult} |
| `tip.traps` | Dungeon 1 cleared | Dungeons · coach | an empty corridor | Tap an empty corridor to build a trap. |
| `tip.treasury` | Dungeon 1 cleared, first crate held | Treasury · coach (Lane 3) | the crate | Open your free Supply Crate. |
| `tip.forge` | Dungeon 1 cleared | Forge · coach (Lane 3) | the best weapon's Upgrade | Upgrade your best weapon. It costs gold. |
| `tip.incidents` | first incident after the Dungeon 1 clear | raid · coach (Lane 1) | the two choices | An incident: pick one. Neither can lose the raid. |
| `tip.red_tape` | Dungeon 2 cleared, first roll after | raid · coach (Lane 1) | the Red Tape chips | Red Tape nudges the die by 1. You hold {n}. |
| `tip.branches` | Dungeon 2 cleared | HQ · Next card (Lane 4) | Branch Offices | Two dungeons earn now. Collect both here. |
| `tip.arrange` | Dungeon 2 cleared | Dungeons · coach (Lane 2) | a posted monster | Drag a monster to another room to move it. |
| `tip.memo` | 10 raids | HQ · Next card | Memo from the Board | The Board's memo: three goals a day, 5 gems each. |
| `tip.pages` | first page complete | Memo · coach | the page row | A page is full. Claim its gems. |
| `tip.temp` | Dungeon 3 cleared | Town · Next card (Lane 2) | Temp Agency | Short of crew? Rent a temp for one raid. |
| `tip.contracts` | 4 wins in Dungeon 3 | Tavern · coach (Lane 2) | Hiring Contracts | Contracts hire a better monster for souls. |
| `tip.stances` | Dungeon 3 cleared, first fight after | battle · coach (Lane 1) | the stance chip | Pick a stance before the fight: All-out, Hold or Protect. |
| `tip.boardroom` | Dungeon 3 cleared | Boardroom · coach (Lane 4) | the bottom row | Spend souls to raise one stat for your whole crew. |
| `tip.directive` | Dungeon 3 cleared, first envelope | Memo · coach | the envelope | Break the seal: one trade-off for your next 3 raids. |
| `tip.directors` | 5 wins in Dungeon 4 | Boardroom · coach (Lane 4) | an empty chair | Seat a Director to lead a dungeon's boss fight. |
| `tip.room_levels` | Dungeon 4 cleared | Dungeons · coach (Lane 1) | a room | Rooms level up now. Tap one to raise it. |
| `tip.endless` | the Endless Dungeon opens (the endless designer sets when) | Dungeons · Next card | Endless | The Endless Dungeon: go as deep as you can. Nothing is lost. |
| `tip.remodel` | 4 wins in Dungeon 5 | Dungeons · coach (Lane 4) | Remodel | Drag rooms to reshape this floor. |
| `tip.buyout` | Dungeon 5 cleared | HQ · Next card (Lane 4) | Buyout | Sell the company for Silent Partners: more income for good. |
| `tip.careers` | Dungeon 5 cleared | Crew · coach (Lane 2) | a Lv 10 monster | Give a Lv 10 monster a career. |

## The "What should I do next?" helper

One answer, the same everywhere it appears (Menu's first card, each hub's Next card, the end of every "?" sheet).
It picks the first of these that is true:

1. **Ready for Dungeon N** (L3).
2. **A tip in the queue** above, if its target is reachable.
3. **Something free to claim:** Memo goals done, a page, takings to Collect, a crate.
4. **Something idle:** empty posts with idle crew ("Post 11 idle monsters"). If a post is empty and nobody is idle, the answer is a hire (free or affordable), never a move that empties another post (the help audit found the live guide looping on "move a guard" while free hires waited).
5. **The next upgrade you can afford** that moves you toward the next dungeon (soft wall L2 shows the cost).
6. **"All caught up. A good place to stop."** with when the next free thing arrives.

During D1 it shows only "Your walkthrough is running · Skip tour".
