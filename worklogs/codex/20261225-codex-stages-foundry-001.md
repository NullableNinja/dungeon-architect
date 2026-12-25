# 20261225-codex-stages-foundry-001

- Change ID: 20261225-codex-stages-foundry-001

## SC-5 · Foundry Works

- Date 2026-12-25 UTC. Actor Codex. Queue item 14. Branch `codex/stages-foundry` based on `c705f19`.
- Shipped 12 original RGB WebPs at 1536×1024 and quality 90 (1,975,364 bytes). Retained four variant-1 source files and their documented floor estimates. Appended 16 manifest entries and generated the individual and cumulative contact sheets.
- New scenes use measured horizons y579–673. Maximum foreground edge share 0.287%, maximum horizon gap 20 px, closest same-kind pair 22.23/255. Reviewed the 390 px phone-width compositions with two dark unit silhouettes. The three-quarter mill rooms keep the cogs, bellows and crucible prominent. Deep variants lead toward illuminated office and machinery silhouettes while the fight foreground stays empty.
- Python 3, Pillow and NumPy. The staged ledger guard and staged whitespace check exit 0.
- Claude owns processing and runtime selection. Phone-width staging was reviewed on composited previews.

`python3 -I art-source/biome-library/stages/validate.py --biome foundry`

```text
PASS: 16 battle-stage slots across 1 biome(s), floor bands, open floors, horizons, and variant differences.
```

`python3 -I art-source/biome-library/stages/validate.py`

```text
NOTE: basement-boss_final-v1 keeps the documented horizon estimate 660; strongest band is 569.
NOTE: crypt-boss_mini-v1 keeps the documented horizon estimate 640; strongest band is 601.
NOTE: crypt-boss_final-v1 keeps the documented horizon estimate 616; strongest band is 569.
NOTE: vault-battle-v1 keeps the documented horizon estimate 620; strongest band is 560.
NOTE: vault-boss_mini-v1 keeps the documented horizon estimate 632; strongest band is 560.
NOTE: vault-boss_final-v1 keeps the documented horizon estimate 644; strongest band is 560.
PASS: 80 battle-stage slots across 5 biome(s), floor bands, open floors, horizons, and variant differences.
```
