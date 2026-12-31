# Claude handoff · Four modes and one shared economy

**[Claude · Full development handoff](DEVELOPMENT_HANDOFF.md)** · 31 December 2026

Read the brief and run the [four playable references](https://github.com/NullableNinja/dungeon-architect/tree/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes) from [draft PR #180](https://github.com/NullableNinja/dungeon-architect/pull/180). This is a proof of concept for testing only. Tommy’s recorded design decisions take precedence.

**Standalone experiment available.** The initial [Dungeon Enterprise playtest](GAMEPLAY_AND_ECONOMY.md#dungeon-enterprise) is part of PR #180. Keep its test state separate from the live game. Assess the four modes before starting integration.

**Integration begins with [one Dungeon Defense shift](GAMEPLAY_AND_ECONOMY.md#first-playable-shift).** Tommy approved the [scope of all four modes](GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review) and [eight priorities](../DESIGN.md#15-development-strategy--next-steps-not-release-commitments). The [register](../DESIGN.md#21-decision-register) records decisions. Use [EXPANSIONS.md](../EXPANSIONS.md) to park ideas. Earlier studies are reference material. Preserve existing saves, game code and live releases while reviewing integration.

**Order for Claude.** Defense board → Hero Expedition → Enterprise with investors → Guild party → shared progression → world and story → regional competition and acquisitions → content and balance. Art can progress in parallel. Use [DA-067](../DESIGN.md#hybrid-movement) for forks. Movement abilities, gate behavior and end-of-shift payouts still need review.

**Use roles in gameplay work.** The title, setting, place names, company names, cast names and story examples are provisional. A directory, illustration or prototype label does not settle any of them. Keep existing asset, content and save IDs stable. Use editable display text for the commander, adventurer, party, supervisor and local rival. The story draft can change without changing any of the rules below.

## Current scope

Focus on Dungeon Defense, Hero Expeditions, Dungeon Enterprise and the Adventurer’s Guild. [DA-057](../DESIGN.md#expansion-ideas-only) reserves standalone minigames for a possible future expansion. Leave them and any dependencies out of current production.

| Start here | What to look for |
|---|---|
| [Approved scope](GAMEPLAY_AND_ECONOMY.md#four-mode-scope-review) | DA-061–066 cover the four modes, shared systems and delivery order. See the [expansion register](../EXPANSIONS.md) for deferred work. |
| [Investor prestige](GAMEPLAY_AND_ECONOMY.md#investors-in-the-core-game) | DA-059 and DA-060 keep the restart inside Enterprise. Review what survives before touching existing buyouts or saves. |
| [Dungeon Defense](GAMEPLAY_AND_ECONOMY.md#dungeon-defense) | A visible commander rolls across the board. Wounds, mutations and escalating invasions change the value of each fork. |
| [Hero Expeditions](GAMEPLAY_AND_ECONOMY.md#hero-expeditions) | A visible traveler takes 30 rolls through changing scenery. Trip abilities interact. Job mastery persists. |
| [Dungeon Enterprise](GAMEPLAY_AND_ECONOMY.md#dungeon-enterprise) | Reinvest, automate and rebuild with investors. Regional competition and acquisitions come later in the base game. |
| [Adventurer’s Guild](GAMEPLAY_AND_ECONOMY.md#adventurers-guild) | Dispatch four heroes, observe a failed tactic and adjust it. Offline progress follows the same party rules. |
| [Shared economy](GAMEPLAY_AND_ECONOMY.md#what-crosses-between-modes) | Resource sources and uses, optional links in both directions and alternative paths for a player who stays in one activity. |
| [Archived funding examples](GAMEPLAY_AND_ECONOMY.md#what-enterprise-can-fund) | ENT-05–07 are outside current scope. No subsidy or Revenue conversion in the base game. |
| [Worked account](GAMEPLAY_AND_ECONOMY.md#one-account-across-four-modes) | Reconcile adventure Gold, ore and Enterprise Revenue after a loss, trip, dispatch, upgrade, purchase and reload. |
| [Integration review](GAMEPLAY_AND_ECONOMY.md#current-build-and-integration) | Preserve existing behavior while testing the approved direction. Check the differences with the current release before changing it. |

## Player choice

[DA-055](../DESIGN.md#player-choice-in-town) makes the world the navigation. Tap the place or character. No GO button, recommended activity or forced rotation. [DA-056](../DESIGN.md#how-the-story-guides-play) lets a story beat inspire the next activity. The player may spend a whole evening on upgrades. Test both [staying and switching](GAMEPLAY_AND_ECONOMY.md#switching-activities-without-losing-a-turn).

## Additional references

- [Business rules](../ENTERPRISE.md), [candidate catalog](../ENTERPRISE_CATALOG.md) and [integration plan](../ENTERPRISE_PLAN.md). The example market and figures are proposals. Separate business Revenue from adventure Gold.
- [Art package](../art/cast/README.md) and [scale and edge review](../art/README.md). Draft sprites use study labels. Inspect them against dark scenes and keep weapons off the puppets. Production approval is pending.
- [Optional story treatment](../STORY.md) and [paired scene](../HOLLOWBELL.md). Internal spoilers. The perspective and tone decisions are recorded separately in DA-023, DA-025 and DA-050. No character name or chapter count is settled here.

## Historical experiments

[Wireframe D](../wireframe/README.md) is a navigation and presentation test. The [archived business demo](../play/README.md), [defense study](../play/defense/index.html) and [hero study](../play/hero/index.html) do not define gameplay. Tommy rejected the business and defense examples as models for the game. Do not copy the demo wallet, timer, economy or routing behavior into production.

[Previous delivery checklist](DELIVERY.md) · [Previous playtest](PLAYTEST.md) · [Earlier test values](cinderpeak-fixture.json). These describe the earlier experiment only.
