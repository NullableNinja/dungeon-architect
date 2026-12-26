# Lane 5 guide: the tip list after Dungeon 1

**Status:** draft v2 (aligned with doc 74 §5, claude/intro-d1), 2026-12-26 UTC, Redesign v2 Lane 5. **Words:** functional drafts for the narrative owner (doc 10).
**Hand-off (ROOMS.md):** the D1 intro (`intro/`, beats `intro.b0` … `intro.b11`) owns Dungeon 1 end to end. This
list starts where `intro.b11` ("Ready for Dungeon 2") ends. Lane 1 owns where a tip appears in its rooms (Next card,
`K.coach`, `K.ready`). A tip is one line, either a Next card or a one-line coach mark, never a page.

## Rules every tip keeps

1. **Quiet during D1.** From `intro.b0` until `intro.b11` the walkthrough is the only guide voice (doc 74 §8). The tips
   below, the "What should I do next?" helper, unlock memos, explainers, the NEW DEPARTMENTS tray and "A good place to
   stop" stay silent; Spotlight and the guidance queue remain only as the mechanism underneath. The Menu and Handbook stay open but
   quiet: the helper card reads "Your walkthrough is running · Skip tour".
2. **One at a time.** Never two tips on screen. A tip that triggers while another shows waits in the queue, and a
   raid, a ceremony or a sheet the player opened always comes first (C9).
3. **Self-teaching at unlock.** One highlighted target, one line, and the player does it. The tip clears when the
   player does it, or after one Skip. It never returns once done.
4. **Never a page, never a memo stack.** The old "New department opened" memo becomes this one line. The Handbook
   page is behind the room's "?".
5. **Ready for Dungeon N outranks every tip** (LANGUAGE L3).

## The tips (post-D1)

Triggers follow the D1 intro's doc 74 §5 (claude/intro-d1) where it proposes one, else the live rule in
`src/v04/engine/unlocks.ts`. Doc 74 §5's moments queue one per hub visit and never stack. Lines are mine (doc 74
asks Lane 5 to write the final lines); every line is ≤ 60 characters.

| Id | Trigger | Room · surface | Target | Words (one line) |
|---|---|---|---|---|
| `guide.ready` | the crew out-powers the next dungeon's boss (L3) | Town / Dungeons · `K.ready` (Lane 1) | Dungeons tab | Ready for Dungeon {n} · your crew out-powers its boss ×{mult} |
| `tip.bossrooms` | D2 raid 1 (doc 74 [Tommy]) | raid · coach, then Dungeons · ring | the alarm bar, then the empty mini-boss room | This party meets three boss rooms. Post someone in each. |
| `tip.souls` | D2 first win | HUD · ring on the souls stub | the souls stub | Souls: spend them at HQ to fine-tune your crew. |
| `tip.attributes` | D2 first HQ visit | HQ · coach (Lane 4) | the Grit row | Grit adds health. Upgrade it. |
| `tip.speed4` | D2 raid 1 | raid · coach on the speed chip | the speed chip | 4× when you're sure. Auto-path is in this menu too. |
| `tip.autocontinue` | D2 first clear, or 10 raids | raid result · coach | the Auto-continue chip | Auto-continue plays raid after raid, with a stop cue. |
| `tip.traps` | D2 raid 1, first Build Permit landing | raid · build card (Lane 1) | the build card | Pick a trap for this corridor. |
| `tip.memo_tile` | D2, first Corporate Memo tile | raid · memo card (Lane 1) | the two options | A memo: pick one. Neither can lose the raid. |
| `tip.campfire` | D2, first campfire landing | raid · coach | the campfire tile | Campfires are theirs: they heal the party. |
| `tip.vault` | D2, first loss (doc 74 [Tommy]) | result · coach | the stolen treasure row | They took one treasure. Win the next raid to get it back. |
| `tip.forge` | D1 cleared → first D2 Town visit | Town · ring on the Forge (Lane 1) → Forge | the best weapon's Upgrade | Upgrade gear with gold. Start with Nork's axe. |
| `tip.treasury` | D1 cleared, the next hub visit after `tip.forge` | Town · ring on the Treasury (Lane 1) | the Treasury | Spare gold buys chests of gear. |
| `tip.incidents` | D1 cleared → first D2 raid | raid · incident card (Lane 1) | the two choices | An incident: pick one. Both are safe. |
| `tip.red_tape` | D2 cleared, first roll after | raid · coach (Lane 1) | the Red Tape chips | Red Tape nudges a roll by 1. You hold {n}. |
| `tip.branches` | D2 cleared | HQ · coach (Lane 4) | the supervisor income row | Cleared dungeons keep earning. Collect them here. |
| `tip.arrange` | D2 cleared | Dungeons · coach (Lane 2) | a posted monster | Drag a monster to another room to move it. |
| `tip.memo` | 10 raids | Town · ring on the Memo building · HQ tile | Memo from the Board | Three small jobs a day, 5 gems each. |
| `tip.pages` | first page complete | Memo · coach | the page row | A page is full. Claim its gems. |
| `tip.temp` | D3 cleared (one per hub visit) | Town · ring (Lane 2) | Temp Agency | Short of crew? Rent a temp for one raid. |
| `tip.boardroom` | D3 cleared (one per hub visit) | Boardroom · coach (Lane 4) | the Strategy Board row | Spend souls to raise one stat for your whole crew. |
| `tip.stances` | D3 cleared, first fight after | battle · coach (Lane 1) | the stance chip | Pick a stance: All-out, Hold or Protect. |
| `tip.directive` | D3 cleared, first envelope | Memo · coach | the envelope | Break the seal: one trade-off for your next 3 raids. |
| `tip.contracts` | 4 wins in Dungeon 3 | Tavern · coach (Lane 2) | Hiring Contracts | Contracts hire a better monster for souls. |
| `tip.merge` | three monsters alike | Crew · glow on the three (Lane 2) | the three tiles | Three alike? Merge them into one stronger monster. |
| `tip.directors` | 5 wins in Dungeon 4 | Boardroom · coach (Lane 4) | an empty chair | Seat a Director to lead a dungeon's boss fight. |
| `tip.room_levels` | Dungeon 4 cleared | Dungeons · coach (Lane 1) | a room | Rooms level up now. Tap one to raise it. |
| `tip.remodel` | 4 wins in Dungeon 5 | Dungeons · coach (Lane 4) | Remodel | Drag rooms to reshape this floor. |
| `tip.buyout` | Dungeon 5 cleared (before Careers) | HQ · Next card (Lane 4), with the prestige estimate (L5) | Buyout | Sell the company for Silent Partners: more income for good. |
| `tip.careers` | Dungeon 5 cleared, the next hub visit | Crew · coach (Lane 2) | a Lv 10 monster | Give a Lv 10 monster a career. |
| `tip.endless` | the endless designer's gate (doc 71) | owned by doc 71 | — | (doc 71 owns its moment) |
| — | gems, the shop, live events | owned by docs 72 and 73 | — | (no Lane 5 line; the walkthrough shows no store) |

Note for the intro designer: doc 74 §5 words Red Tape as "Re-roll a bad roll". The live rule is a ±1 nudge (one
token moves the die one step), so the line here says "nudges a roll by 1". Change it only if Tommy changes the rule.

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
