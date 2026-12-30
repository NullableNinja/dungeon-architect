# Foldhaven • Start here, Claude

**Design handoff · 29 December 2026 · Internal story spoilers**

## Current scope

Focus on Dungeon Defense, Hero Expeditions, Dungeon Enterprise and the Adventurer’s Guild. [DA-057](../DESIGN.md#expansion-ideas-only) reserves standalone minigames for a possible future expansion. Leave their screens, art, currencies and progression hooks out of current work. Test the four modes without any dependency on them.

## Player choice in Town

[DA-055 · approved direction](../DESIGN.md#player-choice-in-town) replaces the universal GO button and recommended activity in the redesign. Each destination opens its own activity. Let the player repeat it for the entire session or switch and return. Story order does not dictate play order.

For integration review, try leaving a mutation offer open, taking a hero trip and coming back to exactly the same offer. Check Market Research and level caps for forced switching. The route around those gates is still open. Preserve production behavior and saves until integration is scoped.

## How the story guides play

[DA-056](../DESIGN.md#how-the-story-guides-play) explains what draws players to a destination. Let a story beat give them a reason to spend time there. For example, hearing the gate slam from below might make them curious enough to follow the heroes. They can also spend the evening upgrading one monster just because they enjoy it.

Test both paths. Does the scene make someone want to investigate without a recommendation prompt? Can someone ignore it, keep their ordinary progress and return later to a story they still care about? Preserve the distinction between advancing the plot and progressing in a chosen activity. The eight-chapter example leaves the existing story, chapter count and trigger rules open.

## Sprite review • current direction

[Art package for Claude](../art/cast/README.md) · [Review poses](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/index.html#dr01/idle) · [100 creature studies](https://nullableninja.github.io/dungeon-architect/wireframes/enterprise/cast/bestiary.html)

Tommy wants Claude to handle game development and ChatGPT to focus on graphics. He expected the dungeon board, visible dice and battles. He rejected Slime & Steam and the Defense example as representations of the game. Keep both for historical reference only. The earlier kickoff and implementation suggestions are superseded. The sprite gallery is an art review, with no production approval.

## Open the right references

| Need | Where to look |
|---|---|
| Archived Enterprise test | [Run instructions and demo limitations](../play/README.md) · [Entry file](../play/index.html) · [Demo engine](../play/engine.js) |
| Earlier implementation study | [Delivery checklist](DELIVERY.md) · [Regression cases](PLAYTEST.md) · [Independent test values](cinderpeak-fixture.json) |
| Know what Tommy approved | [Decision register](../DESIGN.md#21-decision-register) · [Acquisition choice](../ENTERPRISE.md#absorb-or-keep-the-brand) |
| Understand the wider plan | [Implementation map](../ENTERPRISE_PLAN.md) · [24 proposed businesses](../ENTERPRISE_CATALOG.md) |
| Review art and mobile navigation | [Art handoff](../art/README.md) · [Wireframe D walking tour](../wireframe/README.md) |
| Review the shared incident | [Draft world and cast](../STORY.md) · [Three bells](../HOLLOWBELL.md) |

On a checkout containing this package, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs/foldhaven` from the repository root. Open [Enterprise](http://127.0.0.1:8000/play/) and [Wireframe D](http://127.0.0.1:8000/wireframe/dev.html) in a disposable browser profile. Both are experiments. The older walking tour explores navigation and tone. It uses a shared sample wallet and session memory. The newer example explores the Enterprise decision in depth. Its optional [Defense](../play/defense/index.html) and [Hero Expedition and Guild Hall](../play/hero/index.html) studies illustrate other modes separately. A Chronicle note can acknowledge a side trip. Those studies do not share a production wallet, roster or save contract.

## The whole game in four decisions

Tommy wants one illustrated world with four independently enjoyable ways to play. The right column gives proposed examples of how those modes could help each other. None is a compulsory prerequisite.

| Mode | What the player decides | Example connection |
|---|---|---|
| Dungeon Defense | Roll across a changing board, choose mutations and survive invasions with the commander and companions. | Raid Salvage can fund a first farm. Enterprise also offers an independent start. |
| Dungeon Enterprise | Grow profitable businesses, automate work, open regional subsidiaries and choose what to do with acquired rivals. | Manufacturing can reveal a smithing recipe. Keep Enterprise Revenue distinct from adventure Gold. |
| Hero Expeditions | Send a visible traveler through 30 days and 30 rolls. Choose a build as automated fights unfold. | Discover a region or blueprint accessible through another path too. |
| Adventurer's Guild | Equip four heroes and set conditional tactics for automated regional or endless runs. The departure snapshot lets those heroes remain available for active play. | A route might supply a crafting ingredient for the shared Blacksmith. |

**Approved direction.** DA-051 through DA-054 protect independent income, optional supply links, parent companies with local branches, NPC rivals connected to Goodwill, and the player's choice between absorption and a branded subsidiary. DA-012 through DA-015 protect fair progression, meaningful play, a separate economy and extensible content. Leave own-dungeon raids, live PvP and forced attendance out of this work.

**Still experimental.** Exact prices, unlocks, business lists, the Cinderpeak deals, staff bonuses, pacing, layout, art and detailed story assignments can change. Keep the choice even if its suggested effects change. The current production contracts remain in force until an approved change replaces them.

## Historical suggestions from the earlier study

- **Make the world usable.** Tap a vat to run a batch, send a cart to the foundry, then see the tram depot change. Leave the street visible behind the deal. Show the price, remaining cash and immediate effect before a commitment. Provide an accessible equivalent to each landmark.
- **Give the art a job.** Preserve clear paper silhouettes, layered edges, short shadows and readable signs at phone size. Test puppets at 64, 96 and 128 pixels with stable foot anchors. Use stitched squares on boards. Equipped weapons affect stats and stay off the puppets. Review artwork in the scene before producing variants.
- **Keep two accounts of one event.** A monster worker sees a rescue alarm. A hero hears an invasion warning. The cracked third bell and closed school gate remain identical. Tell the monster account first. Replay never reissues rewards or forces another fight. The helpful guide's later role stays out of early UI, alt text and reward labels.
- **Keep the evidence optional.** A pressure log can echo a hero-side school claim. Its stamp alone cannot prove who ordered the work. The main inspection supplies essential evidence to players who bought nothing. A purchase must never advance the story on its own.
- **Keep identities stable.** The proposed guide Penworthy and Pip the Slime have distinct records, as do Vale and Kit the Thief. Lowchimney's Bram Swarf is the engineer. Bram the Berserker is a different roster study. Never use a display name as a save or art key.
