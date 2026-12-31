# Claude — Dungeon Architect development handoff

Tommy’s brief for the lead developer and implementation architect · 31 December 2026

Claude, resume development of Dungeon Architect. ChatGPT and I have worked through the direction, mechanics, economy, art, progression and player experience. We now have four playable experiments. I want you to try them, compare them with the current game and the approved decisions, then use what you learn to improve the game.

**Start with an independent playthrough. Your first implementation target is one complete, isolated Dungeon Defense shift.** I retain final design and release approval.

## 1. Required reading

Use the [Dungeon Architect repository](https://github.com/NullableNinja/dungeon-architect). Fetch the two review branches separately and record the revisions you actually inspect. Keep your worktree and existing changes intact.

| Reference | Where to look | How to use it |
| --- | --- | --- |
| Current game | [Main branch](https://github.com/NullableNinja/dungeon-architect/tree/main) and the current integration branch | Establish the real behavior, features, storage contracts and assets before planning changes. |
| [PR #179 · Design review](https://github.com/NullableNinja/dungeon-architect/pull/179) | `codex/foldhaven-review-1228` | Read the decision register and the gameplay handoff. Distinguish approved direction, open questions, examples and older studies. |
| [Draft PR #180 · Proof of concept](https://github.com/NullableNinja/dungeon-architect/pull/180) | `codex/poc-four-modes-1230` | Run the [four-mode source](https://github.com/NullableNinja/dungeon-architect/tree/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes) at `03f35bd098a94b30781145e7966a101a03ff8995` for the comparison described here. The branch and the production game have separate histories and save keys. |

In the repository, read the [project ledger](../../../PROJECT_LEDGER.md), [workflow](../../../docs/01_WORKFLOW.md), [agent instructions](../../../AGENTS.md) and [Claude instructions](../../../CLAUDE.md). Recheck the current versions on the branch you intend to develop against.

Read the following material and its linked decisions.

- [Claude’s overview](README.md) and [gameplay and economy](GAMEPLAY_AND_ECONOMY.md)
- [Design and decision register](../DESIGN.md) and [expansion register](../EXPANSIONS.md)
- [Enterprise rules](../ENTERPRISE.md), [business catalog](../ENTERPRISE_CATALOG.md) and [implementation plan](../ENTERPRISE_PLAN.md)
- [Art and sprite review](../art/README.md)
- [Playable prototype README and integration exercise](https://github.com/NullableNinja/dungeon-architect/blob/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes/README.md)

At this handoff, both PRs are open. Reading only main will miss the references. The hosted test is private. All four experiences run locally from PR #180 without private account access.

## 2. Understand the status of the prototypes

> **PROOF OF CONCEPT · FOR TESTING ONLY**
>
> I approved publishing these experiments for review. I have not approved the prototype as the game design. Do not merge either review PR wholesale or transplant the prototype into production.

Use the examples to identify strengths, weaknesses and gaps. Challenge, improve, redesign or discard approaches as needed. No screen layout, navigation detail, character or place name, art placement, animation, formula, price, progression curve, combat rule, story detail, architecture choice or implementation shortcut becomes a requirement through its presence in a demo.

My recorded decisions take precedence. Start with DA-061 through DA-067 for the current scope and movement rules, and DA-059 and DA-060 for investors. Where the record leaves room, use engineering judgment for reversible experiments. Bring me material design choices with the tradeoffs and your recommendation.

The older business and defense wireframes were unsuccessful as gameplay examples. Wireframe D is a presentation and navigation study. Use PR #180 for the playable comparison.

## 3. The vision

Build an interconnected, mobile-first fantasy roguelite. Some days I want to roll dice and explore. Other days I want to grow a ridiculously profitable business, experiment with a character build or watch my adventurers obliterate enemies for hours. I should be able to do all four in the same world.

**The story gives me direction. I choose how to spend my time.** I can focus on one activity for three hours, play for 15 minutes, or switch halfway through a session. Each mode needs its own satisfying progression and a reason to return. Shared rewards should feel useful without forcing a rotation. Check whether every mode has a local path to meaningful progress.

## 4. The four gameplay modes

### Dungeon Defense

Lead a visible monster commander and companions across a large, readable stitched board. Give the die weight, move the crew smoothly, and let the camera follow. Show the approaching invasion. Encounters, treasure, wounds, mutations, temporary allies and recovery should change the value of the next route. Show routine pickups on the tile. Give automated battles optional manual ultimates. Carry rewards forward into training and monster evolution.

Follow [DA-067 hybrid movement](../DESIGN.md#hybrid-movement). Resolve routine rolls automatically. At a fork, pause Auto Roll, preview both exact landing spaces and spend the remaining steps on the chosen path. Keep earned movement adjustments uncommon. The available abilities, timing and treatment of unused movement at an invasion gate remain open.

### Hero Expeditions

Show one traveler moving through scrolling environments. Start with a 30-day trip, one roll per day. Build a combination of temporary abilities through encounters and decisions. Give each destination distinctive scenery, enemies, treasure and bosses. Keep job mastery and lasting equipment meaningful across trips. Automated combat should reveal why a build works. A player should recognize this experience as its own adventure even when it shares combat code with Defense.

### Dungeon Enterprise

Let me operate businesses, reinvest, make bulk purchases, hit milestones and hire supervisors to automate production. Make offline results easy to understand. Grow toward regional subsidiaries without turning every branch into a separate chore.

**Investor prestige belongs in the core game.** Explain what survives before I restart the businesses. Investors improve subsequent profits. Keep the restart inside Enterprise and protect all three adventure modes. Preserve the meaning of existing saved buyouts and ladder progress. A local rival acquisition is a separate action.

Keep business Revenue separate from adventure Gold. Leave conversion systems and subsidies in the expansion register. Regional rivalry, Goodwill connections, market share and acquisitions come later in the agreed sequence. Treat example companies, prices and deal terms as proposals.

### Adventurer’s Guild

Recruit and develop heroes, assemble a party of four, equip them and set ordered conditional combat rules. Send them into increasingly difficult encounters. Let me watch the fight or return after time away. Show enough of the battle record to explain why a tactic failed and let me change it before the next dispatch. Offline results should follow the same party rules. The fun is in discovering combinations that overcome a challenge.

## 5. Visual direction — Paper-Fu

Use the available project art and review its production status before integration. Aim for hand-cut paper characters, layered scenery, stitched tiles, expressive poses, tactile textures, theatrical movement and absurd corporate humor. The playable study contains 47 characters with five poses each, plus illustrated environments.

**I want to see the world and interact with it.** Let players navigate through the world itself. Keep the action visible and use menus for deliberate choices. Avoid static dashboards, tiny characters, excessive tapping, generic interfaces and repetitive designs. Check sprite edges against dark backdrops. Keep taped-on weapons off the puppets. Test whether I can follow a movement, attack or reward without opening another screen.

## 6. Shared systems

Review the documented decisions before implementing or changing any of these systems.

- Character training, rank progression, jobs, evolution, recruitment and rarity
- Equipment, crafting, combat attributes including Luck, elemental affinities and status effects
- Automated combat, configurable behavior, death, resurrection and recovery
- Offline progression, reliable save and resume, shared rewards and Enterprise investors

Reuse the underlying systems where it helps while protecting what makes each mode distinctive. Preserve the simplifications we already made. Separate auto-battle, Auto Roll and repeating a completed run. Confirm what should persist, what expires and when a reward is settled. Verify that one action pays once, even after closing and reopening the game.

## 7. Story and player freedom

Show an important event from the monsters’ perspective, then revisit it through the heroes’ eyes. Let the accounts converge as the larger conspiracy emerges. Keep the apparently helpful tutorial character’s eventual villain reveal in mind. Protect that reveal in player-facing text.

Story should guide players toward interesting activities while leaving them free to grind elsewhere. Keep the title, setting, cast, names, chapter details and sample dialogue editable. Refer to roles in gameplay work and keep stable identifiers separate from display text. I retain approval over canon.

## 8. Scope control

Focus on the four foundational modes. Maintain the [expansion register](../EXPANSIONS.md) for additional minigames, standalone progression ideas, special events and deferred economic systems. Leave new game modes and their dependencies out of this implementation. We have plenty to learn from the four we already have.

## 9. Your first assignment

Assess the current game, approved decisions and all four prototypes before major architectural work. Play independently before reading anyone else’s list of likes and dislikes. Record first impressions, the first meaningful decision, what changed on screen and where you felt lost or bored.

Use a separate checkout of PR #180. From the repository root at the referenced revision, run

```sh
cd proofs-of-concept/four-modes
npm test
python -m http.server 8080 --bind 127.0.0.1 --directory play
```

Open [the local map](http://127.0.0.1:8080/) in one active tab. The reference revision includes 40 automated checks. Run them and record the actual results. No dependency installation is required for the prototype. Try normal play first, then open the flask for Test Lab.

| Mode | Minimum comparisons | Question to answer |
| --- | --- | --- |
| Dungeon Defense | Fork at 38% HP and full HP, lap-three mutation, final invasion, rank and evolution | Does the crew’s condition change which route you want? |
| Hero Expeditions | Day-12 lightning build with two gifts, final guardian, last-chance rescue | Can you see the effect of each ability and tell what survives the trip? |
| Dungeon Enterprise | Investor offer, rival buyout, all regions, offline earnings | Is reinvesting or restarting an understandable decision? |
| Adventurer’s Guild | Cleric priority test, boss encounter, endless floor 11, 15 minutes away | Can you explain a defeat, change one rule and observe the difference? |

Leave Defense mid-fork, leave an Expedition gift unchosen and let a Guild party run. Switch modes, reload, check the original decisions, then resume. Test the adventure checkpoint and the separate company checkpoint. Verify investor isolation and count rewards before and after returning. Use the [worked integration exercise](https://github.com/NullableNinja/dungeon-architect/blob/03f35bd098a94b30781145e7966a101a03ff8995/proofs-of-concept/four-modes/README.md#a-reproducible-integration-test) for repeatability.

Return a comparison with six categories.

| Assessment | What I need |
| --- | --- |
| Keep | Existing work worth preserving and evidence for it |
| Improve | Working systems with a specific friction point and a proposed fix |
| Replace | Conflicts with the intended experience and a safer alternative |
| Missing | Agreed mechanics that still need implementation |
| Defer | Tempting additions that belong in the expansion register |
| Decide | Questions for me, options, consequences and your recommendation |

Be candid. Separate what you played from what you inferred from code. If you cannot run a check, report the limitation and continue the work you can verify.

## 10. Implementation priorities

The initial Enterprise-first request was for a standalone experiment. That experiment is available in PR #180. Follow [DA-066](../DESIGN.md#15-development-strategy--next-steps-not-release-commitments) for integration.

1. Dungeon Defense and one complete playable shift.
2. Hero Expeditions and interacting trip abilities.
3. Dungeon Enterprise through the first investor restart.
4. Adventurer’s Guild and party tactics.
5. Shared progression, equipment and economy.
6. World navigation and narrative integration.
7. Regional competition and acquisitions.
8. Content expansion, balance and polish.

Art can proceed in parallel. Start with [one Defense shift](GAMEPLAY_AND_ECONOMY.md#first-playable-shift) that I can play on my phone in about 15 minutes. Give me a readable changing board, animated die and movement, a choice that alters a battle, an invasion, a lasting reward and reliable resume.

**Acceptance example.** Roll five, reach a fork after two spaces, and stop with three steps left. Show the sanctuary and retaliation landings. Close and reopen. The same roll, choices, HP, energy and remaining steps should be there. Choose a path and spend exactly three steps. Resolve the effect once and show the consequence in battle. Reload after payout and verify it pays once. Repeat at low and full health, then try another crew. Use the example to test the rule. The specific tiles and numbers remain adjustable.

## 11. Engineering expectations

- Inspect the existing architecture, feature defaults, active overrides and save formats before replacing anything. Preserve the existing game, identifiers, variable names, casing, artwork and user changes.
- Work on an isolated development branch. Follow the repository’s task ownership, ledger, work log, staged checks and review process. Preserve everyone’s prior entries.
- Keep simulation independent of UI, storage and platform APIs. Prefer data-driven content, configurable tuning, deterministic tests, stable IDs and versioned saves.
- Protect existing saves and production behavior. Keep experimental code, debug controls, reports and save keys isolated. Review migrations independently.
- Test portrait touch layouts, including 320, 390 and 430 CSS pixels where practical. Distinguish viewport checks from physical phone testing. Include the build, seed, initial state, inputs, expected behavior, actual result and known gaps in test evidence.
- Document assumptions, tradeoffs and material decisions. Do not merge or deploy over the live game without my approval.

## 12. Working with ChatGPT

You own lead development, architecture and technical integration. ChatGPT can assist with artwork, character sprites, environments, UI assets, design documentation, economy and progression modeling, independent QA and creative development. I will coordinate the work.

When art is needed, give me a structured request with a stable asset ID, purpose, reference, dimensions, facing direction, poses, transparency requirements, intended placement and priority. Check the existing catalog first.

## 13. Final direction

Take ownership of making the game exceptional. Challenge weak mechanics and unnecessary complexity. Tell me what the prototypes communicate well, where they fail and how you would improve them. Preserve the decisions we made deliberately. The experiments are there to help us ask better questions.

**Begin by playing all four modes and reviewing the existing game.** Present your findings, document the implementation plan, then proceed with the first authorized isolated Defense milestone. Give me something playable, the steps to reproduce your checks and a short list of the decisions that still need my input.
