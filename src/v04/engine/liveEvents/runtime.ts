/**
 * Live events · the lazily loaded runtime (doc 78 bundle budget): the tick and everything it pulls in, plus the sibling
 * streams' engine registrations (E3c season, E3b rotation) when their folders exist. ui/liveEvents/eager.ts loads this
 * with a dynamic import once the switch is on; the entry chunk carries only that stub.
 */
import.meta.glob(['./season/index.ts', './events/register.ts'], { eager: true });
export { liveEventsTick } from './tick';
