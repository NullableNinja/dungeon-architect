/**
 * v0.9 WP-02 Red Tape UI: the token count on the raid header and the nudge bar that pauses a roll on three landing
 * chips (−1, keep, +1). Previews come from `nudgeLandings`, which walks the board with the same `walk` as the fork
 * buttons. Every colour is a custom property in v09-redtape.css (one root block), so the theme re-skin edits only that.
 */
import type { CompanyState } from '../engine/company';
import { tileText, trapText } from '../engine/content05';
import { dungeonOf, layoutOf } from '../engine/dungeon';
import { branchLabel } from '../engine/board'; // v0.12
import { nudgeLandings, type NudgeLanding } from '../engine/forkChoice';
import { landingQuote } from '../engine/quotes';
import { RED_TAPE, redTapeRaid, redTapeTokens, type Nudge } from '../engine/redTape';
import type { Landing, RaidState } from '../engine/raid';
import { FxSprite, RED_TAPE_SNIP_FX, redTapeIconUrl } from './art05';
import './v09-redtape.css';

/**
 * The Red Tape token (decorative): the paper-kit emblem `red_tape`, or this SVG ribbon with a wax dot when the processed
 * emblem is missing. `url` overrides the lookup (null forces the fallback).
 */
export function RedTapeIcon({ className = '', url = redTapeIconUrl() }: { className?: string; url?: string | null }) {
  if (url) return <img className={`v9-rt-icon v9-rt-art ${className}`} src={url} alt="" aria-hidden="true" draggable={false} decoding="async" />;
  return <svg className={`v9-rt-icon ${className}`} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path className="v9-rt-ribbon" d="M12 12C8.5 5 3 5.5 3.5 9.5S9 13 12 12c3 1 8 1.5 8.5-2.5S15.5 5 12 12z" />
    <path className="v9-rt-ribbon" d="M11 12.5 7 21l2.6-1 1.4 2.2L12.5 13M13 12.5 17 21l-2.6-1-1.4 2.2L11.5 13" />
    <circle className="v9-rt-wax" cx="12" cy="12" r="3" />
  </svg>;
}

/** The raid header's token count ("Red Tape 2/3"); nothing on a raid without Red Tape. */
export function RedTapeCount({ r }: { r: RaidState }) {
  if (!redTapeRaid(r)) return null;
  const n = redTapeTokens(r);
  return <span className={`v9-rt-count ${n ? '' : 'empty'}`} role="img" aria-label={`Red Tape: ${n} of ${RED_TAPE.max} tokens`} title="Red Tape: after a roll, spend one to move one tile less or more">
    <RedTapeIcon /><b>{n}</b>
  </span>;
}

const tileName = (c: CompanyState, r: RaidState, tile: number) => {
  const t = dungeonOf(c, r.dungeon).tiles[tile];
  return !t ? '—' : t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : tileText(t.kind).name;
};
/** What one option does, in words and numbers: "Spikes · −12 HP each", or each corridor at a fork on the way. */
export function nudgePreview(c: CompanyState, r: RaidState, o: NudgeLanding): { where: string; effect: string } {
  if (o.landing !== null) return { where: tileName(c, r, o.landing), effect: landingQuote(c, r, o.landing) };
  const layout = layoutOf(dungeonOf(c, r.dungeon));
  const named = o.forks.map(f => `${branchLabel(layout, f.option).toLowerCase()}: ${f.landing === null ? 'another fork' : tileName(c, r, f.landing)}`); // v0.12: the shape's corridor names
  return { where: 'A fork', effect: named.join(' · ') };
}
const LABEL: Record<Nudge, string> = { [-1]: '−1', 0: 'Keep', 1: '+1' };

/** The paused roll: the die as rolled, then −1 / Keep / +1 chips with their landings. */
export function NudgeBar({ company, die, onChoose }: { company: CompanyState; die: number; onChoose: (n: Nudge) => void }) {
  const r = company.raid!;
  const options = nudgeLandings(company);
  const tokens = redTapeTokens(r);
  return <div className="v9-rt-bar" role="group" aria-label="Bend the roll with Red Tape">
    <header><span className="v9-rt-die" aria-hidden="true">{die}</span><span><b>You rolled a {die}</b><small><RedTapeIcon /> {tokens} Red Tape: spend one to move one tile less or more.</small></span></header>
    <div className="v9-rt-chips">
      {([-1, 0, 1] as const).map(n => {
        const o = options.find(x => x.nudge === n);
        if (!o) return <span key={n} className="v9-rt-chip off" aria-hidden="true"><b>{LABEL[n]}</b><small>{n < 0 ? 'Already a 1' : 'Already a 6'}</small></span>;
        const p = nudgePreview(company, r, o);
        return <button key={n} type="button" className={`v9-rt-chip ${n === 0 ? 'keep' : 'bend'}`} data-nudge={n} onClick={() => onChoose(n)}
          aria-label={`${n === 0 ? `Keep the ${die}` : `${LABEL[n]}: move ${o.steps}`}, lands on ${p.where}${p.effect ? `, ${p.effect}` : ''}`}>
          <b>{n === 0 ? `Keep ${die}` : `${LABEL[n]} → ${o.steps}`}</b>
          <span className="v9-rt-where">{p.where}</span>
          {p.effect && <small>{p.effect}</small>}
          {n !== 0 && <i className="v9-rt-cost"><RedTapeIcon /> 1</i>}
        </button>;
      })}
    </div>
  </div>;
}

/** Whether a log entry spent a Red Tape token (its move was bent), so the snip fx plays for it. */
export const spentRedTape = (entry: Landing | undefined): boolean => entry?.bent !== undefined;
/** The snip: `red_tape_snip` once over the board when a nudge is spent (nothing if the fx is not processed). */
export function RedTapeSnip() {
  return <div className="v9-rt-snip" aria-hidden="true"><FxSprite id={RED_TAPE_SNIP_FX} play="once" durationMs={600} /></div>;
}
