# FX library — batch 1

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
