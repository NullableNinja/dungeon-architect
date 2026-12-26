// Q2: force the switches that ship together on for a whole vitest run (tools/sim/vitest.ship.config.ts): economy v2
// (the override, so every company is on v2) and currencyMerge (E9). The lead (2026-12-26): this combination is the gate.
import { beforeEach } from 'vitest';
import { ECON_V2 } from '../../src/v04/engine/econV2';
import { setFeature } from '../../src/v04/engine/features';
const on = () => { ECON_V2.enabled = true; setFeature('currencyMerge', true); };
on();
beforeEach(on);
