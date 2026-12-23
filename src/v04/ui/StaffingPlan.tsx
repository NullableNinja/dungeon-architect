import { useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf, emptyDesks, hireTemps, stationedIn, tempCount, type Post } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import { autoMergeMonsters, deskCount, idleMonsters, mergeFees, monsterPower, staffAll, type StaffResult } from '../engine/staffing';
import type { MonsterInstance } from '../engine/types';
import { UiIcon } from './art';
import { MonsterSprite } from './art05';
import { RarityBadge, rarityFrameClass } from './RosterUi';
import { Drawer } from './paper';
import type { Act } from './act';
import { isEarned } from '../engine/unlocks'; // v0.9.2 R-036
import { fillAllReason, fillDungeonReason } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { Term } from './help/Help'; // v1.0 W4 R-046
import './v072.css';
import { withReward } from './reward/store'; // v1 juice R-028
import { autoMergerMoment } from './reward/moments'; // v1 juice R-028

const GATE: Record<string, string> = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' };
const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
const dname = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };
/** Minion rooms by their order along the route ("Minion room #2"), not their tile index. */
const roomOrder = (c: CompanyState, n: number, tile: number) => Object.keys(dungeonOf(c, n).rooms).map(Number).sort((a, b) => a - b).indexOf(tile) + 1;
const postLabel = (c: CompanyState, n: number, post: Post) => `D${n} · ${post.kind === 'boss' ? GATE[post.gate] : `Minion room #${roomOrder(c, n, post.tile)}`}`;
const Portrait = ({ m }: { m: Pick<MonsterInstance, 'look' | 'type'> }) => <span className="v5-portrait tiny"><MonsterSprite look={m.look} type={m.type} /></span>;

/** The idle count line used on Home (Temp Agency chip) and here. */
export const idleLine = (k: number) => `${k} idle monster${k === 1 ? '' : 's'}: staff them first`;

/**
 * v0.7.2 Staffing plan (Tommy: "a better system for filling rooms with monsters we own"): every dungeon's desks, the
 * break room, and one tap to post the strongest idle monsters at the most important open desks (frontier first, Dungeon
 * Heart first). Optional rebalance moves minion-room monsters from cleared, supervised dungeons to the frontier.
 */
export function StaffingPlan({ company, act, variant = 'chip', initialOpen = false, initialRebalance = false }: { company: CompanyState; act: Act; variant?: 'chip' | 'button'; initialOpen?: boolean; initialRebalance?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [rebalance, setRebalance] = useState(initialRebalance);
  const [note, setNote] = useState<string | null>(null);
  const idle = useMemo(() => idleMonsters(company), [company]);
  // v0.9.2 R-005: the plan and every monster's power are only needed in the open drawer (on a late-game roster they
  // cost ~100 ms at 4× throttle on every Home and Crew render).
  const plan = useMemo((): StaffResult => (open ? staffAll(company, { rebalance }) : { company, moves: [], leftovers: [] }), [company, rebalance, open]);
  const power = useMemo(() => (open ? new Map(company.monsters.map(m => [m.uid, monsterPower(company, m)])) : new Map<string, number>()), [company, open]);
  const byUid = new Map(company.monsters.map(m => [m.uid, m]));
  const dungeons = [...company.dungeons].reverse();
  const openDesks = dungeons.reduce((t, d) => t + deskCount(d, company) - stationedIn(d).length, 0);
  const fighting = (n: number) => company.raid?.dungeon === n && company.raid.stage === 'battle';
  const frontier = company.dungeons.at(-1)!;
  // After filling: desks still empty (no monster, no temp) can go to the Temp Agency.
  const tempable = dungeons.filter(d => emptyDesks(d, company) > 0 && company.raid?.dungeon !== d.n);
  const fill = (only?: number) => {
    const preview = staffAll(company, { rebalance: only === undefined && rebalance, only });
    act(c => staffAll(c, { rebalance: only === undefined && rebalance, only }).company, 'tap');
    const left = preview.leftovers.length;
    setNote(`Posted ${preview.moves.length} monster${preview.moves.length === 1 ? '' : 's'}.${left ? ` ${left} still in the break room: every desk is taken.` : ''}`);
  };
  const summary = idle.length ? `${idle.length} idle · ${openDesks} open desk${openDesks === 1 ? '' : 's'}` : openDesks ? `${openDesks} open desk${openDesks === 1 ? '' : 's'}` : 'Every desk staffed';
  return <>
    {variant === 'chip'
      ? <button type="button" className="v72-staff-chip" data-staffing-chip onClick={() => { setNote(null); setOpen(true); }}><span className="v6-label">Staffing plan</span><b>{summary}</b></button>
      : <button type="button" className="v4-secondary v72-tool" data-staffing-open onClick={() => { setNote(null); setOpen(true); }}>Staffing plan <small>{summary}</small></button>}
    <Drawer open={open} onClose={() => setOpen(false)} title="Staffing plan" wide>
      <p className="v4-muted">Posts the strongest monsters from the break room at the most important open desks: the newest dungeon first, its Dungeon Heart first, then the mid and mini boss rooms, then the minion rooms along the route.</p>
      <section className="v72-dungeons" aria-label="Dungeons">
        {dungeons.map(d => {
          const total = deskCount(d, company), filled = stationedIn(d).length, temps = tempCount(d, company);
          const canFill = idle.length > 0 && filled < total && !fighting(d.n);
          return <div key={d.n} className={`v72-dungeon ${filled >= total ? 'full' : ''}`} data-plan-dungeon={d.n}>
            <span className="v5-dungeon-num">#{d.n}</span>
            <span><b>{dname(company, d.n)}</b><small>{filled}/{total} desks{temps ? ` · ${temps} temp${temps === 1 ? '' : 's'}` : ''}{d.n === frontier.n ? ' · frontier' : d.cleared ? (d.manager ? ' · cleared, supervised' : ' · cleared') : ''}{fighting(d.n) ? ' · fight on' : ''}</small>
              <i className="v72-meter" aria-hidden="true"><i style={{ width: `${total ? (filled / total) * 100 : 0}%` }} /></i></span>
            <button type="button" className="v4-secondary" disabled={!canFill} onClick={() => fill(d.n)}>{filled >= total ? 'Full' : 'Fill this dungeon'}<WhyNot reason={fillDungeonReason(idle.length, filled, total, fighting(d.n))} /></button>
          </div>;
        })}
      </section>
      <h4 className="v6-label">Break room · {idle.length} idle</h4>
      {idle.length
        ? <div className="v72-idle">{idle.slice(0, 12).map(m => <span key={m.uid} className={`v72-idle-card ${rarityFrameClass(m)}`}><Portrait m={m} /><small>{nameOf(m)}<br /><Term word="PWR" /> {abbreviate(power.get(m.uid) ?? 0)}</small></span>)}{idle.length > 12 && <small className="v4-muted">and {idle.length - 12} more</small>}</div>
        : <p className="v4-muted">Nobody idle. Everyone hired is posted somewhere.</p>}
      <label className="v4-toggle v72-rebalance"><input type="checkbox" checked={rebalance} onChange={e => setRebalance(e.target.checked)} disabled={company.raid?.stage === 'battle'} />
        <span>Rebalance to the frontier<small>Also moves minion-room monsters from cleared, supervised dungeons to Dungeon {frontier.n}. Each keeps at least as many monsters as its boss rooms have desks; nobody leaves a dungeon under raid.</small></span></label>
      <h4 className="v6-label">Who goes where · {plan.moves.length}</h4>
      {plan.moves.length
        ? <ol className="v72-moves" data-plan-moves>{plan.moves.slice(0, 30).map(mv => {
            const m = byUid.get(mv.uid)!;
            return <li key={mv.uid}><Portrait m={m} /><span><b>{nameOf(m)}</b> <small>PWR {abbreviate(mv.power)}</small><br /><small>{mv.from ? `${postLabel(company, mv.from.n, mv.from.post)} → ` : 'Break room → '}<b>{postLabel(company, mv.n, mv.post)}</b></small></span></li>;
          })}{plan.moves.length > 30 && <li className="v4-muted">and {plan.moves.length - 30} more</li>}</ol>
        : <p className="v4-muted">{idle.length ? 'Every desk is taken. Upgrade minion rooms (a 2nd desk at Lv 15) or merge duplicates in Crew.' : rebalance ? 'Nothing to move: no cleared, supervised dungeon has more staff than its boss-room desks.' : 'Nobody to post. Hire at the Tavern, or turn on Rebalance.'}</p>}
      {note && <p className="v61-note" role="status" data-plan-note>{note}</p>}
      <button type="button" className="v4-primary v72-fill" data-fill-all disabled={!plan.moves.length} onClick={() => fill()}>Fill every empty desk{plan.moves.length ? ` (${plan.moves.length})` : ''}<WhyNot reason={fillAllReason(idle.length, plan.moves.length)} /></button>
      {/* v0.9.2 R-036 (JUN-14): no Temp Agency offer before the Dungeon 3 clear opens it */}{idle.length === 0 && tempable.length > 0 && isEarned(company, 'temp_agency') && <div className="v72-temps">
        <p className="v4-muted">Desks still empty and nobody left to post. The Temp Agency can cover them (<Term word="Temp">temps</Term> fight at 70% and draw a salary each raid).</p>
        {tempable.slice(0, 3).map(d => <button key={d.n} type="button" className="v4-secondary" onClick={() => act(c => hireTemps(c, d.n), 'tap')}>Temps for D{d.n} · {emptyDesks(d, company)} desk{emptyDesks(d, company) === 1 ? '' : 's'}</button>)}
      </div>}
    </Drawer>
  </>;
}

/**
 * v0.7.2 monster auto-merge (Tommy): one button that merges every three-of-a-kind up to epic, after a preview of each
 * merger and the total fee. Pinned monsters and raid defenders are left out; it stops at the first fee gold can't cover.
 */
export function AutoMergeButton({ company, act, onNotice, initialOpen = false }: { company: CompanyState; act: Act; onNotice: (message: string) => void; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const preview = useMemo(() => autoMergeMonsters(company), [company]);
  const fee = mergeFees(preview.merges);
  const reason = preview.merges.length ? '' : preview.stopped ? `Short of gold: ${preview.stopped}` : 'Nothing to merge: no three of a kind.';
  const why = preview.merges.length ? undefined : `${reason} Pinned monsters and raid defenders are left out.`;
  return <>
    <button type="button" className="v4-secondary v72-tool" data-auto-merge disabled={!preview.merges.length} title={why} aria-label={why ? `Auto-merge. ${why}` : undefined} onClick={() => setOpen(true)}>
      Auto-merge <small>{preview.merges.length ? `${preview.merges.length} merger${preview.merges.length === 1 ? '' : 's'} · ${abbreviate(fee)} gold` : reason}</small></button>
    <Drawer open={open && preview.merges.length > 0} onClose={() => setOpen(false)} title="Auto-merge" wide>
      <p className="v4-muted">Three of one type and rarity become one of the next rarity, up to Epic. The highest level is kept (name, look, career, gear); the other two leave and their gear goes to the stockroom. Pinned monsters and raid defenders are left out.</p>
      <ol className="v72-merges" data-merge-preview>{preview.merges.map((mg, i) => <li key={`${mg.keep.uid}:${i}`}>
        <span className="v72-trio"><span className={rarityFrameClass(mg.keep)}><Portrait m={mg.keep} /></span>{mg.donors.map(d => <span key={d.uid} className={`v72-donor ${rarityFrameClass(d)}`}><Portrait m={d} /></span>)}</span>
        <span><b>{nameOf(mg.keep)}</b> <small>{monsterText(mg.keep.type).name} · Lv {mg.level}</small><br />
          <RarityBadge rarity={mg.from} /> → <RarityBadge rarity={mg.to} /> <small>absorbs {mg.donors.map(nameOf).join(' and ')}</small></span>
        <small className="v72-fee"><UiIcon name="gold" />{abbreviate(mg.fee)}</small>
      </li>)}</ol>
      {preview.stopped && <p className="v61-note">Stops here. {preview.stopped}</p>}
      <p className="v72-total"><span>Total fee</span><b><UiIcon name="gold" />{abbreviate(fee)}</b></p>
      <button type="button" className="v4-primary v72-fill" data-merge-confirm onClick={() => {
        const n = preview.merges.length;
        act(withReward(c => autoMergeMonsters(c).company, autoMergerMoment), 'rankup'); // v1 juice R-028: the merge moment
        onNotice(`Auto-merge: ${n} promotion${n === 1 ? '' : 's'} filed for ${abbreviate(fee)} gold.`);
        setOpen(false);
      }}>Confirm · {preview.merges.length} merger{preview.merges.length === 1 ? '' : 's'}</button>
    </Drawer>
  </>;
}
