/**
 * M4 Guild: the dispatch card at the quest board (DESIGN §7.3–7.6). The destination (a regional route or the endless
 * descent, on its production board kit), its floors and likely drops, the party going, their odds and risk, when they
 * will be back, and the repeat policy as tappable chips. Sending takes the departure snapshot (DA-046, the engine's).
 * Presentation only: `onDispatch()`, `onRepeat(policy)`.
 */
import { boardKitArt } from '../../v04/ui/board/kitArt';
import { KIT_ROLE } from '../../shift/ui/road/layout';
import { Puppet } from './PartyFormation';
import { CLASS_NAME, partyIds } from './stub';
import type { Adventurer, Destination, Odds, Party, RepeatPolicy } from './types';
import './guild.css';

const REPEAT: Record<RepeatPolicy, string> = { once: 'One sortie', until_target: 'Repeat until target', retreat_on_knockout: 'Retreat after a knockout', push: 'Push until defeat' };
const RISK: Record<Odds['risk'], string> = { low: 'Low risk', medium: 'Medium risk', high: 'High risk' };

/** What a destination is called: the engine's name, else what it is (no invented canon). */
export const destinationLabel = (d: Destination) => d.name ?? (d.kind === 'endless' ? 'Endless descent' : `Regional route · ${KIT_ROLE[d.kit] ?? d.kit}`);
/** A return time in words. */
export const returnText = (raw: number) => { const min = Math.max(1, Math.round(raw)); return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`; };
/** A drop as shown: the engine's display name when it has one, else its id in words ('spore_cap' → 'Spore cap'). */
export const dropText = (d: string) => (/^[a-z0-9_]+$/.test(d) ? d.charAt(0).toUpperCase() + d.slice(1).replace(/_/g, ' ') : d);

/** `busy`: the same record PartyFormation takes; a party with someone elsewhere can't be sent (L-18). */
export function DispatchCard({ destination: d, party, roster, odds, repeat, onRepeat, onDispatch, busy = {} }: {
  destination: Destination; party: Party; roster: Adventurer[]; odds: Odds; repeat: RepeatPolicy; onRepeat: (p: RepeatPolicy) => void; onDispatch: () => void; busy?: Record<string, { what: string } | null | undefined>;
}) {
  const art = boardKitArt(d.kit), by = new Map(roster.map(a => [a.id, a])), ids = partyIds(party), awayId = ids.find(id => busy[id]), ready = ids.length === 4 && !awayId;
  return <article className={`gd-dispatch is-${d.kind}`} aria-label={`Dispatch: ${destinationLabel(d)}`} data-dispatch={d.id}
    style={{ ['--gd-sky' as string]: art?.sky.lo ?? '#17111d', ...(art?.floor ? { ['--gd-floor' as string]: `url("${art.floor}")` } : {}) }}>
    <header className="gd-dest">
      {art?.landmark && <img className="gd-dest-art" src={art.landmark} alt="" draggable={false} />}
      <div><small>{d.kind === 'endless' ? 'The central dungeon' : 'On the map'}</small><h3>{destinationLabel(d)}</h3><span>Floors {d.floors[0]}–{d.floors[1]} · boss on {d.floors[1]}</span></div>
    </header>
    <ul className="gd-drops" aria-label="Likely drops">{d.drops.map(x => <li key={x}>{dropText(x)}</li>)}</ul>
    <div className="gd-going" role="group" aria-label={`Party: ${ids.length} of 4`}>{ids.map(id => <Puppet key={id} a={by.get(id)!} />)}{Array.from({ length: 4 - ids.length }, (_, i) => <span key={i} className="gd-going-empty" aria-hidden="true" />)}</div>
    <div className={`gd-odds is-${odds.risk}`} data-odds={odds.clearPct} data-reach={odds.reach ? `${odds.reach.floor}/${odds.reach.of}` : undefined}>
      {/* Q3 (Guild pass): how far they likely get leads; the clear chance is second (a first sortie isn't "0%, hopeless"). */}
      <span className="gd-odds-bar" aria-hidden="true"><i style={{ width: `${odds.reach ? Math.round((odds.reach.floor / Math.max(1, odds.reach.of)) * 100) : odds.clearPct}%` }} /></span>
      {odds.reach ? <p><b>{odds.reach.floor >= odds.reach.of ? `Likely clears all ${odds.reach.of} floors` : `Likely reaches floor ${odds.reach.floor} of ${odds.reach.of}`}</b><br /><small>{odds.clearPct}% to clear · {RISK[odds.risk]}</small></p>
        : <p><b>{odds.clearPct}% to clear</b> · {RISK[odds.risk]}</p>}
    </div>
    <p className="gd-return" data-return={odds.returnMin}>Back in <b>{returnText(odds.returnMin)}</b></p>
    <div className="gd-chips" role="radiogroup" aria-label="Repeat">
      {(Object.keys(REPEAT) as RepeatPolicy[]).map(p => <button key={p} type="button" role="radio" aria-checked={repeat === p} className={`gd-chip${repeat === p ? ' is-on' : ''}`} data-repeat={p} onClick={() => onRepeat(p)}>{REPEAT[p]}</button>)}
    </div>
    <button type="button" className="gd-send" data-send disabled={!ready} onClick={onDispatch}>{ready ? 'Send the party' : awayId ? `${CLASS_NAME[by.get(awayId)!.classId]} is away · swap them out` : `Needs ${4 - ids.length} more`}</button>
  </article>;
}
