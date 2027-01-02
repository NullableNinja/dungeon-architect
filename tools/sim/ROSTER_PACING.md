# M5 roster pacing, Q2, 2027-01-02

This measures how training, gear and rarity (src/roster, fh-shift 6c7f41fdd) change each mode's clear rate and Gold per hour, and what each costs.

Method:
- Each package is built on a real roster (`newRoster`, `deposit`, `buyTraining`, `levelGear`, with rarity set on the units) and read with `statModsOf`.
- The same mods go to every unit through the modes' `…CombatWith(modsOf)` ports and max-HP functions.
- The "plain" row is the plain ports, the cross-mode guard's baseline.
- Costs are for one hero, in hours of WALLET.md's break-even income (2,203 Gold/h at L5).

Reproduce:
- `Q2_ROSTER=1 Q2_SEEDS=30 npx vitest run --config tools/sim/vitest.config.ts tools/sim/rosterPacing.sim.ts` (about 10 s).
- The grotto sweep: `Q2_ROSTER_GROTTO=1`, same command.

## Findings and recommendations

1. **The recruit's starter gear (L-09, tier 1) undoes L-02 once the Guild reads the roster.**
   - The three starter pieces give +2 atk/mag, +2 def, +6 hp and +2 res. For a level-1 knight (atk 14) that's +14%.
   - Fresh grotto clears on the first dispatch go from 3/30 to 18/30 at L1, and from 20/30 to 30/30 at L2.
   - It also lifts L1 Defense clears (15 → 19/30) and Expedition clears (15 → 20/30).
   - **Recommend GROTTO.base 3 → 4 when the Guild is wired to the roster.** With starter gear it gives 0, 24 and 30 of 30 at L1, L2 and L3, the profile L-02 tuned (plain at base 3: 3, 20 and 30).
   - The alternative is for starter gear to carry no stats until tier 2.
2. **Every package keeps the modes within 1.5×.** Without the grotto, max ÷ min is 1.19–1.39 at L1 and 1.33–1.36 at L5, because a package lifts all three modes together. The cross-mode guard holds once the roster is wired.
3. **Training is the best value, and that's fine.** Cycle 1 costs 2,379 Gold (1.1 h) for +15% atk/def/hp, for every unit of the faction.
   - At L1 it takes the grotto to 30/30 and Expedition to 29/30 clears.
   - Cycle 2 costs 8,157 Gold (3.7 h) for +30%.
4. **Gear is weak for its price.** Its stats are flat, so it fades as base stats grow with level.
   - Three pieces at tier 10 cost 3,135 Gold (1.4 h) per hero for +1.8 atk and +5.4 hp over the starters. That's less than training cycle 1 gives every unit.
   - Tier 20 (the maximum) costs 11,820 Gold (5.4 h) per hero and buys less at L1 than cycle 1, and much less at L5 (endless 22.2 floors against 22.6).
   - **Recommend:** scale gear stats with level, or make them percent. For example, perLevel 0.1 → 0.3, or the base stats ×3. Otherwise the Blacksmith isn't worth using, and the L-09 sink goes unspent.
5. **Rarity is a small edge, as L-11 intends.**
   - A rare recruit (2,500) gives +10% to one unit; an epic (5,000) gives +15%, the same as training cycle 1 at twice the price, for one unit only.
   - That's fine for a collection edge. Players who buy for power will train instead.
6. **Sinks don't feed back into income strongly.** At L5, every package raises Gold/h by at most about 20%, and that's endless going deeper (2,331 → 2,828 with cycle 2 + tier 10 + rare). Defense and Expedition are already capped by their content. So there's no runaway from spending.

Blacksmith tier t costs 77 (t=1) … 428 (t=19); training price: first 50.

### Level 1 (30 seeds; Defense and Expedition at 15 min a run; endless per game hour, prizes taken)

| package | hero mods (percent / flat) | Gold for one hero (hours at break-even) | Defense clears · Gold/h | Expedition clears · Gold/h | grotto cleared (once) | endless deepest · Gold/h | max ÷ min (no grotto) |
|---|---|---|---|---|---|---|---|
| plain (no roster: the guard's baseline) | 0% / +0 atk, +0 hp | 0 (0 h) | 15/30 · 1976 | 15/30 · 2005 | 3/30 | 16.2 · 1911 | 1.05 |
| none (recruit: starter gear tier 1) | 0% / +2 atk, +6 hp | 0 (0 h) | 19/30 · 2085 | 20/30 · 2402 | 18/30 | 17.3 · 2014 | 1.19 |
| training cycle 1 | 15% / +2 atk, +6 hp | 2379 (1.1 h) | 24/30 · 2207 | 29/30 · 3058 | 30/30 | 19.7 · 2234 | 1.39 |
| training cycle 2 | 30% / +2 atk, +6 hp | 8157 (3.7 h) | 27/30 · 2276 | 30/30 · 3134 | 30/30 | 20.3 · 2288 | 1.38 |
| gear tier 10 (3 pieces) | 0% / +3.8 atk, +11.4 hp | 3135 (1.4 h) | 24/30 · 2207 | 24/30 · 2829 | 25/30 | 18.7 · 2137 | 1.32 |
| gear tier 20 (max) | 0% / +5.8 atk, +17.4 hp | 11820 (5.4 h) | 28/30 · 2287 | 27/30 · 2956 | 30/30 | 19.5 · 2216 | 1.33 |
| rare recruit | 10% / +2 atk, +6 hp | 2500 (1.1 h) | 24/30 · 2207 | 29/30 · 3022 | 30/30 | 19.2 · 2189 | 1.38 |
| epic recruit | 15% / +2 atk, +6 hp | 5000 (2.3 h) | 24/30 · 2207 | 29/30 · 3058 | 30/30 | 19.7 · 2234 | 1.39 |
| cycle 2 + tier 10 + rare | 40% / +3.8 atk, +11.4 hp | 13792 (6.3 h) | 29/30 · 2329 | 30/30 · 3173 | 30/30 | 21.4 · 2386 | 1.36 |

### Level 5 (30 seeds; Defense and Expedition at 15 min a run; endless per game hour, prizes taken)

| package | hero mods (percent / flat) | Gold for one hero (hours at break-even) | Defense clears · Gold/h | Expedition clears · Gold/h | grotto cleared (once) | endless deepest · Gold/h | max ÷ min (no grotto) |
|---|---|---|---|---|---|---|---|
| plain (no roster: the guard's baseline) | 0% / +0 atk, +0 hp | 0 (0 h) | 30/30 · 2349 | 29/30 · 3115 | 30/30 | 20.8 · 2331 | 1.34 |
| none (recruit: starter gear tier 1) | 0% / +2 atk, +6 hp | 0 (0 h) | 30/30 · 2349 | 29/30 · 3121 | 30/30 | 21.1 · 2358 | 1.33 |
| training cycle 1 | 15% / +2 atk, +6 hp | 2379 (1.1 h) | 30/30 · 2349 | 30/30 · 3191 | 30/30 | 22.6 · 2498 | 1.36 |
| training cycle 2 | 30% / +2 atk, +6 hp | 8157 (3.7 h) | 30/30 · 2349 | 30/30 · 3191 | 30/30 | 24.0 · 2620 | 1.36 |
| gear tier 10 (3 pieces) | 0% / +3.8 atk, +11.4 hp | 3135 (1.4 h) | 30/30 · 2349 | 30/30 · 3166 | 30/30 | 21.5 · 2398 | 1.35 |
| gear tier 20 (max) | 0% / +5.8 atk, +17.4 hp | 11820 (5.4 h) | 30/30 · 2349 | 30/30 · 3173 | 30/30 | 22.2 · 2456 | 1.35 |
| rare recruit | 10% / +2 atk, +6 hp | 2500 (1.1 h) | 30/30 · 2349 | 30/30 · 3191 | 30/30 | 22.0 · 2437 | 1.36 |
| epic recruit | 15% / +2 atk, +6 hp | 5000 (2.3 h) | 30/30 · 2349 | 30/30 · 3191 | 30/30 | 22.6 · 2498 | 1.36 |
| cycle 2 + tier 10 + rare | 40% / +3.8 atk, +11.4 hp | 13792 (6.3 h) | 30/30 · 2349 | 30/30 · 3191 | 30/30 | 26.3 · 2828 | 1.36 |


### Grotto with the starter gear (30 seeds)

| GROTTO.base | party | fresh clears at L1 | L2 | L3 |
|---|---|---|---|---|
| 3 | plain | 3/30 | 20/30 | 30/30 |
| 3 | starter gear | 18/30 | 30/30 | 30/30 |
| 4 | plain | 0/30 | 8/30 | 24/30 |
| 4 | starter gear | 0/30 | 24/30 | 30/30 |
| 5 | plain | 0/30 | 0/30 | 10/30 |
| 5 | starter gear | 0/30 | 5/30 | 24/30 |

## Cross-mode Gold with the shared roster (fh-shift 1d551de89: L-12 grotto base 4, L-13 gear 0.3 a level), 30 seeds

| level | roster package | Defense Gold/h | Expedition Gold/h | Guild endless Gold/h | grotto Gold/h | max ÷ min (no grotto) |
|---|---|---|---|---|---|---|
| L5 | plain ports (the guard) | 2349 | 3115 | 2331 | 1020 | **1.34** ok |
| L5 | recruit: starter gear tier 1 | 2349 | 3121 | 2358 | 1020 | **1.33** ok |
| L5 | typical: gear tier 5, 1 training cycle(s) | 2349 | 3191 | 2534 | 1020 | **1.36** ok |
| L5 | heavy: cycle 2, tier 20, rare | 2349 | 3191 | 3068 | 1020 | **1.36** ok |
| L10 | plain ports (the guard) | 2349 | 3191 | 2877 | 1020 | **1.36** ok |
| L10 | recruit: starter gear tier 1 | 2349 | 3191 | 2931 | 1020 | **1.36** ok |
| L10 | typical: gear tier 10, 2 training cycle(s) | 2349 | 3191 | 3276 | 1020 | **1.39** ok |
| L10 | heavy: cycle 2, tier 20, rare | 2349 | 3191 | 4075 | 1020 | **1.74** OVER |

**Defense threat with roster power** (the plain sim plays Defense at threat 0; a stronger crew can take higher threat, +20% rewards a level):

| package | Defense threat | clears | Gold/h |
|---|---|---|---|
| L10 heavy | 0 | 30/30 | 2349 |
| L10 heavy | 1 | 30/30 | 2579 |
| L10 heavy | 2 | 30/30 | 2807 |
| L10 heavy | 3 | 30/30 | 3036 |
| L10 heavy | 4 | 17/30 | 2797 |
| L10 typical | 0 | 30/30 | 2349 |
| L10 typical | 1 | 30/30 | 2579 |
| L10 typical | 2 | 30/30 | 2807 |
| L10 typical | 3 | 29/30 | 3004 |
| L10 typical | 4 | 8/30 | 2473 |
| L5 typical | 0 | 30/30 | 2349 |
| L5 typical | 1 | 29/30 | 2555 |
| L5 typical | 2 | 14/30 | 2347 |
| L5 typical | 3 | 0/30 | 1930 |
| L5 typical | 4 | 0/30 | 1483 |

- For a recruit or typical progress (gear tier = level, one training cycle per 5 levels), max ÷ min is 1.33–1.39× at L5 and L10. The 1.5× guard holds.
- Only heavy investment at L10 (cycle 2, tier 20, rare) passes it: 1.74×, but only against Defense at threat 0. Guild endless is the one mode whose Gold grows with power: the party goes deeper, and gold per floor rises. Defense and Expedition are capped by their content.
  - With the best threat the crew clears on every seed (threat 3, 3,036 Gold/h), heavy L10 is 4,075 ÷ 3,036 = 1.34×, so it's within 1.5×.
- Recommendation: no constant change. A player who gets stronger raises Defense threat, which keeps pace. If a test should model that player, it should use the highest threat the crew clears at least 90% of the time. Watch endless depth Gold if more power sources land.
