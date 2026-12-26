// Q2 (docs/78; lead ruling 2026-12-26): tests that assert TODAY's economy (its numbers, its prices, its copy, or setups
// priced in today's gold) run only while economy v2 is not in force. They still guard every old save, which stays on
// today's economy (the per-save `econ: 2` flag), and they run in every default `npx vitest run`. With economy v2 in force
// (tools/sim/vitest.econv2-on.config.ts, or a v2 company) the wave 2 guards in tests/econv2-*.test.ts replace them.
// Read once, when a test file is collected: the econv2-on setup forces the switch before collection.
import { ECON_V2 } from '../src/v04/engine/econV2';

/** True while economy v2 is in force for this run: `it.skipIf(V2_ACTIVE)` marks a today's-economy test. */
export const V2_ACTIVE: boolean = ECON_V2.enabled;
