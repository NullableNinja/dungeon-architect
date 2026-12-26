// Remodel, the read first (S5 for R5; the lead's top priority after Tommy's playtest, 2026-12-26). One screen:
//  1. the read: how many of the next party's test raids the dungeon holds, and the party's health as it walks from
//     room to room, so the room that loses is plain ("reaches the Final boss with 32% health and beats it");
//  2. what each remodel would do: every option the engine can confirm, its cost (permits, gold) and how many raids it
//     holds; the best one is picked, any other can be tapped;
//  3. the board itself (the live diorama, unchanged), now or after the picked option;
//  4. one red primary: apply the picked option (the editor's own commitRemodel). "Edit by hand" opens the full editor.
// Scoring runs one option at a time after the screen paints, so it never freezes the phone.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { boardScore, commitRemodel, confirmRemodel, remodelLocked, remodelOpen, remodelClosedText } from '../../engine/remodel';
import type { Act } from '../act';
import { BoardStage } from '../board/BoardStage';
import { Chip, ChipRow, KitButton } from '../kit';
import { RemodelEmblem } from '../art05';
import { GATE_NAME, bestFix, fixBlockReason, fixOptions, raidRead, scoreFix, staffFix, type RaidRead, type ScoredFix, type StaffFix } from './remodelRead';
import { planBestTeam } from '../../engine/boardStaff';
import type { NavTarget } from '../rooms';
import './remodel.css';

const costText = (f: ScoredFix) => {
  const permits = f.preview.permitsBefore - f.preview.permitsAfter, gold = -f.preview.gold;
  const parts = [permits > 0 ? `${permits} permit${permits === 1 ? '' : 's'}` : '', gold > 0 ? `${abbreviate(gold)} gold` : ''].filter(Boolean);
  return parts.length ? parts.join(' + ') : 'free';
};

export function RemodelRead({ company: c, act, n, onEdit, onClose, onGo }: { company: CompanyState; act: Act; n: number; onEdit: () => void; onClose: () => void; /** leave Remodel for another room (the crew lever) */ onGo?: (t: NavTarget) => void }) {
  const d = dungeonOf(c, n), name = dungeonName(n, themeText(d.theme).name);
  const locked = remodelLocked(c, n), open = remodelOpen(c);
  const options = useMemo(() => (locked || !open ? [] : fixOptions(c, n)), [c, n, locked, open]);
  const [read, setRead] = useState<RaidRead | null>(null);
  const [base, setBase] = useState(0);
  const [scored, setScored] = useState<(ScoredFix | null)[]>([]);
  const [staff, setStaff] = useState<StaffFix | null | undefined>(undefined);
  const [pick, setPick] = useState<string | null>(null);
  const [show, setShow] = useState<'now' | 'after'>('now');
  const [done, setDone] = useState<string | null>(null);
  const run = useRef(0);
  // the read, then each option, one per macrotask after the first paint
  useEffect(() => {
    const id = ++run.current;
    setRead(null); setScored([]); setStaff(undefined); setPick(null); setShow('now');
    const steps: (() => void)[] = [];
    let baseScore = 0;
    steps.push(() => { setRead(raidRead(c, n)); baseScore = boardScore(c, n); setBase(baseScore); });
    options.forEach((o, i) => steps.push(() => { const s = scoreFix(c, n, o, baseScore); setScored(prev => { const next = [...prev]; next[i] = s; return next; }); }));
    steps.push(() => setStaff(locked ? null : staffFix(c, n, baseScore))); // the crew lever, scored on the same raids
    let k = 0, timer = 0;
    const tick = () => { if (run.current !== id || k >= steps.length) return; steps[k++]!(); timer = window.setTimeout(tick, 0); };
    timer = window.setTimeout(tick, 0);
    return () => { run.current++; window.clearTimeout(timer); };
  }, [c, n, options, locked]);

  const scoring = !!read && (scored.filter(x => x !== undefined).length < options.length || staff === undefined);
  const best = scoring ? null : bestFix(scored, base);
  // the crew lever leads when it holds more raids than any floor plan (fix-first: the real fix is the primary)
  const crewFirst = !scoring && !!staff && (!best || staff.won > best.won) && !pick;
  const chosen = scored.find(s => s?.id === (pick ?? best?.id)) ?? null;
  const draft = useMemo(() => { if (!chosen) return null; try { return confirmRemodel(c, n, chosen.ops); } catch { return null; } }, [c, n, chosen]);
  const shown = show === 'after' && draft ? draft : c;
  const final = read?.gates[read.gates.length - 1];
  const apply = () => {
    if (!chosen) return;
    const before = chosen.before, after = chosen.won, nameOf = chosen.name;
    act(x => commitRemodel(x, n, chosen.ops, Date.now()), 'level');
    setDone(`${nameOf} applied: the test raids held go from ${before} to ${after} of ${chosen.raids}.`);
  };

  return <div className="rm-read" role="dialog" aria-modal="true" aria-label={`Remodel ${name}`} data-remodel-read>
    <header className="rm-head">
      <button type="button" className="v4-secondary" onClick={onClose}>Close</button>
      <div><span className="v6-label"><RemodelEmblem />Remodel · D{n}</span><h1>{name}</h1></div>
      <button type="button" className="v4-secondary" onClick={onEdit} data-remodel-edit>Edit by hand</button>
    </header>
    <div className="rm-body">
      {!open && <p className="rm-note" role="status">{remodelClosedText()}</p>}
      {locked && <p className="rm-note" role="status">The floor plan is locked while this dungeon is being raided. Finish the raid to remodel.</p>}
      {done && <p className="rm-done" role="status" data-remodel-done>{done}</p>}

      <section className="rm-card" aria-label="How the next party does here" data-remodel-verdict>
        <span className="rm-kicker">The next party, {read?.raids ?? 16} test raids</span>
        {read ? <>
          <b className="rm-big" data-held={read.won}>Holds {read.won} of {read.raids}</b>
          <p className="rm-line" data-read-line>{read.headline}</p>
          <ol className="rm-walk" aria-label="The party's health, room by room">
            <li><span>Start</span><i className="rm-hp"><i style={{ width: '100%' }} /></i><b>100%</b></li>
            {read.gates.map(g => <li key={g.gate} className={g.gate === read.weak ? 'is-weak' : undefined} data-gate={g.gate}>
              <span>{GATE_NAME[g.gate]}</span><i className="rm-hp" aria-hidden="true"><i style={{ width: `${g.reached ? g.hpPct : 0}%` }} /></i>
              <b>{g.reached ? `${g.hpPct}%` : '—'}</b><small>{g.reached ? `reached ${g.reached} · stopped ${g.held}` : 'never reached'}</small></li>)}
          </ol>
          {final && read.weak && <p className="rm-why">Traps and rooms wear the party down. The less health it brings to the {GATE_NAME[read.weak]}, the more raids you hold.</p>}
        </> : <p className="rm-line" role="status">Playing the next party's test raids…</p>}
      </section>

      {read && options.length > 0 && <section className="rm-options" aria-label="What a remodel would do">
        <h2>What a remodel would do</h2>
        <ul>{options.map((o, i) => {
          const s = scored[i];
          const state = s === undefined ? 'testing' : s === null ? 'blocked' : s.won > s.before ? 'better' : 'same';
          const on = !!s && s.id === chosen?.id;
          return <li key={o.id}><button type="button" className={`rm-opt ds-press${on ? ' is-on' : ''}`} data-option={o.id} data-state={state} disabled={!s} aria-pressed={on}
            onClick={() => { setPick(o.id); setShow('after'); }}>
            <span className="rm-opt-copy"><b>{o.name}</b><small>{o.line}</small>
              {s === null && <small className="rm-opt-why" data-why>{fixBlockReason(c, n, o)}</small>}</span>
            <span className="rm-opt-end">{s === undefined ? 'Testing…' : s === null ? 'Not possible now' : <><b>{s.won} of {s.raids}</b><small>{costText(s)}</small></>}</span>
          </button></li>;
        })}</ul>
        {staff && <p className="rm-why" data-staff-fix>Posting your best team here holds {staff.won} of {staff.raids} ({staff.moves} monster{staff.moves === 1 ? '' : 's'} move).</p>}
        {!scoring && !best && !staff && <p className="rm-why" data-no-fix>No floor plan here holds more of these raids. {final && read.weak ? `The ${GATE_NAME[read.weak]} needs` : 'The boss rooms need'} a stronger crew: post your best monsters there, or level them in Crew.</p>}
      </section>}

      <section className="rm-board" aria-label="The board">
        {chosen && draft && <ChipRow label="Show the board"><Chip pressed={show === 'now'} onClick={() => setShow('now')}>Now</Chip><Chip pressed={show === 'after'} onClick={() => setShow('after')}>After {chosen.name}</Chip></ChipRow>}
        <div className="rm-stage"><BoardStage company={shown} d={dungeonOf(shown, n)} follow={false} scrollTail={24} /></div>
      </section>
    </div>
    <footer className="rm-dock">
      {crewFirst && staff
        ? <KitButton variant="primary" wide data-remodel-staff sub={`Holds ${staff.won} of ${staff.raids} (now ${staff.before}) · free · ${staff.moves} move${staff.moves === 1 ? '' : 's'}`}
            onClick={() => { act(x => planBestTeam(x, n).company, 'tap'); setDone(`Best team posted: the test raids held go from ${staff.before} to ${staff.won} of ${staff.raids}.`); }}>Post your best team</KitButton>
        : chosen
        ? <KitButton variant="primary" wide data-remodel-apply sub={`Holds ${chosen.won} of ${chosen.raids} (now ${chosen.before}) · ${costText(chosen)}`} onClick={apply}>Apply {chosen.name}</KitButton>
        : !scoring && read && read.won < read.raids && onGo
        ? <KitButton variant="primary" wide data-remodel-crew sub={`The ${read.weak ? GATE_NAME[read.weak] : 'boss rooms'} need stronger monsters`} onClick={() => { onClose(); onGo({ room: 'crew' }); }}>Level up in Crew</KitButton>
        : <KitButton wide data-remodel-edit-dock onClick={onEdit} sub={scoring || !read ? 'Testing floor plans…' : 'Move traps and rooms yourself'}>Edit by hand</KitButton>}
    </footer>
  </div>;
}
