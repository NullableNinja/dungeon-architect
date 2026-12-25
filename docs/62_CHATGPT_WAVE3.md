# 62 — ChatGPT wave 3: Competitor Analysis copy and sound pack 2

**Status:** GO (2026-12-25). Queue items 22 and 23. Follow AGENTS.md for each delivery: a `codex/<topic>` branch, an
appended ledger entry with a work log, and the stated gate passing. Stay inside the files each item names.

## 1. Competitor Analysis copy in the house voice (queue item 22, branch `codex/competitor-copy`)

**Why:** doc 58's names and lines are Claude's drafts. Claude's team is building the mode now with those drafts in
content JSON, and this pass replaces them in the house voice.

**Read:**
- `docs/58_COMPETITOR_ANALYSIS_V2.md` §3 (rivals), §6.2 (cards), §7 (events), §8 (elites and CEOs);
- the voice: `docs/51_CREATIVE_DIRECTION.md` §4;
- `docs/55_COPY_PASS.md`, the gates and length habits of the main copy pass.

**Deliver** one file, `docs/copy/competitor-analysis.json`, keyed by doc 58's own ids so it can be merged by ID:

```json
{ "schemaVersion": 1,
  "rivals":  { "<rival id>": { "name": "", "tagline": "", "ceo": "", "ceoTitle": "", "dossier": "", "beats": ["", "", ""] } },
  "cards":   { "<card #>": { "name": "", "evolvedName": "", "flavour": "" } },
  "events":  { "<event id, e.g. L2>": { "title": "", "setup": "", "choices": ["", ""], "results": ["", ""] } },
  "elites":  { "<rival id>:<day>": { "name": "", "trait": "", "intro": "" } },
  "ceos":    { "<rival id>": { "intro": "", "phase2": "", "phase3": "", "defeat": "", "victory": "" } },
  "report":  { "headlines": [""], "stopLines": [""] } }
```

**Rules:**
- **Mechanics:** keep every mechanic exactly as doc 58 states. Rewrite words only, never numbers or outcomes.
- **Length limits:** title ≤ 32 characters, setup ≤ 140, choice ≤ 36, result ≤ 110, card name ≤ 22, flavour ≤ 90, any
  CEO line ≤ 120.
- **Coverage:**
  - every doc 58 rival, card, event (all 91), elite and CEO;
  - 12 Field Report headlines;
  - 6 stop lines, gentle and never guilt-tripping (doc 51 ethics: "a good place to stop").
- **Content:** no real companies, brands, people or slurs. The humour punches up at corporate life, never at the player.
- **Gate:** a script `tools/copy/check-competitor-copy.mjs`. It checks that the JSON parses, that every doc 58 id is
  present (it reads the ids from the doc's tables) and that every length is in bounds. It prints `PASS: <n> entries`.

**Copy-paste prompt:**

> Read `docs/62_CHATGPT_WAVE3.md` §1, `docs/58_COMPETITOR_ANALYSIS_V2.md` and `docs/51_CREATIVE_DIRECTION.md` §4 on
> `claude/focused-ptolemy-0g8hln` of NullableNinja/dungeon-architect. Write `docs/copy/competitor-analysis.json` for
> every rival, card, event, elite and CEO in doc 58, in the house voice and within the length limits. Keep every
> mechanic exactly as written. Add the checker script and run it until it prints `PASS:`. Open a PR from
> `codex/competitor-copy` with a ledger entry and a work log.

## 2. Paper sound pack 2 (queue item 23, branch `codex/paper-sfx-2`)

**Why:** the new features need cues that the C1 pack (`src/v04/audio/paperSfx.ts`, doc 33 §C1) doesn't have: the Town,
the collect odometer, stars and reviews, Special Projects and Competitor Analysis.

**You own (new files only):**
- `src/v04/audio/paperSfx2.ts`;
- `tests/paper-sfx-2.test.ts`;
- `tools/sfx-audition-2.html`;
- your ledger entry and work log.

Never edit `src/v04/ui/**`, `paperSfx.ts`, `sound.ts`, package.json or configs.

**API:** exactly C1's shape (read `paperSfx.ts`). Use `PAPER_SFX2_IDS`, `PaperSfx2Id`, `SFX2_LENGTH`, `SFX2_MIN_GAP_MS`,
`isPaperSfx2` and `playPaperSfx2(ctx, out, id, at?, opts?)`, with the same `SfxOptions`. It does pure scheduling with a
seeded PRNG and no `Math.random`. The ids:

| id | Cue |
|---|---|
| `town_bell` | a shop-door bell, two notes |
| `town_ambience` | a quiet 4 s loopable street bed: distant lava rumble, a far typewriter; loudness ≤ −30 LUFS-ish relative to `tap` |
| `building_open` | a paper door unfolding |
| `odometer_tick` | a mechanical counter click; safe at 30 a second |
| `odometer_land` | the counter settling, with a soft ding |
| `star_pop` | a foil star stamping on; rarity scales it |
| `review_stamp` | a heavy PROMOTED stamp with a paper thud |
| `chest_star` | a star chest opening; grander with rarity |
| `takeover_hit` | a big satisfying paper-and-brass hit; pitch varies with `seed` |
| `milestone` | a milestone crate unlock, a rising three-note figure |
| `overtime_floor` | a lift arriving: a ding and doors |
| `d20_roll`, `d20_land` | a d20 tumbling on a desk, then landing |
| `bullseye` | a secret room found: a hidden-drawer click and a shimmer |
| `walk_step` | a soft paper footstep, with variations by `seed`; safe at 4 a second |
| `field_report` | a report slid across a desk and stamped FILED |
| `envelope_flip` | a paper envelope flipped open; pitch varies with `seed` |
| `reel_spin` | a vending-machine reel spinning, loopable 1 s |
| `reel_stop` | one reel clunking to a stop |
| `jackpot` | coins clattering into a tray; rarity (small / medium / large as uncommon / rare / epic) scales it |
| `jam` | a vending machine jamming: a soft thunk and a rattle, good-natured, not a fail buzzer |

**Gates:**
- the tests prove every id schedules without throwing in a mocked AudioContext;
- every length stays at or under `SFX2_LENGTH`;
- the same `seed` gives the same schedule;
- the min-gap table exists for every id;
- `npx tsc --noEmit` and `npx vitest run tests/paper-sfx-2.test.ts` pass.

**Copy-paste prompt:**

> Read `docs/62_CHATGPT_WAVE3.md` §2, `docs/33_CHATGPT_WORK_PACKAGES.md` §C1 and `src/v04/audio/paperSfx.ts` on
> `claude/focused-ptolemy-0g8hln` of NullableNinja/dungeon-architect. Build `src/v04/audio/paperSfx2.ts` with
> exactly the API and ids in §2, matching C1's loudness and style, plus its tests and an audition page. New files only.
> Run tsc and the tests, then open a PR from `codex/paper-sfx-2` with a ledger entry and a work log.
