# FX library

## Batch 1 — combat

Five 1024×1536 transparent 4×6 WebP atlases. 30 rows: eight evolved skill bodies/trails and impacts, two combos, six general combat effects, and six status/weakening overlays. 104 occupied cells; 16 blank projectile slots. See [manifest.json](manifest.json) for exact IDs, source rectangles, timing hints, elements, and anchors.

Use the active art only when the matching engine effect occurs. Projectiles are body + trail layers (not animation frames), impact rows are contact → peak → breakup → fade; loops use four poses. Claude owns runtime movement, alignment, effects timing and integration. No mechanics changed.

Run the source-asset validation: python3 art-source/fx-library/validate.py (Pillow). See [NOTES.md](NOTES.md).

## fx_skills_01

![fx_skills_01](fx_skills_01.webp)

| Row | Effect ID | Kind |
|---:|---|---|
| 0 | throwing_stars_evo_proj | projectile |
| 1 | throwing_stars_evo_impact | impact |
| 2 | fireball_evo_proj | projectile |
| 3 | fireball_evo_impact | impact |
| 4 | chain_lightning_evo_proj | projectile |
| 5 | chain_lightning_evo_impact | impact |

## fx_skills_02

![fx_skills_02](fx_skills_02.webp)

| Row | Effect ID | Kind |
|---:|---|---|
| 0 | ice_shard_evo_proj | projectile |
| 1 | ice_shard_evo_impact | impact |
| 2 | poison_cloud_evo_proj | projectile |
| 3 | poison_cloud_evo_impact | impact |
| 4 | meteor_evo_proj | projectile |
| 5 | meteor_evo_impact | impact |

## fx_skills_03

![fx_skills_03](fx_skills_03.webp)

| Row | Effect ID | Kind |
|---:|---|---|
| 0 | paper_cut_evo_proj | projectile |
| 1 | paper_cut_evo_impact | impact |
| 2 | arcane_memo_evo_proj | projectile |
| 3 | arcane_memo_evo_impact | impact |
| 4 | combo_shatter | impact |
| 5 | combo_chain_jump | impact |

## fx_combat_01

![fx_combat_01](fx_combat_01.webp)

| Row | Effect ID | Kind |
|---:|---|---|
| 0 | hit_spark | impact |
| 1 | crit_burst | impact |
| 2 | heal_sparkle | impact |
| 3 | shield_bubble | loop |
| 4 | ko_puff | impact |
| 5 | dodge_whoosh | impact |

## fx_status_01

![fx_status_01](fx_status_01.webp)

| Row | Effect ID | Kind |
|---:|---|---|
| 0 | status_burn | loop |
| 1 | status_freeze | loop |
| 2 | status_shock | loop |
| 3 | status_poison | loop |
| 4 | status_bleed | loop |
| 5 | status_weaken | loop |

## Batch 2 — loot ceremony

![fx_loot_01](fx_loot_01.webp)

| Row | Effect ID | Kind | Playback or state order |
|---:|---|---|---|
| 0 | coin_shower | loop | Four falling-coin poses, 8 fps |
| 1 | gear_pour | impact | Contact, peak, breakup, fade at 12 fps |
| 2 | soul_gain | impact | Contact, peak, breakup, fade at 12 fps |
| 3 | thief_dash | impact | Dust and a dropped coin, 12 fps, ground anchor |
| 4 | loot_sack_states | states | Empty, half, full, bursting |
| 5 | vault_door_states | states | Closed, ajar, open, open and glowing |

The atlas adds 24 occupied, transparent-background 256×256 source cells. Use the first four rows for screen effects. The last two rows are individually addressable UI or board states. Select these by the manifest's frame `state` field. Claude owns ceremony placement, timing and processor integration.

## Batch 3 — Paper Material rewards

![Paper Material reward effects in playback order](fx_paper_01.webp)

| Row | Effect ID | Playback |
|---:|---|---|
| 0 | `confetti_burst` | Four-frame impact at 12 fps |
| 1 | `seal_break` | Four-frame impact at 12 fps |
| 2 | `red_tape_snip` | Four-frame impact at 12 fps |
| 3 | `merger_slam` | Four-frame impact at 12 fps |
| 4 | `coin_chips` | Four-frame impact at 12 fps |
| 5 | `synergy_thread` | Four-frame loop at 8 fps |

All six effects use the centre anchor. Play impacts in contact, peak, breakup, fade order.

## Batch 4 — Career Titles, Merger and Renewal

![Three career effects with four source frames per row](fx_career_01.webp)

| Row | Effect ID | Playback |
| ---: | --- | --- |
| 0 | `grade_up` | New Title with a rising badge and gold-foil confetti |
| 1 | `rarity_promotion` | Merger with crimson and hot-pink paper shards |
| 2 | `career_renewal` | An unfolding Renewal star and a ring of foil stars |

Each row is a four-frame impact at 12 fps with a centre anchor. The lower three rows are fully transparent.
