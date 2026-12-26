# Live events simulator (doc 72, proposal)

Standalone model of the live-event proposal in [doc 72](../../../../docs/72_LIVE_EVENTS.md). It imports only the seeded RNG
(`src/engine/rng.ts`); nothing in the game imports it.

```sh
npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts
```

About half a second. Deterministic: it rewrites [`results.md`](results.md) (committed evidence) and
`tools/sim/out/live-events.json` with identical bytes on every run of the same code.

- `liveEvents.ts`: tunables (`HOOKS`), the 30-step `TRACK`, the shared `PRIZES` table, `simRaid` (rolls on a loop board with
  stickers, the Jackpot corner, Multiplier policies, the Pending Tray, the Productivity streak and a Red Tape re-roll), `simWeek`
  (a week per player profile), `moveOnCheck` (push the frontier vs farm a cleared dungeon), `weekPlan` (the offline calendar with 7-week seasons) and
  `simBinder` (the season album in the Swag Binder). The model's `coffee` field is event Red Tape (renamed in v2).
- `liveEvents.sim.ts`: six assertions (Auto's Multiplier rule vs the best threshold; track pacing; gold/souls ≤ 15% of raid
  income; the same share at every depth; push beats farm on both curves; 7-week season calendar; season album pacing) and the tables.

Rewards are priced in R (one won raid at the frontier). Swap the `CURVES.v2` stand-in for doc 70's function when it lands: the
shares will not move, only the magnitudes.
