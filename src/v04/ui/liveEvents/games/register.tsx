/**
 * Live events, stream E3b: registers the week's rotation game with the Events hub (ui/liveEvents/registry.ts) and the
 * engine hooks (engine/liveEvents/events/register.ts). Shred Week and weeks with no rotation game return null, so the
 * hub keeps The Shredder there.
 */
import '../../../engine/liveEvents/events/register';
import { currentGame } from '../../../engine/liveEvents/events/play';
import { registerGameScreen } from '../registry';
import { GameRoom } from './GameRoom';
import { GAME_TITLE } from './index';

registerGameScreen({
  label: (c) => { const id = currentGame(c); return id === 'vending' ? null : GAME_TITLE[id]; },
  render: (c, act) => <GameRoom company={c} act={act} />,
});
