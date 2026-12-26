// E3c · registers the Season tab in E3's Events hub (ui/liveEvents/registry.ts) and, through the engine import, the
// season's sub-slice repair, Merit claim hook and tick hook. Import once for its side effects.
import '../../../engine/liveEvents/season';
import { registerHubTab } from '../registry';
import { SeasonRoom } from './SeasonRoom';

registerHubTab({ id: 'season', label: 'Season', order: 40, render: (c, act) => <SeasonRoom company={c} onChange={next => act(() => next)} /> });
