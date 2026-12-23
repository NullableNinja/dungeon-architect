# 26 — Economy audit: hiring, desks, the Temp Agency, buyout timing and raid length

> **v0.9 pacing target (docs/38):** after WP-01 "the board bites" Dungeon 1 clears in ~35 min (10-seed median 0.59 h). That is kept: the Dungeon 1 target is now **30–45 min**, guarded by `tests/v09-decisions.test.tsx` (10-seed median in 0.5–0.75 h). No tuning changed.

Status: **audit + recommended package**, implemented on branch `worktree-agent-a66435c60cc64f343` (change `20261222-claude-economy-audit-001`) as engine tuning and a minimal Temp Agency. No UI changes. The package is a material gameplay change that needs **Tommy's approval** before merge (§9).

Sources: Tommy's v0.6.1 playtest notes ("gold is ROUGH", "monsters get expensive very quickly", "the number of monsters I have assigned to a single dungeon is RIDICULOUS", the temps/interns idea, raid length vs. more raids, prestige). Read with design v0.5 §14–15, v0.6 §16–17 and v0.7 §5.

## 1. The short version (for Tommy)

- **You were right that the economy is broken, and the cause is the hiring curve meeting the desk count.** Hiring cost 30 × 1.45^(owned − 5), where *owned* is the monsters already on staff (the first five are free): the 20th monster cost 5,448 gold, the 25th 34,923, the 30th 223,848, the 40th 9.2 million. Every dungeon has 13 desks at the start and up to ~30–42 when built up, and each needs its own crew if you leave old crews in place.
- **Measured on v0.6.1:** the simulated player had desks it wanted to staff but could not afford a hire for **100% of the first 3 hours** and ~89% of hours 3–10. The 20th monster arrived at **7.4 h**. A player who keeps old crews in place (like you) staffed only **21%** of the new dungeon's desks in the first 3 h and **8%** by hour 10. Their raids at the new dungeon mostly had nobody in the rooms; they won by replaying old dungeons and waiting for supervisors (46–70% of their gold after hour 3). That is exactly the "wait for the manager" loop you described.
- **Recommended package (implemented, needs your OK):**
  1. Hiring: **50 × 1.07^(owned − 5)** (20th monster 129 gold, 40th 499, 60th 1,931, 100th 28,910).
  2. Fewer desks: boss rooms **1 / 2 / 3** (+1 each at ranks 3 and 6), minion rooms **1** desk (**2 at Lv 15**); monsters **×1.3** stats to compensate.
  3. **Temp Agency:** one tap fills every empty desk (or only the boss rooms' desks) with temps.
     - Temps fight at **70%** strength, with no gear and no XP.
     - Each costs **3% of the dungeon's raid pot per raid**, taken from that raid's takings only.
     - A real hire takes a temp's desk automatically.
  4. Dungeon 1 on-ramp 45/70/80/90/100% (was 45/60/70/80/85%) so the stronger desks don't make dungeon 1 too short.
- **Result:**
  - the 20th monster arrives at **1.9 h** (a keep-crews player: **1.1 h**);
  - the share of the first 3 h spent short of hires falls to **5%** (was 100%), with **98%** of desks filled (was 75%);
  - a keep-crews player's new dungeons are fully defended from the first raid (temps), with ~75–80% of desks held by real hires, and that player reaches dungeon 12 at 23.8 h instead of 31.7 h;
  - dungeon 1 still clears in ~50–60 min;
  - dungeon 8 (the proposed buyout unlock) arrives at **~16–17 h**, inside your 15–30 h first-buyout target.
- **Temps are a safety net, not a booster.** They guarantee no desk is undefended and let you raid a brand-new dungeon at once. But kept on every desk all the time, they slowed a keep-crews player (dungeon 8 at 17.2 h, vs 14.3 h without temps and 15.1 h with temps in boss rooms only). The extra room fights with weak temps cost time and didn't raise the win rate (49% vs 51%). Once hires are cheap, only ~2 desks are empty on average in the first 3 h anyway. Recommendation: an opt-in button that defaults to the boss rooms, used when a dungeon opens (D5).
- **Not fixed by the package:** the "stuck" stretches. Before and after, a roaming player hits ~23–27 stretches of 10+ minutes in 30 h without a win, hire, promotion or visible power gain, the longest ~45–50 min. Nearly all are at dungeon walls, where each new dungeon is twice as hard. For a keep-crews player they halve (36 → 18). Raid length and raid counts barely move them (§6); fixing them needs a difficulty-side change (§9, decision D4).
- **Raid length:** keep raids as they are (about **4.5–6 min at 1×, 3 min at 2×**). Longer raids made progress *faster*, not slower, and more raids per dungeon barely slowed tiers (dungeon 8 at 15.4 h vs 15.6 h). Length belongs to the buyout loop, not to longer raids (§6).
- **Buyout:** keep the unlock at **dungeon 8** (≈16 h). With today's share formula (11 shares = +22%) the second run reaches dungeon 8 in ~8 h, half the first run. More shares barely help (65 shares: 7.1 h) because the 69 raids needed to re-clear dungeons 1–8 take ~5.5 h on their own. If buyouts should feel fast, previously cleared dungeons need fewer raids (§7, decision D3).

## 2. Method

- **Simulator:** `src/v04/engine/simulate.ts` (the policy player behind the pacing tests) is instrumented per hour of active play:
  - **starved share:** time with desks the player wants staffed by a real monster but cannot afford to hire for (the policy hires only when a hire costs under 60% of banked gold);
  - **unstaffed desks** (no real monster), **empty desks** (nobody, after temps), **temps**;
  - **gold in** by source: raid pots (wins), consolation (losses), ticket booth (laps), memos, supervisor income, sales;
  - **gold out** by sink: supervisors (hire and levels), training (attributes), building (rooms/traps), hires, forge, temp salary, theft;
  - **stalls:** stretches over 10 min with no frontier win, hire, promotion or 3% gain in the raided crew's power;
  - **raid shape:** rolls, battles and battle actions, converted to real minutes at 1× and 2× from the raid screen's own timers.
- **Three staffing habits:**
  - **roam** (the v0.5 simulated player): the strongest monsters follow the dungeon being raided; old dungeons keep the leftovers.
  - **sticky** (Tommy): a monster stays where it was first posted, so each new dungeon is staffed only by new hires (and temps).
  - **ded** (dedicated): every open dungeon is kept fully staffed, the strongest monsters still defend the raided dungeon. Run to 30 h only (it is slow to simulate).
- **Runs:** seeds `pace-a`, `pace-b`, `pace-c`; 60 h runs (30 h figures are the same runs at hour 30) except where the 60 h column shows "—" (those rows ran 30 h: the dedicated habit, the single-lever hire and desk rows for sticky, hires and temps for roam, and the salary and curve sensitivity rows); medians across seeds. The *n* column is the number of seeds finished. The simulator clock counts a roll as 5 s, a battle as 22 s and a pick as 6 s: roughly play at 2×.
- **Simulator fix found on the way:** the v0.5 policy counted one desk per minion room, so it never hired for the second and third desks of upgraded rooms. Fixed (it now counts true desks); the v0.5 pacing test still passes on the shipped tuning with the fix.
- **Reproduce:** `ECONOMY_AUDIT=1 AUDIT_VARIANTS=<names> AUDIT_HOURS=60 AUDIT_OUT=out.json npx vitest run tests/economy-audit.test.ts` (variants listed in that file; skipped in the normal suite). Buyout model: `ECONOMY_AUDIT_BUYOUT=1 AUDIT_SEEDS=pace-a,pace-b npx vitest run tests/economy-audit.test.ts`.

## 3. Findings on v0.6.1 (before)

### 3.1 The hiring curve outruns the desks
| Monster on staff | v0.6.1: 30 × 1.45^(owned − 5) | Package: 50 × 1.07^(owned − 5) |
|---|---|---|
| 6th (first paid) | 30 | 50 |
| 13th | 404 | 80 |
| 20th | 5,448 | 129 |
| 25th | 34,923 | 181 |
| 30th | 223,848 | 254 |
| 40th | 9,196,728 | 499 |
| 60th | 1.6 × 10¹⁰ | 1,931 |
| 100th | 4.4 × 10¹⁶ | 28,910 |
| 150th | 5.2 × 10²⁴ | 851,597 |
| Total for monsters 6–20 | 17,489 | 1,256 |
| Total for monsters 6–30 | 721,221 | 3,163 |

| Desks per dungeon | Rank 1, rooms Lv 1 | Rank 3 | Rank 6+, rooms Lv 15 |
|---|---|---|---|
| v0.6.1, dungeon 1 (5 rooms) | 13 | 14 | 30 (rank 8: rooms 3 each, bosses 5/5/5) |
| v0.6.1, dungeon 10 (9 rooms) | 17 | 18 | 42 |
| Package, dungeon 1 | 11 | 14 | 22 |
| Package, dungeon 10 | 15 | 18 | 30 |

Income for comparison (roam, v0.6.1): ≈15k gold/h in hours 0–3, ≈100k/h in hours 3–10, ≈1–3M/h around hour 20, then far more. A geometric hire price that grows faster than income per dungeon always walls a player who staffs every dungeon: at 1.45 the wall is the 25th–30th monster (two dungeons). At 1.07, about 15 hires per dungeon cost ≈2.8× more per dungeon while income grows ≈1.5–1.7× per dungeon, so a keep-crews player walls eventually, but late. At 60 h that player had ~180 monsters (frontier 26) and the next hire cost 6–10 million against ~40–60 million gold an hour. That is still affordable, and well past the first buyout, which keeps the roster.

### 3.2 Pacing, staffing and stalls (before and after)
Pacing (hours of active play, medians):

| Variant | n | d1 clear | d2 | d5 | d8 | d12 | rank 3 | monster #20 | frontier @30 h | @60 h | roster @30 h | next hire @30 h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base/roam | 3 | 0.78 | 2.1 | 8.0 | 15.6 | 21.6 | 3.0 | 7.4 | 19 | 42 | 36 | 3,016,681 |
| base/sticky | 3 | 0.78 | 2.8 | 10.5 | 19.2 | 31.7 | 2.5 | 10.2 | 12 | 19 | 26 | 73,426 |
| base/ded | 3 | 0.78 | 2.1 | 8.0 | 14.7 | 21.4 | 3.0 | 7.4 | 19 | — | 38 | 6,342,571 |
| hire50x107/roam | 3 | 1.41 | 2.4 | 9.0 | 16.2 | 25.2 | 3.2 | 2.0 | 17 | — | 67 | 3,317 |
| hire30x112/roam | 3 | 1.03 | 1.8 | 8.9 | 17.0 | 23.4 | 3.3 | 1.9 | 17 | — | 61 | 17,113 |
| hire50x105/sticky | 3 | 1.40 | 2.6 | 9.7 | 13.9 | 19.4 | 3.6 | 1.5 | 19 | — | 199 | 645,200 |
| hire50x107/sticky | 3 | 1.41 | 2.6 | 8.7 | 13.7 | 19.5 | 3.4 | 1.5 | 19 | — | 142 | 530,332 |
| hire50x110/sticky | 3 | 0.92 | 2.3 | 8.8 | 14.4 | 20.6 | 3.1 | 1.2 | 17 | — | 99 | 388,940 |
| hire30x112/sticky | 3 | 1.03 | 2.0 | 8.6 | 13.6 | 20.9 | 3.0 | 1.2 | 18 | — | 88 | 364,936 |
| desks130/roam | 3 | 0.46 | 1.7 | 7.9 | 14.5 | 22.8 | 3.0 | 7.0 | 18 | 38 | 30 | 324,580 |
| desks130/sticky | 3 | 0.46 | 2.3 | 9.4 | 19.1 | — | 2.3 | 9.1 | 11 | — | 26 | 73,426 |
| temps4/roam | 3 | 0.85 | 2.1 | 8.6 | 17.1 | 24.3 | 3.5 | 8.2 | 17 | — | 34 | 1,434,806 |
| temps4/sticky | 3 | 0.85 | 3.1 | 13.5 | 21.2 | 30.8 | 3.7 | 10.5 | 12 | 21 | 25 | 50,639 |
| temps2/sticky | 3 | 1.04 | 3.2 | 12.3 | 21.9 | 27.6 | 3.4 | 10.9 | 12 | — | 25 | 50,639 |
| package/roam | 3 | 0.74 | 2.1 | 8.5 | 16.4 | 23.4 | 3.1 | 1.9 | 17 | 38 | 35 | 381 |
| package-bosstemps/roam | 3 | 0.74 | 2.1 | 8.6 | 16.3 | 24.3 | 3.1 | 1.9 | 17 | 38 | 50 | 1,050 |
| package-notemps/roam | 3 | 0.53 | 1.9 | 8.3 | 16.0 | 24.0 | 3.0 | 1.9 | 17 | 37 | 48 | 917 |
| package/sticky | 3 | 0.74 | 2.3 | 9.7 | 17.2 | 23.8 | 3.5 | 1.1 | 16 | 26 | 130 | 235,474 |
| package-bosstemps/sticky | 3 | 0.74 | 2.1 | 8.9 | 15.1 | 21.2 | 3.2 | 1.2 | 17 | 29 | 136 | 353,382 |
| package-notemps/sticky | 3 | 0.53 | 1.7 | 8.8 | 14.3 | 20.1 | 2.9 | 1.0 | 19 | 33 | 141 | 495,637 |
| package/ded | 3 | 0.74 | 2.4 | 9.3 | 16.3 | 23.5 | 3.2 | 1.1 | 16 | — | 131 | 251,957 |
| package-t2/sticky | 3 | 0.54 | 2.2 | 9.9 | 16.9 | 24.5 | 3.4 | 1.1 | 16 | — | 131 | 251,957 |
| package-t5/sticky | 3 | 0.74 | 2.3 | 9.4 | 17.6 | 24.4 | 3.5 | 1.1 | 16 | — | 129 | 220,069 |
| package-h110/sticky | 3 | 0.74 | 2.2 | 10.3 | 16.4 | 25.2 | 3.5 | 1.4 | 15 | — | 91 | 181,443 |

Staffing and stalls:

| Variant | starved 0–3 h | starved 3–10 h | real-hire fill 0–3 h | fill 0–10 h | desks empty after temps 0–3 h | longest starved stretch, whole run (min) | stalls >10 min in first 30 h | longest stall in first 30 h (min) | win rate |
|---|---|---|---|---|---|---|---|---|---|
| base/roam | 100% | 89% | 75% | 78% | 4.2 | 350 | 27 | 43 | 63% |
| base/sticky | 100% | 100% | 21% | 8% | 13.2 | 3602 | 36 | 54 | 86% |
| base/ded | 100% | 100% | 34% | 19% | 4.2 | 1802 | 28 | 39 | 56% |
| hire50x107/roam | 34% | 0% | 96% | 99% | 0.6 | 27 | 25 | 34 | 53% |
| hire30x112/roam | 19% | 0% | 98% | 99% | 0.4 | 17 | 25 | 40 | 56% |
| hire50x105/sticky | 65% | 65% | 79% | 73% | 3.4 | 1273 | 15 | 33 | 68% |
| hire50x107/sticky | 81% | 98% | 67% | 40% | 4.7 | 1535 | 14 | 31 | 59% |
| hire50x110/sticky | 86% | 100% | 53% | 27% | 5.8 | 1763 | 19 | 39 | 56% |
| hire30x112/sticky | 85% | 100% | 57% | 25% | 6.0 | 1769 | 19 | 35 | 56% |
| desks130/roam | 22% | 10% | 97% | 99% | 0.4 | 68 | 24 | 39 | 62% |
| desks130/sticky | 89% | 100% | 23% | 10% | 8.0 | 1773 | 29 | 133 | 76% |
| temps4/roam | 100% | 89% | 74% | 77% | 0.0 | 413 | 22 | 46 | 54% |
| temps4/sticky | 100% | 100% | 21% | 9% | 0.0 | 3602 | 29 | 47 | 45% |
| temps2/sticky | 100% | 100% | 25% | 10% | 0.0 | 1804 | 22 | 58 | 43% |
| package/roam | 5% | 0% | 98% | 99% | 0.0 | 10 | 23 | 51 | 62% |
| package-bosstemps/roam | 5% | 0% | 98% | 100% | 0.1 | 8 | 22 | 63 | 62% |
| package-notemps/roam | 2% | 0% | 99% | 100% | 0.2 | 4 | 24 | 46 | 62% |
| package/sticky | 42% | 47% | 79% | 75% | 0.0 | 2983 | 18 | 40 | 49% |
| package-bosstemps/sticky | 39% | 41% | 80% | 76% | 1.8 | 2989 | 19 | 32 | 48% |
| package-notemps/sticky | 49% | 53% | 80% | 72% | 2.0 | 3079 | 14 | 25 | 51% |
| package/ded | 37% | 68% | 90% | 91% | 0.0 | 1258 | 21 | 49 | 53% |
| package-t2/sticky | 47% | 47% | 75% | 76% | 0.0 | 1164 | 16 | 41 | 54% |
| package-t5/sticky | 42% | 47% | 79% | 72% | 0.0 | 1229 | 14 | 54 | 52% |
| package-h110/sticky | 60% | 86% | 69% | 54% | 0.0 | 1539 | 19 | 44 | 52% |

Reading the tables:
- *starved* is time with desks the player wants filled by real hires and can't afford; *fill* is the share of those desks holding real monsters; *desks empty after temps* is what actually goes undefended.
- For **sticky** and **ded**, *starved* stays high under the package because every new dungeon (and every room upgrade) opens new desks; temps cover them, so nothing is undefended.
- *Win rate* includes replays of cleared dungeons: the keep-crews player on v0.6.1 wins 86% because it mostly replays old dungeons it can't move past.

### 3.3 Where the gold comes from and goes
Share of gold in and out (medians of the three seeds' totals):

| Variant | Window | Gold in | Pots | Tickets | Memos | Consolation | Supervisors | Sales | → Supervisors | Training | Building | Hires | Forge | Temp salary | Theft |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base/roam | 0–3 h | 43,444 | 57% | 16% | 4% | 1% | 22% | 0% | 49% | 33% | 6% | 6% | 3% | 0% | 2% |
| base/roam | 3–10 h | 734,165 | 47% | 11% | 1% | 0% | 41% | 0% | 45% | 20% | 21% | 4% | 8% | 0% | 1% |
| base/roam | 10–30 h | 157,635,618 | 85% | 11% | 0% | 0% | 4% | 0% | 7% | 19% | 67% | 5% | 1% | 0% | 1% |
| base/sticky | 0–3 h | 37,967 | 51% | 13% | 4% | 1% | 31% | 0% | 26% | 36% | 9% | 6% | 20% | 0% | 2% |
| base/sticky | 3–10 h | 479,006 | 22% | 6% | 1% | 0% | 70% | 0% | 30% | 26% | 30% | 3% | 11% | 0% | 1% |
| base/sticky | 10–30 h | 19,158,468 | 50% | 4% | 0% | 0% | 46% | 0% | 14% | 18% | 63% | 1% | 4% | 0% | 0% |
| package/roam | 0–3 h | 36,851 | 57% | 15% | 3% | 1% | 23% | 0% | 50% | 36% | 5% | 4% | 3% | 0% | 2% |
| package/roam | 3–10 h | 519,796 | 45% | 10% | 1% | 0% | 44% | 0% | 52% | 16% | 20% | 1% | 10% | 0% | 1% |
| package/roam | 10–30 h | 67,240,071 | 85% | 10% | 0% | 0% | 6% | 0% | 6% | 22% | 70% | 0% | 1% | 0% | 1% |
| package/sticky | 0–3 h | 35,546 | 48% | 13% | 4% | 1% | 35% | 0% | 52% | 28% | 6% | 12% | 0% | 1% | 2% |
| package/sticky | 3–10 h | 817,797 | 17% | 4% | 1% | 0% | 78% | 0% | 50% | 18% | 15% | 11% | 7% | 0% | 1% |
| package/sticky | 10–30 h | 34,661,880 | 21% | 4% | 0% | 0% | 75% | 0% | 25% | 13% | 48% | 10% | 2% | 2% | 0% |

- **Supervisors are the biggest early sink and the biggest early source.** They take about half the first 3 h of spending (hire at 1.5× cost, then levels that pay back within 2 h), and supply 22–35% of gold early. For a keep-crews player they are 46–78% of all gold after hour 3: that is the "wait for the manager" feeling.
- **Hiring was a small share of spending** (6% early) only because the player could not afford it; it is the sink that blocks, not the sink that absorbs.
- **Sales are effectively zero.** The policy never sells; only the 200-item overflow sells. Bulk sell (v0.6.1) is the player's lever here.
- **After ~10 h, raid pots dominate (85%)** and gold stops being scarce for a roaming player: building takes two-thirds. Gold is "rough" early and in the first hours of each new dungeon, not late.

### 3.4 Other findings
1. **Keeping veterans in old dungeons makes new dungeons harder.** Even with the package, a keep-crews player reaches dungeon 8 later than a roaming one, because the new dungeon is defended by level-1 hires while the leveled veterans sit in supervised dungeons (where staff only add +10% income each). The game rewards moving your best monsters forward, but nothing in the UI says so. See D2.
2. **Temps cost time more than gold.**
   - On the old hiring curve nearly every desk becomes a temp, and dungeon 5 came at 13.5 h instead of 10.5 h.
   - With the package's cheap hires, always-on temps on every desk still slowed a keep-crews player: dungeon 8 at 17.2 h vs 14.3 h without temps, frontier at 60 h 26 vs 33. Boss-rooms-only temps fell in between: 15.1 h, frontier at 60 h 29.
   - Salary is not the cause: 2%, 3% and 5% all land at 16.9–17.6 h, and salary is 3–5% of income. The cause is time. A raid with all-desk temps has ~6.5 battles instead of ~1.3 (4.3 vs 3.3 min at 1×), and the win rate does not rise (49% vs 51%): weak temps in minion rooms fight without changing who wins at the Dungeon Heart.
   - For a roaming player temps change nothing measurable, because hires already fill 98% of desks.
3. **Fewer desks need a stat boost.** Without one, dungeon 1 got slower and noisier. Over six seeds, ×1.15 and ×1.25 ran slightly slower than the old pacing to dungeon 3 and ×1.35 slightly faster; ×1.3 sits between.
4. **Late game has no wall.** On v0.6.1 the roaming player reaches dungeon ~42 by 60 h and holds trillions of gold; the 2.0× per-dungeon difficulty with 1.15 escalation does not outrun player compounding inside 60 h. The buyout's reason to exist ("the first run walls around dungeon 12–15", design v0.5 §15) is not true yet. See D4.
5. **Run-to-run variance at dungeon 1 is large.** The dungeon 1 clear ranges 0.5–1.7 h across six seeds; a bad seed is a 30–60 min wall in the first hour.
6. **Engine performance:** auto-equip after every raid scored every item for every monster with a fresh stat calculation per pair (about 90,000 stat calculations at 100 monsters and 300 items). It now computes each monster's bare stats once (identical results, ~3× faster simulation). Cheaper hires mean bigger rosters, so this matters on phones.

## 4. Variants tested
| Name | What changed |
|---|---|
| base | v0.6.1 as shipped |
| hire50x105 / hire50x107 / hire50x110 / hire30x112 | hire base × growth per paid monster |
| desks130 | boss rooms 1/2/3 (+1 at ranks 3, 6), rooms 1 desk (2 at Lv 15), monster stats ×1.3 |
| temps4 / temps2 | Temp Agency at 70% strength, 4% / 2% of a pot per temp per raid; the policy always fills every empty desk before a raid |
| package | hire 50 × 1.07, desks130, temps on every empty desk at 3%, dungeon 1 on-ramp 45/65/75/85/95% |
| package-bosstemps / -notemps / -t2 / -t5 / -h110 | the package with temps on boss desks only / without temps / with temps at 2% or 5% / with hire growth 1.10 |
| long-raids / short-raids | boss alarms 12/24/36 (cap 18/36/54) / 6/12/18 (cap 9/18/27); today 8/16/24 (cap 12/24/36) |
| more-raids / package+cap12 | raids to clear capped at 15 / 12 (today 10) |

## 5. Recommended package (implemented)
Exact numbers. All are tuning constants or formulas in `src/v04/engine/data.ts` and `data05.ts`, plus the Temp Agency.

1. **Hiring:** `hireCost(owned) = owned < 5 ? 0 : round(50 × 1.07^(owned − 5))`, where `owned` counts monsters already on staff (`TUNING.hireBase 50, hireGrowth 1.07, freeHires 5`). The first paid hire is 50 gold (a fifth of a dungeon 1 pot), the 20th monster 129, the 40th 499, the 100th 28,910.
2. **Desks:** `DESKS.boss = { mini: 1, mid: 2, final: 3 }`, `+1` per gate at ranks **3** and **6** (`bossRanks [3, 6]`, max 5); `roomSlots(level) = level ≥ 15 ? 2 : 1`. Dungeon 1 has 11 desks at rank 1 (was 13), 22 fully built (was 30). Every monster's hp/atk/def/mag/res ×**1.3** (`TUNING.crewStatMult`).
3. **Temp Agency** (`hireTemps(c, n)`, `dismissTemps(c, n)`; per-dungeon counts in `DungeonState.temps`, keyed by post):
   - one tap fills every empty desk in a dungeon (`hireTemps(c, n)`), or only its boss rooms (`hireTemps(c, n, true)`); free to call in, never during a fight;
   - a temp fights as a gearless monster at the **median level of your crew**, with **70%** of a hire's hp/atk/def/mag/res (speed and crit unchanged); types rotate slime / goblin / shaman / skeleton; named "Temp …";
   - no XP, no supervisor income bonus, never counted as staff for hiring prices;
   - **salary 3% of the dungeon's first-raid pot per temp per raid** (`tempSalary(n) = max(1, round(raidPot(n, 1) × 3%))`: 8 gold in dungeon 1, 31 in dungeon 5, 176 in dungeon 10), charged in `finishRaid` for every temp who fought or was at a desk, **taken out of that raid's takings and never more than the raid paid**; `RaidOutcome.temps` and `.salary` report it and `gold` is net;
   - **a real hire takes a temp's desk automatically** (`station()`, and so the auto-station on hire); a dungeon staffed only by temps can be raided.
4. **Dungeon 1 on-ramp:** party strength 45%, **70%, 80%, 90%, 100%** champion (`RAID.onRamp`), was 45/60/70/80/85.
   - Calibrated on six seeds after the grid. The grid itself ran 65/75/85/95, which only moves the dungeon 1 clear.
   - Median dungeon 1 clear is **52 min** without temps and **58 min** with temps; on v0.6.1 it was 49 min.

What it does (medians, three seeds):
- the 20th monster at **1.9 h** (roam) / **1.1 h** (sticky), was 7.4 h / 10.2 h;
- starved in the first 3 h **5%** (roam), was 100%;
- longest unbroken starved stretch **10 min** (roam), was 350 min;
- desks empty after temps **0** for every habit;
- dungeon 1 clear 52–58 min (six-seed median, final on-ramp);
- dungeon 8 at **16.4 h** (roam) / **17.2 h** (sticky), was 15.6 h / 19.2 h;
- frontier at 30 h: 17 (roam) and 16 (sticky), was 19 and 12; at 60 h: 38 and 26, was 42 and 19;
- a dedicated player (every dungeon fully crewed) keeps 91% of desks filled with real hires in the first 10 h, was 19%.

The cost is a slightly slower roaming player late on (frontier at 60 h 38 instead of 42) from fewer desks in big built-up dungeons, which is welcome given §3.4.4.

**Why 3% and 1.07:**
- **Salary** (package-t2 and -t5 rows): 2%, 3% and 5% reach dungeon 8 at 16.9 h, 17.2 h and 17.6 h for a keep-crews player. That is within seed noise; 3% makes a hire pay for itself against a temp within ~10 raids.
- **Hire growth** (the -h110 row): at 1.10 a keep-crews player holds only 54% of desks with real hires by hour 10 (75% at 1.07). At 1.05 the roster reaches ~200 by 30 h and hiring is nearly free. 1.07 keeps hiring a real but never blocking cost up to the buyout.
- **Honest trade-off:** the hiring curve alone (hire50x107/sticky) is the fastest fix for a keep-crews player (dungeon 8 at 13.7 h vs 17.2 h with the full package). It keeps today's desk counts, though, and its first hour is slow (dungeon 1 at 1.4 h, because gold goes to hiring 13 rookies). Fewer desks answer your "ridiculous" note, and temps guarantee that no desk is undefended. See D1.

**Targets:**
| Target | Before | Package |
|---|---|---|
| Hire #20 within ~3 h | 7.4 h | 1.9 h (sticky 1.1 h) ✓ |
| Dungeon 1 in 45–60 min (v0.9: 30–45 min, docs/38) | 47–49 min | 52 min (58 with temps) ✓ |
| First buyout 15–30 h (unlock dungeon 8) | 15.6 h (sticky 19.2 h) | 16.4 h (sticky 17.2 h) ✓ |
| Always something to do with gold | hires blocked; gold idle | hires, temps, building, training, supervisors, forge all reachable ✓ |
| No stretch over ~10 min without progress | 27 stalls in 30 h, longest 43 min (sticky 36 / 54) | 23, longest 51 min (sticky 18 / 40) ✗ (D4) |

## 6. Raid length vs. more raids vs. tier gating (Tommy's question)
| Variant | rolls | battles | battle actions | raid min @1× | @2× | sim min/raid | d1 clear | d5 | d8 | frontier @30 h | @60 h |
|---|---|---|---|---|---|---|---|---|---|---|---|
| short-raids/roam | 22.1 | 5.2 | 145 | 5.0 | 3.1 | 4.5 | 0.93 | 7.2 | 15.3 | 17 | 37 |
| base/roam | 26.6 | 5.3 | 162 | 5.7 | 3.5 | 5.1 | 0.78 | 8.0 | 15.6 | 19 | 42 |
| long-raids/roam | 29.6 | 4.9 | 149 | 5.8 | 3.6 | 5.4 | 1.30 | 8.8 | 15.0 | 22 | 53 |
| more-raids/roam | 23.2 | 4.5 | 140 | 4.7 | 2.8 | 4.5 | 0.78 | 8.1 | 15.4 | 18 | 40 |
| package/roam | 27.5 | 6.1 | 105 | 4.6 | 2.8 | 5.5 | 0.74 | 8.5 | 16.4 | 17 | 38 |
| package+cap12/roam | 27.0 | 5.9 | 99 | 4.5 | 2.7 | 5.5 | 0.74 | 8.8 | 17.1 | 15 | 34 |

- **A raid today is ~4.5–6 min at 1× and ~3 min at 2×** (about 26–28 rolls, 5–6 battles, 100–160 battle actions). At 2× that is two or three raids in a 10-minute phone session, which reads well.
- **Longer raids** (boss alarms 12/24/36) gave heroes more time to die on the board: raids lasted about the same (they end when the party is wiped), won more often, and progress got *faster* (frontier at 60 h 53 vs 42; stalls 15 vs 27). Dungeon 1 got slower (1.3 h) because its raids got longer. It doesn't lengthen the game; it makes it easier.
- **More raids per dungeon** (12 raids at dungeon 5 and 15 from dungeon 6, instead of 10) barely slowed tiers (dungeon 8 at 15.4 h vs 15.6 h; frontier at 60 h 40 vs 42), because each extra raid is also XP, gear and gold. It adds grind, not depth. Cap 12 with the package: dungeon 8 at 17.1 h vs 16.4 h.
- **Shorter raids** (6/12/18) cut raid time ~10% and changed little else.
- **Recommendation:** keep raid length (8/16/24, capped 12/24/36) and the 5/6/8/10 raids-to-clear. Target a raid of **5 min at 1× / 3 min at 2×**. The real lever on game length is the difficulty curve and the buyout loop: when tiers should take longer, make the wall come sooner (D4) and let the buyout carry the long game.

## 7. Investor Buyout (recommended, not implemented)
Modelled in `tests/economy-audit.test.ts` (package economy, roaming player): run to the unlock clear, sell (reset gold, attributes, rank, dungeons, supervisors and monster levels; keep monsters, gear, souls, bones and gems), apply shares at +2% each to crew stats, raid gold and raid XP, then play 20 h.

| Plan | First run to unlock | Shares | Second run: dungeon 8 at | Frontier after 20 h of the second run |
|---|---|---|---|---|
| Unlock dungeon 8, floor((d − 5)^2.2) (v0.7 §5) | 15.4–17.3 h | 11 (+22%) | 7.6–8.2 h | 17–20 |
| Unlock dungeon 6, floor(2 × (d − 3)^1.6) | 9.8–12.5 h | 11 | 9.8–11.6 h | 15–17 |
| Unlock dungeon 8, floor(5 × (d − 3)^1.6) | 15.4–17.3 h | 65 (+130%) | 7.1–7.2 h | 19–21 |

- **Unlock at dungeon 8.** Under the package that is ≈16.4 h (roam) to ≈17.2 h (keep-crews): inside the 15–30 h target. Dungeon 5 (≈8.5 h) is too early: the formula gives 0 shares there, and a re-tuned formula that pays at dungeon 5–6 produces a weaker, earlier loop.
- **Keep floor((deepest − 5)^2.2) shares at +2% each** (11 at dungeon 8, 34 at dungeon 10, 72 at 12): deeper runs pay much more.
- **Hiring prices need no special reset.** The roster is kept, so the second run starts with more monsters than its early dungeons have desks.
- **The floor is the raid count.** Re-clearing dungeons 1–8 needs 5+6+8+10×5 = 69 raids, ≈5.5 h at ~4.8 min each, whatever the shares. To make buyouts feel fast, cut re-clears (D3).

## 8. Effect on the test bands
- `tests/v05-economy.test.ts` (pace-a, 8 h, roaming):
  - first win ≤ 0.3 h and rank 3 within 1–3.5 h: unchanged;
  - dungeon 1 band moves from 0.5–2.5 h to **0.4–1.5 h**: pace-a is a fast seed (0.53 h), while the six-seed median is 52 min, in the 45–60 min target;
  - dungeon 2 within 1.2–6 h: unchanged (1.84 h).
- New staffing assertions on the same run:
  - monster #20 within **3 h** (1.84 h);
  - starved share in the first 3 h **≤ 25%** (5%);
  - real-hire fill in the first 3 h **≥ 90%** (98%);
  - longest starved stretch **≤ 20 min** (9.4 min).
  Before the package these were 7.4 h, 100%, 75% and 350 min.
- New test, a keep-crews player with temps (pace-a, 8 h): dungeon 2 ≤ 4 h (1.95), dungeon 3 ≤ 6 h (4.12), monster #20 ≤ 3 h (1.11), no desk empty after temps, real-hire fill ≥ 60% (78%).
- `tests/v05-raid.test.ts` desk expectations updated to the new desks.
- New `tests/economy-temps.test.ts` (7 tests) covers the Temp Agency.

## 9. Decisions for Tommy
- **D1. Approve the package** (hiring 50 × 1.07, fewer desks with ×1.3 monsters, Temp Agency at 70% / 3%, gentler dungeon 1). It is on the audit branch, not merged.
  - Lighter alternative: only the hiring curve, keeping today's desks and no temps. It is faster for a keep-crews player, but desk counts stay high and new dungeons can still open undefended.
- **D2. What should happen to old crews?** Data says moving veterans forward is right, but it feels wrong. Options:
  - (a) a one-tap **"Transfer team"** that moves a supervised dungeon's best monsters to the newest dungeon and backfills the old one with temps, paid hourly out of the supervisor's income;
  - (b) supervised dungeons say plainly that they need no crew (staff add +10% income each), so moving is expected;
  - (c) leave as is.
  I recommend (a) + (b).
- **D3. Buyout re-clears.** Dungeons at or below your best depth need 3 raids instead of 5–10 after a buyout (I recommend that), or keep full re-clears (second run ≈ 8 h to dungeon 8).
- **D4. Stuck stretches and the missing late wall.** The package doesn't remove the 10+ minute stalls at new-dungeon walls, and late game never walls. Options:
  - (a) a **loss-streak relief**: each consecutive loss at the frontier makes the next party 8% weaker, up to 3 steps, reset on a win;
  - (b) a steeper late curve (`dungeonEscalation` 1.15 → ~1.2) so the first run walls around dungeon 12–15, as the buyout design assumes.
  Both need new simulation before shipping.
- **D5. How temps should be offered.**
  - (a) An opt-in **"Call the Temp Agency"** button that covers the boss rooms by default, with "all desks" as a second tap. I recommend this; it is what the engine supports now.
  - (b) Automatic temps on every empty desk: the simulations show it slows progress (§3.4.2).
  - (c) Drop temps, since cheap hiring already removes most empty desks.
  - Salary: keep 3% of the pot (fair to small and large rosters) rather than a share of the hire price.
- **D6. Price by monster type/tier** (later, with the v0.7 32-type roster): keep the 1.07 roster curve and multiply by a type factor (common 1, rare 2, epic 4) rather than re-steepening the curve.

## 10. Implemented vs. recommended; UI follow-ups for the lead
- **Implemented (engine, tests):**
  - the hiring, desk, crew-stat and on-ramp tuning (`data.ts`, `data05.ts`, `heroes.ts`, `stats.ts`);
  - the Temp Agency: `dungeon.ts` (`hireTemps`, `dismissTemps`, `tempsAt`, `tempCount`, `emptyDesks`, `postsOf`, `postKey`, auto-replacement in `station`); `shift.ts` (`buildTemps`, `tempLevel`); `raid.ts` (temps fight, temp-only dungeons can be raided, payroll in `finishRaid`); `save.ts` (repairs temp counts);
  - simulator instrumentation, staffing habits and the desk-count fix (`simulate.ts`);
  - auto-equip speed-up (`equip.ts`, identical results);
  - the audit harness (`tests/economy-audit.test.ts`, skipped by default).
- **Recommended only:** Investor Buyout (unlock, shares, re-clears), D2–D6.
- **UI follow-ups (not done; UI files untouched):**
  - a "Call the Temp Agency" button on the staffing drawer and dungeon home (it calls `hireTemps`; show the per-raid payroll `tempCount × tempSalary(n)`);
  - temp tokens on the floor plan and stations;
  - the outcome screen's payroll line (`lastOutcome.temps`, `.salary`);
  - `ManageDrawer` still says "more slots at Lv 5 and 15"; it should say "a second slot at Lv 15";
  - the Tavern price is already read from `hireCost` and updates by itself.
