# 37 — Theme case study: which paper world is Dungeon Architect?

**Status:** recommendation for Tommy's decision. **Target:** v0.9 theming. **Author:** Claude (lead developer), 2026-12-23.
**Mockups:** [theme-case-study/](theme-case-study/) (row-a/b/c PNGs at 390×844, plus the HTML sources and the generator).

## Why this study

Tommy picked the "Adventurer's Scrapbook" direction from the ChatGPT round, liked Claude's version of it ("gorgeous"), then
questioned it on theme: a scrapbook is the *heroes'* fantasy, and the player here is the *monsters'* boss running a company.
The earlier dark "corporate hell" skin was rejected for its mood (crimson on black, grim), not for the office humour.

## The game's fantasy, in one sentence

> You are the boss of a monster company that designs dungeons, staffs them with cute papercraft employees, and profits from
> the adventurers who walk in.

Every visual choice should help a new player read that sentence in five seconds.

## Method

The same three screens (Home, Raid board, Incident Report), the same layout, the same real game art (sprites, tile icons,
stamps), the same copy apart from a few framing labels. Only the theme changes, so the comparison is about the theme.

| | Framing | Surfaces | Type | Raid board | Report |
|---|---|---|---|---|---|
| A | **Adventurer's Scrapbook**: the company's field journal | kraft cover, lined and graph pages, washi tape, polaroids, sticky notes, stitched cardstock buttons | Caveat Brush titles, Patrick Hand numbers, Nunito body | graph-paper field map, pencil route | stapled receipt with a zigzag edge |
| B | **The Paper Office**: the monsters' workplace | corkboard wall, manila folders with tabs, binder clips, ID badges, carbon forms | Special Elite (typewriter) titles, Courier Prime numbers | corkboard incident board, red string between pinned tiles | "Form 27-B" carbon copy |
| C | **The Drafting Table**: the Dungeon Architect's drawings | green cutting mat, drafting paper, masking tape, rulers as progress bars, ink borders | Architects Daughter throughout | blueprint site plan, white dashed route | inspection sheet with an architect's title block |

**Blind check (proxy):** three fresh reviewers with no context each saw one framing only and answered "what is this game,
who are you, tone, age, readability, would you download (1–5)". This is a model proxy, not real players; Tommy can repeat
it with two or three friends using the PNGs.

| | What is it? (verbatim gist) | Tone | Age | Download |
|---|---|---|---|---|
| A | "run a dungeon like a company, staffing monsters and traps to take down adventurer parties" | cozy, cheeky, crafty | 16–35 | 4/5, "scrapbook look feels fresh" |
| B | "run a monster dungeon like an office business... get paid when parties raid it" | cozy, deadpan, crafty | 16–40 | 4/5, but "are those adventurers my enemies?" |
| C | "run a company that **builds** dungeons and staffs them with monsters" | cozy, wry, office-satire | 16–40 | 4/5, but "raid map looks like a flowchart" |

## Findings

1. **The fantasy survives every framing.** All three reviewers read "monster company" and "you are the boss" correctly,
   and all three aimed it at adults with jobs. The identity comes from the content (company name, rank, memos, stamps,
   incident reports), not from the paper style. Choosing a theme is therefore a question of feel, readability and fit,
   not comprehension. The scrapbook does not "break" the theme.
2. **Only C carried the "Architect" half of the title.** The drafting table was the only framing where a reviewer said the
   player *builds* dungeons. The blueprint also gave the colour-ringed tile stickers the best contrast of the three boards.
3. **A is the warmest and the freshest.** "Cozy, cheeky, crafty" is exactly the mood Tommy asked for after rejecting the dark
   skin, and the die-cut sticker language matches the existing character art perfectly (the white outline *is* a sticker).
4. **B is the funniest but the hardest to read.** Typewriter and monospace faces run wide and small on a phone, and the
   corkboard board confused who the enemies are.
5. **The same three problems appeared in every framing**, so they are UI problems, not theme problems, and are already in
   the v0.8 board-readability work: tiny grey captions, small sprites that blur together, board icon meanings needing the
   legend, and the party's current tile not being obvious.

## Scorecard (1–5, Claude's judgement informed by the blind check)

| Criterion | A Scrapbook | B Office | C Drafting |
|---|---|---|---|
| Says "monster company" at a glance | 4 | 5 | 4 |
| Says "you build dungeons" (the title) | 2 | 2 | 5 |
| Fits the existing papercraft art | 5 | 4 | 4 |
| Phone readability | 4 | 3 | 4 |
| Room for the paperwork jokes | 4 | 5 | 3 |
| Warm, not grim | 5 | 4 | 4 |
| Scales to ~40 screens without fatigue | 4 | 4 | 3 |
| **Total** | **28** | **27** | **27** |

## Recommendation

**Go with A, the Adventurer's Scrapbook, reframed as the company's own scrapbook, and borrow two things from the others.**

- **From C: make the raid board a blueprint.** It is the one screen where legibility matters most, the dark blue makes every
  tile sticker pop, and it puts "Architect" into the game's most-seen screen. The building and room-levelling screens (the
  tiered-rollout work brings room levels in at Dungeon 4–5) use the same blueprint sheet.
- **From B: office props as content, not as the frame.** Memos, Form 27-B, ID badges and carbon copies appear where the
  fiction calls for paperwork (Incident Reports, contracts, audits, the buyout term sheet) on top of the scrapbook pages,
  so the jokes stay without typewriter text everywhere.
- **Rules that carry over:**
  - stickers are things;
  - paper is information;
  - stitched cardstock is an action;
  - colour means the same thing everywhere (tomato danger and the main action, teal crew and help, mustard gold and loot,
    plum bosses and gems);
  - hand lettering only for titles and numbers;
  - nothing interactive is tilted.

One sentence for the art direction: *the monster company's scrapbook, where the boss keeps the blueprints, the memos and the
polaroids of employees of the month.*

## What happens next (v0.9)

1. Tommy picks A, B, C or the recommended blend.
2. A design-token sheet for the chosen theme (colours, type, paper surfaces, motion) goes into `src/v04/ui/` behind the
   existing CSS custom properties. The v0.8 board-readability and unlock-card work already routes its colours through
   custom properties so it can be re-skinned.
3. Screens are re-skinned in order of player time: Raid board, Home, Incident Report, Crew, Gear, Hire, Company.
4. Fonts are bundled locally (no network fetch). The four in the blend are open-licence (Caveat Brush, Patrick Hand,
   Nunito, Architects Daughter).
5. Any new art (paper surfaces, tape, clips) goes on the ChatGPT queue as a Paper Material batch after Tommy's pick.
