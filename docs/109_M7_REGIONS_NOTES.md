# 109 — Regional competition and acquisitions (M7): decisions and contract

H1, 2 January 2027. The lead's brief (DA-051–054 direction, simpler shape):
- Enterprise expands into regions, each a district with its own higher-tier businesses;
- rival firms stand on a ladder that you overtake, and can then be acquired, for Revenue only;
- runs stay at 20–90 min through run 16, non-increasing, with no stall;
- first overtake in run 2–3, first acquisition in run 4–6.

Q2 owns the economy model and guards (src/enterprise/sim); H1 builds `src/regions` on it.

## The contract (published first, for S7's region UI)

`src/regions/engine/types.ts`:
- `RegionsState { overtaken[], acquired[], quote }`;
- `RivalView { id, name, region, rating, status: 'ahead'|'overtaken'|'acquired', price?, blocked? }`;
- `RegionView { id, name, open, rival, businesses[], acquired }`;
- `RegionsView { ladder, regions, yourRate, next, quote }`.

## Decisions

1. **Investor restarts (DA-059/060) keep what the player won and reset what they bought.**
   - Kept: rivals overtaken, acquisition deeds, and the regions they opened.
   - Reset, like the home street: business levels and supervisors in every region.

   The reason: every run after a region opens has more to buy within the run. Q2's baseline needs that to hold runs 9–16 above 20 min without a stall, and a permanent multiplier would shorten runs instead. A pending quote is cleared by a restart.
2. **Overtaking** is checked against the run's supervised Revenue/s (what keeps earning when the player looks away), recorded once, and kept.
3. **Acquisition is two steps.**
   - `quote` fixes a price at a game time.
   - `confirm` pays it, after settling, only if the quote still stands and the balance covers it.
   - Nothing acquires while the player is away: settling never confirms.
   - Revenue only, never Gold.
4. **Names are roles.** Rivals and regions carry descriptive role names ("The Old Foundry"), never canon.
