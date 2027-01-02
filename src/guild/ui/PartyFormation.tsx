/**
 * M4 Guild: the party formation (DA-044: four adventurers, two rows). Tap an adventurer, then tap a place to put them
 * there (a filled place swaps); tap a placed adventurer to pick them up, and tap them again to send them back to the
 * bench. On a pointer device, drag an adventurer onto a place does the same. Every place and card is a real button,
 * named by what it holds, so the same works by keyboard and screen reader. Presentation only: `onChange(party)`.
 */
import { useState, type DragEvent } from 'react';
import { pickAppearance } from '../../v04/engine/appearances';
import { CharacterSprite } from '../../v04/ui/art05';
import { CLASS_NAME, swapDelta } from './stub';
import { returnText } from './DispatchCard';
import type { Adventurer, Party, Row, Slot, Stats } from './types';
import './guild.css';

type Held = { from: 'bench'; id: string } | { from: 'slot'; id: string; slot: Slot } | null;

/** A hero who is elsewhere (L-18, one place per hero: H1's `busyOf`): what they are doing and when they are back. */
export interface Busy { what: string; backInMin?: number }
/** `busy`: id → why that hero can't join (greyed out, not selectable, says when they're back). */
export function PartyFormation({ roster, party, onChange, busy = {} }: { roster: Adventurer[]; party: Party; onChange: (p: Party) => void; busy?: Record<string, Busy | null | undefined> }) {
  const [held, setHeld] = useState<Held>(null);
  const by = new Map(roster.map(a => [a.id, a]));
  const placed = new Set([...party.front, ...party.back].filter(Boolean) as string[]);
  const bench = roster.filter(a => !placed.has(a.id));

  const place = (id: string, to: Slot) => {
    const next: Party = { front: [...party.front], back: [...party.back] };
    const there = next[to.row][to.i];
    const from = (['front', 'back'] as Row[]).flatMap(row => [0, 1].map(i => ({ row, i: i as 0 | 1 }))).find(s => next[s.row][s.i] === id);
    if (from) next[from.row][from.i] = there ?? null; // a swap when both were placed
    next[to.row][to.i] = id;
    onChange(next); setHeld(null);
  };
  const tapSlot = (s: Slot) => {
    const id = party[s.row][s.i];
    if (held) {
      if (held.from === 'slot' && held.slot.row === s.row && held.slot.i === s.i) { // tapped again: back to the bench
        const next: Party = { front: [...party.front], back: [...party.back] }; next[s.row][s.i] = null; onChange(next); setHeld(null); return;
      }
      place(held.id, s); return;
    }
    if (id) setHeld({ from: 'slot', id, slot: s });
  };
  const drop = (s: Slot) => (e: DragEvent) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id && by.has(id) && !busy[id]) place(id, s); };
  const drag = (id: string) => (e: DragEvent) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; };
  const count = placed.size;

  return <section className="gd-formation" aria-label="Party formation" data-formation>
    <p className="gd-hint" data-formation-hint>{held ? `Tap a place for the ${CLASS_NAME[by.get(held.id)!.classId]}${held.from === 'slot' ? ', or tap them again to bench them' : ''}` : count < 4 ? `Tap an adventurer, then a place · ${count} of 4` : 'Party of four · tap one to move them'}</p>
    {(['front', 'back'] as Row[]).map(row => <div key={row} className={`gd-row is-${row}`} data-row={row}>
      <span className="gd-row-name">{row === 'front' ? 'Front row' : 'Back row'}</span>
      <div className="gd-places">{[0, 1].map(i => {
        const s: Slot = { row, i: i as 0 | 1 }, id = party[row][i as 0 | 1], a = id ? by.get(id) : undefined;
        const isHeld = held?.from === 'slot' && held.slot.row === row && held.slot.i === i;
        const away = a ? busy[a.id] : null; // placed, but elsewhere (K1: a new Guild's Knight on an Expedition looked free)
        const delta = held && !isHeld ? deltaText(swapDelta(party, roster, held.id, s)) : null; // compare on swap
        return <button key={i} type="button" className={`gd-place${a ? ' is-filled' : ''}${away ? ' is-busy' : ''}${isHeld ? ' is-held' : ''}${held && !isHeld ? ' is-target' : ''}`} data-place={`${row}-${i}`}
          aria-pressed={isHeld} data-busy={away ? true : undefined} aria-label={`${a ? `${CLASS_NAME[a.classId]} · Lv ${a.level}${away ? ` ${busyText(away)}` : ''}, ${row} row, place ${i + 1}` : `${row === 'front' ? 'Front' : 'Back'} row, place ${i + 1}, empty`}${delta ? `. Placing here: ${delta.words}` : ''}`} /* K1 (axe label-content-name-mismatch): the name starts with the visible text */
          onClick={() => tapSlot(s)} onDragOver={e => e.preventDefault()} onDrop={drop(s)} draggable={!!a} onDragStart={a ? drag(a.id) : undefined}>
          {delta && <span className="gd-delta" aria-hidden="true" data-delta>{delta.parts.length ? delta.parts.map(d => <span key={d.k} className={d.v > 0 ? 'is-up' : 'is-down'}>{d.v > 0 ? '+' : '−'}{Math.abs(d.v)} {d.k}</span>) : <span>Swap places</span>}</span>}
          {a ? <><Puppet a={a} /><span className="gd-place-name" aria-hidden="true">{CLASS_NAME[a.classId]} · Lv {a.level}{away && <>{' '}<small className="gd-place-away">{busyText(away)}</small></>}</span></> : <span className="gd-place-empty" aria-hidden="true">+</span>}
        </button>;
      })}</div>
    </div>)}
    <div className="gd-bench" role="group" aria-label="Bench" data-bench>
      {bench.map(a => { const away = busy[a.id];
        if (away) return <div key={a.id} className="gd-card is-busy" data-adventurer={a.id} data-busy role="group" aria-label={`${CLASS_NAME[a.classId]} · Lv ${a.level}: ${busyText(away)}`}>
          <Puppet a={a} /><b>{CLASS_NAME[a.classId]}</b><small>{busyText(away)}</small>
        </div>;
        return <button key={a.id} type="button" className={`gd-card${held?.id === a.id ? ' is-held' : ''}`} data-adventurer={a.id} aria-pressed={held?.id === a.id}
          draggable onDragStart={drag(a.id)} onClick={() => setHeld(held?.id === a.id ? null : { from: 'bench', id: a.id })}>
          <Puppet a={a} /><b>{CLASS_NAME[a.classId]}</b><small>{a.title} · Lv {a.level}</small>
        </button>; })}
      {!bench.length && <p className="gd-bench-empty">Everyone is in the party.</p>}
    </div>
  </section>;
}

/** A busy hero's line: "On an Expedition · back in 12 min". */
export const busyText = (b: Busy) => `${b.what}${b.backInMin !== undefined ? ` · back in ${returnText(b.backInMin)}` : ''}`;

/** A swap's stat deltas, the changed ones only, as chips and as words. */
export function deltaText(d: Stats): { parts: { k: string; v: number }[]; words: string } {
  const parts = (['hp', 'atk', 'mag', 'def'] as const).filter(k => d[k] !== 0).map(k => ({ k: k.toUpperCase(), v: d[k] }));
  return { parts, words: parts.length ? parts.map(p => `${p.v > 0 ? 'plus' : 'minus'} ${Math.abs(p.v)} ${p.k}`).join(', ') : 'a swap of places, no change in stats' };
}

/** An adventurer's production puppet. */
export function Puppet({ a }: { a: Adventurer }) {
  return <span className="gd-puppet" aria-hidden="true"><CharacterSprite classId={a.classId} look={a.look ?? pickAppearance(a.classId, a.id)} /></span>;
}
