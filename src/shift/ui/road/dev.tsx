// Dev-only harness for the M2 road scene (not a build input): the stand-in road and movement (./stub) until H1's road
// engine lands, the production trip combat for a road fight's skirmish, a Roll button, and `?roll=<n>&speed=<n>&at=<stop>`.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expeditionCombat } from '../../../expedition/combat';
import type { Foe } from '../../../expedition/engine/types';
import { Road, type RoadDone } from './Road';
import { TripRoad } from './TripRoad';
import { newTrip, resolve, roll } from '../../../expedition/engine/trip';
import type { TripState } from '../../../expedition/engine/types';
import { stubChoose, stubRest, stubRoll, stubState } from './stub';
import type { RoadState } from './types';
import type { StageBattle } from '../stage/types';

const q = new URLSearchParams(location.search);
const FOES: Foe[] = [{ kind: 'slime_intern', level: 2 }, { kind: 'goblin_grunt', level: 2 }];

function Dev() {
  const [s, setS] = useState<RoadState>(() => stubState({ ...(q.get('at') ? { at: q.get('at')! } : {}), day: Number(q.get('day') ?? 0) }));
  const [skirmish, setSkirmish] = useState<StageBattle | null>(null);
  const done = (what: RoadDone) => {
    if (what === 'move' && s.phase.t === 'travel' && s.phase.kind === 'battle') {
      const f = expeditionCombat.fight(s.traveler, FOES, `dev:${s.seq}`, [], 1);
      setSkirmish(f.stage);
      setS({ ...s, seq: s.seq + 1, phase: { t: 'battle', day: s.day, kind: 'battle', foes: FOES, seed: `dev:${s.seq}` } });
      (window as unknown as { __hp: number }).__hp = f.traveler.hp;
      return;
    }
    if (what === 'skirmish') { setSkirmish(null); setS(stubRest({ ...s, traveler: { ...s.traveler, hp: (window as unknown as { __hp: number }).__hp } })); return; }
    setS(stubRest(s));
  };
  const forced = Number(q.get('roll') ?? 0);
  (window as unknown as { __road: RoadState }).__road = s;
  return <>
    <Road state={s} onChoose={i => setS(stubChoose(s, i))} onDone={done} skirmish={skirmish} speed={Number(q.get('speed') ?? 1)} />
    <div className="dev-bar">
      <button type="button" data-dev="roll" disabled={s.phase.t !== 'ready'} onClick={() => setS(stubRoll(s, forced || 1 + Math.floor(Math.random() * 6)))}>Roll{forced ? ` ${forced}` : ''}</button>
    </div>
  </>;
}
/** `?trip=1`: the road on today's trip engine (one stop a day), as K1's shell shows it. */
function TripDev() {
  const [t, setT] = useState<TripState>(() => ({ ...newTrip({ destination: 'road', traveler: { id: 't1', classId: 'knight', level: 3 }, job: 'vanguard', seed: 'dev' }), day: Number(q.get('day') ?? 0) }));
  (window as unknown as { __trip: TripState }).__trip = t;
  const settle = (s: TripState) => (s.phase.t === 'battle' || s.phase.t === 'offer' ? { ...s, phase: { t: 'ready' as const } } : s);
  return <>
    <TripRoad state={t} speed={Number(q.get('speed') ?? 1)} onDone={w => { if (w === 'walk') setT(settle(resolve(t))); }} />
    <div className="dev-bar"><button type="button" data-dev="roll" disabled={t.phase.t !== 'ready'} onClick={() => setT(roll(t))}>Roll</button></div>
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode>{q.get('trip') ? <TripDev /> : <Dev />}</StrictMode>);
