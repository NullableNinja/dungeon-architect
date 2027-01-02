// Dev-only harness for the M1 board scene (not a build input): the real shift engine with a stub combat port, a Roll
// button, and `?at=<node>&roll=<n>&lap=<n>&beat=1` to start anywhere. The shell (K1) composes <Board> for the game itself.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { board, choose, fight, newShift, pick, resolve, roll } from '../../engine/shift';
import type { CombatPort, ShiftState } from '../../engine/types';
import { Board, tilesAhead, type BoardDone } from './Board';
import type { SkirmishPlay } from './Skirmish';

const q = new URLSearchParams(location.search);
const CREW = [
  { id: 'c0', kind: 'goblin_grunt', level: 1, maxHp: 120 },
  { id: 'c1', kind: 'slime_intern', level: 1, maxHp: 140 },
  { id: 'c2', kind: 'imp_marketing', level: 1, maxHp: 110 },
];
const combat: CombatPort = { fight: crew => ({ won: true, log: ['stub'], crew: crew.map(c => ({ id: c.id, hp: c.hp - 18, energy: c.energy + 20 })) }) };

function start(): ShiftState {
  const s = newShift({ boardId: 'hollows', crew: CREW, seed: q.get('seed') ?? 'dev' });
  const b = { ...s, at: q.get('at') ?? s.at, lap: Number(q.get('lap') ?? 0) };
  return q.get('beat') ? { ...b, lap: Math.max(1, b.lap), tiles: { ...b.tiles, a1: 'raid', b1: 'treasure' }, log: [...b.log, 'Invasion repelled'] } : b; // `?beat=1`: the lap-change beat on load
}

function Dev() {
  const [s, setS] = useState(start);
  const [skirmish, setSkirmish] = useState<SkirmishPlay | null>(null);
  const done = (what: BoardDone) => {
    if (what === 'move') {
      const r = resolve(s);
      if (r.phase.t === 'battle' && r.phase.kind === 'raid') {
        const after = fight(r, combat);
        setSkirmish({ enemies: r.phase.enemies, won: true, crew: r.crew.map((c, i) => ({ id: c.id, from: c.hp, to: after.crew[i]!.hp, max: c.maxHp })), foes: r.phase.enemies.map(() => ({ from: 100, to: 0, max: 100 })) });
        (window as unknown as { __after: ShiftState }).__after = after;
      }
      setS(r);
    } else { setSkirmish(null); setS((window as unknown as { __after: ShiftState }).__after); }
  };
  const forced = Number(q.get('roll') ?? 0) || undefined;
  (window as unknown as { __shift: ShiftState }).__shift = s;
  (window as unknown as { __ahead: string[] }).__ahead = tilesAhead(board(s), s.at, 3); // the idle camera's stretch (QA checks it is on screen)
  return <>
    <Board state={s} onChoose={i => setS(choose(s, i))} onDone={done} skirmish={skirmish} speed={Number(q.get('speed') ?? 1)} />
    <div className="dev-bar">
      <button type="button" data-dev="roll" disabled={s.phase.t !== 'ready'} onClick={() => setS(roll(s, forced))}>Roll{forced ? ` ${forced}` : ''}</button>
      <button type="button" data-dev="pick" disabled={s.phase.t !== 'offer'} onClick={() => setS(pick(s, 0))}>Pick first</button>
      <button type="button" data-dev="fight" disabled={!(s.phase.t === 'battle' && s.phase.kind === 'invasion')} onClick={() => setS(fight(s, combat))}>Invasion</button>
    </div>
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);
