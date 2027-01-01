// Dev-only harness for the M2 road scene (not a build input): the real trip engine (H1's road walk with forks) and the
// production trip combat for a road fight's skirmish. `?roll=<n>&day=<n>&speed=<n>`.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expeditionCombat } from '../../../expedition/combat';
import { choose, fight, newTrip, pick, resolve, roll } from '../../../expedition/engine/trip';
import type { TripState } from '../../../expedition/engine/types';
import type { StageBattle } from '../stage/types';
import { Road } from './TripRoad';

const q = new URLSearchParams(location.search);

function Dev() {
  const [t, setT] = useState<TripState>(() => ({ ...newTrip({ destination: 'road', traveler: { id: 't1', classId: 'knight', level: 6 }, job: 'vanguard', seed: q.get('seed') ?? 'dev' }), day: Number(q.get('day') ?? 0) }));
  const [skirmish, setSkirmish] = useState<StageBattle | null>(null);
  const [after, setAfter] = useState<TripState | null>(null);
  (window as unknown as { __trip: TripState }).__trip = t;
  const walked = () => {
    const r = resolve(t);
    if (r.phase.t === 'battle' && r.phase.kind === 'battle') {
      const f = expeditionCombat.fight(r.traveler, r.phase.foes, r.phase.seed, r.gifts, r.rescues);
      setSkirmish(f.stage); setAfter(fight(r, { fight: () => f }));
    }
    setT(r);
  };
  const forced = Number(q.get('roll') ?? 0) || undefined;
  return <>
    <Road state={t} speed={Number(q.get('speed') ?? 1)} skirmish={skirmish} onChoose={i => setT(choose(t, i))}
      onDone={w => { if (w === 'walk') walked(); else if (after) { setSkirmish(null); setT(after); setAfter(null); } }} />
    <div className="dev-bar">
      <button type="button" data-dev="roll" disabled={t.phase.t !== 'ready'} onClick={() => setT(roll(t, forced))}>Roll{forced ? ` ${forced}` : ''}</button>
      <button type="button" data-dev="pick" disabled={t.phase.t !== 'offer'} onClick={() => setT(pick(t, 0))}>Pick first</button>
      <button type="button" data-dev="fight" disabled={!(t.phase.t === 'battle' && t.phase.kind !== 'battle')} onClick={() => setT(fight(t, expeditionCombat))}>Stage fight</button>
    </div>
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);
