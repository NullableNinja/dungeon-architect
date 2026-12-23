/** v0.8 WP-08: the threat read (raid) and the Get Stronger card (after a loss). Engine: threat.ts, advice.ts. */
import { useMemo } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT05 } from '../engine/content05';
import { getStronger } from '../engine/advice';
import { THREAT_HINT, THREAT_LABEL, threatRead, type GateThreat } from '../engine/threat';
import { abbreviate } from '../engine/format';
import { countersParty, directorName, recommendDirector } from '../engine/directors'; // v0.10 R-081
import { isEarned } from '../engine/unlocks';
import type { Act } from './act';
import './v08-threat.css';

const GATE_SHORT = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' } as const;

function after(t: GateThreat): string {
  if (!t.staffed) return 'nobody posted: they walk through';
  if (t.gate === 'final') return t.crewWins === t.sims ? 'party falls here' : `party ~${t.partyHpAfterPct}% HP after`;
  return `party ~${t.partyHpPct}% → ~${t.partyHpAfterPct}% HP`;
}
function Seal({ t }: { t: GateThreat }) {
  return <b className={`v8-threat-seal ${t.staffed ? t.level : 'empty'}`}>{t.staffed ? THREAT_LABEL[t.level] : 'Unstaffed'}</b>;
}

/** One line under the alarm: the next gate's read. Cached per raid state, so re-renders cost nothing. */
export function ThreatChip({ company }: { company: CompanyState }) {
  const reads = useMemo(() => threatRead(company), [company]);
  const t = reads[0];
  if (!t) return null;
  const best = bestDirectorLine(company);
  return <p className="v8-threat-chip" aria-label={`Threat read: ${GATE_SHORT[t.gate]} ${t.staffed ? THREAT_LABEL[t.level] : 'unstaffed'}`}>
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

/** Every gate still ahead (Incident Report): "your posts vs this party". */
export function ThreatList({ company }: { company: CompanyState }) {
  const reads = useMemo(() => threatRead(company), [company]);
  if (!reads.length) return null;
  const risky = reads.find(t => !t.staffed || t.level === 'risky');
  return <section className="v8-threat-list" aria-label="Threat read">
    <h3>Threat read · your posts vs this party</h3>
    {reads.map(t => <div key={t.gate} className="v8-threat-row">
      <span><b>{CONTENT05.board.bosses[t.gate]}</b><small>{GATE_SHORT[t.gate]} · turn {t.turn}</small></span>
      <small>{after(t)}</small>
      <Seal t={t} />
    </div>)}
    {risky && <p className="v8-threat-tip">{risky.staffed ? THREAT_HINT.risky : 'An empty boss room lets them straight past.'} Tap a boss room on the floor plan to restaff it.</p>}
  </section>;
}

/** After a loss: at most four one-tap fixes the player can afford now, strongest first. */
export function GetStronger({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  const rows = useMemo(() => getStronger(company, n), [company, n]);
  return <section className="v8-stronger" aria-label="Get stronger">
    <h3>Get Stronger</h3>
    {rows.length ? <p>Fixes you can afford right now, biggest first (crew power at Dungeon {n}):</p>
      : <p>Nothing affordable yet. Every raid still trains the crew; run it again, or collect supervisor income first.</p>}
    {rows.map(a => <div key={a.kind} className="v8-stronger-row">
      <span><b>{a.title}</b><small>{a.detail}</small></span>
      {a.gainPct > 0 && <em>+{a.gainPct < 10 ? a.gainPct.toFixed(1) : Math.round(a.gainPct)}%</em>}
      <button type="button" className={a.cost ? 'v4-primary' : 'v4-secondary'} onClick={() => act(a.apply, a.kind === 'replay' ? 'card' : 'level')}>
        {a.cost?.gold ? `${abbreviate(a.cost.gold)} gold` : a.cost?.souls ? `${abbreviate(a.cost.souls)} souls` : a.kind === 'replay' ? 'Go' : 'Free'}
      </button>
    </div>)}
  </section>;
}
