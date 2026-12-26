// Q2: force the economy v2 switch on for a whole vitest run (tools/sim/vitest.econv2-on.config.ts), so every existing
// guard can be read under v2. A setter override (ECON_V2.enabled = true), re-applied before each test in case a test
// cleared it.
import { beforeEach } from 'vitest';
import { ECON_V2 } from '../../src/v04/engine/econV2';
ECON_V2.enabled = true;
beforeEach(() => { ECON_V2.enabled = true; });
