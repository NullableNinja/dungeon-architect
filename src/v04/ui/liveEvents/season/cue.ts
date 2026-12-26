// E3c · the finale's sound: E7's `season_fanfare` (sound pack 3, 2.4 s) with the `season_finale` cue's stinger only,
// so the stinger never doubles the fanfare (E7's note). Without pack 3, the full cue (its own sfx + stinger) plays.
// E7's cues are loaded through a glob, so this builds on branches where E7's music is not merged yet (then silent).
import { eventSfx, eventSfxReady } from '../sound';

type CueApi = { cue?: (id: 'season_finale', opts?: { musicOnly?: boolean }) => unknown };
const mods = import.meta.glob<CueApi>('../../music/cues.ts', { eager: true });
const api: CueApi | undefined = Object.values(mods)[0];
const played = new Set<number>();
/** Play the season finale once per season per app run (StrictMode's double effect and re-renders play it once). */
export function playSeasonFinaleCue(season: number): boolean {
  if (played.has(season)) return false;
  const fanfare = eventSfxReady();
  if (!fanfare && !api?.cue) return false;
  played.add(season);
  try {
    if (fanfare) eventSfx('season_fanfare');
    api?.cue?.('season_finale', fanfare ? { musicOnly: true } : undefined);
    return true;
  } catch { return false; }
}
export const seasonCueTesting = { reset: () => played.clear(), available: () => !!api?.cue || eventSfxReady() };
