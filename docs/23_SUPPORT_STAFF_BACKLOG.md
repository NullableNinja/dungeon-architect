# Support staff — where they appear now, and proposed mechanics (backlog)

**Context:** ChatGPT's monster library (PR #8, `art-source/v05/monster-library/`) includes 24 office-staff appearances with role hints. Tommy asked that they populate the company and make it feel like a business. Where no gameplay system exists yet, their function is documented here as a proposal rather than added as disconnected placeholder mechanics.

Status tags: **[LIVE]** visible in v0.5 · **[PROPOSED]** needs Tommy's approval before it becomes a mechanic.

## Live in v0.5 (presentation only, no new mechanics)

| Role (look id) | Where | What they do on screen |
|---|---|---|
| HR recruiter | Tavern | Introduces recruits; every hire "reports to the first open post" |
| Forge worker | Blacksmith (locked and open) | Fronts levelling and 3→1 merges |
| Payroll clerk | Company (training) | "Training invoices go through me" |
| Maintenance technician | Dungeon › Build | Fronts room/trap upgrades and new traps |
| Facilities security | Dungeon › Stations; lost-raid outcome | Posts the rota; sheepish after a lost raid |
| Mailroom / parcel courier | Memo events during a raid | Delivers the memo you must decide on |
| Treasure appraiser | Won-raid outcome | Logs looted gear into the vault |
| Finance manager / executive / archivist / inspector | Managed dungeons (company map) | Portrait of the dungeon's manager |
| Executive assistant, PR executive | Promotion ceremony | Applaud your promotion |

Each staff appearance is chosen deterministically by role keywords and a fixed key, so the same person always holds the same job.

## Proposed mechanics (not built)

Ordered by how well they fit systems that already exist.

1. **Medic** — **[PROPOSED]** *Infirmary.* Between raids, knocked-out monsters could start the next raid at reduced HP unless the infirmary is staffed and upgraded. Adds a gold sink; adds tension to losses. Risk: punishes losing players; consider "free first heal per raid".
2. **Treasure appraiser** — **[PROPOSED]** *Marketplace / appraisal.* Sell or buy gear at a rotating daily market; appraise unidentified champion loot. Fits the existing inventory, theft and loot loops. Pairs with the 200-item inventory cap.
3. **Cafeteria chef / cook** — **[PROPOSED]** *Staff meals.* A pre-raid meal choice (one of three) giving a stat card for that raid only, paid in gold. Reuses the run-card system; no new effect types.
4. **Alchemist** — **[PROPOSED]** *Consumables.* One-use potions or bombs used from the raid screen (heal a room's monsters, re-roll a die, stun the party). Needs a new consumable system; see the art production brief ("Consumables [SPECULATIVE]").
5. **HR recruiter (upgrade)** — **[PROPOSED]** *Recruiting office.* Spend souls to refresh the tavern, or to roll a rarer personality. Gold/soul sink on an existing screen.
6. **Benefits specialist** — **[PROPOSED]** *Morale.* Monsters left in the break room for a long time lose a little XP or gain "burnout"; perks counter it. Low priority: risks being a chore.
7. **Janitor / building inspector** — **[PROPOSED]** *Upkeep.* Traps lose a level after N raids unless maintained. Low priority: upkeep mechanics often feel like taxes.
8. **IT shaman** — **[PROPOSED]** *Auto-roll upgrades.* Faster auto-roll, auto-pick favourites. Natural fit for idle progression after rank 4.
9. **PR executive / marketing caller** — **[PROPOSED]** *Reputation.* A reputation meter that changes which parties come (story vs generated, bigger pots). Speculative; needs design.
10. **Records archivist** — **[PROPOSED]** *Bestiary / hall of fame.* A gallery of every story party beaten, every named employee and their kills. Cheap to build; strong for attachment. **Recommended first.**
11. **Stockroom assistant / mail carriers** — **[PROPOSED]** *Offline income delivery.* Animated "deliveries" when claiming manager income. Presentation only; cheap.

**Recommendation:** the Records archivist hall of fame (attachment, cheap) and the Treasure appraiser marketplace (economy depth) are the strongest next steps. Both deepen existing loops without new combat rules.
