/**
 * K1, M2/M3: the isolated app's root. A temporary mode picker on the home screen (Defense / Expedition / Enterprise / Guild), to be
 * replaced by the M6 world map. The chosen mode is remembered, so a reload returns to it (and each mode resumes its own
 * save); "Modes" on either prep screen comes back here. `?mode=defense|expedition|enterprise|guild` opens a mode directly, and the
 * dev-only Test Lab (`?lab`) is the Defense shift's.
 */
import { useEffect, useRef, useState } from 'react';
import { loadShift, type KV } from './store';
import { App } from './App';
import { ExpeditionApp } from './expedition/ExpeditionApp';
import { loadTrip } from './expedition/store';
import { EnterpriseApp } from './enterprise/EnterpriseApp';
import { peekEnterprise } from './enterprise/store';
import { revenue } from '../../enterprise/ui';
import { GuildApp } from './guild/GuildApp';
import { peekGuild } from './guild/store';

export type Mode = 'defense' | 'expedition' | 'enterprise' | 'guild';
export const MODE_KEY = 'da:shift:mode:1';
const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const isMode = (x: unknown): x is Mode => x === 'defense' || x === 'expedition' || x === 'enterprise' || x === 'guild';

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
  return <ModePicker onPick={choose} />;
}

/** Two modes, each with what is waiting in it (a shift or trip in progress resumes where it was). */
function ModePicker({ onPick }: { onPick: (m: Mode) => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  const shift = loadShift(kv), trip = loadTrip(kv), company = peekEnterprise(kv), guild = peekGuild(kv);
  return <main className="sh-app sh-prep mode-picker" data-screen="modes">
    <header className="sh-top"><b>Choose a mode</b></header>
    <ul className="sh-picks">
      <li><button ref={first} type="button" className="sh-card" data-mode-pick="defense" onClick={() => onPick('defense')}>
        <b>Dungeon Defense</b><span>{shift && shift.phase.t !== 'report' ? `Shift in progress · lap ${Math.min(shift.lap + 1, 5)} of 5` : 'Lead a monster crew around the board and hold the gate.'}</span></button></li>
      <li><button type="button" className="sh-card" data-mode-pick="expedition" onClick={() => onPick('expedition')}>
        <b>Hero Expedition</b><span>{trip && trip.phase.t !== 'report' ? `Trip in progress · day ${Math.max(1, trip.day)} of ${trip.days}` : 'Send one traveler down the road for thirty days.'}</span></button></li>
      <li><button type="button" className="sh-card" data-mode-pick="enterprise" onClick={() => onPick('enterprise')}>
        <b>Dungeon Enterprise</b><span>{company ? `${revenue(company.econ.cash)} · ${Object.values(company.econ.ops).filter(o => o.level > 0).length} businesses open` : 'Open businesses, hire supervisors, bring in investors.'}</span></button></li>
      <li><button type="button" className="sh-card" data-mode-pick="guild" onClick={() => onPick('guild')}>
        <b>Adventurer's Guild</b><span>{guild?.sortie ? `Party away · floor ${guild.sortie.floor}` : guild ? `Party at the Guild · ${guild.gold} Gold` : 'Form a party of four, set their tactics, send them down.'}</span></button></li>
    </ul>
  </main>;
}
