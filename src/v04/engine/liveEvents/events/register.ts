/**
 * Live events, stream E3b: hooks the rotation into the events core through its plug-in points (engine/liveEvents/
 * plugins.ts), so the core never imports this stream's files. Import once for its side effect (ui/liveEvents/games/
 * register.tsx does, and the tests do).
 * - `liveEvents.games` is kept through the core's repair by `repairGames`;
 * - Casual Friday halves the ×5 Multiplier on the board, in Auto's pick and on the chip (`casualFridayOn`);
 * - the tick notes play during Casual Friday's window, so a missed window offers a Rain Check.
 */
import { registerCasualCheck, registerSubSlice, registerTickHook } from '../plugins';
import { casualFridayOn, noteCasualFriday } from './play';
import { repairGames } from './repair';

registerSubSlice('games', repairGames);
registerCasualCheck(casualFridayOn);
registerTickHook((c, _day, clock) => noteCasualFriday(c, clock));
