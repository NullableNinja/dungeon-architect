# 51 — Creative direction: the charter for the v1 redesign

**Status:** first pass, 2026-12-25. **Author:** Claude (Creative Director sub-agent). **Applies to:** every designer,
auditor and prototype in the four redesign packages (A Defend and dungeons, B Crew and the town, C the idle empire and
progression, D mobile-game feel), the board team ([doc 53](53_BOARD_REDESIGN.md), when it lands) and every ChatGPT art
or text request ([doc 52](52_CHATGPT_V1_PACKAGE.md)).
**Source of truth:** Tommy's playtest of v0.11.0 (the redesign brief, quoted in §2), the theme decision
([doc 37](37_THEME_CASE_STUDY.md), [doc 38](38_V09_DECISIONS.md)), the runtime theme (`src/v04/ui/theme09.css`), and
Priya's ethics rules ([audit](audits/2026-12-24-priya-retention.md) §6). This doc does not approve gameplay. Rule,
pacing and reward changes still need Tommy (AGENTS.md).

Contents:
1. Theme pillars
2. Mobile-game feel
3. Art rules
4. Copy voice
5. The "betterment" tests
6. Ethics (Priya's rules)
7. The review checklist (one page)
8. Character style audit and verdict
9. Character style bible
10. Review log

---

## 1. Theme pillars

One sentence (doc 37): *the monster company's scrapbook, where the boss keeps the blueprints, the memos and the
polaroids of employees of the month*, singed by hellfire and resting on a basalt desk.

| Pillar | What it means | What breaks it |
|---|---|---|
| **P1 Papercraft scrapbook** | Everything is a physical paper thing: cut cardstock characters with a white die-cut edge, cream pages, kraft, manila, washi tape, wax seals, polaroids, stamps. Stickers are things, paper is information, stitched cardstock is an action. | Flat vector UI, glossy gradients, glassmorphism, pixel art, photographic textures, generic web cards with drop shadows. |
| **P2 Infernal office** | You run a demon company. Hell is the setting, the office is the joke: Infernal Board letterhead, ember accents, basalt and lava, horned seals, imps and archdemons in suits. Warm and a little spooky, never grim. | Crimson on black (the rejected v0.6 skin), gore, real occult symbols, cold corporate blue-grey. |
| **P3 Satire voice** | Office life, played straight by monsters: memos, performance reviews, HR, budgets, "Fiscal day 66". The player is the boss and the villain, and the heroes are the problem visitors. | Jokes that hide what a button does, jokes at the player's expense when they lose, real brands or real people, punching down. |

Colour means the same thing everywhere (doc 37): **tomato** `--v9-tomato` danger and the main action; **teal**
`--v9-teal` your crew and help; **mustard** `--v9-mustard` gold and loot; **plum** `--v9-plum` bosses and gems;
**ink navy** `--v9-ink` text; **ember** `--v9-ember` the infernal accent; **sky** `--v9-sky` is free today and is
proposed in §9 for the hero faction. Hand lettering (`--v9-brush`, `--v9-hand`) only for titles and numbers; Nunito
(`--v9-body`) for everything that must be read. Nothing interactive is tilted.

## 2. Mobile-game feel

Tommy: *"Some of the pages, many of them in fact, really don't feel like mobile app pages [...] the party takes up almost
20% of the page, but gives no information, and then the autopilot which should be a button with a pop-up menu but instead
it takes up a full row [...] damn near the whole thing is sucky for navigation and not fine-tuneable enough."*
Also: *"most of those things should be easily accessible to me"*, *"Customizing the dungeons is HARD, it should be
literally drag and drop"*, *"more options for bulk operations"*. His reference is Rogue Legend's store screenshots
(patterns only; scratchpad `redesign/roguelegend-site/`), plus AdVenture Capitalist, Capybara Go, Soda Dungeon and Card
Guardians. We borrow mechanics and layouts, never names, art, text or look.

**M1. The scene owns the screen.** On play screens (board, battle, idle empire) the playfield takes at least 65% of the
viewport height at 390×844. Chrome (HUD, banners, controls) takes the rest. Rogue Legend's battle and board give the
scene about 85% of the screen behind a one-line HUD.

**M2. A tiny HUD.** One slim top line: currencies, the one status that matters (round, turn, HP), settings. At most 56 px
tall. No second banner row unless it carries live information.

**M3. Every pixel earns its space.** An element that takes more than 8% of the screen must carry at least three pieces
of live information or be the primary action. Tommy's raid screenshot fails this: the party header takes about 20% and
carries two names and a "Winded" chip. Measure it: % of viewport and information items for every element in a
prototype.

**M4. One primary action per screen, in thumb reach.** The main verb is the biggest, warmest button (tomato, stitched
cardstock) in the bottom 30% of the screen. Secondary actions are smaller, quieter and fewer.

**M5. Modes are one button with a pop-over, not a row.** Autopilot, speed, sort, filter and stance are each one chip
showing the current value; tapping opens a pop-over or bottom sheet with the options and one-line explanations. A
segmented row of four is allowed only when the player flips between the options several times a minute.

**M6. Bottom sheets for depth, not new pages.** Details, confirmations and pickers open as a bottom sheet over the
current screen (swipe down to close, back closes, 44 px close target). Navigation stays at most two taps from Home to
any verb the player uses every session.

**M7. Icon-first collections.** Collections (crew, gear, looks, chests, case files) are grids of square cards: art, level,
a progress fraction (3/5), a rarity edge and a badge when something can be done (upgrade ready, new). The words go in
the detail sheet, not on the grid. Pattern: Rogue Legend's pets grid.

**M8. Gear and staff as a paper doll.** Equipping shows the character large in the middle with its slots around it, one
big power number and the inventory below. Pattern: Rogue Legend's gear screen; ours is a polaroid pinned to a personnel
file with gear stickers around it.

**M9. Direct manipulation.** If you would explain it as "move X to Y", it is drag and drop: staffing rooms, placing
traps, remodelling, merging. Tap-to-select-then-tap-to-place stays as the accessible fallback (docs/47).

**M10. Bulk by default.** Every repeated verb has a bulk form: ×1 / ×10 / Max on buy and upgrade buttons
(AdVenture Capitalist), "Hire 5", "Upgrade all affordable", "Auto-equip best", "Merge all". The bulk button states the
total cost and the result before it is pressed.

**M11. Progress is always visible and always moving.** Timers are bars that fill across their row (AdVenture
Capitalist), not countdown text. Every screen shows the next goal and how far away it is (a fraction or a bar).

**M12. Juice on every earned moment.** Rewards land with motion, sound and a number that counts up (Priya PRIYA-01 to
-03). Big floating numbers in battle, HP bars with numbers under each unit (Rogue Legend). Reduced motion keeps the
information and drops the motion.

**M13. Readable on a phone in one hand.** 44 px targets, text at least 12 px (body 14 px), contrast AA (docs/47),
nothing important in the top 15% that needs a tap, no hover-only information (a `title` tooltip does not exist on a
phone: today's "Clock out" explanation lives only in a tooltip).

**M14. Explain where the player is.** A feature's first appearance gets a one-line plain subtitle and a "?" sheet. No
mechanic is introduced by name alone ("Clock out", "the Forge", "Fine-Tuning").

## 3. Art rules

These rules bind every character, icon, surface and board asset. §9 adds the detailed character bible.

| Rule | Standard |
|---|---|
| **A1 Outline** | Every character, sticker and icon has the white die-cut paper edge `#FFFAF0` (`--v9-page-hi`), 9 px per 256 px cell (3.5% of the cell), even all round, under the art. Combat sprites have it baked (`tools/bake-paper-outline.py`); new character art arrives **without** an edge and Claude bakes it, so every set gets the same width. Busts, polaroids and boss art follow the same rule. |
| **A2 Palette roles** | Anchors from docs/39 and 48: page cream `#F8F1E3`, ink navy `#23304B`, ember/tomato `#D8401C`, teal `#23968B`, mustard `#EAAA25`, plum `#7B4799`, basalt `#3A2F2C`, lava `#FF8A2A`, kraft `#C89B6A`, manila `#E9CF8F`, sky `#5FB8E8`. UI colour carries meaning (§1). Characters use the warm office base (burgundy, kraft, mustard, cream) plus **one signature accent** each (§9). |
| **A3 Detail density** | Target per 256 px character cell, measured by the audit's scripts (§8): fine-detail 10–14, 110–160 paper pieces, gold trim at most 4% of the figure and at most 10 separate gold pieces. A design must still read at 40 css px (the board) and at 28 px for icons. |
| **A4 Proportions** | Chibi, about 2.5 heads tall: the head (with hair, without hat or horns) is 38–45% of the figure height. The figure fills about 74% of the cell height, feet on the shared baseline (y ≈ 225 of 256). Hands are mittens with a thumb; limbs are thick enough to read at 40 px. |
| **A5 Faces** | One face kit for every species (§9): large eyes with one white catchlight, simple brow shapes that carry the emotion, a mouth that opens wide, cheek blush on the cute ones. No fine lashes, no realistic noses, no anime half-lidded eyes as the default. |
| **A6 Lighting** | Light from the upper left. Each paper layer casts a soft, short contact shadow down and to the right; no rim lights, no glow except effects. The runtime adds the cast shadow under the sprite. |
| **A7 Paper texture** | Restrained cardstock grain, visible at 2× zoom, invisible at 1×. Cut edges are clean, with an occasional deckled edge on cloth and fur. Not glossy, not pixel art, not photographic, not faceted low-poly (faceting is allowed only in stage backgrounds, never on characters or UI). |
| **A8 No text in images** | No letters or numerals in any image, except the one word on a rubber stamp (docs/48 A4). The game renders every word. |
| **A9 Formats** | WebP. Lossless with alpha for transparent art; quality 82 without alpha for opaque surfaces. Sheets keep 12 px of transparent margin per cell; unused cells are fully transparent. Review at display size on cream and on basalt. |
| **A10 Composable worlds** | Boards and scenes are kits (ground, path pieces, landmarks, props), not one baked picture, so the runtime can lay any board shape (§3 of doc 52, the board art direction). |

## 4. Copy voice

The voice is a demon middle manager who loves paperwork: deadpan, specific, cheerful about terrible things. Plain words
on controls, jokes in the flavour.

| Rule | Do | Don't |
|---|---|---|
| **V1 Controls say what they do.** Buttons are verbs with their object; the joke goes in the subtitle. | "Clock out · end the shift and get a report" | "Clock out" with the meaning in a tooltip |
| **V2 Numbers first.** Lead with the number, then the word. | "+1,240 gold · 3 raids repelled" | "Your shift went great! You earned some gold" |
| **V3 One joke per screen**, in the flavour line, never in an error or a cost. | "The room's only defender is a motivational poster." (shipped) | A pun in the button and the title and the toast |
| **V4 Office words for game things**, applied consistently: hire, payroll, memo, performance review, shareholders, audit, overtime. Rename references in our voice: AdVenture Capitalist's angels become **Silent Partners** or **Shareholders**; a "manager" is a **Supervisor**. | "Silent Partners: +2% income each" | "Angel investors" (their word), "Mega Bucks" |
| **V5 The heroes are pompous visitors**, quoted straight. | "I have inspected your dungeon and found several opportunities for improvement. The first is you." (shipped) | Heroes as plain bad guys with no voice |
| **V6 Losses inform, never mock.** | "Dame Tessa escaped with 9% HP. Two more traps on the left run would have done it." | "LOL, written off again" |
| **V7 Short.** Toast at most 8 words; card line at most 12; sheet paragraph at most 2 sentences. Sentence case. No ALL CAPS sentences, no exclamation marks in system copy. | "Gear upgraded · Rusty Stapler Lv 6" | "CONGRATULATIONS!!! YOUR GEAR HAS BEEN UPGRADED!" |
| **V8 Explain new mechanics plainly once.** First appearance: what it is, what it costs, what it gives, in one line. | "The Forge: spend bones to raise a gear item's level." | "Welcome to the Forge!" |
| **V9 Canon goes through the narrative owner** (doc 10). Designers write draft copy and mark it "draft". | — | Inventing named lore characters in a prototype |

## 5. The "betterment" tests

Tommy asked that everything designed is *"for the betterment of the experience"*. A proposal passes when it improves at
least two of these and makes none worse. Each is measured, not asserted.

| Test | Question | How to measure it in a prototype |
|---|---|---|
| **B1 Cuts taps** | Does the player reach the verb in fewer taps, or do more per tap? | Count taps for the five most frequent verbs (roll, hire, upgrade, equip, staff) before and after, from Home. |
| **B2 Adds clarity** | Can the player tell what to do next and why, without the Handbook? | Every control has a visible label or value; every number has a unit; the next goal is on screen. A cold read by a fresh reviewer says what the screen is for in one sentence. |
| **B3 Adds delight** | Is there a moment of surprise, juice or charm that was not there? | Name the moment, its sound, its motion and its reduced-motion version. |
| **B4 Respects the player's time** | Does it shorten waiting, reading or chores? | Seconds of reading or watching before the player can act; chores removed by bulk or automation; nothing that only exists to stretch play. |
| **B5 Fits the theme** | Does it look and sound like the infernal company scrapbook? | §7 checklist items T1–T5 pass. |
| **B6 Gives control** | Can the player fine-tune it? (Tommy: "not fine-tuneable enough".) | Defaults are good; the advanced setting is one tap away in a pop-over, never forced. |

## 6. Ethics (Priya's rules)

From [Priya's retention audit](audits/2026-12-24-priya-retention.md) §6, binding on every package:
1. **Nothing expires that you've earned.**
2. **Nothing is lost for being away.**
3. **Every timer waits for you.**
4. **No reward is gated on other people.**
5. **The game tells you when it's a good time to stop.**

Also, from the same audit and later decisions: no currency can be bought; never a paid or ad retry; never a paid reroll;
keep pity visible on any random reward; losses never take monsters; no countdown in red; events rotate and their rewards
come back next rotation; Auto-continue never forces a stop and never chains without a stop cue. New chests, uber bosses,
endless modes and "Silent Partners" (packages A and C) are checked against all of these before they reach Tommy.

## 7. The review checklist (one page)

Every prototype gets this sheet in its review (§10). **Pass** = all *Must* items pass and at least two of B1–B4 improve.

| # | Item | Must? | Pass when |
|---|---|---|---|
| T1 | Papercraft materials | Must | Surfaces are paper, kraft, manila, blueprint or basalt; stickers have the white die-cut edge; no flat web cards |
| T2 | Infernal layer | Must | At least one infernal cue on the screen (ember, seal, letterhead, basalt) without crimson-on-black |
| T3 | Colour roles | Must | Tomato, teal, mustard and plum mean what §1 says; no new meaning for an existing colour |
| T4 | Type | Must | Hand lettering only for titles and numbers; body text in Nunito at 12 px or more |
| T5 | Art rules | Must | New or reused art follows §3 and, for characters, §9 |
| M-a | Scene share | Must (play screens) | Playfield at least 65% of the viewport at 390×844 |
| M-b | HUD | Must | Top HUD at most 56 px; no information-free banner over 8% of the screen |
| M-c | One primary action | Must | One tomato main action in the bottom 30% of the screen |
| M-d | Modes as pop-overs | Must | No row of mode buttons that is used less than several times a minute |
| M-e | Targets and text | Must | Every target at least 44 px; no text under 12 px; AA contrast; nothing hover-only |
| M-f | Bulk | Should | Repeated verbs offer ×10 / Max / All, with the total shown |
| M-g | Direct manipulation | Should | Placing and moving things is drag and drop with a tap fallback |
| M-h | Visible progress | Should | Timers are filling bars; the next goal is visible |
| V-a | Copy voice | Must | Controls are verbs with objects; one joke per screen; numbers first; new mechanics explained once (§4) |
| E-a | Ethics | Must | Priya's five rules hold; nothing bought, nothing expiring, no forced stop or forced chain |
| B | Betterment | Must | At least two of B1–B4 improve, none gets worse, each with its measurement |
| R | Reduced motion and a11y | Must | Every motion has a reduced-motion version; docs/47 rules hold |
| X | Missed opportunity | Note | What a reference game does here that we could borrow (pattern only) |

**Verdicts:** *Approve* (all Must items pass), *Approve with changes* (one or two Must items fail with a clear, small
fix), *Rework* (a pillar, the ethics rules or the betterment test fails).

---

## 8. Character style audit and verdict

Tommy: *"while I like the monsters and I like the adventurers, there is a mismatch on the style between the two and I'm
wondering if we're going to have to re-do one or both"*. The lead's first read: the monsters are chunky mascot
cut-paper with low detail, cartoon faces and a broad palette; the heroes are ornate, with gold filigree, fine layered
paper and detailed hair and faces; the champion portraits are a third, faceted-origami style; lean towards redoing the
heroes and portraits to match the monsters, with a 3-hero pilot.

### 8.1 What was measured

Every character file in `src/v04/art/v05/`, idle pose (left half of each 512×256 strip), normalised to a 256 px cell.
Scripts (`docs/style/character-audit/scripts/`, Python Pillow + numpy, `python3 -I`): `metrics.py`, `palette.py`,
`pieces.py`, `chunk.py`. Medians per set:

| Set | Files | Fine detail¹ | Edge density² | Paper pieces³ | Gold share⁴ | Gold pieces⁵ | Off-warm accent⁶ | Head share⁷ | Fill height⁸ | Outline⁹ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Monsters, v0.5 core 8 types (goblins, imp, mimic, ogre, skeleton, slime, spider) | 192 | 11.5 | 0.39 | 154 | 3.2% | 12 | **11%** | 0.40–0.45 | 0.74 | baked, 6–7 px |
| Monsters, v0.7 24 types (archdemon, succubus, minotaur...) | 144 | 13.1 | 0.37 | 130 | 5.3% | 10 | 2% | 0.40–0.45 | 0.75 | baked, 7 px |
| Office staff cameos | 24 | 9.2 | 0.29 | 86 | 8.4% | 8 | 5% | — | 0.68 | **none** (CSS 2–3 px) |
| Heroes, 8 classes (`characters/`) | 192 | 13.4 | 0.43 | 165 | **7.7%** | **18** | 2% | 0.37–0.40 | 0.74 | baked, 6 px |
| Heroes, special | 24 | 11.6 | 0.38 | 122 | 4.4% | 11 | 2% | 0.38 | 0.73 | baked, 7 px |
| Heroes, standalone `_2` | 8 | **20.4** | 0.53 | 175 | 9.6% | **25.5** | 4% | — | 0.76 | baked, 7 px |
| Champion portraits | 3 | 13.8 | 0.34 | 132 | **12.3%** (p75 29%) | 14 (median piece 77 px: big facets) | 1% | bust | 0.75 | **none** |
| Director strips / portraits | 6 / 6 | 15.7 / 11.8 | 0.42 / 0.31 | 110 / 136 | 10.9% | 18 | 17% / 14% | — | 0.74 | **none** |
| Investors | 6 | 13.3 | 0.37 | 92 | 2.3% | 4.5 | 11% | — | 0.75 | **none** |

¹ mean |L − blur₁.₅(L)| inside the figure. ² share of interior pixels with Sobel gradient > 24. ³ connected regions of one
colour (12-colour median cut, ≥ 10 px). ⁴ pixels with hue 30–56°, saturation > 0.45, value > 0.6. ⁵ connected gold
regions ≥ 4 px. ⁶ share of saturated pixels that are green, teal-blue or purple. ⁷ read by eye from the 10% grid
(`docs/style/character-audit/04-proportion-grid.webp`), head with hair, without hats and horns. ⁸ figure bbox height / cell.
⁹ white `#FFFAF0` rings measured from the alpha edge inward.

Silhouette mass is identical across the sprite sets: mean depth of the baked silhouette 17.9–18.5 px, area 33–36% of the
cell. Dominant colours (median cut, `03-palettes.webp`) are the same warm browns, burgundies and creams in every set; the
heroes add human skin tones, which the monsters do not have.

**Looked at** (all in `docs/style/character-audit/`): `01-overview.webp` (every set side by side at 180 px),
`04-proportion-grid.webp`, `05-faces.webp` (heads at about 3×), `03-palettes.webp`, and in-game at 390×844
(Playwright, Chromium, `vite preview` on port 4793, golden saves `raid-roll`, `20h`): `08-ingame-battle-d2.webp` (a core
goblin against a mage and a ranger at about 75 css px), `07-ingame-champion-vs-card.webp` (the Champion VS card at D13),
`06-real-size.webp` (every set at battle size and at board size on the arena floor). Rogue Legend's store screenshots
(scratchpad `redesign/roguelegend-site/`) were used as the reference for "matched": hero, enemies, pets and bosses share
one outline weight, one face construction and one detail density, and differ only in colour and silhouette.

### 8.2 Findings

1. **The two big sets already share most of the construction.** Proportions (about 2.5 heads), figure size, silhouette
   mass and outline width measure the same. Detail density differs only a little: heroes have 2% more fine detail and 27%
   more paper pieces than the v0.7 monsters, and 17% / 7% more than the core 8. The lead's "low-detail vs ornate" reading
   is real, but smaller than it looks.
2. **What the eye picks up is three things**, and they are measurable:
   - **Gold trim.** Heroes carry 1.5–1.8× the gold pieces of either monster set (18 vs 10–12) and 1.5–2.4× the gold
     share. On a burgundy costume, many small gold bits read as "filigree".
   - **Faces.** Heroes default to one human face: three-quarter profile facing left, narrow half-lidded eyes with a heavy
     lash line, a smirk. Monsters use species faces with bigger eyes, catchlights, wide open mouths and blush (slime,
     spider, imp, goblin). Some monsters (succubus, kobold) already use the hero face, and those are the ones that sit best
     next to the heroes.
   - **Accent colour.** The core 8 monsters carry 11% off-warm accents (teal slime, plum spider, green goblins, blue
     hats); heroes are 98% red-brown-gold, a single brown mass with no faction colour. The v0.7 monsters are brown too,
     which is why archdemons and succubi already "match" the heroes at battle size.
3. **The monster set is not one style either.** The core 8 (the first crew every player sees) are the off-palette,
   flatter, bigger-eyed mascots; the v0.7 24 are closer to the heroes than to the core 8. "Redo the heroes to match the
   monsters" has to say which monsters. The style bible (§9) takes the construction of the core 8 (faces, mitten hands,
   bold shapes) and the colour discipline of the v0.7 set (warm office base plus one accent).
4. **The champion portraits are the one true third style** and the worst offender in play: faceted low-poly hair, no
   die-cut edge, 12% gold (29% at the 75th percentile). On the Champion VS card a die-cut monster polaroid sits next to a
   faceted bust (`07-ingame-champion-vs-card.webp`). Fix regardless of anything else.
5. **The `_2` hero variants are the most ornate files in the game** (fine detail 20.4, 25 gold pieces), but the runtime
   only shows them as a fallback when a look has no strip (`art05.tsx` `CharacterSprite`); `pickAppearance` never
   assigns them. No redraw needed; drop them from any future selection.
6. **Outlines are uneven outside combat.** Directors, investors, champion portraits and office staff have no baked edge
   and get the 2–3 px CSS stack, which is thinner than the baked 9/256 edge at polaroid sizes. That is a runtime
   processing fix for Claude (extend `tools/bake-paper-outline.py`), not new art.
7. **At real size the mismatch is mild but visible.** At 75 css px in battle the core goblin is chunkier, with bigger
   hands and a louder face; the heroes read as thinner and busier. At 40 css px (board posts, party file) the difference
   nearly disappears except for the gold glint. The stage backgrounds use faceted paper, which is fine behind the
   characters but must not migrate onto characters.

### 8.3 The four options

| Option | Files | Sheets for ChatGPT | Cost | Risk | Verdict |
|---|---:|---:|---|---|---|
| **Redo the heroes** (characters + special + portraits) | 219 (216 strips + 3 busts) | 18 atlases + 1 portrait sheet | ~19 sheets, ~20–40 generations with rerolls, Claude processing + bake + QA ≈ 2 sessions | Tommy likes the current heroes; identity drift across 12 looks a sheet; pose pairs and the y = 225 baseline must hold | **Only via the pilot**, in the form the pilot wins |
| **Redo the monsters** | 360 (192 core + 144 v0.7 + 24 staff) | 30 atlases | ~30 sheets, the largest job | The monsters are the stars, the bigger set and liked; they do not agree with each other on accents anyway | **No** |
| **Redo both** | ~580 | 49 sheets | Largest | All of the above | **No** |
| **Harmonise** | 3 busts now; 216 strips only if the pilot says so | 1 now; up to 18 later | Small now | Low: nothing shipped changes until Tommy picks | **Yes: start here** |

### 8.4 Verdict

**Harmonise, led by a hero pilot; do not redo the monsters.** I agree with the lead on the target (the heroes and the
portraits change, the monsters stay) and disagree on the diagnosis and the form: the gap is faces, gold trim and the
missing faction colour, not proportions, outline or overall detail. So the pilot tests two hero treatments against
three existing monsters rather than rubber-stamping one:

- **P-A "House style" (recommended).** The same hero (identity, costume, weapon, pose) redrawn with the monster face kit
  and mitten hands, gold cut to at most 3 accents (at most 4% of the figure), and a **hero faction palette**: ivory and
  sky `#5FB8E8` with ink navy, plus one class accent. Heroes become "Heaven's contractors" in clean cool colours against
  the warm monster office, which is the readability win Rogue Legend gets from colour while keeping one construction.
- **P-B "Mascot" (the lead's lean).** The same hero redone as a core-8 mascot: rounder, squatter (head 45%), bigger eyes,
  broad flat shapes (about 110 pieces), loud class colour blocks.
- **Champion bust** in the house style with a die-cut edge, in both treatments.

**Decision rule.** Tommy picks P-A, P-B or "keep the heroes". If P-A or P-B wins, the rollout redraws the 18 hero
atlases with the same ids, cells and baselines (no code or save change; `pickAppearance` is untouched), three atlases a
batch, plus the three champion busts. If he keeps the heroes, only the champion busts are redrawn (P-A bust) and the
runtime bakes outlines onto busts, directors and investors.

### 8.5 Pilot plan

| Step | Who | What | Evidence |
|---|---|---|---|
| 1 | ChatGPT | Doc 52 §1: `art-source/character-pilot/` with 3 heroes × 2 treatments × idle/action and 2 champion busts, validator PASS, a compare sheet beside the 3 monsters | `python3 -I art-source/character-pilot/validate.py` prints `PASS:` and writes `compare.webp` |
| 2 | Claude | Process into a scratch copy only (not `src/`), bake the edge, render the battle and board at 390×844 with the pilot heroes against a core goblin and an archdemon | 390×844 screenshots, the §8.1 metrics rerun on the pilot cells |
| 3 | Creative Director | Review against §7 and §9; record in §10 | Review log row |
| 4 | Tommy | Pick P-A, P-B or keep; one line of feedback each | His words in the ledger |
| 5 | ChatGPT | Rollout in batches of three atlases (knight a/b + mage a, ...), busts first | Validator PASS per batch |

**Pilot targets (measured with the §8.1 scripts on the pilot cells):** fine detail 10–13; paper pieces 110–145
(P-B 95–125); gold share ≤ 4% and ≤ 10 gold pieces; head share 0.40–0.45; fill height 0.72–0.76; P-A off-warm accent
≥ 25% of the saturated pixels (the sky and navy).

---

## 9. Character style bible

For every new or redrawn character: monsters, heroes, busts, Directors, Silent Partners and staff. Reference files are
paths under `src/v04/art/v05/` unless stated.

### 9.1 The one construction

| | Do | Don't |
|---|---|---|
| **Proportions** | About 2.5 heads; head 38–45% of the figure; feet on y ≈ 225 of 256; the figure fills about 74% of the cell height. Ref: `monsters/goblin_grunt_a_01`, `monsters/minotaur_middle_manager_01`. | Realistic or lanky proportions; figures that touch the cell edge. |
| **Shapes** | Bold, simple paper shapes; 110–160 pieces a figure; thick limbs; mitten hands with a thumb; props big enough to read at 40 px (the slime's mug, the goblin's club). Ref: `monsters/slime_intern_a_01`, `monsters/goblin_grunt_a_01`. | Hair built from dozens of thin shards (`characters/knight_a_01`), thin staffs, small fingers. |
| **Faces** | Big eyes with one white catchlight; brow shapes carry the mood; the mouth opens wide for action; blush on cute species; three-quarter view towards the opponent. Ref: `monsters/spider_hr_a_01`, `monsters/imp_marketing_a_01`, `monsters/succubus_sales_rep_01`. | Narrow half-lidded "anime" eyes as the default (`characters/rogue_a_01`), fine lash lines, realistic noses. |
| **Trim** | At most three gold accents (buckle, badge, crown); gold at most 4% of the figure. Ref: `monsters/archdemon_vp_01` (buttons and watch chain). | Gold filigree along every edge (`adventurers/paladin_2`, `characters/paladin_b_08`). |
| **Paper** | Layered cardstock, short soft contact shadows down-right, restrained grain, clean cuts, deckled edges on fur and cloth. | Faceted low-poly planes (`portraits/champion_paladin`), gloss, gradients, glow on the body. |
| **Edge** | Delivered without an edge; Claude bakes the 9/256 white die-cut edge. | A drawn outline, a coloured outline, or no edge on busts. |
| **Pose pairs** | Idle and action share scale, baseline and identity; the action reads as one verb (swing, cast, shoot, sing). Ref: `characters/ranger_a_07` (idle | action). | Different size or position between the two poses. |

### 9.2 Faction colour

| Faction | Base | Accent | Notes |
|---|---|---|---|
| **Monsters (your crew)** | Warm office: burgundy suits, kraft, mustard, cream shirts, red ties, ID badges | One species colour: teal (slime), plum (spider), olive (goblin), ember (imp), etc. | The core 8 already do this (`monsters/slime_intern_a_01`, `monsters/spider_hr_a_01`); v0.7 types keep their designs. |
| **Heroes (the visitors)**, proposed P-A | Ivory and cream cloth, ink navy leather, small gold | One class accent: knight sky `#5FB8E8`, mage navy, cleric ivory and gold, rogue charcoal, ranger forest green, barbarian sky woad on ivory fur, bard rose, paladin ivory and gold (the one gold-forward class, still ≤ 4%) | Cool against warm: the battle reads left and right at a glance. Teal stays the crew's colour. |
| **Lords (Directors), bosses** | As monsters, more formal | Plum (bosses and gems) | Ref: `directors/crypt`, `directors/portrait_crypt`. |
| **Silent Partners (investors)** | As monsters, pinstripe and tweed | Ember or plum | Ref: `company/investor_03`. |

### 9.3 Busts and polaroids

Head and shoulders, the same face kit and paper as the full figure, the die-cut edge baked, facing the card's centre.
They sit in a polaroid or a frame (docs/48 A2), never on a bare background. Ref for the frame: `company/frame_champion`.
Ref for what not to do: `portraits/champion_archmage`, `portraits/champion_bard`, `portraits/champion_paladin` (faceted,
no edge).

### 9.4 Checks before a character file is accepted

Run the §8.1 scripts (`docs/style/character-audit/scripts/`) on the cell: fine detail 10–14; pieces 110–160; gold ≤ 4% and ≤ 10 pieces; head 0.38–0.45; fill
height 0.72–0.76; then look at it at 40, 75 and 160 css px on the arena floor, on cream and on basalt, beside
`monsters/goblin_grunt_a_01` and `monsters/archdemon_vp_01`.

---

## 10. Review log

| Date | Package / item | Reviewed | Checklist (§7) | Theme breaks | Experience regressions | Missed opportunities | Verdict |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
