// E3c · E7's `season_finale` cue (ui/music/cues.ts: the milestone + coin shower sfx and the finale stinger). Loaded
// through a glob, so this builds on branches where E7's music is not merged yet (then the finale is silent).
type CueApi = { cue?: (id: 'season_finale') => unknown };
const mods = import.meta.glob<CueApi>('../../music/cues.ts', { eager: true });
const api: CueApi | undefined = Object.values(mods)[0];
const played = new Set<number>();
/** Play the season finale cue once per season per app run (StrictMode's double effect and re-renders play it once). */
export function playSeasonFinaleCue(season: number): boolean {
  if (played.has(season) || !api?.cue) return false;
  played.add(season);
  try { api.cue('season_finale'); return true; } catch { return false; }
}
export const seasonCueTesting = { reset: () => played.clear(), available: () => !!api?.cue };
