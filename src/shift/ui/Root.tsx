/**
 * K1, M2–M6: the isolated app's root. Home is S7's world map (M6; it replaced the temporary mode picker): each place
 * opens its mode, and the roster's Blacksmith. The chosen mode is remembered, so a reload returns to it (and each mode resumes its own
 * save); "Town" on every mode's screen comes back to the map. `?mode=defense|expedition|enterprise|guild|roster` opens a mode directly, and the
 * dev-only Test Lab (`?lab`) is the Defense shift's.
 */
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
const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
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
  if (mode === 'defense') return <App onHome={() => choose(null)} />;
  if (mode === 'expedition') return <ExpeditionApp onHome={() => choose(null)} />;
  if (mode === 'enterprise') return <EnterpriseApp onHome={() => choose(null)} />;
  if (mode === 'guild') return <GuildApp onHome={() => choose(null)} />;
  if (mode === 'roster') return <RosterApp onHome={() => choose(null)} />;
  // M6: the world map is the navigation (S7's World); each place opens its mode. It reads every mode's save itself.
  return <World kv={kv} open={{ defense: () => choose('defense'), expedition: () => choose('expedition'), enterprise: () => choose('enterprise'), guild: () => choose('guild'), roster: () => choose('roster') }} />;
}
