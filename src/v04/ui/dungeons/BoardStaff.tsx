/**
 * Staffing on the Dungeons board (Package A prototypes 03 and 04, change 20261225-claude-dungeons-first-001).
 *
 * The board is the staffing surface: every post shows its guards' faces; the break room tray (opened from the board's
 * "Break room" pill) holds the idle monsters, strongest first. Drag one onto a post, or tap it and then a post. Long-press
 * (or mouse-drag) a post in staffing mode to lift its weakest guard: drop it on another post to move or swap, or on the
 * tray to bench it. While carrying, every post shows its fit (the PWR change, or why it is refused).
 *
 * Nothing here makes a rule: drops are the "Arrange posts" board's verdicts (../drag/staffDrop.ts: the engine's
 * `station` / `unstation`, test-applied first), its drag layer (../drag/dragLayer.ts) is reused as is, PWR is the Crew
 * economy's `monsterPower`, Best team is `unstation` + the Crew team's `staffAll({ only })`, and Upgrade posts' ×1 / ×10
 * / Max use the bulk kit (../bulk/BulkControl.tsx) over ../../engine/boardStaff.ts.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { capacity, dungeonOf, postKey, postsOf, tempsAt, type DungeonState, type Post } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { idleMonsters } from '../../engine/staffing';
import { planBestTeam, planUpgradePosts, powerTable, restorePosts, STEP_CAP, type PostSnapshot, type UpgradePostsPlan } from '../../engine/boardStaff';
import type { BulkSize } from '../../engine/bulk';
import type { BossGate, MonsterInstance } from '../../engine/types';
import { MonsterSprite } from '../art05';
import type { Act } from '../act';
import { announce } from '../a11y/announce';
import { useBack } from '../nav';
import { Drawer } from '../paper';
import { BulkControl } from '../bulk/BulkControl';
import { DragLayer } from '../drag/dragLayer';
import { applyStaff, undoStaff, guardsAt, monsterName, postName, staffLines, staffSays, staffTone, staffVerdict, type StaffCarry, type StaffVerdict } from '../drag/staffDrop';
import '../system/staffboard.css';
import '../system/dungeonsfirst.css';

const say = (text: string) => announce(text, { kind: 'toast' });
const Face = ({ m, className = '' }: { m: Pick<MonsterInstance, 'look' | 'type'>; className?: string }) =>
  <span className={`v5-portrait tiny ${className}`} aria-hidden="true"><MonsterSprite look={m.look} type={m.type} /></span>;
const signed = (k: number) => (k > 0 ? `+${abbreviate(k)}` : k < 0 ? `−${abbreviate(-k)}` : '±0');
const postFromKey = (key: string): Post | null => {
  const [kind, id] = key.split(':');
  if (kind === 'boss' && (id === 'final' || id === 'mid' || id === 'mini')) return { kind: 'boss', gate: id as BossGate };
  if (kind === 'room' && id !== undefined && /^\d+$/.test(id)) return { kind: 'room', tile: Number(id) };
  return null;
};
/** A drop's Undo carries the posts' temps (the Arrange posts `undoStaff` recalls them); a plan's Undo restores guards. */
type Undo = { label: string; snap: PostSnapshot[]; drop?: { n: number; posts: { post: Post; uids: string[]; temps: number }[] }; after?: string };
/** REX29-01: every post on every dungeon, to tell whether the posts changed after an Undo was offered. */
const postsSig = (c: CompanyState) => JSON.stringify(c.dungeons.map(x => [x.n, x.bosses, x.rooms]));
export const UPGRADE_SIZES: readonly BulkSize[] = ['1', '10', 'max'];

export interface BoardStaff {
  /** Staffing mode: the tray is up and posts lift by drag. */
  open: boolean;
  /** The element the drag layer listens in (the whole Dungeons screen: tray and board). */
  rootRef: React.RefObject<HTMLDivElement | null>;
  carry: StaffCarry | null;
  idle: MonsterInstance[];
  openDesks: number;
  /** For BoardStage: faces and fit badges inside each post, the post's name while carrying, and the pan hold. */
  board: { postDecor: (key: string) => ReactNode; postNote: (key: string) => string | null; holdPan: () => boolean };
  /** Wrap the board's own taps: while carrying, a tap on a post drops there. */
  onTile: (fallback?: (t: { tile: number }) => void) => ((t: { tile: number }) => void) | undefined;
  onBossRoom: (fallback?: (g: BossGate) => void) => ((g: BossGate) => void) | undefined;
  tray: ReactNode;
  /** The ghost and the Upgrade posts sheet (rendered once, anywhere). */
  layers: ReactNode;
  undo: Undo | null;
  undoLast: () => void;
}

/** The staffing layer of the Dungeons board for dungeon `d`. */
export function useBoardStaff({ company, act, d, open }: { company: CompanyState; act: Act; d: DungeonState; open: boolean }): BoardStaff {
  const power = useMemo(() => powerTable(company), [company]);
  const idle = useMemo(() => idleMonsters(company).sort((a, b) => (power.get(b.uid) ?? 0) - (power.get(a.uid) ?? 0) || a.uid.localeCompare(b.uid)), [company, power]);
  const byUid = useMemo(() => new Map(company.monsters.map(m => [m.uid, m])), [company]);
  const posts = useMemo(() => postsOf(d), [d]);
  const fighting = company.raid?.dungeon === d.n && company.raid.stage === 'battle';
  const openDesks = useMemo(() => posts.reduce((t, p) => t + Math.max(0, capacity(d, p, company) - guardsAt(d, p).length - tempsAt(d, p, company)), 0), [posts, d, company]);
  const [carry, setCarry] = useState<StaffCarry | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // A new dungeon on screen, or leaving staffing mode, puts the carried monster down (Undo stays for this dungeon only).
  useEffect(() => { setCarry(null); setHover(null); setUndo(null); }, [d.n]);
  // REX29-01: Undo remembers the posts its own change left; once they change by another path (a goal's Post all, Crew),
  // it would undo that change too, so it goes away.
  useEffect(() => { if (!undo) return; const sig = postsSig(company); if (undo.after === undefined) setUndo({ ...undo, after: sig }); else if (sig !== undo.after) setUndo(null); }, [company, undo]);
  useEffect(() => { if (!open) { setCarry(null); setHover(null); } }, [open]);
  const verdicts = useMemo(() => {
    if (!carry) return null;
    const out = new Map<string, StaffVerdict>(posts.map(p => [postKey(p), staffVerdict(company, d.n, carry, p)]));
    out.set('bench', staffVerdict(company, d.n, carry, 'bench'));
    return out;
  }, [carry, company, d.n, posts]);
  const thereName = (key: string) => { if (key === 'bench') return 'the break room'; const p = postFromKey(key); return p ? postName(d, p) : 'there'; };

  function putDown(quiet = false) { if (carry && !quiet) say(`Put down ${carry.name}.`); setCarry(null); setHover(null); }
  useBack(!!carry, () => putDown());
  function pickUp(next: StaffCarry) {
    setCarry(next); setHover(null);
    say(`Picked up ${next.name}.${next.via === 'tap' ? ' Tap a post on the board, or tap them again to put them down.' : ''}${next.from ? ' Drop on a post to move or swap, or on the break room to bench them.' : ' An open desk posts them; a full post swaps with its weakest guard.'}`);
  }
  function drop(key: string | null, by: StaffCarry) {
    const at = key === 'bench' ? 'bench' as const : key ? postFromKey(key) : null;
    const v = at ? staffVerdict(company, d.n, by, at) : null;
    if (!at || !v || v.action === 'same') { putDown(); return; }
    if (!v.ok) { say(`${v.reason ?? 'Not allowed here.'} Nothing changed.`); putDown(true); return; }
    const touched = [...(at === 'bench' ? [] : [at]), ...(by.from && (at === 'bench' || postKey(by.from) !== postKey(at)) ? [by.from] : [])];
    const snap = touched.map(post => ({ n: d.n, post, uids: guardsAt(d, post) }));
    const posts = touched.map(post => ({ post, uids: guardsAt(d, post), temps: tempsAt(d, post, company) }));
    const { title, line } = staffLines(v, by.name, thereName(key!));
    act(c => applyStaff(c, d.n, v, by), 'tap');
    setUndo({ label: `${by.name} → ${thereName(key!)}`, snap, drop: { n: d.n, posts } });
    say(`${title}. ${line}.`);
    setCarry(null); setHover(null);
  }
  const undoLast = () => {
    if (!undo) return;
    const u = undo;
    act(c => (u.drop ? undoStaff(c, u.drop.n, u.drop.posts) : restorePosts(c, u.snap)), 'tap');
    setUndo(null); setCarry(null); say(`Undone: ${u.label}.`);
  };

  // ---- the drag layer (the Remodel / Arrange posts one), alive in staffing mode
  const rootRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<DragLayer<StaffCarry, string> | null>(null);
  const live = useRef({ company, d, fighting, drop, power });
  live.current = { company, d, fighting, drop, power };
  useEffect(() => {
    const root = rootRef.current; if (!root || !open) return;
    const layer = new DragLayer<StaffCarry, string>({
      root,
      source: el => {
        const { company: c, d: dn, fighting: off, power: pw } = live.current;
        if (off) return null;
        const item = el.closest<HTMLElement>('[data-idle]');
        if (item && root.contains(item)) return { payload: { uid: item.dataset.idle!, from: null, name: monsterName(c, item.dataset.idle!), via: 'drag' }, el: item, flickUp: true };
        const postEl = el.closest<HTMLElement>('[data-post]');
        const post = postEl && root.contains(postEl) ? postFromKey(postEl.dataset.post!) : null;
        if (!post || !postEl) return null;
        // The weakest guard lifts (the one a swap would send away), lowest PWR, the later-posted one on a tie.
        let uid: string | null = null, low = Infinity;
        for (const g of guardsAt(dn, post)) { if (!c.monsters.some(m => m.uid === g)) continue; const p = pw.get(g) ?? 0; if (p <= low) { low = p; uid = g; } }
        return uid ? { payload: { uid, from: post, name: monsterName(c, uid), via: 'drag' }, el: postEl } : null;
      },
      targets: p => [
        ...[...root.querySelectorAll<HTMLElement>('[data-post]')].filter(el => el.style.opacity !== '0').map(el => ({ el, data: el.dataset.post! })),
        ...(p.from && trayRef.current ? [{ el: trayRef.current, data: 'bench' }] : []),
      ],
      ghost: () => ghostRef.current,
      onLift: p => pickUp(p),
      onHover: hit => setHover(hit ? hit.data : null),
      onDrop: (hit, p) => live.current.drop(hit ? hit.data : null, p),
      onCancel: p => { say(`Put down ${p.name}.`); setCarry(null); setHover(null); },
      onEnd: () => setHover(null),
    });
    layerRef.current = layer;
    return () => { layer.destroy(); layerRef.current = null; };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (carry && hover && verdicts?.get(hover)) say(staffSays(verdicts.get(hover)!, carry.name, thereName(hover))); }, [hover]); // eslint-disable-line react-hooks/exhaustive-deps

  const tapMonster = (uid: string, from: Post | null) => {
    if (fighting) { say('Stations are locked during a fight. Change them after the battle.'); return; }
    if (carry?.uid === uid) { putDown(); return; }
    pickUp({ uid, from, name: monsterName(company, uid), via: 'tap' });
  };

  // ---- Best team (this dungeon) and Upgrade posts (every dungeon), planned only while the tray is up
  const best = useMemo(() => (open ? planBestTeam(company, d.n, power) : null), [open, company, d.n, power]);
  const runBest = () => {
    if (!best || best.reason) return;
    const plan = planBestTeam(company, d.n, power);
    if (plan.reason) return;
    // VQ29-04: re-plan on the live company, so an action that landed after this render is not reverted.
    act(c => { const live = planBestTeam(c, d.n); return live.reason ? c : live.company; }, 'level');
    setUndo({ label: 'Best team', snap: plan.undo });
    say(`Best team: ${plan.moves} change${plan.moves === 1 ? '' : 's'}, PWR ${signed(plan.after - plan.before)}.`);
  };
  const upMax = useMemo(() => (open ? planUpgradePosts(company, 'max', power) : null), [open, company, power]);

  // ---- what the board draws inside each post
  const faces = (key: string, boss: boolean) => {
    const post = postFromKey(key); if (!post) return null;
    const here = guardsAt(d, post).map(uid => byUid.get(uid)).filter((m): m is MonsterInstance => !!m);
    if (boss) {
      const cap = capacity(d, post, company), temps = tempsAt(d, post, company), open0 = Math.max(0, cap - here.length - temps);
      return <span className="df-faces" aria-hidden="true">{here.slice(0, 4).map(m => <Face key={m.uid} m={m} />)}{here.length > 4 && <i className="df-more" data-more={`+${here.length - 4}`} />}
        {Array.from({ length: Math.min(open0, 4) }, (_, k) => <i key={k} className="df-empty" />)}</span>;
    }
    let weak: MonsterInstance | null = null, low = Infinity;
    for (const m of here) { const p = power.get(m.uid) ?? 0; if (p <= low) { low = p; weak = m; } }
    return weak ? <Face m={weak} className="df-face" /> : null;
  };
  const postDecor = (key: string) => {
    const v = verdicts?.get(key);
    const tone = v && carry ? (v.action === 'same' ? 'same' : staffTone(v)) : null;
    const chip = v && carry ? (hover === key ? staffLines(v, carry.name, thereName(key)).title : staffLines(v, carry.name, thereName(key)).chip) : null;
    return <>{faces(key, key.startsWith('boss:'))}{tone && chip && <span className={`df-fit df-${tone}${hover === key ? ' df-hot' : ''}`} data-fit={chip} data-tone={tone} aria-hidden="true" />}</>;
  };
  const postNote = (key: string) => {
    const v = verdicts?.get(key);
    if (!v || !carry) return null;
    if (v.action === 'same') return `Put ${carry.name} back`;
    return v.ok ? `Drop ${carry.name} here: ${staffSays(v, carry.name, thereName(key))}` : `Not for ${carry.name}: ${v.reason ?? 'not allowed here'}`;
  };
  const holdPan = () => !!layerRef.current?.active;
  const onTile = (fallback?: (t: { tile: number }) => void) => {
    if (!fallback) return undefined;
    return (t: { tile: number }) => {
      if (!carry) { fallback(t); return; }
      const key = `room:${t.tile}`;
      if (posts.some(p => postKey(p) === key)) drop(key, carry); else { say('That is not a post. Put down.'); putDown(true); }
    };
  };
  const onBossRoom = (fallback?: (g: BossGate) => void) => (fallback ? (g: BossGate) => { if (carry) drop(`boss:${g}`, carry); else fallback(g); } : undefined);

  // ---- the tray (staffing mode): Break room, Best team, Upgrade posts, the idle strip
  const benchV = carry?.from ? verdicts?.get('bench') : null;
  const bestLine = !best ? '' : best.reason ? 'At best' : `${signed(best.after - best.before)} · ${best.moves} move${best.moves === 1 ? '' : 's'}`;
  const tray = open ? <section className={`df-tray${carry?.from ? ' df-bench-on' : ''}`} ref={trayRef} data-break-room aria-label="Break room">
    {carry?.from && benchV
      ? <button type="button" className={`sb-bench df-bench${hover === 'bench' ? ' sb-hot' : ''}`} data-drop="bench" onFocus={() => setHover('bench')} onClick={() => drop('bench', carry)}>
          <b>Drop here to bench {carry.name}</b>{' '}<span>{benchV.ok ? `They leave ${postName(d, carry.from)} for the break room.` : benchV.reason}</span></button>
      : <>
        <div className="df-tray-head">
          <h2>Break room · {idle.length}<small>{openDesks} open desk{openDesks === 1 ? '' : 's'} here · {carry ? `tap a post for ${carry.name}` : 'drag onto a post'}</small></h2>
          <button type="button" className="df-tbtn df-best" data-best-team disabled={!best || !!best.reason || fighting} onClick={runBest}>
            Best team <small>{bestLine}</small><span className="a11y-sr">{best && !best.reason ? ' PWR, in this dungeon' : `: ${best?.reason ?? 'counting'}`}</span></button>
          <button type="button" className="df-tbtn" data-upgrade-posts disabled={!upMax || !upMax.swaps.length} onClick={() => setUpgrading(true)}>
            Upgrade posts <small>{upMax?.swaps.length ? '×1 · ×10 · Max' : 'none'}</small><span className="a11y-sr">{upMax?.swaps.length ? `: every dungeon, up to ${upMax.swaps.length} swaps, PWR ${signed(upMax.gain)}` : ': no idle monster is stronger than a guard'}</span></button>
        </div>
        <div className="df-strip">
          {idle.map(m => { const on = carry?.uid === m.uid;
            return <button key={m.uid} type="button" className="df-mon" data-idle={m.uid} aria-pressed={on} onClick={() => tapMonster(m.uid, null)}>
              <Face m={m} /><b>{monsterName(company, m.uid)}</b>{' '}<small>{abbreviate(power.get(m.uid) ?? 0)}</small><span className="a11y-sr">{on ? ', put down' : ', PWR. Pick up from the break room'}</span></button>; })}
          {!idle.length && <p className="df-none">Nobody idle. Hire at the Monster Mixer, or drag a guard here to bench them.</p>}
        </div>
      </>}
  </section> : null;

  const carried = carry ? byUid.get(carry.uid) : undefined;
  const hovered = carry && hover ? verdicts?.get(hover) : null;
  const layers = <>
    {mounted && createPortal(<div ref={ghostRef} className={`sb-ghost${carry?.via === 'drag' ? ' on' : ''}${hovered && !hovered.ok ? ' sb-bad' : ''}`} aria-hidden="true">
      {carry?.via === 'drag' && carried && <><Face m={carried} /><small>{hovered && hover ? staffLines(hovered, carry.name, thereName(hover)).chip : carry.from ? 'move' : 'post'}</small></>}
    </div>, document.body)}
    <UpgradePostsSheet open={upgrading} company={company} power={power} max={upMax} onClose={() => setUpgrading(false)}
      onCommit={(plan, size) => { act(c => planUpgradePosts(c, size).company, 'level'); /* VQ29-04: on the live company */ setUndo({ label: `Upgrade posts (${plan.swaps.length})`, snap: plan.undo }); setUpgrading(false); say(`Posts upgraded: ${plan.swaps.length} swap${plan.swaps.length === 1 ? '' : 's'}, PWR ${signed(plan.gain)}.`); }} />
  </>;
  return { open, rootRef, carry, idle, openDesks, board: { postDecor, postNote, holdPan }, onTile, onBossRoom, tray, layers, undo, undoLast };
}

/** Upgrade posts (every dungeon, frontier first): the bulk kit's ×1 / ×10 / Max, each swap listed before you confirm. */
function UpgradePostsSheet({ open, company, power, max, onClose, onCommit }: { open: boolean; company: CompanyState; power: Map<string, number>; max: UpgradePostsPlan | null; onClose: () => void; onCommit: (plan: UpgradePostsPlan, size: BulkSize) => void }) {
  const [size, setSize] = useState<BulkSize>('max');
  // A plan is deterministic step by step, so ×1 and ×10 are the first steps of Max (the commit plans its size again).
  const prefix = (s: BulkSize) => { const swaps = max ? max.swaps.slice(0, STEP_CAP[s]) : []; return { swaps, gain: swaps.reduce((t, x) => t + x.gain, 0) }; };
  const plans = open && max ? new Map(UPGRADE_SIZES.map(s => [s, prefix(s)])) : null;
  const plan = plans?.get(size);
  const dn = (n: number, post: Post) => `${postName(dungeonOf(company, n), post)} · D${n}`;
  return <Drawer open={open} onClose={onClose} title="Upgrade posts">
    <p className="df-sheet-lede">Idle monsters take open desks, or replace the weakest guard they beat, newest dungeon first. Guards they replace go to the break room.</p>
    {plans && <BulkControl room="upgrade-posts" sizes={UPGRADE_SIZES} initial="max" label="How many posts to upgrade"
      onSize={setSize} quote={s => { const p = plans.get(s)!; return { line: p.swaps.length ? `${p.swaps.length} swap${p.swaps.length === 1 ? '' : 's'} · PWR ${signed(p.gain)}` : 'No idle monster is stronger than a guard.', commit: p.swaps.length ? `Upgrade · ${signed(p.gain)} PWR` : 'Upgrade', reason: p.swaps.length ? null : 'Nothing to upgrade' }; }}
      onCommit={s => { const p = planUpgradePosts(company, s, power); if (p.swaps.length) onCommit(p, s); }} />}
    {plan && plan.swaps.length > 0 && <ul className="df-swaps" aria-label="Swaps">
      {plan.swaps.map((s, k) => { const m = company.monsters.find(x => x.uid === s.uid), o = s.out ? company.monsters.find(x => x.uid === s.out) : null;
        return <li key={k}>{m && <Face m={m} />}<span><b>{monsterName(company, s.uid)}</b> {o ? `replaces ${monsterName(company, s.out!)}` : 'takes an open desk'}<small>{dn(s.n, s.post)}</small></span><em>{signed(s.gain)}</em></li>; })}
    </ul>}
  </Drawer>;
}
