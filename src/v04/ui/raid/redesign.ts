// S2: redesign C (docs/98, Tommy 2026-12-28) reads one switch, `redesignC` (preview until Q3 passes each step). The lead
// publishes the switch in engine/features.ts; until it lands there, this reads it as an override (tests: setFeature).
import { featureOn } from '../../engine/features';

export const redesignOn = (): boolean => featureOn('redesignC');
