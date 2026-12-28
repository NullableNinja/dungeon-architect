/**
 * Staffing drag-and-drop (Package A prototype 04, docs/proposals/pkg-A §04; change 20261225-claude-staffdrag-001): the
 * "Arrange posts" board, opened from the Staffing plan. One dungeon at a time: its posts (the Dungeon Heart, the mid- and
 * mini-boss rooms, then the minion rooms along the route), each with its guards, its desks and its PWR, and the break
 * room in the thumb zone.
 *
 * - Drag a monster from the break room onto a post: an open desk posts it; a full post swaps it with its weakest guard,
 *   who goes to the break room. Drag a guard onto another post to move it (or swap with that post's weakest guard, who
 *   takes its old desk), or onto the break room to bench it.
 * - Tap-tap does the same (tap a monster, then a lit post or the break room; tap it again or Escape to put it down), and
 *   so does the keyboard (Enter or Space on each).
 * - While carrying, every post is lit with its fit badge: the post's PWR change and its desks before and after, the
 *   guard a swap sends away, or why it is refused. Changes apply at once (the act pipeline banks supervised income as
 *   every station change does); Undo puts the last one back.
 *
 * It reuses the Remodel drag layer (./dragLayer.ts). Every rule is the engine's (./staffDrop.ts: station, unstation,
 * capacity, the fight lock; PWR is the Crew economy's monsterPower), and "Fill empty desks" is their staffAll.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { capacity, dungeonOf, postKey, postsOf, station, tempsAt, type Post } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { idleMonsters, monsterPower, staffAll } from '../../engine/staffing';
import type { MonsterInstance } from '../../engine/types';
import { MonsterSprite } from '../art05';
import type { Act } from '../act';
import { announce } from '../a11y/announce';
import { useBack } from '../nav';
import { DragLayer } from './dragLayer';
import { applyStaff, guardsAt, monsterName, postName, postPower, samePost, staffLines, staffSays, staffTone, staffVerdict, undoStaff, type StaffAt, type StaffUndoPost, type StaffCarry, type StaffVerdict } from './staffDrop';
import '../system/staffboard.css';

const say = (text: string) => announce(text, { kind: 'toast' });
const Portrait = ({ m }: { m: Pick<MonsterInstance, 'look' | 'type'> }) => <span className="v5-portrait tiny" aria-hidden="true"><MonsterSprite look={m.look} type={m.type} /></span>;
type Undo = { n: number; label: string; posts: StaffUndoPost[] };

export function StaffingBoard({ company, act, initialN }: { company: CompanyState; act: Act; initialN?: number }) {
  const frontier = company.dungeons.at(-1)!;
  const [n, setN] = useState(() => (initialN !== undefined && company.dungeons.some(d => d.n === initialN) ? initialN : frontier.n));
  const d = dungeonOf(company, company.dungeons.some(x => x.n === n) ? n : frontier.n);
  const posts = useMemo(() => postsOf(d), [d]);
  const power = useMemo(() => new Map(company.monsters.map(m => [m.uid, monsterPower(company, m)])), [company]);
  const idle = useMemo(() => idleMonsters(company).sort((a, b) => (power.get(b.uid) ?? 0) - (power.get(a.uid) ?? 0) || a.uid.localeCompare(b.uid)), [company, power]);
  const byUid = useMemo(() => new Map(company.monsters.map(m => [m.uid, m])), [company]);
  const [carry, setCarry] = useState<StaffCarry | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [mounted, setMounted] = useState(false); // the ghost is portalled to <body> on the client only
  useEffect(() => setMounted(true), []);
  const fighting = company.raid?.dungeon === d.n && company.raid.stage === 'battle';
  const verdicts = useMemo(() => {
    if (!carry) return null;
    const out = new Map<string, StaffVerdict>(posts.map(p => [postKey(p), staffVerdict(company, d.n, carry, p)]));
    out.set('bench', staffVerdict(company, d.n, carry, 'bench'));
    return out;
  }, [carry, company, d.n, posts]);
  const thereName = (key: string) => { if (key === 'bench') return 'the break room'; const p = posts.find(x => postKey(x) === key); return p ? postName(d, p) : 'there'; };
  const atOf = (key: string): StaffAt | null => (key === 'bench' ? 'bench' : posts.find(x => postKey(x) === key) ?? null);

  function putDown(quiet = false) { if (carry && !quiet) say(`Put down ${carry.name}.`); setCarry(null); setHover(null); }
  useBack(!!carry, () => putDown());
  // A change of dungeon, or the company changing under a carried monster that left, puts it down.
  useEffect(() => { setCarry(null); setHover(null); }, [d.n]);
  function pickUp(next: StaffCarry) {
    setCarry(next); setHover(null);
    say(`Picked up ${next.name}.${next.via === 'tap' ? ' Tap a lit post, or tap them again to put them down.' : ''}${next.from ? ' Drop on a post to move or swap, or on the break room to bench them.' : ' Drop on a post: an open desk posts them, a full post swaps with its weakest guard.'}`);
  }
  function drop(key: string | null, by: StaffCarry) {
    if (!key) { putDown(); return; }
    const at = atOf(key), v = at ? staffVerdict(company, d.n, by, at) : null;
    if (!at || !v) { putDown(); return; }
    if (v.action === 'same') { putDown(); return; }
    if (!v.ok) { say(`${v.reason ?? 'Not allowed here.'} Nothing changed.`); putDown(true); return; }
    // What Undo puts back: the target post first, then the post the monster came from.
    const touched = [...(at === 'bench' ? [] : [at]), ...(by.from && !samePost(by.from, at === 'bench' ? null : at) ? [by.from] : [])];
    const prev = touched.map(post => ({ post, uids: guardsAt(d, post), temps: tempsAt(d, post, company) })); // v1.0: Undo recalls a temp the drop sent home
    const { title, line } = staffLines(v, by.name, thereName(key));
    act(c => applyStaff(c, d.n, v, by), 'tap');
    setUndo({ n: d.n, label: `${by.name} → ${thereName(key)}`, posts: prev });
    say(`${title}. ${line}.`);
    setCarry(null); setHover(null);
  }
  const undoLast = () => {
    if (!undo) return;
    const u = undo;
    act(c => undoStaff(c, u.n, u.posts), 'tap');
    setUndo(null); setCarry(null); say(`Undone: ${u.label}.`);
  };

  // ---- the drag layer (the Remodel editor's, framework-free)
  const rootRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const live = useRef({ company, d, fighting, drop });
  live.current = { company, d, fighting, drop };
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const layer = new DragLayer<StaffCarry, string>({
      root,
      source: el => {
        const { company: c, d: dn, fighting: off } = live.current;
        if (off) return null;
        const guard = el.closest<HTMLElement>('[data-guard]');
        if (guard && root.contains(guard)) {
          const uid = guard.dataset.guard!, key = guard.dataset.from!;
          const from = postsOf(dn).find(p => postKey(p) === key) ?? null;
          return { payload: { uid, from, name: monsterName(c, uid), via: 'drag' }, el: guard };
        }
        const item = el.closest<HTMLElement>('[data-idle]');
        if (item && root.contains(item)) return { payload: { uid: item.dataset.idle!, from: null, name: monsterName(c, item.dataset.idle!), via: 'drag' }, el: item, flickUp: true };
        return null;
      },
      targets: p => [
        ...[...root.querySelectorAll<HTMLElement>('[data-post]')].map(el => ({ el, data: el.dataset.post! })),
        ...(p.from && trayRef.current ? [{ el: trayRef.current, data: 'bench' }] : []),
      ],
      ghost: () => ghostRef.current,
      // v1.0 S3: in a drawer the sheet's body scrolls; inline on the Monster Mixer page, the nearest scrolling ancestor does
      scroller: () => root.closest<HTMLElement>('.ds-ov-body') ?? scrollParent(root),
      onLift: p => pickUp(p),
      onHover: hit => setHover(hit ? hit.data : null),
      onDrop: (hit, p) => live.current.drop(hit ? hit.data : null, p),
      onCancel: p => { say(`Put down ${p.name}.`); setCarry(null); setHover(null); },
      onEnd: () => setHover(null),
    });
    return () => layer.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // The place under the finger says its fit.
  useEffect(() => { if (carry && hover && verdicts?.get(hover)) say(staffSays(verdicts.get(hover)!, carry.name, thereName(hover))); }, [hover]); // eslint-disable-line react-hooks/exhaustive-deps

  /** A tap (or Enter/Space) on a monster: the tap-tap path. */
  const tapMonster = (uid: string, from: Post | null) => {
    if (fighting) { say('Stations are locked during a fight. Change them after the battle.'); return; }
    if (carry?.uid === uid) { putDown(); return; }
    pickUp({ uid, from, name: monsterName(company, uid), via: 'tap' });
  };
  const fillable = idle.length > 0 && !fighting && posts.some(p => guardsAt(d, p).length < capacity(d, p, company));
  const fill = () => {
    const plan = staffAll(company, { only: d.n });
    act(c => staffAll(c, { only: d.n }).company, 'tap');
    setUndo(null);
    say(`Posted ${plan.moves.length} monster${plan.moves.length === 1 ? '' : 's'} at the empty desks.`);
  };
  const at = company.dungeons.findIndex(x => x.n === d.n);
  const name = dungeonName(d.n, themeText(d.theme).name);
  const carried = carry ? byUid.get(carry.uid) : undefined;
  const hovered = carry && hover ? verdicts?.get(hover) : null;
  const bench = carry?.from ? verdicts?.get('bench') : null;

  return <div className={`sb-board${carry ? ' sb-carrying' : ''}`} ref={rootRef} data-staffing-board={d.n}>
    <div className="sb-nav">
      <button type="button" aria-label="Previous dungeon" disabled={at <= 0} onClick={() => setN(company.dungeons[at - 1]!.n)}>‹</button>
      <div><b>{name}</b><small>Dungeon {d.n}{d.n === frontier.n ? ' · frontier' : ''}{fighting ? ' · fight on: posts locked' : ''}</small></div>
      <button type="button" aria-label="Next dungeon" disabled={at >= company.dungeons.length - 1} onClick={() => setN(company.dungeons[at + 1]!.n)}>›</button>
    </div>
    <p className="sb-hint">{carry ? `Carrying ${carry.name}: ${carry.via === 'tap' ? 'tap' : 'drop on'} a lit post${carry.from ? ', or the break room to bench them' : ''}.` : 'Drag a monster onto a post, or tap a monster and then a post. A full post swaps with its weakest guard.'}</p>
    <div className="sb-actions">
      <button type="button" className="v4-secondary" data-staff-fill disabled={!fillable} onClick={fill}>Fill empty desks</button>
      <button type="button" className="v4-secondary" data-staff-undo disabled={!undo} onClick={undoLast}>Undo{undo ? <small> {undo.label}</small> : null}</button>
    </div>
    <section className="sb-posts" aria-label={`Posts in ${name}`}>
      {posts.map(post => {
        const key = postKey(post), here = guardsAt(d, post), cap = capacity(d, post, company), temps = tempsAt(d, post, company);
        const fill = here.length + temps, pwr = postPower(company, here), label = postName(d, post);
        const v = verdicts?.get(key);
        const tone = v ? (v.action === 'same' ? 'same' : staffTone(v)) : '';
        const lines = v && carry ? staffLines(v, carry.name, label) : null;
        return <div key={key} className={`sb-post${post.kind === 'boss' ? ' sb-boss' : ''}`} data-post={key} role="group" aria-label={`${label}: ${fill} of ${cap} desks filled, PWR ${abbreviate(pwr)}`}>
          <div className="sb-post-head"><b>{label}</b><span className="sb-desks" data-open={fill < cap || undefined} aria-hidden="true">{fill}/{cap}</span></div>
          <span className="sb-pwr" aria-hidden="true">PWR {abbreviate(pwr)}</span>
          <div className="sb-guards">
            {here.map(uid => { const m = byUid.get(uid); if (!m) return null; const on = carry?.uid === uid;
              return <button key={uid} type="button" className="sb-guard" data-guard={uid} data-from={key} aria-pressed={on}
                onClick={() => tapMonster(uid, post)}>
                <Portrait m={m} /><span><b>{monsterName(company, uid)}</b>{' '}<small>PWR {abbreviate(power.get(uid) ?? 0)}</small><span className="a11y-sr">{on ? ', put down' : `, pick up from ${label}`}</span></span></button>; })}
            {Array.from({ length: temps }, (_, k) => <span key={`t${k}`} className="sb-desk"><i aria-hidden="true" /><span>Temp</span></span>)}
            {Array.from({ length: Math.max(0, cap - fill) }, (_, k) => <span key={`e${k}`} className="sb-desk sb-empty"><i aria-hidden="true" /><span>Empty desk</span></span>)}
          </div>
          {v && carry && lines && <button type="button" className={`sb-drop sb-${tone}${hover === key ? ' sb-hot' : ''}`} data-drop={key} data-tone={tone}
            onFocus={() => setHover(key)} onBlur={() => setHover(h => (h === key ? null : h))}
            onClick={() => drop(key, carry)}>
            <span className="a11y-sr">{v.action === 'same' ? `${label}: put ${carry.name} back. ` : v.ok ? `Drop ${carry.name} on ${label}: ` : `${label}: not here. `}</span>
            <span className="sb-chip">{lines.chip}</span>{' '}<b>{lines.title}</b>{' '}<span>{v.ok ? lines.line : label}</span></button>}
        </div>;
      })}
    </section>
    <section className="sb-tray" ref={trayRef} data-break-room aria-label="Break room">
      {carry?.from && bench
        ? <button type="button" className={`sb-bench${hover === 'bench' ? ' sb-hot' : ''}`} data-drop="bench" onFocus={() => setHover('bench')} onClick={() => drop('bench', carry)}>
            <b>Drop here to bench {carry.name}</b>{' '}<span>{bench.ok ? `They leave ${postName(d, carry.from)} for the break room.` : bench.reason}</span></button>
        : <>
            <p>Break room · {idle.length} idle{idle.length ? ' · strongest first' : ': hire at the Monster Mixer, or bench a guard here'}</p>
            {idle.length > 0 && <div className="sb-tray-row">{idle.map(m => { const on = carry?.uid === m.uid;
              return <button key={m.uid} type="button" className="sb-idle" data-idle={m.uid} aria-pressed={on} onClick={() => tapMonster(m.uid, null)}>
                <Portrait m={m} /><span><b>{monsterName(company, m.uid)}</b>{' '}<small>PWR {abbreviate(power.get(m.uid) ?? 0)}</small><span className="a11y-sr">{on ? ', put down' : ', pick up from the break room'}</span></span></button>; })}</div>}
          </>}
    </section>
    {mounted && createPortal(<div ref={ghostRef} className={`sb-ghost${carry?.via === 'drag' ? ' on' : ''}${hovered && !hovered.ok ? ' sb-bad' : ''}`} aria-hidden="true">
      {carry?.via === 'drag' && carried && <><Portrait m={carried} /><small>{hovered && hover ? staffLines(hovered, carry.name, thereName(hover)).chip : carry.from ? 'move' : 'post'}</small></>}
    </div>, document.body)}
  </div>;
}

/** The nearest ancestor that scrolls vertically (the room's page when the board is inline). */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
  return null;
}
