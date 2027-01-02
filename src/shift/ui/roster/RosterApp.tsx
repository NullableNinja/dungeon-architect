/**
 * K1, M5 roster host (the lead): the Blacksmith place on the world map. It holds the shared roster (H1's engine, saved on
 * da:roster:1) and mounts S5's screens: the units (UnitCard), the Blacksmith, Training and Evolution. The hiring board
 * is the shell's own list over H1's `applyRoster` (a refusal says the engine's reason on the one live line). Saves on
 * every change; a roster that can't be read opens a new one with a note. Gold here is the one wallet the modes pay into.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { applyRoster, rosterView, saveRoster, type RosterAction } from '../../../roster/shell';
import { sharedRoster } from '../wallet';
import type { RosterState } from '../../../roster/engine/types';
import { Blacksmith, EvolutionPicker, TrainingScreen, UnitCard, engineRosterActions } from '../../../roster/ui';
import type { KV } from '../store';
import './roster-shell.css';

const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
type Tab = 'units' | 'hire' | 'smith' | 'training';
/** M8 (the lead): your units first; hiring is its own tab. */
const TABS: { id: Tab; name: string }[] = [{ id: 'units', name: 'Roster' }, { id: 'hire', name: 'Hire' }, { id: 'smith', name: 'Blacksmith' }, { id: 'training', name: 'Training' }];

export function RosterApp({ onHome }: { onHome: () => void }) {
  const [loaded] = useState(() => sharedRoster(kv));
  const [r, setR] = useState<RosterState>(loaded.state);
  const [note] = useState(!!loaded.failure);
  const [tab, setTab] = useState<Tab>('units');
  const [evolving, setEvolving] = useState<string | null>(null);
  const [gearPick, setGearPick] = useState<string | undefined>(undefined);
  const [said, setSaid] = useState('');
  const latest = useRef(r); latest.current = r;
  const set = useCallback((next: RosterState) => { latest.current = next; setR(next); saveRoster(kv, next); }, []);
  const actions = useMemo(() => engineRosterActions(() => latest.current, set), [set]);
  const act = (a: RosterAction, done: string) => { const out = applyRoster(latest.current, a); if (out.ok) { set(out.state); setSaid(done); } else setSaid(out.reason); };
  const view = useMemo(() => rosterView(r, Date.now()), [r]); // L-15: the refresh price reads the real clock

  return <main className="sh-app rs-app" data-mode="roster" data-tab={evolving ? 'evolve' : tab}>
    <header className="sh-top"><b>Blacksmith &amp; roster</b><span data-gold>{view.gold} Gold</span>
      <button type="button" className="sh-link" data-modes onClick={onHome}>Town</button></header>
    {note && <p className="sh-line sh-note" role="status" data-resume-note>Couldn't read your roster, so a new one starts here.</p>}
    {evolving ? <section className="rs-block" aria-label="Evolution">
      <button type="button" className="sh-link" data-back onClick={() => setEvolving(null)}>Back to the roster</button>
      <EvolutionPicker roster={r} id={evolving} actions={actions} />
    </section> : <>
      <div className="rs-tabs" role="tablist" aria-label="Roster sections">{TABS.map(t =>
        <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`sh-toggle${tab === t.id ? ' is-on' : ''}`} data-tab-btn={t.id} onClick={() => setTab(t.id)}>{t.name}</button>)}</div>
      {tab === 'units' && <>
        <section className="rs-block" aria-labelledby="rs-units-h" data-units>
          <h2 id="rs-units-h">Heroes and monsters</h2>
          {[...view.heroes, ...view.monsters].map(u => <UnitCard key={u.id} roster={r} id={u.id} headingLevel={3}
            onGear={uid => { setGearPick(uid); setTab('smith'); }} onEvolve={() => setEvolving(u.id)} />)}
        </section>
      </>}
      {tab === 'hire' && <>
        <section className="rs-block" aria-labelledby="rs-board-h" data-board>
          <h2 id="rs-board-h">Hiring board</h2>
          <ul className="sh-picks">{view.board.map((c, i) => <li key={c.key + i}><button type="button" className="sh-card" data-hire={i} onClick={() => act({ t: 'hire', slot: i }, `Hired: ${c.title}.`)}>
            <b>{c.title}</b><span>{c.faction === 'hero' ? 'Hero' : 'Monster'} · {c.rarity} · {c.price} Gold</span></button></li>)}</ul>
          <button type="button" className="sh-toggle" data-refresh onClick={() => act({ t: 'refresh', now: Date.now() }, 'New faces on the board.')}>Refresh the board · {view.refresh.free ? 'free today' : `${view.refresh.price} Gold`}</button>
        </section>
      </>}
      {tab === 'smith' && <Blacksmith roster={r} actions={actions} selected={gearPick} />}
      {tab === 'training' && <TrainingScreen roster={r} actions={actions} />}
    </>}
    {/* One live line per screen (Q3 d): S5's screens say what their own actions did; this one is the Hire tab's. */}
    {!evolving && tab === 'hire' && <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>}
  </main>;
}
