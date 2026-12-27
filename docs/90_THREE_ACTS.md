# One side, then the other

C3 content and integration contract for v1. Tommy's 2026-12-27 direction introduces dungeon defense first, contractor work second, and only then asks the player to run both. The dialogue and gates are in `src/v04/content/acts/acts.json`. Claude owns integration and the `acts` feature switch.

## Act 1 · Defensive Operations

Open Dungeons, Monster Mixer, Blacksmith and Head Office. Town can show the Tavern facade with **Under new management** as its closed-state label. It has no hero task or recruitment offer yet. Show the player how to place, equip and pay a crew that can defend a dungeon on its own. All other opening rules within these four buildings still apply.

Use the shipped E6 Dungeon 1 walkthrough for the first raid, posting the first Mixer hire, training Might, the fork, and the Dungeon 1 clear and handoff. The Act 1 intro cards supply the framing copy for that opening. Integrate them with E6's opening sequence so the player doesn't have to dismiss two premises or two result cards. The first four beats key off existing E6 events. The Dungeon 2 and Dungeon 3 clear beats extend that sequence after E6 ends. Each beat can travel as a line in its corresponding existing receipt.

End on the clear of HQ Dungeon 3 by default. `dungeonsCleared` is the deepest cleared HQ dungeon, not the number of raids won, the currently selected dungeon, or a franchise clear. Use the threshold from the act data. Dungeon 3 is the initial tuning choice so the player makes decisions beyond the walkthrough. Compare a Dungeon 2 threshold if fresh testers mainly repeat the same build after the Dungeon 2 clear. Finish the raid and acknowledge its result before offering the acquisition handoff.

## Act 2 · Contractor Division

The Board acquires a contractor division. Dungeons, Mixer, Blacksmith and Head Office stay open, and the Tavern starts recruiting heroes. The player hires a field agent, prepares them with the Tavern and Blacksmith, and files Rival Ladder trips through Competitor Analysis. Offer contractor work through GO.

Keep dungeon income and supervisors ticking. Players can collect it, inspect staffing, manage existing posts and complete an existing defense or replay. On a new company's Act 2, hold starts into the new HQ dungeon frontier until Act 3. That hold belongs to the new-progress entry point, never to the supervisor, collection, settlement, replay, or save paths. Monster and hero rosters remain independent. Show the frontier as on hold during the acquisition and put the current contractor task within reach.

End when a completed trip records `rivalLadder.best >= 10`: the first tenth-level CEO milestone within the Startups classification. Level 100 is the classification boundary. Neither choosing level 10 nor losing the trip advances the act. File the normal field report and first-clear milestone through the ladder's existing settlement before showing the Act 2 outro. The filing may be the first time the player sees Market Share. Reuse that receipt for the milestone beat.

## Act 3 · Joint Operations

Open Dungeons, Mixer, Tavern, Blacksmith, Head Office, Notices and Store. Their existing eligibility and currency rules still apply. Resume new dungeon progress. The leapfrog caps apply here: confirmed HQ dungeon progress raises the hero level ceiling, and confirmed ladder progress raises the dungeon-side ceiling. Integrate with the level-cap owners. Already earned levels and previously accessible work are grandfathered, including on buyout and old-save import. A replay or failed attempt cannot raise a ceiling. Block training past an active cap with the actionable milestone that raises it.

Doc 43 proposes an additional Market Research clearance on new HQ frontiers behind the `leapfrog` switch. If Tommy approves it, use the existing highest cleared ladder level, preserve every already opened frontier, and show the required rival level in Dungeons and GO with a direct path to the Tavern. This pending proposal does not change the Act 3 entry gate.

GO recommends the opposite side of the last completed dungeon or contractor assignment. A finished defense or a filed completed trip counts. Opening a room, a blocked tap, a loss, or canceling a trip does not consume the turn. If the preferred side has no actionable assignment, use the other side's available task and update the preference when a qualifying assignment finishes. If neither is actionable, use the existing general task selection. An in-progress raid or trip retains the normal resume path. The first recommendation prefers Dungeons, which paused during the acquisition, when both sides have work. Players may still pick either side manually. Act 3 has no transition gate. Its closing card is a one-time receipt when the company first completes both types of assignment during Act 3.

## State, migration and replay

Carry the company intact between all acts: currencies, posts, facilities, both rosters, equipment, managers, unlocked activities, raid and trip state, pending income, counters, unlocks, and all existing payouts. Save the act and acknowledged story beats separately from simulation progress. Award each existing reward on its existing settlement path. Copy events do not award a second payout or create a new currency.

For a pre-acts save, evaluate the old unlock rules before applying any act restrictions. Preserve every accessible building, task, roster, and advancement path, including progress reachable via old Site Visits. Land in the earliest act that can preserve that access, at or above the act implied by durable progress:

- Use the HQ dungeon clear history, including the existing buyout high-water rule, and the highest completed ladder level as the two gate inputs. Neither an unopened slice nor a selected level alone proves a clear.
- Before both contractor access and the HQ gate, Act 1 is a fit only if all previously accessible actions remain accessible there.
- With contractor access and ladder best below the Act 2 threshold, Act 2 is a fit only if preserving already available dungeon progression and buildings requires no restriction. Route an established two-sided company into Act 3 if Act 2 would close any of that work. Any save with a completed Act 2 gate goes to Act 3.
- Never restart E6 on a veteran company or take its deployed dungeon or agents out of use. Resume in-flight activity where it was left. If an older or partially repaired save gives incomplete evidence, prefer keeping its existing access. Act assignment and grandfathered access must be monotonic across saves and restarts.

Importing into a later act queues at most the arrival memo for that act. Mark earlier framing, walkthrough prompts, and attained beat receipts seen. If a save jumps gates, open the resulting access immediately and retain the next safe place to show any pending memo. The act copy never holds up a loaded raid, trip, rewards sheet, or modal. Toggling the feature switch off restores existing access rules and suppresses the new story without deleting its saved state.

## Beats and trigger data

Each act has six beats. `trigger.event` identifies a successful gameplay or presentation event, scoped to that act. `trigger.atLeast`, where present, checks the same metrics as `gate`, which are deepest HQ clear, highest completed ladder level, and lifetime raid wins. Use stable event names from the content contract in the integration layer. Emit only after commit and suppress duplicate emission at the presentation layer by remembering act ID and event. A single event may meet multiple thresholds. Migrated saves already have the historic lines marked as seen. If the Dungeon 3 gate is tuned down, skip any Act 1 beats that lie beyond that gate.

| Act | Events in play order |
| --- | --- |
| 1 | Opening briefing, first raid filed, first Mixer hire posted, first Might training, Dungeon 2 cleared, Dungeon 3 cleared. |
| 2 | Acquisition filed, first hero hired, first hero loadout changed, first finished field report, first rival CEO clearance, the acquisition reviewed. |
| 3 | Both divisions open, first new defense filed, first joint-era field report filed, hero ceiling rises, dungeon-side ceiling rises, both divisions post a completed assignment. |

Use the existing Board, CEO and Pip cast. Board copy reads like a motion with an unpleasant footnote. The CEO speaks in performance indicators. Pip describes the action the player just did in the only terms that make it sound like work.
