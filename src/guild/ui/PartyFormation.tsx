/**
 * M4 Guild: the party formation (DA-044: four adventurers, two rows). Tap an adventurer, then tap a place to put them
 * there (a filled place swaps); tap a placed adventurer to pick them up, and tap them again to send them back to the
 * bench. On a pointer device, drag an adventurer onto a place does the same. Every place and card is a real button,
 * named by what it holds, so the same works by keyboard and screen reader. Presentation only: `onChange(party)`.
 */
import { useState, type DragEvent } from 'react';
import { pickAppearance } from '../../v04/engine/appearances';
import { CharacterSprite } from '../../v04/ui/art05';
import { CLASS_NAME } from './stub';
import type { Adventurer, Party, Row, Slot } from './types';
import './guild.css';

type Held = { from: 'bench'; id: string } | { from: 'slot'; id: string; slot: Slot } | null;

export function PartyFormation({ roster, party, onChange }: { roster: Adventurer[]; party: Party; onChange: (p: Party) => void }) {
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
  const drop = (s: Slot) => (e: DragEvent) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id && by.has(id)) place(id, s); };
  const drag = (id: string) => (e: DragEvent) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; };
  const count = placed.size;

  return <section className="gd-formation" aria-label="Party formation" data-formation>
    <p className="gd-hint" data-formation-hint>{held ? `Tap a place for the ${CLASS_NAME[by.get(held.id)!.classId]}${held.from === 'slot' ? ', or tap them again to bench them' : ''}` : count < 4 ? `Tap an adventurer, then a place · ${count} of 4` : 'Party of four · tap one to move them'}</p>
    {(['front', 'back'] as Row[]).map(row => <div key={row} className={`gd-row is-${row}`} data-row={row}>
      <span className="gd-row-name">{row === 'front' ? 'Front row' : 'Back row'}</span>
      <div className="gd-places">{[0, 1].map(i => {
        const s: Slot = { row, i: i as 0 | 1 }, id = party[row][i as 0 | 1], a = id ? by.get(id) : undefined;
        const isHeld = held?.from === 'slot' && held.slot.row === row && held.slot.i === i;
        return <button key={i} type="button" className={`gd-place${a ? ' is-filled' : ''}${isHeld ? ' is-held' : ''}${held && !isHeld ? ' is-target' : ''}`} data-place={`${row}-${i}`}
          aria-pressed={isHeld} aria-label={`${row === 'front' ? 'Front' : 'Back'} row, place ${i + 1}: ${a ? `${CLASS_NAME[a.classId]}, level ${a.level}` : 'empty'}`}
          onClick={() => tapSlot(s)} onDragOver={e => e.preventDefault()} onDrop={drop(s)} draggable={!!a} onDragStart={a ? drag(a.id) : undefined}>
          {a ? <><Puppet a={a} /><span className="gd-place-name" aria-hidden="true">{CLASS_NAME[a.classId]} · Lv {a.level}</span></> : <span className="gd-place-empty" aria-hidden="true">+</span>}
        </button>;
      })}</div>
    </div>)}
    <div className="gd-bench" role="group" aria-label="Bench" data-bench>
      {bench.map(a => <button key={a.id} type="button" className={`gd-card${held?.id === a.id ? ' is-held' : ''}`} data-adventurer={a.id} aria-pressed={held?.id === a.id}
        draggable onDragStart={drag(a.id)} onClick={() => setHeld(held?.id === a.id ? null : { from: 'bench', id: a.id })}>
        <Puppet a={a} /><b>{CLASS_NAME[a.classId]}</b><small>{a.title} · Lv {a.level}</small>
      </button>)}
      {!bench.length && <p className="gd-bench-empty">Everyone is in the party.</p>}
    </div>
  </section>;
}

/** An adventurer's production puppet. */
export function Puppet({ a }: { a: Adventurer }) {
  return <span className="gd-puppet" aria-hidden="true"><CharacterSprite classId={a.classId} look={a.look ?? pickAppearance(a.classId, a.id)} /></span>;
}
