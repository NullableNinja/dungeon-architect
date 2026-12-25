import { useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { themeText, tileText, trapText } from '../engine/content05';
import { roomName } from '../engine/content07';
import { dungeonName } from '../engine/data05';
import { dungeonOf, type BoardTile, type DungeonState } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import {
  COMPONENTS, FRANCHISE, capReached, componentPrice, dungeonPermits, fitOutAllowed, isStandard, neighbours, permitAllowance, permitsLeft, permitsSpent, refundOf, synergiesOf,
  validateLayout, SYNERGIES, FIRE_CODE_TEXT, SYNERGY_TUNING, synergyIncomePct, type Component, type Synergy, // v0.10 R-025
} from '../engine/franchise';
import {
  applyOp, applyOps, breakRoomNotice, commitRemodel, designedPlans, layoutOp, remodelClosedText, remodelLocked, remodelOpen, remodelPreview, type RemodelOp, type RemodelPreview,
} from '../engine/remodel';
import { BoardTileIcon, TrapIcon } from './art05';
import type { Act } from './act';
import { FloorPlan } from './FloorPlan';
import { useBack } from './nav';
import { REMODEL_REVIEW_REASON } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { Term } from './help/Help'; // v1.0 W4 R-046
import './v09-remodel.css';
import { SHAPE_TEXT, shapeFamily, type ShapeId } from '../engine/board'; // v0.12
import { renovateBlock, renovateFloorPlan, renovatePreview, unlockedShapes } from '../engine/reshape'; // v0.12

/**
 * v0.9 WP-12 Remodel (the Franchise Builder, design docs/superpowers/specs/2026-12-23-v08-franchise-builder-design.md).
 * Full screen over Home for one dungeon. Every edit goes into a DRAFT (a list of engine edits replayed on a copy of the
 * company): swap tiles, buy components, remove, fit out, pick a designed floor plan or paste a layout code. Review shows
 * the cost, refunds, synergies, staff sent to the break room and levels kept in the stockroom; only Confirm changes the
 * live company: commitRemodel banks supervised income first (then withStaffBanking, as every `act` does). Locked while that dungeon is
 * raided. Mounted from Home's Remodel button once the department is open (after Dungeon 4).
 */
export function FranchiseEditor({ company, act, n, onClose }: { company: CompanyState; act: Act; n: number; onClose: () => void }) {
  const [ops, setOps] = useState<RemodelOp[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ lines: string[]; notice: string | null } | null>(null);
  // v0.9.1: a confirm waits for the live company; only a floor plan that actually changed is reported as approved.
  const [pending, setPending] = useState<{ tiles: string; lines: string[]; notice: string | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  useBack(true, review ? () => setReview(false) : onClose);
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
  const glow = [...new Set(synergies.flatMap(s => s.tiles))];
  const links = synergyLinks(d, synergies);
  const tile = selected !== null ? d.tiles[selected] : undefined;
  const name = dungeonName(d.n, themeText(d.theme).name);
  /** Add an edit to the draft if the engine accepts it; otherwise say why. */
  const push = (...next: RemodelOp[]) => {
    if (locked) return;
    try { next.reduce((x, op) => applyOp(x, n, op), draft); setOps([...ops, ...next]); setError(null); setDone(null); setFailed(false); }
    catch (e) { setError((e as Error).message); }
  };
  const onSlot = (slot: number) => {
    if (locked) return;
    if (selected === null) { setSelected(slot); return; }
    if (selected === slot) { setSelected(null); return; }
    const from = selected;
    setSelected(null);
    push({ op: 'swap', a: from, b: slot });
  };
  const confirm = () => {
    if (!preview.ok || pending) return;
    // Bank at the click's clock; act's own withStaffBanking pass (a moment later) then only covers that moment.
    const now = Date.now();
    setPending({ tiles: tilesKey(company, n), lines: summaryLines(preview), notice: breakRoomNotice(preview.toBreakRoom) });
    setDone(null); setFailed(false);
    act(c => commitRemodel(c, n, ops, now), 'level');
    setReview(false); setSelected(null);
  };
  // `act` swallows engine errors (they become a toast), so judge the outcome by the live floor plan after the update.
  useEffect(() => {
    if (!pending) return;
    setPending(null);
    if (tilesKey(company, n) !== pending.tiles) { setDone({ lines: pending.lines, notice: pending.notice }); setOps([]); setError(null); }
    else setFailed(true);
  }, [pending, company, n]);

  if (review) return <div className="v8-editor v9-remodel" role="dialog" aria-modal="true" aria-label={`Review remodel of ${name}`} data-franchise-editor data-remodel-review tabIndex={-1}>
    <header className="v8-head">
      <div><span className="v6-label">Remodel · Dungeon {d.n}</span><h1>Review changes</h1></div>
      <button type="button" className="v4-secondary v8-done" onClick={() => setReview(false)}>Back</button>
    </header>
    <ReviewPanel company={company} n={n} preview={preview} />
    <div className="v9-footer">
      <button type="button" className="v4-secondary" onClick={() => setReview(false)}>Keep editing</button>
      <button type="button" className="v4-primary" disabled={!preview.ok} onClick={confirm} data-remodel-confirm>Confirm remodel{preview.gold < 0 ? ` · ${abbreviate(-preview.gold)} gold` : ''}</button>
    </div>
  </div>;

  return <div className="v8-editor v9-remodel" role="dialog" aria-modal="true" aria-label={`Remodel ${name}`} data-franchise-editor tabIndex={-1}>
    <header className="v8-head">
      <div><span className="v6-label">Remodel · Dungeon {d.n}</span><h1>{name}</h1></div>
      <button type="button" className="v4-secondary v8-done" onClick={onClose}>{ops.length ? 'Discard' : 'Close'}</button>
    </header>
    {closed && <p className="v8-lock v92-preview-note" role="status" data-remodel-closed>Preview only. {remodelClosedText()} Show all features lets you look around; edits wait for the real schedule.</p>}
    {raidLocked && <p className="v8-lock" role="status">The floor plan is locked while this dungeon is being raided. Finish the raid to remodel.</p>}
    {done && <section className="v9-done" role="status" data-remodel-done>
      <b>Remodel approved.</b>
      {done.lines.map(line => <span key={line}>{line}</span>)}
      {done.notice && <p className="v9-notice" data-break-room>{done.notice}</p>}
      <button type="button" className="v4-secondary" onClick={() => setDone(null)}>OK</button>
    </section>}
    <section className="v9-designs" aria-label="Designed floor plans">
      <h2 className="v8-h">Designed floor plans <small>free rearrangements of your own tiles</small></h2>
      <div className="v9-design-row">
        {designs.map(plan => {
          const after = plan.ops.length ? planSynergies(draft, n, plan.ops) : null;
          const none = plan.id === 'standard' ? isStandard(d) : !plan.ops.length;
          return <button type="button" key={plan.id} className="v9-design" data-design={plan.id} disabled={locked || none} onClick={() => { setSelected(null); push(...plan.ops); }}>
            <b>{plan.name}</b>
            <small>{plan.line}</small>
            <i>{none ? (plan.id === 'standard' ? 'In use' : 'Already in place') : plan.id === 'standard' ? 'Restore' : `${after ?? synergies.length} synergies (now ${synergies.length})`}</i>
          </button>;
        })}
      </div>
    </section>
    <RenovatePanel company={company} act={act} n={n} locked={locked} drafting={ops.length > 0} />{/* v0.12 (docs/53 §7.1 decision 2) */}
    <Allowance d={d} />
    <p className="v8-hint">{locked ? 'Showing the current floor plan.' : selected === null ? 'Tap a tile, then another to swap them. Tap an empty corridor to buy a component for it.' : `${tileLabel(d, selected)} selected: tap another tile to swap, or use the options below.`}</p>
    {failed && <p className="v8-error" role="alert" data-remodel-failed>Remodel not applied: nothing was spent and the floor plan is unchanged. Your draft is kept, so you can review it and try again.</p>}
    {error && <p className="v8-error" role="alert">{error}</p>}
    <div className="v8-plan">
      <FloorPlan company={draft} d={d} follow={false} edit={{ selected, onSlot, glow, links, problems: problems.flatMap(p => p.slots), changed: preview.slots }} />
    </div>
    {tile && selected !== null && <SelectedPanel company={draft} n={n} slot={selected} tile={tile} locked={locked} onOp={op => { setSelected(null); push(op); }} onDone={() => setSelected(null)} />}
    <section className="v8-tray" aria-label="Component tray">
      <h2 className="v8-h">Components</h2>
      <p className="v4-muted">{tile?.kind === 'corridor' ? 'Buy for the selected corridor:' : 'Select an empty corridor on the plan to place a component.'}</p>
      <div className="v8-tray-row" tabIndex={0}>
        {COMPONENTS.map(component => <TrayItem key={component.id} company={draft} d={d} component={component} slot={tile?.kind === 'corridor' ? selected : null} locked={locked}
          onBuy={slot => { setSelected(null); push({ op: 'buy', id: component.id, slot }); }} />)}
      </div>
    </section>
    <section className="v8-synergies" aria-label="Synergies">
      <h2 className="v8-h"><Term word="Synergy">Synergies</Term> <small>{synergies.length} active · supervisor income +{synergyIncomePct(d)}% <i>(per kind of synergy)</i></small></h2>
      {synergies.length ? <ul>{synergies.map((s, i) => <li key={`${s.id}-${i}`} data-synergy={s.id}><b>{s.name}</b><span>{s.effect}</span><small>{s.tiles.map(t => tileLabel(d, t)).join(' + ')}</small></li>)}</ul>
        : <p className="v4-muted">No synergies yet. Put traps side by side, a minion room right before a vault, or a campfire beside a minion room.</p>}
    </section>
    <p className="v4-muted small" data-fire-code-rule>{FIRE_CODE_TEXT} Chain Reaction fires one neighbour at {SYNERGY_TUNING.chainPct}%.</p>{/* v0.10 R-025 */}
    <section className="v8-check" aria-label="Floor plan check">
      {problems.length ? <ul role="alert">{problems.map(p => <li key={`${p.code}-${p.message}`}>{p.message}{legacy.has(p.message) ? ' This plan was drawn before the cap: it keeps its tiles but cannot add more.' : ''}</li>)}</ul>
        : <p className="v8-ok">Floor plan approved: every tile is on the route and the fire code is met.</p>}
    </section>
    <ShareSection code={preview.code} locked={locked} importText={importText} setImportText={setImportText} copied={copied} setCopied={setCopied}
      onApply={() => { try { const op = layoutOp(importText); push(op); setImportText(''); } catch (e) { setError((e as Error).message); } }} />
    <div className="v9-footer" data-remodel-footer>
      <span><b>{ops.length ? `${ops.length} change${ops.length === 1 ? '' : 's'}` : 'No changes yet'}</b><small>{ops.length ? costLine(preview) : 'Nothing is spent until you confirm.'}</small></span>
      <button type="button" className="v4-secondary" disabled={!ops.length} onClick={() => { setOps(ops.slice(0, -1)); setSelected(null); setError(null); }}>Undo</button>
      <button type="button" className="v4-primary" disabled={locked || !ops.length} onClick={() => { setSelected(null); setReview(true); }} data-remodel-review-btn>Review<WhyNot reason={!locked && !ops.length ? REMODEL_REVIEW_REASON : null} /></button>
    </div>
  </div>;
}

/** The permit meter for a (draft) dungeon. */
function Allowance({ d }: { d: DungeonState }) {
  const allowance = dungeonPermits(d) /* Package A 05: review perks */, spent = permitsSpent(d), left = permitsLeft(d);
  return <section className="v8-allowance" aria-label="Customisation allowance">
    <div className="v8-meter" role="meter" aria-valuemin={0} aria-valuemax={allowance} aria-valuenow={Math.min(spent, allowance)} aria-label="Permits used">
      <i style={{ width: `${Math.min(100, (spent / Math.max(1, allowance)) * 100)}%` }} />
    </div>
    <p><b>{left} of {allowance} permits left</b><small><Term word="Permit">Permits</Term> are this dungeon’s design budget and come back in full when you remove what they bought. Past the allowance, components cost gold.</small></p>
  </section>;
}

/** The review: what Confirm will do. */
export function ReviewPanel({ company, n, preview }: { company: CompanyState; n: number; preview: RemodelPreview }) {
  const before = dungeonOf(company, n);
  const notice = breakRoomNotice(preview.toBreakRoom);
  const names = (ids: readonly string[]) => ids.map(id => SYNERGIES[id as keyof typeof SYNERGIES]?.name ?? id).join(', ');
  return <div className="v9-review">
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

/** The one-line cost of a draft, for the footer. */
export function costLine(p: RemodelPreview): string {
  const gold = p.gold < 0 ? `${abbreviate(-p.gold)} gold` : p.gold > 0 ? `${abbreviate(p.gold)} gold back` : 'no gold';
  return `${gold} · permits ${p.permitsAfter} of ${p.allowance}${p.toBreakRoom.length ? ` · ${p.toBreakRoom.length} to the break room` : ''}`;
}
/** The live floor plan of dungeon n (a successful remodel always changes it: an unchanged draft cannot be confirmed). */
const tilesKey = (c: CompanyState, n: number) => JSON.stringify(dungeonOf(c, n).tiles);
const summaryLines = (p: RemodelPreview): string[] => [
  `${costLine(p).replace(/^./, ch => ch.toUpperCase())}.`,
  `Synergies ${p.synergiesBefore.length} → ${p.synergiesAfter.length}; supervisor income +${p.incomePctAfter}%.`,
];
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

export function TrayItem({ company, d, component, slot, locked, onBuy }: { company: CompanyState; d: DungeonState; component: Component; slot: number | null; locked: boolean; onBuy: (slot: number) => void }) {
  const price = componentPrice(d, component.id, permitsLeft(d), company); // v0.9.2 R-040: traps at the drawer's price
  const cap = capReached(d, component.kind); // v0.9.2 R-024: build sites and memos are capped per plan
  const block = locked ? 'Locked during a raid' : cap ?? (slot === null ? 'Select an empty corridor' : price.gold > company.gold ? 'Not enough gold' : null);
  return <button type="button" className="v8-tray-item" data-component={component.id} data-capped={cap ? 'true' : undefined} disabled={!!block} title={block ?? undefined} onClick={() => { if (slot !== null) onBuy(slot); }}>
    {component.kind === 'trap' ? <TrapIcon trap={component.trap!} /> : <BoardTileIcon id={component.kind} />}
    <b>{componentName(component)}</b>
    <small>{cap ? 'Cap reached' : priceText(price)}</small>
    {cap && <small className="v92-cap-note">{cap}</small>}
  </button>;
}

export function SelectedPanel({ company, n, slot, tile, locked, onOp, onDone }: { company: CompanyState; n: number; slot: number; tile: BoardTile; locked: boolean; onOp: (op: RemodelOp) => void; onDone: () => void }) {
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
      {tile.kind !== 'corridor' && <button type="button" className="v4-secondary danger" disabled={locked} onClick={() => onOp({ op: 'remove', slot })}>
        Remove{refund.permits || refund.gold ? ` · back ${priceText(refund)}` : ''}</button>}
      {(tile.kind === 'minion_room' || tile.kind === 'trap') && <button type="button" className="v4-buy" disabled={locked || !fitOutAllowed(tile) || left < FRANCHISE.fitPermits}
        onClick={() => onOp({ op: 'fit', slot })}>Fit out Lv {tile.level + 1} · {FRANCHISE.fitPermits} permit</button>}
      <button type="button" className="v4-secondary" onClick={onDone}>Cancel</button>
    </div>
    {tile.kind !== 'corridor' && <small className="v4-muted">{bought ? `Removing returns every permit and ${FRANCHISE.goldRefundPct}% of the gold paid.` : 'Standard equipment is returned to the supplier for nothing; Reset to standard brings it back.'}{tile.level > 1 ? ' Its levels wait in the stockroom for the next room or trap you place here.' : ''}
      {(tile.fit ?? 0) > 0 ? ` Fitted out ${tile.fit}/${FRANCHISE.fitCap} levels with permits.` : ''}{staffed ? ' Its staff would go to the break room.' : ''}</small>}
  </section>;
}

function ShareSection({ code, locked, importText, setImportText, copied, setCopied, onApply }: {
  code: string; locked: boolean; importText: string; setImportText: (s: string) => void; copied: boolean; setCopied: (b: boolean) => void; onApply: () => void;
}) {
  return <section className="v8-share" aria-label="Share layout">
    <h2 className="v8-h">Layout code</h2>
    <label className="v8-field"><span>This floor plan</span>
      <input type="text" readOnly value={code} onFocus={e => e.currentTarget.select()} aria-label="Your layout code" data-layout-code />
    </label>
    <button type="button" className="v4-secondary" onClick={() => {
      void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
    }}>{copied ? 'Copied' : 'Copy code'}</button>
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
    <h2 className="v8-h">Renovate the floor plan <small>pick any shape unlocked so far</small></h2>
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
