/**
 * K1, M2–M6: the isolated app's root. Home is S7's world map (M6; it replaced the temporary mode picker): each place
 * opens its mode, and the roster's Blacksmith. The chosen mode is remembered, so a reload returns to it (and each mode resumes its own
 * save); "Town" on every mode's screen comes back to the map. `?mode=defense|expedition|enterprise|guild|roster` opens a mode directly, and the
 * dev-only Test Lab (`?lab`) is the Defense shift's.
 */
import { BUILD_LABEL, SHIFT_BUILD } from './build';
import { NEWER_SAVE_MESSAGE, newerSaves } from '../../saves/guard';
import { PROFILE_KEY, SHIFT_KEY } from '../engine/save';
import { EXPEDITION_PROFILE_KEY, TRIP_KEY } from '../../expedition/engine/save';
import { GUILD_KEY } from '../../guild/engine/save';
import { ENTERPRISE_KEY } from '../../enterprise/engine/save';
import { ROSTER_KEY } from '../../roster/engine/save';
import { kv } from './kv';
import { ModeBoundary } from './ModeBoundary';
import { useEffect, useState } from 'react';
import type { KV } from './store';
import { App } from './App';
import { ExpeditionApp } from './expedition/ExpeditionApp';
import { EnterpriseApp } from './enterprise/EnterpriseApp';
import { GuildApp } from './guild/GuildApp';
import { RosterApp } from './roster/RosterApp';
import { World } from '../../world/ui/WorldMap';

export type Mode = 'defense' | 'expedition' | 'enterprise' | 'guild' | 'roster';
export const MODE_KEY = 'da:shift:mode:1';
// The shell's one store: localStorage behind H1's newer-save guard (./kv).
const isMode = (x: unknown): x is Mode => x === 'defense' || x === 'expedition' || x === 'enterprise' || x === 'guild' || x === 'roster';

function initialMode(): Mode | null {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.search);
  if (q.has('lab')) return 'defense';
  const m = q.get('mode'); if (isMode(m)) return m;
  const saved = kv.getItem(MODE_KEY); return isMode(saved) ? saved : null;
}

export function Root() {
  const [mode, setMode] = useState<Mode | null>(initialMode);
  const choose = (m: Mode | null) => { if (m) kv.setItem(MODE_KEY, m); else kv.removeItem(MODE_KEY); setMode(m); };
  useEffect(() => { if (mode) kv.setItem(MODE_KEY, mode); }, []); // a mode opened by the URL (?mode, ?lab) is remembered too // eslint-disable-line react-hooks/exhaustive-deps
  const home = () => choose(null);
  // Q3 (e): each mode, and the map, inside a boundary: a render crash shows where it went wrong and a way back.
  const NAME: Record<Mode, string> = { defense: 'Defense', expedition: 'the Hero Expedition', enterprise: 'the District', guild: "the Adventurer's Guild", roster: 'the Blacksmith' };
  // The lead's ruling: a mode whose save (or the shared roster it banks into) is from a newer build opens read-only.
  const newer = mode ? newerSaves(kv).filter(k => MODE_SAVES[mode].includes(k)) : [];
  if (mode && newer.length) return <ModeBoundary key={mode} name={NAME[mode]} onHome={home}><NewerSave name={NAME[mode]} onHome={home} /></ModeBoundary>;
  if (mode) return <ModeBoundary key={mode} name={NAME[mode]} onHome={home}>
    {mode === 'defense' ? <App onHome={home} /> : mode === 'expedition' ? <ExpeditionApp onHome={home} /> : mode === 'enterprise' ? <EnterpriseApp onHome={home} />
      : mode === 'guild' ? <GuildApp onHome={home} /> : <RosterApp onHome={home} />}
  </ModeBoundary>;
  // M6: the world map is the navigation (S7's World); each place opens its mode. It reads every mode's save itself.
  return <ModeBoundary key="world" name="the town map">
    <World kv={kv} open={{ defense: () => choose('defense'), expedition: () => choose('expedition'), enterprise: () => choose('enterprise'), guild: () => choose('guild'), roster: () => choose('roster') }} />
    {/* M8: the release label (the build it is, for the review and QA reports). */}
    <footer className="sh-build" data-build={SHIFT_BUILD}>{BUILD_LABEL}</footer>
  </ModeBoundary>;
}

/** The saves each mode writes: its own, and the shared roster for the modes that bank into it (M5). */
const MODE_SAVES: Record<Mode, string[]> = {
  defense: [SHIFT_KEY, PROFILE_KEY, ROSTER_KEY], expedition: [TRIP_KEY, EXPEDITION_PROFILE_KEY, ROSTER_KEY],
  guild: [GUILD_KEY, ROSTER_KEY], enterprise: [ENTERPRISE_KEY], roster: [ROSTER_KEY],
};
/** A mode opened on a newer build's save: nothing plays or saves here (the store also refuses the write); Town goes back. */
function NewerSave({ name, onHome }: { name: string; onHome: () => void }) {
  return <main className="sh-app" data-screen="newer-save">
    <header className="sh-top"><b>{name.replace(/^the /, 'The ')}</b><button type="button" className="sh-link" data-modes onClick={onHome}>Town</button></header>
    <p className="sh-line sh-note" role="status" data-newer-save>{NEWER_SAVE_MESSAGE}</p>
  </main>;
}
