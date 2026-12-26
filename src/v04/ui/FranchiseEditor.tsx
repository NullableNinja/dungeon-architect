import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { themeText, tileText, trapText } from '../engine/content05';
import { roomName } from '../engine/content07';
import { dungeonName } from '../engine/data05';
import { dungeonOf, layoutOf, type BoardTile, type DungeonState } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import {
  COMPONENTS, FRANCHISE, capReached, tileCode, componentOf, componentPrice, dungeonPermits, fitOutAllowed, isStandard, neighbours, permitAllowance, permitsLeft, permitsSpent, refundOf, synergiesOf,
  validateLayout, SYNERGIES, FIRE_CODE_TEXT, SYNERGY_TUNING, synergyIncomePct, type Component, type ComponentId, type Synergy, // v0.10 R-025
} from '../engine/franchise';
import {
  applyOp, applyOps, breakRoomNotice, commitRemodel, designedPlans, dropJudge, dropVerdict, layoutOp, remodelClosedText, remodelLocked, remodelOpen, remodelPreview,
  type DropAt, type DropVerdict, type RemodelCarry, type RemodelOp, type RemodelPreview,
} from '../engine/remodel';
import { BoardTileIcon, PermitEmblem, RemodelEmblem, TrapIcon } from './art05';
import { renderShareCard, type ShareTile } from '../share/shareCard'; // doc 33 C5
import type { Act } from './act';
import { FloorPlan, type FloorPlanEdit } from './FloorPlan';
import { TILE_MIN_TAP, plotTiles } from './boardLegibility';
import { announce } from './a11y/announce';
import { DragLayer } from './drag/dragLayer'; // 20261225-claude-remodel-drag-001
import { attachStageZoom } from './drag/stageZoom';
import { dropChip, dropCost, dropLines, dropSays, dropTone } from './drag/remodelDrop';
import { useBack } from './nav';
import { Popup } from './shell/Popup'; // Package D prototype 07
import { useOverlay } from './shell/overlay'; // v0.14 overlay queue
import { REMODEL_REVIEW_REASON } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { Term } from './help/Help'; // v1.0 W4 R-046
import './v09-remodel.css';
import { RemodelRead } from './hq/RemodelRead'; // S5 for R5: the read first
import type { NavTarget } from './rooms';
import './drag/drag.css'; // after the editor's own sheet: the one-screen layout overrides the scrolling form
import { SHAPE_TEXT, shapeFamily, type ShapeId } from '../engine/board'; // v0.12
import { renovateBlock, renovateFloorPlan, renovatePreview, unlockedShapes } from '../engine/reshape'; // v0.12

/** A carried tile or component, and how it was picked up (a drag shows a ghost; a tap lights the same places). */
interface Carry { what: RemodelCarry; via: 'tap' | 'drag'; name: string }
interface Spot { at: DropAt; x: number; y: number; w: number; h: number }
const NO_VERDICTS: ReadonlyMap<DropAt, DropVerdict> = new Map();
/** The board's top margin: room for the fit badge and floating chips above the top row. */
const BOARD_TOP = 30, BOARD_PAD = 10;
const Plan = memo(FloorPlan);
/**
 * The narrowest plan whose chits do not overlap: their 44 px tap boxes clear each other (chits about 41 px, the "legible at
 * 40 px" target). The editor opens at this size (or the whole width, scrolling), and "Fit all" shrinks to the overview.
 */
const legible = new WeakMap<object, number>();
export function legibleWidth(layout: Parameters<typeof plotTiles>[0]): number {
  const hit = legible.get(layout); if (hit) return hit;
  const pos = plotTiles(layout, 1000).pos;
  let min = Infinity;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) min = Math.min(min, Math.hypot(pos[i]!.x - pos[j]!.x, pos[i]!.y - pos[j]!.y));
  const w = Number.isFinite(min) && min > 0 ? Math.ceil(((TILE_MIN_TAP + 4) * 1000) / min) : 0; // + the chit's 2 px rim on each side
  legible.set(layout, w);
  return w;
}
const carryName = (d: DungeonState, what: RemodelCarry) => ('from' in what ? tileLabel(d, what.from) : componentName(componentOf(what.component)));
const say = (text: string) => announce(text, { kind: 'toast' });

/**
 * v0.9 WP-12 Remodel (the Franchise Builder, design docs/superpowers/specs/2026-12-23-v08-franchise-builder-design.md).
 * Full screen over Home for one dungeon. Every edit goes into a DRAFT (a list of engine edits replayed on a copy of the
 * company): swap tiles, buy components, remove, fit out, pick a designed floor plan or paste a layout code. Review shows
 * the cost, refunds, synergies, staff sent to the break room and levels kept in the stockroom; only Confirm changes the
 * live company: commitRemodel banks supervised income first (then withStaffBanking, as every `act` does). Locked while that dungeon is
 * raided. Mounted from Home's Remodel button once the department is open (after Dungeon 4).
 *
 * Drag-and-drop Remodel (Package A prototype 02, 20261225-claude-remodel-drag-001): one screen that never scrolls — the
 * whole board (fit-all, pinch or Zoom in on dense boards), the tray in the thumb zone, Undo, Redo and Review. Drag a tile
 * onto another to swap, onto a corridor to move it, onto the tray to sell it; drag a tray component onto a corridor to buy
 * it or onto a tile to replace it. While carrying, every slot is lit (gold legal, amber past the allowance, red with the
 * reason) and the slot under the finger shows its fit badge. Tap-tap does the same (tap a tile or a tray item, then a lit
 * place), and so does the keyboard. Every drop is the engine's own edit (`dropVerdict` → `applyOp`); one drop is one undo
 * step. Plans, Renovate, synergies, the floor-plan check and layout codes are one tap away under "Plans and codes".
 */
/** E2 (doc 71 §3.4): `endless` mounts the editor on the Endless Dungeon's floor plan: its own title, and no Renovate (the shape comes with the board). */
/**
 * S5 for R5 (the lead, after Tommy's playtest): Remodel opens on the read (how the next party does here, what each remodel
 * would do, the board, one primary). "Edit by hand" opens the full editor. Endless boards open straight on the editor.
 */
export function FranchiseEditor({ start = 'read', onGo, ...props }: { company: CompanyState; act: Act; n: number; onClose: () => void; endless?: { title: string }; /** 'edit' skips the read (tests, deep links) */ start?: 'read' | 'edit'; /** leave for another room (the read's crew lever) */ onGo?: (t: NavTarget) => void }) {
  const [hand, setHand] = useState(!!props.endless || start === 'edit');
  return hand ? <RemodelEditor {...props} /> : <RemodelRead company={props.company} act={props.act} n={props.n} onClose={props.onClose} onEdit={() => setHand(true)} onGo={onGo} />;
}

function RemodelEditor({ company, act, n, onClose, endless }: { company: CompanyState; act: Act; n: number; onClose: () => void; endless?: { title: string } }) {
  const [steps, setSteps] = useState<RemodelOp[][]>([]);
  const [redo, setRedo] = useState<RemodelOp[][]>([]);
  const ops = useMemo(() => steps.flat(), [steps]);
  const [selected, setSelected] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ lines: string[]; notice: string | null } | null>(null);
  // v0.9.1: a confirm waits for the live company; only a floor plan that actually changed is reported as approved.
  const [pending, setPending] = useState<{ tiles: string; lines: string[]; notice: string | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [more, setMore] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  const [carry, setCarry] = useState<Carry | null>(null);
  const [verdicts, setVerdicts] = useState<ReadonlyMap<DropAt, DropVerdict>>(NO_VERDICTS);
  const [hover, setHover] = useState<Spot | null>(null);
  const [note, setNote] = useState<(Spot & { text: string }) | null>(null);
  const [floats, setFloats] = useState<{ key: number; x: number; y: number; lines: string[] } | null>(null);
  const [zoom, setZoom] = useState<number | null>(null); // null: the legible size
  const [stageBox, setStageBox] = useState({ w: 360, h: 420 });
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLElement>(null);
  const focal = useRef<{ fx: number; fy: number } | null>(null);
  useBack(true, review ? () => setReview(false) : onClose);
  useBack(!!carry, () => putDown(true));
  // v0.14 (Package D §9): both surfaces take their turn in the shell's one overlay queue; Back and Escape follow it.
  const moreShown = useOverlay('remodel-plans', 'sheet', more);
  const keep = useRef<HTMLButtonElement>(null);
  useBack(moreShown, () => setMore(false));
  const raidLocked = remodelLocked(company, n);
  // v0.9.2 R-051: "Show all features" opens the editor to look at; editing waits for the real schedule (Dungeon 4).
  const closed = !remodelOpen(company);
  const locked = raidLocked || closed;
  const legacy = useMemo(() => new Set(validateLayout(dungeonOf(company, n)).filter(p => p.code === 'maximum').map(p => p.message)), [company, n]);
  const draft = useMemo((): CompanyState => { try { return applyOps(company, n, ops); } catch { return company; } }, [company, n, ops]);
  const preview = useMemo(() => remodelPreview(company, n, ops), [company, n, ops]);
  const d = dungeonOf(draft, n);
  const synergies = useMemo(() => synergiesOf(d), [d]);
  const problems = useMemo(() => validateLayout(d), [d]);
  const designs = useMemo(() => designedPlans(draft, n), [draft, n]);
  const glow = useMemo(() => [...new Set(synergies.flatMap(s => s.tiles))], [synergies]);
  const links = useMemo(() => synergyLinks(d, synergies), [d, synergies]);
  const problemSlots = useMemo(() => problems.flatMap(p => p.slots), [problems]);
  const tile = selected !== null ? d.tiles[selected] : undefined;
  const name = endless?.title ?? dungeonName(d.n, themeText(d.theme).name);
  const where = endless ? 'Endless Dungeon' : `Dungeon ${d.n}`;
  // ---- the drop verdicts of what is carried: judged a few at a time, so lifting on a 40-slot board never blocks a frame
  const judge = useMemo(() => (carry ? dropJudge(draft, n, carry.what) : null), [carry, draft, n]);
  useEffect(() => {
    if (!judge) { setVerdicts(NO_VERDICTS); return; }
    let alive = true, timer: ReturnType<typeof setTimeout> | undefined, shown = 0;
    const acc = new Map<DropAt, DropVerdict>();
    const step = () => {
      if (!alive) return;
      for (const v of judge.next(8)) acc.set(v.at, v);
      const now = Date.now();
      if (judge.finished || now - shown > 60) { shown = now; setVerdicts(new Map(acc)); }
      if (!judge.finished) timer = setTimeout(step, 0);
    };
    step();
    return () => { alive = false; clearTimeout(timer); };
  }, [judge]);
  const verdictAt = (at: DropAt): DropVerdict | null => verdicts.get(at) ?? judge?.get(at) ?? null;
  const thereName = (at: DropAt) => (at === 'tray' ? 'the tray' : tileLabel(d, at));
  const tones = useMemo(() => { const t: Record<number, 'ok' | 'warn' | 'bad'> = {}; for (const v of verdicts.values()) if (v.at !== 'tray') t[v.at] = dropTone(v); return t; }, [verdicts]);
  const says = useMemo(() => { if (!carry) return undefined; const s: Record<number, string> = {}; for (const v of verdicts.values()) if (v.at !== 'tray') s[v.at] = dropSays(v, carry.name, tileLabel(d, v.at)); return s; }, [verdicts, carry, d]);
  // ---- edits: one drop (or one designed plan, one code) is one undo step
  // Q1 (S5): a step that changes nothing (two rooms of the same kind and level swapped) is not a change: say so, record nothing
  const record = (step: RemodelOp[]) => {
    let after: CompanyState | null = null;
    try { after = step.reduce((x, op) => applyOp(x, n, op), draft); } catch { after = null; }
    if (after && planKey(after, n) === planKey(draft, n)) { setError('That changes nothing: both are the same kind of tile at the same level.'); say('That changes nothing.'); return false; }
    setSteps(s => [...s, step]); setRedo([]); setError(null); setDone(null); setFailed(false); return true;
  };
  /** Add an edit to the draft if the engine accepts it; otherwise say why. */
  const push = (...next: RemodelOp[]) => {
    if (locked) return;
    try { next.reduce((x, op) => applyOp(x, n, op), draft); record(next); }
    catch (e) { setError((e as Error).message); }
  };
  const slotSpot = (at: DropAt): Spot | null => {
    const stage = stageRef.current; const el = at === 'tray' ? null : stage?.querySelector<HTMLElement>(`[data-slot="${at}"]`);
    if (!stage || !el) return null;
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { at, x: r.left - s.left + stage.scrollLeft, y: r.top - s.top + stage.scrollTop, w: r.width, h: r.height };
  };
  function putDown(quiet = false) {
    if (carry && !quiet) say(`Put down ${carry.name}.`);
    setCarry(null); setHover(null); setSelected(null);
  }
  function pickUp(next: Carry) {
    setCarry(next); setNote(null); setError(null); setHover(null);
    const left = 'from' in next.what ? ' Drop it on another tile to swap, on a corridor to move it, or on the tray to sell it.' : ' Drop it on an empty corridor to buy it, or on a tile to replace that tile.';
    say(`Picked up ${next.name}.${next.via === 'tap' ? ' Tap a lit place, or tap it again to put it down.' : ''}${left}`);
  }
  function apply(v: DropVerdict, by: Carry) {
    if (!record(v.ops)) { setCarry(null); setHover(null); setSelected(null); return; }
    const spot = v.at === 'tray' ? null : slotSpot(v.at);
    const lines = [...v.gained.map(id => `+1 ${SYNERGIES[id].name}`), ...v.lost.map(id => `−1 ${SYNERGIES[id].name}`)];
    if (spot && lines.length) setFloats({ key: Date.now(), x: spot.x + spot.w / 2, y: spot.y, lines });
    const { title, line } = dropLines(v, by.name, thereName(v.at));
    say(`${title}. ${line}.`);
    setCarry(null); setHover(null); setSelected(null); setNote(null);
  }
  useEffect(() => { if (!floats) return; const t = setTimeout(() => setFloats(null), 1600); return () => clearTimeout(t); }, [floats]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 4000); return () => clearTimeout(t); }, [note]);
  /** A tap on a slot (or Enter/Space on it): the tap-tap path. */
  const onSlot = (slot: number) => {
    if (locked) return;
    const t = d.tiles[slot]; if (!t) return;
    if (carry) {
      if ('from' in carry.what && carry.what.from === slot) { putDown(); return; }
      const v = verdictAt(slot);
      if (!v) { putDown(); return; }
      if (!v.ok) { const spot = slotSpot(slot); if (spot) setNote({ ...spot, text: v.reason ?? 'Not allowed here.' }); say(`${v.reason ?? 'Not allowed here.'} Not placed.`); return; }
      apply(v, carry); return;
    }
    if (selected !== null && d.tiles[selected]?.kind === 'corridor') { // a corridor chosen first: tap a tile to move it there
      if (selected === slot) { setSelected(null); return; }
      if (t.kind === 'corridor') { setSelected(slot); return; }
      const v = dropVerdict(draft, n, { from: slot }, selected);
      setSelected(null);
      if (v?.ok) apply(v, { what: { from: slot }, via: 'tap', name: tileLabel(d, slot) }); else if (v) setError(v.reason);
      return;
    }
    if (t.kind === 'corridor') { setSelected(slot); say('Empty corridor selected. Pick a component in the tray to buy it here, or tap a tile to move it here.'); return; }
    // Q1 item 4 (S5): a tap looks; it never lifts. The card below says what the tile does, and Move, Remove and Fit out act.
    if (selected === slot) { setSelected(null); return; }
    setSelected(slot); setError(null); setNote(null);
    say(`${tileLabel(d, slot)} selected. Move, remove or fit it out from the card below.`);
  };
  /** The selected tile's Move button: lift it for a tap on a lit place (dragging lifts it directly). */
  const moveSelected = () => {
    if (locked || selected === null) return;
    const t = d.tiles[selected]; if (!t || t.kind === 'corridor') return;
    pickUp({ what: { from: selected }, via: 'tap', name: tileLabel(d, selected) });
  };
  const onSlotRef = useRef(onSlot); onSlotRef.current = onSlot;
  /** Keyboard: while carrying, the focused slot shows (and says) its fit, as the slot under a finger does. */
  const onStageFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!carry || carry.via !== 'tap') return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-slot]'); if (!el) return;
    const spot = slotSpot(Number(el.dataset.slot)); if (spot) setHover(spot);
  };
  const doneRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (moreShown) doneRef.current?.focus({ preventScroll: true }); }, [moreShown]);
  const slotTap = useCallback((slot: number) => onSlotRef.current(slot), []);
  const pickComponent = (id: ComponentId) => {
    if (locked) return;
    if (carry && !('from' in carry.what) && carry.what.component === id) { putDown(); return; }
    setSelected(null);
    pickUp({ what: { component: id }, via: 'tap', name: componentName(componentOf(id)) });
  };
  const sellCarried = () => {
    if (!carry || !('from' in carry.what)) return;
    const v = verdictAt('tray');
    if (v?.ok) apply(v, carry); else if (v) { setError(v.reason); say(`${v.reason} Not sold.`); }
  };
  const undo = () => { if (!steps.length) return; setRedo(r => [...r, steps.at(-1)!]); setSteps(steps.slice(0, -1)); setCarry(null); setSelected(null); setError(null); setNote(null); say('Undone.'); };
  const redoStep = () => { if (!redo.length) return; const step = redo.at(-1)!; setRedo(redo.slice(0, -1)); setSteps([...steps, step]); setCarry(null); setSelected(null); say('Redone.'); };
  const edit = useMemo<FloorPlanEdit>(() => ({
    selected, onSlot: slotTap, glow, links, problems: problemSlots, changed: preview.slots,
    ...(carry ? { drop: { tones, source: 'from' in carry.what ? carry.what.from : null, says } } : {}),
  }), [selected, slotTap, glow, links, problemSlots, preview.slots, carry, tones, says]);

  // ---- the drag layer (bound to the editing screen; the Review screen has no board)
  const live = useRef({ locked, d, draft, n, carry, judge });
  live.current = { locked, d, draft, n, carry, judge };
  const dropRef = useRef<(hit: DropAt | null, p: Carry) => void>(() => {});
  dropRef.current = (at, p) => {
    if (at === null) { putDown(); return; }
    const v = (live.current.judge ?? dropJudge(draft, n, p.what)).get(at);
    if (!v) { putDown(); return; }
    if (!v.ok) {
      const spot = at === 'tray' ? null : slotSpot(at);
      if (spot) setNote({ ...spot, text: v.reason ?? 'Not allowed here.' }); else setError(v.reason);
      say(`${v.reason ?? 'Not allowed here.'} Not placed.`); putDown(true); return;
    }
    apply(v, p);
  };
  useEffect(() => {
    const root = rootRef.current; if (!root || review) return;
    const layer = new DragLayer<Carry, DropAt>({
      root,
      source: el => {
        const { locked: off, d: plan } = live.current;
        if (off) return null;
        const slotEl = el.closest<HTMLElement>('[data-slot]');
        if (slotEl && stageRef.current?.contains(slotEl)) {
          const i = Number(slotEl.dataset.slot), t = plan.tiles[i];
          if (!t || i <= 0 || t.kind === 'corridor') return null;
          return { payload: { what: { from: i }, via: 'drag', name: tileLabel(plan, i) }, el: slotEl };
        }
        const item = el.closest<HTMLButtonElement>('[data-component]');
        if (item && trayRef.current?.contains(item) && item.dataset.capped !== 'true') {
          const id = item.dataset.component as ComponentId;
          return { payload: { what: { component: id }, via: 'drag', name: componentName(componentOf(id)) }, el: item, flickUp: true };
        }
        return null;
      },
      targets: p => [
        ...[...(stageRef.current?.querySelectorAll<HTMLElement>('[data-slot]') ?? [])].map(el => ({ el, data: Number(el.dataset.slot) as DropAt })).filter(t => (t.data as number) > 0),
        ...('from' in p.what && trayRef.current ? [{ el: trayRef.current, data: 'tray' as DropAt }] : []),
      ],
      ghost: () => ghostRef.current,
      scroller: () => stageRef.current,
      onLift: p => { setSelected(null); pickUp(p); },
      onHover: hit => setHover(hit ? { at: hit.data, ...(hit.inScroller ? hit.box : { x: 0, y: 0, w: 0, h: 0 }) } : null),
      onDrop: (hit, p) => dropRef.current(hit ? hit.data : null, p),
      onCancel: p => { say(`Put down ${p.name}.`); setCarry(null); setHover(null); },
      onEnd: () => setHover(null),
    });
    layerRef.current = layer;
    return () => { layer.destroy(); layerRef.current = null; };
  }, [review]); // eslint-disable-line react-hooks/exhaustive-deps
  const layerRef = useRef<DragLayer<Carry, DropAt> | null>(null);
  // Announce the place under the finger (or under keyboard focus while carrying).
  const hovered = hover ? verdictAt(hover.at) : null;
  useEffect(() => { if (carry && hover && hovered) say(dropSays(hovered, carry.name, thereName(hover.at))); }, [hover?.at, hovered]); // eslint-disable-line react-hooks/exhaustive-deps
  // ---- the stage: fit the whole plan, or zoom (buttons, pinch, ctrl-wheel)
  useLayoutEffect(() => {
    const el = stageRef.current; if (!el || review) return;
    const measure = () => { const next = { w: el.clientWidth, h: el.clientHeight }; if (next.w) setStageBox(b => (b.w === next.w && b.h === next.h ? b : next)); };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [review]);
  const plan = layoutOf(d), aspect = plan.aspect;
  const fullW = Math.max(160, stageBox.w - 2 * BOARD_PAD);
  const fitW = Math.max(160, Math.min(fullW, (stageBox.h - BOARD_TOP - BOARD_PAD) / aspect));
  const maxZoom = Math.max(1, (fullW * 1.5) / fitW);
  const z0 = Math.min(fullW / fitW, Math.max(1, legibleWidth(plan) / fitW));
  const z = Math.min(zoom ?? z0, maxZoom);
  const planW = Math.round(fitW * z);
  const zoomed = z > 1.01;
  const zoomRef = useRef({ z, maxZoom }); zoomRef.current = { z, maxZoom };
  const setZoomAt = useCallback((next: number, fx = 0.5, fy = 0.5) => { focal.current = { fx, fy }; setZoom(Math.max(1, next)); }, []);
  useLayoutEffect(() => { // keep the focal point in view after a zoom
    const el = stageRef.current, f = focal.current; if (!el || !f) return;
    focal.current = null;
    el.scrollLeft = Math.max(0, f.fx * el.scrollWidth - el.clientWidth / 2);
    el.scrollTop = Math.max(0, f.fy * el.scrollHeight - el.clientHeight / 2);
  }, [planW]);
  useEffect(() => {
    const el = stageRef.current; if (!el || review) return;
    return attachStageZoom(el, () => innerRef.current, { zoom: () => zoomRef.current.z, min: 1, max: () => zoomRef.current.maxZoom, onZoom: setZoomAt, busy: () => !!layerRef.current?.active });
  }, [review, setZoomAt]);
  // ---- keyboard: ctrl/⌘-Z undo, ctrl/⌘-shift-Z or ctrl-Y redo (Escape puts a carried tile down: the back stack)
  const keys = useRef({ undo, redoStep }); keys.current = { undo, redoStep };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target instanceof HTMLInputElement)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); keys.current.undo(); } else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); keys.current.redoStep(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const confirm = () => {
    if (!preview.ok || pending) return;
    // Bank at the click's clock; act's own withStaffBanking pass (a moment later) then only covers that moment.
    const now = Date.now();
    setPending({ tiles: tilesKey(company, n), lines: summaryLines(preview), notice: breakRoomNotice(preview.toBreakRoom) });
    setDone(null); setFailed(false);
    act(c => commitRemodel(c, n, ops, now), 'level');
    setReview(false); setSelected(null); setCarry(null);
  };
  // `act` swallows engine errors (they become a toast), so judge the outcome by the live floor plan after the update.
  useEffect(() => {
    if (!pending) return;
    setPending(null);
    if (tilesKey(company, n) !== pending.tiles) { setDone({ lines: pending.lines, notice: pending.notice }); setSteps([]); setRedo([]); setError(null); }
    else setFailed(true);
  }, [pending, company, n]);

  // Memoised so a drag's hover changes (badge, ghost chip) never re-render the tray or the sheet (its designed plans
  // replay engine edits to count synergies).
  const trayRow = useMemo(() => (
        <div className="v8-tray-row" tabIndex={0} aria-label="Components" data-scroll-x>
          {COMPONENTS.map(component => <TrayItem key={component.id} company={draft} d={d} component={component} slot={tile?.kind === 'corridor' ? selected : null} locked={locked}
            onBuy={slot => { setSelected(null); push({ op: 'buy', id: component.id, slot }); }}
            pickUp={() => pickComponent(component.id)} carried={!!carry && !('from' in carry.what) && carry.what.component === component.id} />)}
        </div>
  ), [draft, d, tile, selected, locked, carry]); // eslint-disable-line react-hooks/exhaustive-deps
  const moreSheet = useMemo(() => (
    <section className="dl-more" role="dialog" aria-modal="true" aria-label="Plans and codes" hidden={!moreShown} data-remodel-more-sheet>
      <header className="dl-more-head"><h2 className="v8-h">Plans and codes</h2><button ref={doneRef} type="button" className="v4-secondary" onClick={() => setMore(false)}>Done</button></header>
      {/* Q1 item 6 (S5): what this sheet is, in one line */}
      <p className="v8-hint" data-plans-intro>Ready-made layouts, a new shape, what your synergies do, and a code to share this plan.</p>
      <section className="v9-designs" aria-label="Designed floor plans">
        <h2 className="v8-h">Designed floor plans <small>free rearrangements of your own tiles</small></h2>
        <div className="v9-design-row">
          {designs.map(plan => {
            const after = plan.ops.length ? planSynergies(draft, n, plan.ops) : null;
            const none = plan.id === 'standard' ? isStandard(d) : !plan.ops.length;
            const current = none && plan.id === 'standard';
            return <button type="button" key={plan.id} className={`v9-design${current ? ' v9-design-current' : ''}`} data-design={plan.id} disabled={locked || none} aria-current={current ? 'true' : undefined} onClick={() => { setSelected(null); setCarry(null); push(...plan.ops); setMore(false); }}>
              <b>{plan.name}</b>
              <small>{plan.line}</small>
              <i>{none ? (plan.id === 'standard' ? '✓ In use: your plan now' : 'Already in place') : plan.id === 'standard' ? 'Restore' : `${after ?? synergies.length} synergies (now ${synergies.length})`}</i>
            </button>;
          })}
        </div>
      </section>
      {!endless && <RenovatePanel company={company} act={act} n={n} locked={locked} drafting={ops.length > 0} />}{/* v0.12 (docs/53 §7.1 decision 2) */}
      <section aria-label="Permits" data-permits-line>
        <h2 className="v8-h"><Term word="Permit">Permits</Term></h2>
        <p className="v4-muted small">This dungeon’s free budget for new pieces. Remove a piece and its permits come back; past the budget, pieces cost gold.</p>
      </section>
      <section className="v8-synergies" aria-label="Synergies">
        <h2 className="v8-h"><Term word="Synergy">Synergies</Term> <small>{synergies.length} active · supervisor income +{synergyIncomePct(d)}% <i>(per kind of synergy)</i></small></h2>
        <p className="v4-muted small" data-synergy-intro>Tiles side by side that help each other. Each kind adds supervisor income.</p>
        {/* Q1 item 6 (S5): one card per kind, ×N, with every pairing listed under it (not the same card four times) */}
        {synergies.length ? <ul>{synergyGroups(synergies).map(g => <li key={g.id} data-synergy={g.id}><b>{g.name}{g.all.length > 1 ? ` ×${g.all.length}` : ''}</b><span>{g.effect}</span>
          {g.all.map((s, i) => <small key={i}>{s.tiles.map(t => tileLabel(d, t)).join(' + ')}</small>)}</li>)}</ul>
          : <p className="v4-muted">No synergies yet. Put traps side by side, a minion room right before a vault, or a campfire beside a minion room.</p>}
      </section>
      <p className="v4-muted small" data-fire-code-rule>{FIRE_CODE_TEXT} Chain Reaction fires one neighbour at {SYNERGY_TUNING.chainPct}%.</p>{/* v0.10 R-025 */}
      <section className="v8-check" aria-label="Floor plan check">
        {problems.length ? <ul role="alert">{problems.map(p => <li key={`${p.code}-${p.message}`}>{p.message}{legacy.has(p.message) ? ' This plan was drawn before the cap: it keeps its tiles but cannot add more.' : ''}</li>)}</ul>
          : <p className="v8-ok">Floor plan approved: every tile is on the route and the fire code is met.</p>}
      </section>
      <ShareSection code={preview.code} title={name} tiles={d.tiles} locked={locked} importText={importText} setImportText={setImportText} copied={copied} setCopied={setCopied}
        onApply={() => { try { const op = layoutOp(importText); push(op); setImportText(''); } catch (e) { setError((e as Error).message); } }} />
    </section>
  ), [moreShown, draft, d, designs, synergies, problems, legacy, locked, ops.length, company, n, preview.code, importText, copied]); // eslint-disable-line react-hooks/exhaustive-deps

  if (review) return <div className="v8-editor v9-remodel" role="dialog" aria-modal="true" aria-label={`Review remodel of ${name}`} data-franchise-editor data-remodel-review tabIndex={-1}>
    <header className="v8-head">
      <div><span className="v6-label">Remodel · {where}</span><h1>Review changes</h1></div>
      <button type="button" className="v4-secondary v8-done" onClick={() => setReview(false)}>Back</button>
    </header>
    <ReviewPanel company={company} n={n} preview={preview} draft={draft} changes={describeSteps(company, n, steps)} />
    <div className="v9-footer">
      <button type="button" className="v4-secondary" onClick={() => setReview(false)}>Keep editing</button>
      <button type="button" className="v4-primary" disabled={!preview.ok} onClick={confirm} data-remodel-confirm>Confirm remodel{preview.gold < 0 ? ` · ${abbreviate(-preview.gold)} gold` : ''}<WhyNot reason={preview.ok ? null : preview.reason ?? 'Nothing to confirm yet.'} /></button>
    </div>
  </div>;

  const carried = carry ? ('from' in carry.what ? d.tiles[carry.what.from] : componentOf(carry.what.component)) : null;
  const carriedIcon = carried ? (carried.kind === 'trap' ? <TrapIcon trap={carried.trap ?? 'spikes'} /> : <BoardTileIcon id={carried.kind} />) : null;
  const idleChip = !carry ? '' : 'from' in carry.what ? 'move' : priceText(componentPrice(d, carry.what.component, permitsLeft(d), draft));
  const sell = carry && 'from' in carry.what ? verdictAt('tray') : null;
  const shownBadge = hover && hover.at !== 'tray' && hovered && carry ? { spot: hover, v: hovered } : null;
  const badge = shownBadge ? { ...shownBadge.spot, tone: dropTone(shownBadge.v), ...dropLines(shownBadge.v, carry!.name, thereName(shownBadge.spot.at)) }
    : note ? { ...note, tone: 'bad' as const, title: note.text, line: 'Not allowed here' } : null;
  const contentW = planW + 2 * BOARD_PAD, spanW = Math.max(contentW, stageBox.w);
  // The badge sits above its slot, or below it when the slot is near the top of what the stage shows (read once per badge).
  const below = !!badge && badge.y - (badge ? stageRef.current?.scrollTop ?? 0 : 0) < 84;
  const hint = locked ? 'Showing the current floor plan.'
    : carry ? `Carrying ${carry.name}: ${carry.via === 'tap' ? 'tap a lit place' : 'drop it on a lit place'}${'from' in carry.what ? ', or the tray to sell it' : ''}.${carry.via === 'tap' ? ' Tap it again to put it down.' : ''}`
    : selected !== null && tile?.kind === 'corridor' ? 'Empty corridor selected: pick a component below, or tap a tile to move it here.'
    : selected !== null && tile ? `${tileLabel(d, selected)} selected: Move, Remove or Fit out below.`
    : 'Tap a room to see it, or drag it to move it.';
  return <div ref={rootRef} className={`v8-editor v9-remodel dl-editor${carry ? ' dl-carrying' : ''}${carry?.via === 'drag' ? ' dl-dragging' : ''}`} role="dialog" aria-modal="true" aria-label={`Remodel ${name}`} data-franchise-editor tabIndex={-1}>
    <header className="v8-head dl-head">
      <button type="button" className="v4-secondary v8-done" onClick={() => (ops.length ? setAskDiscard(true) : onClose())}>{ops.length ? 'Discard' : 'Close'}</button>
      <div><span className="v6-label"><RemodelEmblem />Remodel · {where}</span><h1>{name}</h1></div>
      <button type="button" className="v4-secondary dl-more-btn" aria-haspopup="dialog" aria-expanded={moreShown} onClick={() => setMore(true)} data-remodel-more>Plans<span className="a11y-sr"> and codes: designed floor plans, Renovate, synergies, the floor plan check and layout codes</span></button>
    </header>
    <Allowance d={d} gold={draft.gold} synergies={synergies.length} problems={problems.length} onMore={() => setMore(true)} />
    {closed && <p className="v8-lock v92-preview-note" role="status" data-remodel-closed>Preview only. {remodelClosedText()} Show all features lets you look around; edits wait for the real schedule.</p>}
    {raidLocked && <p className="v8-lock" role="status">The floor plan is locked while this dungeon is being raided. Finish the raid to remodel.</p>}
    {done && <section className="v9-done dl-done" role="status" data-remodel-done>
      <b>Remodel approved.</b>
      {done.lines.map(line => <span key={line}>{line}</span>)}
      {done.notice && <p className="v9-notice" data-break-room>{done.notice}</p>}
      <button type="button" className="v4-secondary" onClick={() => setDone(null)}>OK</button>
    </section>}
    {failed && <p className="v8-error" role="alert" data-remodel-failed>Remodel not applied: nothing was spent and the floor plan is unchanged. Your draft is kept, so you can review it and try again.</p>}
    {error && <p className="v8-error" role="alert">{error}</p>}
    <div className="dl-hint-row">
      <p className="v8-hint" data-remodel-hint>{hint}</p>
      <button type="button" className="v4-secondary dl-zoom" onClick={() => setZoomAt(zoomed ? 1 : Math.max(z0 > 1.01 ? z0 : 1.6, 1.01))} disabled={!zoomed && maxZoom <= 1.01} data-remodel-zoom>{zoomed ? 'Fit all' : 'Zoom in'}</button>
    </div>
    <div className="dl-stage" ref={stageRef} data-remodel-stage onFocus={onStageFocus} onBlur={() => { if (carry?.via === 'tap') setHover(null); }}>
      <div className="dl-stage-inner" ref={innerRef} style={{ width: contentW, paddingTop: BOARD_TOP } as CSSProperties}>
        <div className="v8-plan" style={{ width: planW }}>
          <Plan company={draft} d={d} follow={false} edit={edit} />
        </div>
      </div>
      <div className="dl-overlay" aria-hidden="true">
        {badge && <div className={`dl-badge dl-${badge.tone}${below ? ' below' : ''}`} data-drop-badge={badge.tone}
          style={{ left: Math.max(96, Math.min(spanW - 96, badge.x + badge.w / 2)), top: below ? badge.y + badge.h + 6 : badge.y - 6 } as CSSProperties}>
          <b>{badge.title}</b><span>{badge.line}</span>
        </div>}
        {floats && <div key={floats.key} className="dl-floats" style={{ left: Math.max(80, Math.min(spanW - 80, floats.x)), top: floats.y } as CSSProperties}>{floats.lines.map(l => <i key={l} className={l.startsWith('−') ? 'minus' : ''}>{l}</i>)}</div>}
      </div>
    </div>
    <section ref={trayRef} className={`v8-tray dl-tray${sell ? ' dl-sell' : ''}${hover?.at === 'tray' ? ' dl-hot' : ''}${sell && !sell.ok ? ' dl-bad' : ''}`} aria-label={sell ? 'Sell zone' : 'Component tray'} data-drop-tray>
      {sell && carry ? <div className="dl-sell-zone">
        <p><b>{sell.ok ? `Drop here to sell ${carry.name}` : sell.reason}</b><small>{sell.ok ? dropCost(sell) : 'This tile has to stay.'}</small></p>
        {carry.via === 'tap' && <div className="v8-actions">
          <button type="button" className="v4-secondary danger" disabled={!sell.ok} onClick={sellCarried} data-sell-carried>Remove</button>
          <button type="button" className="v4-secondary" onClick={() => putDown()} data-put-down>Put down</button>
        </div>}
      </div> : <>
        {tile && tile.kind !== 'corridor' && selected !== null && <SelectedPanel company={draft} n={n} slot={selected} tile={tile} locked={locked} onMove={moveSelected}
          onOp={op => { setSelected(null); push(op); }} onDone={() => setSelected(null)} />}
        <h2 className="v8-h a11y-sr">Components</h2>
        <p className="v4-muted dl-tray-note">{tile?.kind === 'corridor' ? 'Buy for the selected corridor:' : tile ? 'Or pick up a component to put in its place:' : carry ? `Carrying ${carry.name}.` : 'Select an empty corridor on the plan, or drag a component onto it.'}</p>
        {trayRow}
      </>}
    </section>
    <div className="v9-footer dl-footer" data-remodel-footer>
      <span><b>{steps.length ? `${steps.length} change${steps.length === 1 ? '' : 's'}` : 'No changes yet'}</b><small>{ops.length ? costLine(preview) : 'Nothing is spent until you confirm.'}</small></span>
      <button type="button" className="v4-secondary dl-undo" disabled={!steps.length} onClick={undo} aria-keyshortcuts="Control+Z">Undo</button>
      <button type="button" className="v4-secondary dl-redo" disabled={!redo.length} onClick={redoStep} aria-keyshortcuts="Control+Shift+Z">Redo</button>
      <button type="button" className="v4-primary" disabled={locked || !ops.length} onClick={() => { setSelected(null); setCarry(null); setReview(true); }} data-remodel-review-btn>Review<WhyNot reason={!locked && !ops.length ? REMODEL_REVIEW_REASON : null} /></button>
    </div>
    <div ref={ghostRef} className={`dl-ghost${carry?.via === 'drag' ? ' on' : ''}${hovered ? ` dl-${dropTone(hovered)}` : ''}`} aria-hidden="true">
      {carry?.via === 'drag' && <>{carriedIcon}<small>{dropChip(hovered, idleChip)}</small></>}
    </div>
    {moreSheet}
    {/* Package D prototype 07: the family's popup (one decision, two buttons, primary first; Back keeps editing) */}
    <Popup id="remodel-discard" open={askDiscard} origin="player" role="alertdialog" label="Discard your changes?" onBack={() => setAskDiscard(false)} initial={keep} data-remodel-discard
      title={`Discard ${steps.length} change${steps.length === 1 ? '' : 's'}?`}
      actions={<><button type="button" ref={keep} className="ds-btn ds-btn--primary ds-press" onClick={() => setAskDiscard(false)}>Keep editing</button>
        <button type="button" className="ds-btn ds-btn--secondary ds-press" onClick={() => { setAskDiscard(false); onClose(); }}>Discard</button></>}>
      <p>Nothing was spent. The floor plan stays as it is.</p>
    </Popup>
  </div>;
}

/** The permit meter for a (draft) dungeon, with gold, synergies and the check: the editor's one status line. */
function Allowance({ d, gold, synergies, problems, onMore }: { d: DungeonState; gold: number; synergies: number; problems: number; onMore: () => void }) {
  const allowance = dungeonPermits(d) /* Package A 05: review perks */, spent = permitsSpent(d), left = permitsLeft(d);
  return <section className="v8-allowance dl-status" aria-label="Customisation allowance">
    <div className="dl-permits">
      <p><b><PermitEmblem />{left} of {allowance} permits left</b></p>
      <div className="v8-meter" role="meter" aria-valuemin={0} aria-valuemax={allowance} aria-valuenow={Math.min(spent, allowance)} aria-label="Permits used">
        <i style={{ width: `${Math.min(100, (spent / Math.max(1, allowance)) * 100)}%` }} />
      </div>
    </div>
    <span className="dl-gold" aria-label={`Gold: ${abbreviate(gold)}`}>{abbreviate(gold)} gold</span>
    <button type="button" className={`v4-secondary dl-syn${problems ? ' dl-problem' : ''}`} onClick={onMore}>{problems ? `${problems} problem${problems === 1 ? '' : 's'}` : `${synergies} synerg${synergies === 1 ? 'y' : 'ies'}`}</button>
  </section>;
}

/** The review: what Confirm will do. */
/**
 * v1.0 (20261225-claude-remodel-drag-001 open item): a floor plan thumbnail for the Review screen. Each slot is a dot in
 * its tile kind's colour on the plan's own route; the slots the draft changes carry a gold ring. Inline SVG, no sheet.
 */
const THUMB_FILL: Partial<Record<BoardTile['kind'], string>> = {
  corridor: '#6b564a', trap: '#d8402c', minion_room: '#e7b84c', vault: '#b98cff', card_shrine: '#3ecf9a', campfire: '#ff9f43',
  shrine: '#9fd4ff', build: '#c7a26b', memo: '#f1e3d3', start: '#ffffff',
};
export function PlanThumb({ d, changed, label }: { d: DungeonState; changed: readonly number[]; label: string }) {
  const l = layoutOf(d), pts = l.pos.slice(0, d.tiles.length);
  if (!pts.length) return null;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(1e-6, Math.max(...xs) - minX), h = Math.max(1e-6, Math.max(...ys) - minY);
  const span = Math.max(w, h), r = span * 0.035, pad = r * 2.2;
  const marked = new Set(changed);
  const traps = d.tiles.filter(t => t.kind === 'trap').length, rooms = d.tiles.filter(t => t.kind === 'minion_room').length;
  return <figure data-plan-thumb style={{ margin: 0, display: 'grid', gap: 2, justifyItems: 'center' }}>
    <svg viewBox={`${minX - pad} ${minY - pad} ${w + 2 * pad} ${h + 2 * pad}`} width={132} height={Math.round(132 * (h + 2 * pad) / (w + 2 * pad))} role="img"
      aria-label={`${label}: ${d.tiles.length} slots, ${traps} trap${traps === 1 ? '' : 's'}, ${rooms} minion room${rooms === 1 ? '' : 's'}${marked.size ? `, ${marked.size} changed` : ''}`}>
      {l.links.slice(0, pts.length).flatMap((to, i) => to.filter(j => j > i && j < pts.length).map(j =>
        <line key={`${i}-${j}`} x1={pts[i]!.x} y1={pts[i]!.y} x2={pts[j]!.x} y2={pts[j]!.y} stroke="#4a2a30" strokeWidth={r * 0.6} />))}
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r} fill={THUMB_FILL[d.tiles[i]!.kind] ?? '#8a7a6a'}
        stroke={marked.has(i) ? '#ffd166' : 'none'} strokeWidth={marked.has(i) ? r * 0.7 : 0} data-changed={marked.has(i) ? 'true' : undefined} />)}
    </svg>
    <figcaption style={{ fontSize: '.75rem' }}>{label}</figcaption>
  </figure>;
}

export function ReviewPanel({ company, n, preview, draft, changes = [] }: { company: CompanyState; n: number; preview: RemodelPreview; draft?: CompanyState; /** Q1 (S5): each change in words */ changes?: readonly string[] }) {
  const before = dungeonOf(company, n);
  const notice = breakRoomNotice(preview.toBreakRoom);
  const names = (ids: readonly string[]) => ids.map(id => SYNERGIES[id as keyof typeof SYNERGIES]?.name ?? id).join(', ');
  return <div className="v9-review">
    {changes.length > 0 && <section className="v9-review-card" aria-label="Changes" data-review-changes>
      <h2 className="v8-h">Changes</h2>
      <ul>{changes.map((line, i) => <li key={i}>{line}</li>)}</ul>
    </section>}
    {draft && <section className="v9-review-card" aria-label="Floor plan" data-review-thumbs>
      <h2 className="v8-h">Floor plan</h2>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-around', flexWrap: 'wrap' }}>
        <PlanThumb d={before} changed={preview.slots} label="Before" />
        <PlanThumb d={dungeonOf(draft, n)} changed={preview.slots} label="After" />
      </div>
    </section>}
    <section className="v9-review-card" aria-label="Cost">
      <h2 className="v8-h">Cost</h2>
      <p data-remodel-cost><b>{preview.gold < 0 ? `${abbreviate(-preview.gold)} gold` : preview.gold > 0 ? `${abbreviate(preview.gold)} gold back` : 'No gold'}</b>
        <small>Permits {preview.permitsBefore} → {preview.permitsAfter} of {preview.allowance} used</small></p>
    </section>
    <section className="v9-review-card" aria-label="Synergies">
      <h2 className="v8-h">Synergies</h2>
      <p><b>{preview.synergiesBefore.length} → {preview.synergiesAfter.length}</b><small>Supervisor income +{preview.incomePctBefore}% → +{preview.incomePctAfter}%</small></p>
      {/* v0.9.1: untouched late boards can already sit at the cap, so a remodel there gains no supervisor income */}
      {preview.incomePctBefore >= FRANCHISE.incomeMaxPct && preview.incomePctAfter >= FRANCHISE.incomeMaxPct && <p className="v4-muted" data-remodel-capped>{`Supervisor bonus already at the cap (+${FRANCHISE.incomeMaxPct}%), so this remodel does not change supervisor income.`}</p>}
      {preview.gained.length > 0 && <p className="v9-gain">Gained: {names(preview.gained)}</p>}
      {preview.lost.length > 0 && <p className="v9-loss">Lost: {names(preview.lost)}</p>}
    </section>
    <section className="v9-review-card" aria-label="Staff">
      <h2 className="v8-h">Staff</h2>
      <p>{preview.moved ? `${preview.moved} monster${preview.moved === 1 ? ' moves' : 's move'} with ${preview.moved === 1 ? 'its room and keeps its' : 'their rooms and keep their'} post.` : preview.toBreakRoom.length ? 'Everyone else keeps their post.' : 'Everyone keeps their post.'}{before.manager ? ' Supervised income is banked first.' : ''}</p>
      {notice && <p className="v9-notice" role="alert" data-break-room>{notice}</p>}
    </section>
    <section className="v9-review-card" aria-label="Levels">
      <h2 className="v8-h">Room and trap levels</h2>
      <p>Levels move with their tile.{preview.stocked.length ? ` Into the stockroom: ${preview.stocked.map(l => `Lv ${l}`).join(', ')}. The next room or trap you place here comes out at that level.` : ''}{preview.restocked.length ? ` Out of the stockroom: ${preview.restocked.map(l => `Lv ${l}`).join(', ')}.` : ''} Fit-out permits come back in full.</p>
    </section>
    {!preview.ok && preview.reason && <p className="v8-error" role="alert" data-remodel-blocked>{preview.reason}</p>}
  </div>;
}


/** Q1 (S5): each step of a draft in words, read on the plan as it was before that step ("Spare Chair Store ↔ Lamp Repair"). */
export function describeSteps(company: CompanyState, n: number, steps: readonly RemodelOp[][]): string[] {
  const out: string[] = [];
  let x = company;
  for (const step of steps) {
    const d = dungeonOf(x, n);
    const parts = step.map(op => op.op === 'swap' ? `${tileLabel(d, op.a)} ↔ ${tileLabel(d, op.b)}`
      : op.op === 'buy' ? `New ${componentName(componentOf(op.id))} at place ${op.slot}`
      : op.op === 'remove' ? `${tileLabel(d, op.slot)} sold`
      : op.op === 'fit' ? `${tileLabel(d, op.slot)} fitted out (+1 level)`
      : op.op === 'retrap' ? `${tileLabel(d, op.slot)} → ${trapText(op.trap).name}`
      : op.op === 'reset' ? 'Back to the standard floor plan' : 'A pasted layout code');
    out.push(parts.join(' · '));
    try { x = step.reduce((y, op) => applyOp(y, n, op), x); } catch { break; }
  }
  return out;
}

/** The one-line cost of a draft, for the footer. */
export function costLine(p: RemodelPreview): string {
  const gold = p.gold < 0 ? `${abbreviate(-p.gold)} gold` : p.gold > 0 ? `${abbreviate(p.gold)} gold back` : 'no gold';
  return `${gold} · permits ${p.permitsAfter} of ${p.allowance}${p.toBreakRoom.length ? ` · ${p.toBreakRoom.length} to the break room` : ''}`;
}
/** The live floor plan of dungeon n (a successful remodel always changes it: an unchanged draft cannot be confirmed). */
const tilesKey = (c: CompanyState, n: number) => JSON.stringify(dungeonOf(c, n).tiles);
/** What a player can see of a plan: each tile's kind, trap, level and fit-out (a step that leaves this alone changes nothing). */
const planKey = (c: CompanyState, n: number) => JSON.stringify(dungeonOf(c, n).tiles.map(t => [t.kind, t.trap ?? '', t.level, t.fit ?? 0]));
const summaryLines = (p: RemodelPreview): string[] => [
  `${costLine(p).replace(/^./, ch => ch.toUpperCase())}.`,
  `Synergies ${p.synergiesBefore.length} → ${p.synergiesAfter.length}; supervisor income +${p.incomePctAfter}%.`,
];
/** The live synergies grouped by kind, in first-seen order. */
function synergyGroups(list: readonly Synergy[]): { id: string; name: string; effect: string; all: Synergy[] }[] {
  const by = new Map<string, { id: string; name: string; effect: string; all: Synergy[] }>();
  for (const s of list) { const g = by.get(s.id); if (g) g.all.push(s); else by.set(s.id, { id: s.id, name: s.name, effect: s.effect, all: [s] }); }
  return [...by.values()];
}
/** Synergy count after a designed plan's swaps on the draft (null if the engine refuses them). */
function planSynergies(c: CompanyState, n: number, ops: readonly RemodelOp[]): number | null {
  try { return synergiesOf(dungeonOf(ops.reduce((x, op) => applyOp(x, n, op), c), n)).length; } catch { return null; }
}

/** Synergy lines between adjacent tiles of each synergy (for the plan's SVG layer). */
export function synergyLinks(d: Parameters<typeof neighbours>[0], synergies: Synergy[]): [number, number][] {
  const out: [number, number][] = [];
  for (const s of synergies) for (const a of s.tiles) for (const b of s.tiles) if (a < b && neighbours(d, a).includes(b) && !out.some(([x, y]) => x === a && y === b)) out.push([a, b]);
  return out;
}
const tileName = (t: Pick<BoardTile, 'kind' | 'trap'>) => (t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : tileText(t.kind).name);
/** A tile's player-facing name: the room's human name, the trap type, or the tile kind (no slot numbers). */
export const tileLabel = (d: DungeonState, slot: number) => { const t = d.tiles[slot]; return !t ? '' : t.kind === 'minion_room' ? roomName(d, slot) : tileName(t); };
const componentName = (x: Component) => (x.kind === 'trap' ? trapText(x.trap!).name : tileText(x.kind).name);
const priceText = (p: { permits: number; gold: number }) => [p.permits ? `${p.permits} permit${p.permits === 1 ? '' : 's'}` : '', p.gold ? `${abbreviate(p.gold)} gold` : ''].filter(Boolean).join(' + ') || 'free';

/**
 * A tray component. With a corridor selected it buys there (`onBuy`). With `pickUp` (the drag-and-drop editor) and no
 * corridor selected it is picked up instead: drag it, or tap it and then a lit place (`carried` while held).
 */
export function TrayItem({ company, d, component, slot, locked, onBuy, pickUp, carried = false }: { company: CompanyState; d: DungeonState; component: Component; slot: number | null; locked: boolean; onBuy: (slot: number) => void; pickUp?: () => void; carried?: boolean }) {
  const price = componentPrice(d, component.id, permitsLeft(d), company); // v0.9.2 R-040: traps at the drawer's price
  const cap = capReached(d, component.kind); // v0.9.2 R-024: build sites and memos are capped per plan
  const block = locked ? 'Locked during a raid' : cap ?? (slot === null ? (pickUp ? null : 'Select an empty corridor') : price.gold > company.gold ? 'Not enough gold' : null);
  return <button type="button" className={`v8-tray-item${carried ? ' dl-carried' : ''}`} data-component={component.id} data-capped={cap ? 'true' : undefined} disabled={!!block} title={block ?? undefined}
    {...(pickUp ? { 'aria-pressed': carried } : {})} onClick={() => { if (slot !== null) onBuy(slot); else pickUp?.(); }}>
    {component.kind === 'trap' ? <TrapIcon trap={component.trap!} /> : <BoardTileIcon id={component.kind} />}
    <b>{componentName(component)}</b>
    <small>{cap ? 'Cap reached' : priceText(price)}</small>
    {cap && <small className="v92-cap-note">{cap}</small>}
  </button>;
}

export function SelectedPanel({ company, n, slot, tile, locked, onOp, onDone, onMove }: { company: CompanyState; n: number; slot: number; tile: BoardTile; locked: boolean; onOp: (op: RemodelOp) => void; onDone: () => void; onMove?: () => void }) {
  const refund = refundOf(tile);
  const bought = !!tile.paid;
  const d = dungeonOf(company, n);
  const left = permitsLeft(d);
  const staffed = tile.kind === 'minion_room' && (d.rooms[String(slot)] ?? []).length > 0;
  return <section className="v8-selected-panel" aria-label={`Selected: ${tileLabel(d, slot)}`}>
    <div className="v8-selected-head">
      {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} /> : <BoardTileIcon id={tile.kind} />}
      <span><b>{tileLabel(d, slot)}{tile.level > 1 ? ` · Lv ${tile.level}` : ''}</b><small>{tile.kind === 'corridor' ? 'empty: buy a component below' : bought ? `bought for ${priceText(tile.paid!)}` : 'standard equipment'}</small></span>
    </div>
    <p className="v4-muted">{tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').description : tileText(tile.kind).description}</p>
    <div className="v8-actions">
      {onMove && tile.kind !== 'corridor' && <button type="button" className="v4-secondary" disabled={locked} onClick={onMove} data-move-selected>Move</button>}
      {tile.kind !== 'corridor' && <button type="button" className="v4-secondary danger" disabled={locked} onClick={() => onOp({ op: 'remove', slot })}>
        Remove{refund.permits || refund.gold ? ` · back ${priceText(refund)}` : ''}</button>}
      {(tile.kind === 'minion_room' || tile.kind === 'trap') && <button type="button" className="v4-buy" disabled={locked || !fitOutAllowed(tile) || left < FRANCHISE.fitPermits}
        onClick={() => onOp({ op: 'fit', slot })}>Fit out Lv {tile.level + 1} · {FRANCHISE.fitPermits} permit</button>}
      <button type="button" className="v4-secondary" onClick={onDone}>Cancel</button>
    </div>
    {/* Q1 item 6 (S5): one short line; the board keeps its room on a phone */}
    {tile.kind !== 'corridor' && <small className="v4-muted">{bought ? `Remove: every permit and ${FRANCHISE.goldRefundPct}% of the gold back.` : 'Remove: nothing back; Reset to standard returns it.'}
      {tile.level > 1 ? ' Levels are kept.' : ''}{(tile.kind === 'minion_room' || tile.kind === 'trap') && fitOutAllowed(tile) ? ` Fit out: +1 level for ${FRANCHISE.fitPermits} permit.` : ''}{(tile.fit ?? 0) > 0 ? ` Fitted out ${tile.fit}/${FRANCHISE.fitCap}.` : ''}{staffed ? ' Staff go to the break room.' : ''}</small>}
  </section>;
}

/** Doc 33 C5 (PR #41): the share card's route chits from the floor plan: the code's glyph and a tone per kind. */
const SHARE_TONE: Partial<Record<string, ShareTile['tone']>> = { trap: 'trap', minion_room: 'room', campfire: 'heal', shrine: 'heal', vault: 'loot', card_shrine: 'loot', start: 'boss' };
export const shareTiles = (tiles: readonly BoardTile[]): ShareTile[] =>
  tiles.slice(0, 40).map(t => ({ glyph: tileCode(t), label: t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : tileText(t.kind).name, tone: SHARE_TONE[t.kind] ?? 'neutral' }));
/**
 * The layout's share card as a PNG file, drawn ahead of the tap (so the Share gesture can open the native sheet), or
 * null where the browser cannot draw it.
 */
function useShareCard(code: string, title: string, tiles: readonly BoardTile[]): File | null {
  const [file, setFile] = useState<File | null>(null);
  const key = `${code}|${title}`;
  useEffect(() => {
    let live = true; setFile(null);
    // a browser that can draw off screen (Safari 16.4+, Chromium); jsdom and older browsers keep the code-only share
    if (typeof document === 'undefined' || typeof OffscreenCanvas === 'undefined') return;
    const chits = shareTiles(tiles);
    renderShareCard({ title, code, tiles: chits, stats: [{ label: 'Tiles', value: String(tiles.length) }, { label: 'Traps', value: String(tiles.filter(t => t.kind === 'trap').length) }] })
      .then(png => { if (live) setFile(new File([png], 'dungeon-layout.png', { type: png.type || 'image/png' })); }, () => {});
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return file;
}

function ShareSection({ code, title, tiles, locked, importText, setImportText, copied, setCopied, onApply }: {
  code: string; title: string; tiles: readonly BoardTile[]; locked: boolean; importText: string; setImportText: (s: string) => void; copied: boolean; setCopied: (b: boolean) => void; onApply: () => void;
}) {
  const card = useShareCard(code, title, tiles);
  const shareCard = () => {
    if (!card) return;
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [card] }) && nav.share) { void nav.share({ files: [card], text: code }).catch(() => {}); return; }
    const url = URL.createObjectURL(card); const a = document.createElement('a');
    a.href = url; a.download = card.name; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section className="v8-share" aria-label="Share layout">
    <h2 className="v8-h">Layout code</h2>
    <label className="v8-field"><span>This floor plan</span>
      <input type="text" readOnly value={code} onFocus={e => e.currentTarget.select()} aria-label="Your layout code" data-layout-code />
    </label>
    <button type="button" className="v4-secondary" onClick={() => {
      void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
    }}>{copied ? 'Copied' : 'Copy code'}</button>
    {card && <button type="button" className="v4-secondary" data-share-card onClick={shareCard}>Share card</button>}
    <label className="v8-field"><span>Apply a layout code</span>
      <input type="text" value={importText} placeholder="DA8-..." onChange={e => setImportText(e.currentTarget.value)} aria-label="Layout code to apply" spellCheck={false} autoCapitalize="off" autoCorrect="off" />
    </label>
    <button type="button" className="v4-secondary" disabled={locked || !importText.trim()} onClick={onApply}>Apply layout</button>
    <small className="v4-muted">Codes carry the floor plan only: your tiles keep their levels and staff where they match. You review the cost before anything changes.</small>
  </section>;
}

/**
 * v0.12 Remodel "Renovate the floor plan" (docs/53 §7.1 decision 2): rebuild this dungeon on any shape unlocked so far.
 * A minimal entry (pick a shape, read what comes back, confirm); Package A turns it into drag-and-drop editing later.
 */
export function RenovatePanel({ company, act, n, locked, drafting }: { company: CompanyState; act: Act; n: number; locked: boolean; drafting: boolean }) {
  const [pick, setPick] = useState<ShapeId | null>(null);
  const d = dungeonOf(company, n);
  const current = d.shape ?? 'ring';
  const shapes = unlockedShapes(company);
  const block = pick ? renovateBlock(company, n, pick) : null;
  const preview = pick && !block ? renovatePreview(company, n, pick) : null;
  return <section className="v12-renovate" aria-label="Renovate the floor plan" data-renovate>
    <h2 className="v8-h">Renovate the floor plan <small>a new shape: rooms and traps keep their levels; bought pieces are sold back</small></h2>
    <p className="v8-hint">Now: <b>{SHAPE_TEXT[current].name}</b>. {shapeFamily(current) === 'run' ? 'The Heart waits at the end of the road.' : 'Bosses come when the alarm rings.'}</p>
    <div className="v12-shape-row" role="group" aria-label="Floor plan shapes">
      {shapes.map(s => <button key={s} type="button" className="v12-shape" data-shape={s} aria-pressed={s === current || s === pick} disabled={locked || drafting || s === current} onClick={() => setPick(s === pick ? null : s)}>
        <b>{SHAPE_TEXT[s].name}</b><small>{shapeFamily(s) === 'run' ? 'Road: the Heart at the end' : 'Loop: alarm bosses'}</small>
      </button>)}
    </div>
    {drafting && <p className="v8-hint">Confirm or discard your draft first: a renovation starts from the plan you have.</p>}
    {pick && <div className="v12-renovate-confirm" role="status">
      <p>{SHAPE_TEXT[pick].blurb}</p>
      {block ? <p className="v8-error">{block}</p> : preview && <p>Your tiles keep their levels and your staff follow their rooms. The plan becomes the shape&rsquo;s standard floor plan{preview.gold || preview.permits ? `; bought components are sold back (${[preview.permits ? `${preview.permits} permit${preview.permits === 1 ? '' : 's'}` : '', preview.gold ? `${abbreviate(preview.gold)} gold` : ''].filter(Boolean).join(', ')})` : ''}{preview.benched ? `; ${preview.benched} monster${preview.benched === 1 ? '' : 's'} go to the break room` : ''}.</p>}
      <div className="v12-renovate-actions">
        <button type="button" className="v4-primary" disabled={!!block || locked || drafting} onClick={() => { const to = pick; setPick(null); act(c => renovateFloorPlan(c, n, to), 'level'); }}>Renovate to {SHAPE_TEXT[pick].name.toLowerCase()}</button>
        <button type="button" className="v4-secondary" onClick={() => setPick(null)}>Cancel</button>
      </div>
    </div>}
  </section>;
}
