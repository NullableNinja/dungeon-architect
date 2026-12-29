# Wireframe D • Test only

**Claude and Codex, use this as a playable design question.** Tommy chose D as the foundation for testing on 29 December 2026. The layout, visuals, pacing, navigation and mechanics can all change. This handoff grants no production approval. A feature appearing here creates no implementation requirement. A feature missing here remains open.

[Try the walking tour](https://nullableninja.github.io/dungeon-architect/wireframes/walk/index.html?wireframe=1d5bad8) · [View the labeled Pages snapshot](https://github.com/NullableNinja/dungeon-architect/tree/1d5bad872864dcdf8068358cb1f5c0da2b2f411d/wireframes/walk) · [Read the design decisions](../DESIGN.md)

## What to test

Can a player find an activity by looking at the world, start it in a tap or two, and understand what changed without reading a report?

| Try this | Observe |
|---|---|
| Swipe from Market Row to The Deep. Tap a sign or puppet. | Can the player tell what moves and what opens? |
| Start defense, use Auto, choose a mutation, leave mid-fight and return. | Does the player recognize their crew, the threat and the effect of the choice? |
| Swap a guild member, train them and inspect a departure. | Does the departing party reflect the change? Can the player find the payout? |
| Run a business, race a slime, visit the forge and read Three Bells. | Where does the scenery convey the action? Where does the interface still feel like a list? |

Report the device, action, expected result and actual result. Suggest the smallest next experiment. Keep, revise or discard individual ideas based on the evidence. Tommy makes the final call.

## Boundaries

- The test combines B’s theater, C’s controls and A’s storytelling. Treat that combination as a hypothesis. Respect separately recorded decisions, including the puppet equipment treatment in DA-049.
- Shared gold, ore, character selection and progress live in memory. Refresh starts over. Timers, outcomes, rewards, prices and story beats are samples. The build demonstrates selected flows and leaves parts of the earlier 67-screen study out.
- Production save compatibility, real offline progression, balance, accessibility, physical phone behavior and complete audit closure remain unverified. No production architecture or asset lock follows from this exercise.
- Keep production changes separate. Reuse the existing game’s contracts for any approved implementation. Keep the experiment under `wireframes/walk/` on Pages and preserve it when replacing the live game.

## Open or edit

Open [dev.html](dev.html) locally after checking out this PR, or run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and visit [the local wireframe](http://127.0.0.1:8000/dev.html). No package installation is required.

| Source | Responsibility |
|---|---|
| [dev.html](dev.html) and [world.js](world.js) | Persistent test label, scene navigation and session state |
| [stage.js](stage.js) | Street, cast shortcuts and guide |
| [gate.js](gate.js) | Defense board and encounters |
| [trail.js](trail.js) | Hero expedition and guild |
| [works.js](works.js) | Enterprise and fair |
| [bazaar.js](bazaar.js) | Roster, market, gear and forge |
| [tale.js](tale.js) | Illustrated story and replay |
| [cast](cast), [town.webp](town.webp), [cave.webp](cave.webp) | 19 puppets, four tiles and two panoramas |

Run `node pack.cjs /tmp/foldhaven-wireframe` with a new output path to create a self-contained directory for local review. Open its index.html with the asset files alongside it. The packer does not publish anything. The parent directory’s A/B build script serves the historical studies only.
