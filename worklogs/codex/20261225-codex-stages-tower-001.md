# 20261225-codex-stages-tower-001
- Change ID: 20261225-codex-stages-tower-001

## SC-6 · Arcane Tower

- Date 2026-12-25 UTC. Actor Codex. Queue item 14. Branch `codex/stages-tower` based on SC-5 `8d6736bff1fe2e5627cae17515dc548e3e0fe473`.
- Produced 12 opaque 1536 × 1024 WebPs at quality 90 (2,535,594 bytes), retained four variant-1 references and added all 16 stage rows and both contact sheets.
- New floor starts span y582–690. The maximum distance to the strongest horizon band is 22 px. Strong luminance edges cover at most 0.327% of the decoded floor sample. The closest same-kind thumbnails differ by 25.91/255 in mean RGB distance.
- Reviewed all 16 decoded scenes at 390 px with two combatant silhouettes. The angled copying desks, mail cubbies, tiered lectern and rooftop telescope each occupy a distinct three-quarter view. The floating spiral stair, three high-backed chairs, mirror hall and repeated office doors stay readable in the deep scenes. The open rooftop keeps the entire Heart visible against the night sky.
- The original Mini, Mid and Final retain their documented y661, y628 and y638 floor estimates. Their strongest horizon bands peak at y577, y587 and y586, respectively. All four original floors still meet the open-floor limit.
- Python 3, Pillow and NumPy. The staged ledger guard and whitespace check pass.

`python3 -I art-source/biome-library/stages/validate.py --biome tower`

```text
NOTE: tower-boss_mini-v1 keeps the documented horizon estimate 661; strongest band is 577.
NOTE: tower-boss_mid-v1 keeps the documented horizon estimate 628; strongest band is 587.
NOTE: tower-boss_final-v1 keeps the documented horizon estimate 638; strongest band is 586.
PASS: 16 battle-stage slots across 1 biome(s), floor bands, open floors, horizons, and variant differences.
```

`python3 -I art-source/biome-library/stages/validate.py`

```text
PASS: 96 battle-stage slots across 6 biome(s), floor bands, open floors, horizons, and variant differences.
```

Next is SC-7, Purgatory Postal Service. Claude owns stage processing and runtime scene selection.
