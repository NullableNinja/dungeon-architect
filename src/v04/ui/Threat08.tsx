/** v0.8 WP-08: the threat read (raid) and the Get Stronger card (after a loss). Engine: threat.ts, advice.ts. */
import { useDeferredValue, useMemo } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT05 } from '../engine/content05';
import { getStronger, type Advice } from '../engine/advice';
import { strongerExtras, type ExtraRow } from './ux2/batch'; // v1.0 UX pass 2 (readiness #6)
import { THREAT_HINT, threatRead, type GateThreat } from '../engine/threat';
import { abbreviate } from '../engine/format';
import { countersParty, directorName, recommendDirector } from '../engine/directors'; // v0.10 R-081
import { isEarned } from '../engine/unlocks';
import type { Act } from './act';
import { Button } from './system/primitives'; // v1.0 W7 R-057
import { staffGate, staffGatePlan } from './staffIt'; // v1.0 W7 R-057
import './v08-threat.css';
import { oddsN8 } from './raid/odds'; // S2: N8 words

const GATE_SHORT = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' } as const;

function after(t: GateThreat): string {
  if (!t.staffed) return 'nobody posted: they walk through';
  if (t.gate === 'final') return t.crewWins === t.sims ? 'party falls here' : `party ~${t.partyHpAfterPct}% HP after`;
  return `party ~${t.partyHpPct}% → ~${t.partyHpAfterPct}% HP`;
}
/** The detail under a read: the HP forecast and, on a staffed post, the test fights it rests on (I1: the % on the detail). */
const detail = (t: GateThreat) => `${after(t)}${t.staffed && t.sims ? ` · your crew won ${t.crewWins} of ${t.sims} test fights` : ''}`;
/** S2 (I1 ruling): the odds on LANGUAGE N8's scale (Easy · Fair · Risky · Long odds), the same words as the raid HUD. */
function Seal({ t }: { t: GateThreat }) {
  const o = oddsN8(t);
  return <b className={`v8-threat-seal ${o.seal}`} data-odds={o.id}>{t.staffed ? o.word : 'Unstaffed'}</b>;
}

/** One line under the alarm: the next gate's read. Cached per raid state, so re-renders cost nothing. */
export function ThreatChip({ company }: { company: CompanyState }) {
  // v1.0 QA V1-04 (C10): a new turn's read (three gates of battle previews) follows one render behind, in its own
  // background render, so the roll or the fight's end paints first and never shares a frame with the simulations.
  const later = useDeferredValue(company);
  const reads = useMemo(() => threatRead(later), [later]);
  const t = reads[0];
  if (!t) return null;
  const best = bestDirectorLine(later);
  return <p className="v8-threat-chip" role="note" aria-label={`Threat read: ${GATE_SHORT[t.gate]} ${t.staffed ? oddsN8(t).word : 'unstaffed'}`}>
    <small>{GATE_SHORT[t.gate]} · turn {t.turn}</small><Seal t={t} /><span>{after(t)}</span>
    {best && <small className="v8-threat-director" data-best-director>{best}</small>}{/* v0.10 R-081 */}
  </p>;
}
/** v0.10 R-081: "Best Director for this party: …" when another joined Director counters this party better than the chair. */
export function bestDirectorLine(company: CompanyState): string | null {
  const r = company.raid;
  if (!r || !isEarned(company, 'directors') || !(company.directors ?? []).length) return null;
  const party = r.heroes.map(h => h.classId);
  const best = recommendDirector(company, r.dungeon, party);
  const d = company.dungeons.find(x => x.n === r.dungeon);
  if (!best || !d || d.director === best || !countersParty(best, party)) return null;
  return `Best Director for this party: ${directorName(best)} (counters it). Seat them between raids.`;
}

/**
 * Every gate still ahead (Incident Report): "your posts vs this party". v1.0 W7 R-057: with `act`, a row that reads
 * empty or Risky carries a one-tap "Staff it" (./staffIt: this dungeon's break-room monsters only).
 */
export function ThreatList({ company, act }: { company: CompanyState; act?: Act }) {
  const reads = useMemo(() => threatRead(company), [company]);
  if (!reads.length) return null;
  const risky = reads.find(t => !t.staffed || t.level === 'risky');
  const n = company.raid?.dungeon;
  return <section className="v8-threat-list" aria-label="Threat read">
    <h3>Threat read · your posts vs this party</h3>
    {reads.map(t => <div key={t.gate} className="v8-threat-row">
      <span><b>{CONTENT05.board.bosses[t.gate]}</b><small>{GATE_SHORT[t.gate]} · turn {t.turn}</small>
        {act && n !== undefined && (!t.staffed || t.level === 'risky') && <StaffIt company={company} act={act} n={n} t={t} />}</span>
      <small>{detail(t)}</small>
      <Seal t={t} />
    </div>)}
    {risky && <p className="v8-threat-tip">{risky.staffed ? THREAT_HINT.risky : 'An empty boss room lets them straight past.'} Tap a boss room on the floor plan to restaff it.</p>}
  </section>;
}

/** v1.0 W7 R-057: "Staff it" on one weak or empty gate; disabled with the reason when nobody stronger is free. */
function StaffIt({ company, act, n, t }: { company: CompanyState; act: Act; n: number; t: GateThreat }) {
  const plan = useMemo(() => staffGatePlan(company, n, t.gate), [company, n, t.gate]);
  return <Button variant="secondary" className="v8-staff-it" style={{ justifySelf: 'start', marginTop: 4, whiteSpace: 'nowrap' }} data-staff-it={t.gate}
    aria-label={`Staff it: ${GATE_SHORT[t.gate]}`} reason={plan.blocked ?? undefined} title={plan.blocked ?? undefined}
    onClick={() => act(staffGate(n, t.gate), 'tap')}>Staff it</Button>;
}

/** One row of the card: an engine fix (scored) or a v1.0 UX pass 2 extra (a real spend the score can't see). */
type StrongerRow = { key: string; title: string; detail: string; gain: number; cost: string | null; replay: boolean; apply: (c: CompanyState) => CompanyState };
/**
 * v1.0 UX pass 2 (readiness #6): the rows, real fixes first. Exit Interview vouchers lead, then the engine's scored fixes,
 * then empty desks to fill, a round of training and the cheapest trap or room level (when the engine has no row of that
 * kind), and only then "raid again". Never only "raid again" while something can be bought or posted.
 */
export function strongerRows(company: CompanyState, n: number, max = 5): StrongerRow[] {
  const engine = getStronger(company, n);
  const extras = strongerExtras(company, n);
  const kinds = new Set(engine.map(a => a.kind));
  const costOf = (a: Advice) => (a.cost?.gold ? `${abbreviate(a.cost.gold)} gold` : a.cost?.souls ? `${abbreviate(a.cost.souls)} souls` : null);
  const fromEngine = (a: Advice): StrongerRow => ({ key: a.kind, title: a.title, detail: a.detail, gain: a.gainPct, cost: costOf(a), replay: a.kind === 'replay', apply: a.apply });
  const fromExtra = (x: ExtraRow): StrongerRow => ({ key: x.kind, title: x.title, detail: x.detail, gain: 0, cost: x.cost, replay: false, apply: x.apply });
  const skip = (x: ExtraRow) => (x.kind === 'desks' && (kinds.has('hire') || kinds.has('staff'))) || (x.kind === 'cheap' && kinds.has('upgrade'));
  const trainAll = extras.find(x => x.kind === 'trainall');
  const rows = [
    ...extras.filter(x => x.kind === 'vouchers').map(fromExtra),
    ...engine.filter(a => a.kind !== 'replay').map(a => (a.kind === 'train' && trainAll ? fromExtra(trainAll) : fromEngine(a))),
    ...extras.filter(x => x.kind !== 'vouchers' && !(x.kind === 'trainall' && kinds.has('train')) && !skip(x)).map(fromExtra),
  ].slice(0, max);
  const replay = engine.find(a => a.kind === 'replay');
  return replay && rows.length < max ? [...rows, fromEngine(replay)] : rows;
}

/** After a loss: the fixes the player can afford now, strongest first, then raid again. */
export function GetStronger({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  const rows = useMemo(() => strongerRows(company, n), [company, n]);
  return <section className="v8-stronger" aria-label="Get stronger">
    <h3>Get Stronger</h3>
    {rows.length ? <p>Fixes you can afford right now, biggest first (crew power at Dungeon {n}):</p>
      : <p>Nothing affordable yet. Every raid still trains the crew; run it again, or collect supervisor income first.</p>}
    {rows.map(a => <div key={a.key} className="v8-stronger-row" data-stronger={a.key}>
      <span><b>{a.title}</b><small>{a.detail}</small></span>
      {a.gain > 0 && <em>+{a.gain < 10 ? a.gain.toFixed(1) : Math.round(a.gain)}%</em>}
      <button type="button" className={a.cost ? 'v4-primary' : 'v4-secondary'} onClick={() => act(a.apply, a.replay ? 'card' : 'level')}>
        {a.cost ?? (a.replay ? 'Go' : 'Free')}
      </button>
    </div>)}
  </section>;
}
