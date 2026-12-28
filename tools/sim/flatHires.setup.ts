// Q2: `flatHires` (S3, the lead's hiring ruling 2026-12-28) forced on as a default for a whole vitest run, where the
// switch exists: commons free and desk-limited, uncommon+ flat, and H1's bringStars, which it gates. Loaded by the demo,
// ship and sim configs when Q2_FLAT=1, so a gate run can be the live flip ("flatHires on").
import { FEATURES } from '../../src/v04/engine/features';
if ('flatHires' in FEATURES) (FEATURES as Record<string, boolean>).flatHires = true;
