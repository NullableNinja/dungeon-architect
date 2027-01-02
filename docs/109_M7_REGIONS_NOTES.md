# 109 — Regional competition and acquisitions (M7): decisions and contract

H1, 2 January 2027. The lead's brief (DA-051–054 direction, simpler shape):
- Enterprise expands into regions, each a district with its own higher-tier businesses;
- rival firms stand on a ladder that you overtake, and can then be acquired, for Revenue only;
- runs stay at 20–90 min through run 16, non-increasing, with no stall;
- first overtake in run 2–3, first acquisition in run 4–6.

Q2 owns the economy model and guards (src/enterprise/sim); H1 builds `src/regions` on it.

## The contract (S7's shapes; the engine, fh-h1-032)

The view contract is S7's, in `src/regions/ui/types.ts`: `Rival`, `District` (`yours | rival | open | owned`, with `kept` for owned districts), `RegionView { you, rivals, districts }` and `Quote`. `src/regions/engine/types.ts` re-exports them; H1's first contract (fh-h1-031) is withdrawn.

`src/regions/engine/regions.ts` takes the M3 engine state and a game time (ms), and settles first:
- `regionView(s, now)`:
  - Your rate is the run's supervised Revenue/s (Q2's `rivalMeasure`), and `you.cash` is Revenue.
  - Each rival's rate is its rating; each district's value is its deed price.
  - A locked district carries `overtakeAt`.
- `quoteFor(s, district, now)`: the deed price, what transfers, and both DA-054 choices with their numbers (Q2's `acquireQuote`). It is null for your own district, a locked one, an owned one or an unknown one.
- `acquire(s, district, choice, now)`:
  - The player's confirm. It re-checks everything at that settlement (Q2's `acquireRival`).
  - A refusal returns the same state and Q2's reason.
  - The quote is computed, never stored, so nothing can go stale.

The state is Q2's `EnterpriseState.regions { open, acquired, kept, absorbing }`, inside the Enterprise save (`da:enterprise:1`). The reader checks it against the catalog: acquired regions must be open, a kept choice is `absorb` or `brand`, the runs left on an absorb are whole numbers, and a region's businesses count only once the region is open.

The M3 engine now ends every settle and every action with Q2's `overtake`. Nothing in the engine ever acquires.

## Decisions

1. **Investor restarts (DA-059/060) keep what the player won and reset what they bought.**
   - Kept: rivals overtaken, acquisition deeds, and the regions they opened.
   - Reset, like the home street: business levels and supervisors in every region.

   The reason: every run after a region opens has more to buy within the run. Q2's baseline needs that to hold runs 9–16 above 20 min without a stall, and a permanent multiplier would shorten runs instead.
2. **Overtaking** is checked against the run's supervised Revenue/s (what keeps earning when the player looks away), recorded once, and kept.
3. **Acquisition is two steps.**
   - `quoteFor` shows the price and both choices. The deed prices are fixed in the catalog.
   - `acquire` pays it, after settling, only if the district is still open to offers and the balance covers it.
   - Nothing acquires while the player is away: settling never confirms.
   - Revenue only, never Gold.
4. **Names are roles.** Rivals and regions carry descriptive role names ("The Old Foundry"), never canon.

5. **DA-054: absorb or keep the brand — both kept** (the lead, 2 January 2027).
   - One choice per deed, stored in `regions.kept` and kept on reload and through restarts.
   - Both keep the staff.
   - Q2's numbers (L-16, which supersedes L-14's; Q2-118, src/enterprise/sim/regions.test.ts):
     - **Absorb:** +10% to all profits for the signing run and the next one. The rival's businesses join at level 1, supervised; in later runs they start closed (level 0) and are bought like any other business.
     - **Keep the brand:** +3% to all profits, for good, surviving restarts with the deed.
   - Absorb leads for about 2 h; the brand pulls ahead after that.
6. **The catalog** (Q2):
   - Districts 2–6 are rated 3e6, 1e14, 1e17, 1e20 and 1e23 supervised Revenue/s.
   - Deeds cost 5.4e13, 2.7e18, 2.7e21, 2.7e24 and 2.7e27.
   - `offerScale` is 2.51, a narrow pass (2.50 and 2.52–2.57 each miss one run by 2–3 min).
   - Guarded pacing, on both paths:
     - 16 runs;
     - runs 1–8 at 20–90 min, each at most 10% longer than the one before (L-16), and runs 9–16 at 20–35 min;
     - the first overtake in run 2;
     - the first deed in run 5.
   - District and rival names are placeholders (`src/regions/engine/content.ts`), roles only.
