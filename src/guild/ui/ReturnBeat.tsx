/**
 * M4 Guild: the return beat (DESIGN §7.7). A party back from a sortie arrives as a paper card: "Party back", how many
 * floors they cleared and in how long, why they stopped, what they brought (loot, Gold, XP, level-ups), and one useful
 * observation from the fights. The lines land one after another (none with reduced motion). Presentation only:
 * `onAgain()` sends them again with the same plan, `onDone()` closes.
 */
import { CLASS_NAME } from './stub';
import { destinationLabel, returnText } from './DispatchCard';
import type { Adventurer, Destination, GuildReturn } from './types';
import './guild.css';

const STOP: Record<GuildReturn['stop'], string> = {
  done: 'Route finished', target: 'Target reached', knockout: 'Came back after a knockout', wipe: 'Wiped out · brought back by the Guild', two_wipes: 'Stopped after two wipes on the same floor', recalled: 'Recalled',
};

export function ReturnBeat({ report: r, destination, roster, onAgain, onDone }: { report: GuildReturn; destination?: Destination; roster: Adventurer[]; onAgain?: () => void; onDone: () => void }) {
  const by = new Map(roster.map(a => [a.id, a]));
  // Nothing earned (K1's new-player walk: a 0-floor recall got "BACK!" and "+0 Gold +0 XP"): the quiet variant.
  const empty = !r.gold && !r.xp && !r.loot.length && !r.levelUps.length && !r.floorsCleared;
  return <article className={`gd-return-beat${empty ? ' is-quiet' : ''}`} aria-label="Party back" data-return-beat data-quiet={empty || undefined}>
    {!empty && <b className="gd-stamp" aria-hidden="true">Back!</b>}
    <h3>{empty ? 'Back home · nothing found this time' : `Party back: ${r.floorsCleared} floor${r.floorsCleared === 1 ? '' : 's'} cleared${r.loot.length ? ', +loot' : ''}`}</h3>
    <p className="gd-rb-line" style={{ ['--gd-i' as string]: 0 }}>{destination ? destinationLabel(destination) : r.destination} · away {returnText(r.timeAwayMin)}{r.deepest ? ` · deepest floor ${r.deepest}` : ''}</p>
    <p className={`gd-rb-line gd-rb-stop is-${r.stop}`} style={{ ['--gd-i' as string]: 1 }} data-stop={r.stop}>{r.stop === 'recalled' ? (r.floorsCleared ? `Recalled after ${r.floorsCleared} floor${r.floorsCleared === 1 ? '' : 's'}` : 'Called home before the first floor') : STOP[r.stop]}</p>
    {!empty && <ul className="gd-drops gd-rb-line" style={{ ['--gd-i' as string]: 2 }} aria-label="Brought back">
      <li>+{r.gold} Gold</li><li>+{r.xp} XP</li>{r.loot.map(l => <li key={l.id} data-loot={l.id}>{l.name} ×{l.count}</li>)}
    </ul>}
    {r.levelUps.length > 0 && <p className="gd-rb-line" style={{ ['--gd-i' as string]: 3 }} data-level-ups>{r.levelUps.map(u => { const a = by.get(u.id); return `${a ? CLASS_NAME[a.classId] : u.id} reached level ${u.to}`; }).join(' · ')}</p>}
    {r.note && <p className="gd-rb-line gd-rb-note" style={{ ['--gd-i' as string]: 4 }} data-note>{r.note}</p>}
    <div className="gd-rb-actions">
      {onAgain && <button type="button" className="gd-send" data-again onClick={onAgain}>Send them again</button>}
      <button type="button" className="gd-chip" data-done onClick={onDone}>Done</button>
    </div>
  </article>;
}
