# 105 — Dungeon Enterprise (M3): the engine

H1, 1 January 2027 (fh-h1-015, reworked in fh-h1-017), for the lead, Q2 and the Enterprise shell.

**Who owns what.**
- The rules and numbers are **Q2's economy**, in `src/enterprise/sim/economy.ts`:
  - the catalog `biz1`…`biz12`, with `PROVISIONAL_NAMES` and `businessName`;
  - prices, batches, milestones and speed-ups, the partner link and supervisors;
  - the offline rule, investors and `formatRevenue`.
- It comes with its own tests and the lead's pacing guards: run 1 restarts at 45–90 min, and each later run is faster and stays above 20 min.
- **The engine** (`src/enterprise/engine`, H1) is the layer the game needs on top. It imports nothing but that file.

## The engine API (`engine/enterprise.ts`)

- `newEnterprise(now)` gives `{ v: 1, econ: freshEnterprise(), lastSettled: now, seq }`.
- `settle(s, now)` returns `{ state, earned, seconds, capped }`:
  - one rule online and away (Q2's `advance`);
  - at most `offlineCapHours` counted per settlement;
  - the checkpoint moves once even when time is capped;
  - a clock rewind (or NaN) pays nothing and never moves it back;
  - the same instant adds nothing.
- `tap`, `buy(s, id, n | 'max', now)`, `hire` and `restart` settle first, then apply Q2's action.
  - They return `{ ok: true, state }`, or `{ ok: false, state: <the same object>, reason }` with Q2's reason text.
- `investorOffer(s, now)` is Q2's offer, read after settling.
- It re-exports `formatRevenue`, `businessName` and `businessIds` for the shell. Every Revenue display goes through `formatRevenue`, and nothing keys on a name.
- Save (`engine/save.ts`):
  - the key `da:enterprise:1`;
  - `readEnterprise(text)` returns `{ state, failure?: 'empty'|'corrupt'|'version'|'shape' }` and never throws;
  - a business added later reads closed.

## Isolation (DA-013, DA-058, DA-060)

- Enterprise state has its own key.
- The engine test scans the sources: no imports outside Enterprise and no Gold in the code. Q2's test checks the same for the sim.
- A restart keeps exactly Q2's DA-060 fields: investors, restarts, lifetime and total time.

## Open

- The district interface (docs/99 M3 "district-as-interface"). The interaction cost of taps isn't modelled (Q2).
- The big-number type. It's doubles for M3 (the lead); `Revenue` and `formatRevenue` are the seams.
- Regions and markets are M7.
