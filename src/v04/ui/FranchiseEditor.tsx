import { useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { themeText, tileText, trapText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf, type BoardTile, type DungeonState } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import {
  COMPONENTS, FRANCHISE, applyLayout, buyComponent, componentPrice, exportLayout, fitOut, fitOutAllowed, importLayout, isStandard, neighbours, permitAllowance,
  permitsLeft, permitsSpent, planLayout, refundOf, removeTile, resetLayout, swapTiles, synergiesOf, validateLayout, type Component, type LayoutPlan, type Synergy,
} from '../engine/franchise';
import { BoardTileIcon, TrapIcon } from './art05';
import type { Act } from './act';
import { FloorPlan } from './FloorPlan';
import { useBack } from './nav';
import './v08.css';

/**
 * v0.8 Franchise Builder (design 2026-12-23): the full-screen Remodel editor for one dungeon's floor plan.
 * Tap a tile, then tap another slot to swap them; with an empty corridor selected, buy a component from the tray.
 * Live synergy highlights, the permit allowance, validation, Reset to standard and shareable layout codes.
 * Mount it from Home (e.g. a "Remodel" button) as `<FranchiseEditor company act n onClose />`.
 */
export function FranchiseEditor({ company, act, n, onClose }: { company: CompanyState; act: Act; n: number; onClose: () => void }) {
  useBack(true, onClose);
  const d = dungeonOf(company, n);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const locked = !!company.raid && company.raid.dungeon === n;
  const synergies = useMemo(() => synergiesOf(d), [d]);
  const problems = useMemo(() => validateLayout(d), [d]);
  const code = useMemo(() => exportLayout(d), [d]);
  const glow = [...new Set(synergies.flatMap(s => s.tiles))];
  const links = synergyLinks(d, synergies);
  const tile = selected !== null ? d.tiles[selected] : undefined;
  const allowance = permitAllowance(d.n), spent = permitsSpent(d), left = permitsLeft(d);
  const name = dungeonName(d.n, themeText(d.theme).name);
  const onSlot = (slot: number) => {
    if (locked) return;
    setConfirmReset(false);
    if (selected === null) { setSelected(slot); return; }
    if (selected === slot) { setSelected(null); return; }
    const from = selected;
    setSelected(null);
    act(c => swapTiles(c, n, from, slot), 'tap');
  };
  return <div className="v8-editor" role="dialog" aria-modal="true" aria-label={`Remodel ${name}`} data-franchise-editor>
    <header className="v8-head">
      <div><span className="v6-label">Franchise Builder · Dungeon {d.n}</span><h1>Remodel {name}</h1></div>
      <button type="button" className="v4-secondary v8-done" onClick={onClose}>Done</button>
    </header>
    <section className="v8-allowance" aria-label="Customisation allowance">
      <div className="v8-meter" role="meter" aria-valuemin={0} aria-valuemax={allowance} aria-valuenow={Math.min(spent, allowance)} aria-label="Permits used">
        <i style={{ width: `${Math.min(100, (spent / Math.max(1, allowance)) * 100)}%` }} />
      </div>
      <p><b>{left} of {allowance} permits left</b><small>Permits are this dungeon’s design budget and come back in full when you remove what they bought. Past the allowance, components cost gold.</small></p>
    </section>
    {locked && <p className="v8-lock" role="status">The floor plan is locked while this dungeon is being raided. Finish the raid to remodel.</p>}
    <p className="v8-hint">{locked ? 'Showing the current floor plan.' : selected === null ? 'Tap a tile, then tap another slot to swap them. Tap an empty corridor to buy a component for it.' : `Slot ${selected} selected: tap another slot to swap, or use the options below.`}</p>
    <div className="v8-plan">
      <FloorPlan company={company} d={d} follow={false} edit={{ selected, onSlot, glow, links, problems: problems.flatMap(p => p.slots) }} />
    </div>
    {tile && selected !== null && <SelectedPanel company={company} act={act} n={n} slot={selected} tile={tile} locked={locked} onDone={() => setSelected(null)} />}
    <section className="v8-tray" aria-label="Component tray">
      <h2 className="v8-h">Components</h2>
      <p className="v4-muted">{tile?.kind === 'corridor' ? `Buy for slot ${selected}:` : 'Select an empty corridor on the plan to place a component.'}</p>
      <div className="v8-tray-row">
        {COMPONENTS.map(component => <TrayItem key={component.id} company={company} d={d} component={component} slot={tile?.kind === 'corridor' ? selected : null} locked={locked}
          onBuy={slot => { setSelected(null); act(c => buyComponent(c, n, component.id, slot), 'level'); }} />)}
      </div>
    </section>
    <section className="v8-synergies" aria-label="Synergies">
      <h2 className="v8-h">Synergies <small>{synergies.length} active · supervisor income +{Math.min(FRANCHISE.incomeMaxPct, FRANCHISE.incomePctPerSynergy * synergies.length)}%</small></h2>
      {synergies.length ? <ul>{synergies.map((s, i) => <li key={`${s.id}-${i}`} data-synergy={s.id}><b>{s.name}</b><span>{s.effect}</span><small>Slots {s.tiles.join(' + ')}</small></li>)}</ul>
        : <p className="v4-muted">No synergies yet. Put traps side by side, a minion room right before a vault, or a campfire beside a minion room.</p>}
    </section>
    <section className="v8-check" aria-label="Floor plan check">
      {problems.length ? <ul role="alert">{problems.map(p => <li key={`${p.code}-${p.message}`}>{p.message}</li>)}</ul>
        : <p className="v8-ok">Floor plan approved: every slot is on the route and the fire code is met.</p>}
    </section>
    <section className="v8-reset">
      <button type="button" className="v4-secondary danger" disabled={locked || isStandard(d)} onClick={() => {
        if (!confirmReset) { setConfirmReset(true); return; }
        setConfirmReset(false); setSelected(null); act(c => resetLayout(c, n), 'tap');
      }}>{confirmReset ? 'Tap again to reset' : 'Reset to standard'}</button>
      <small className="v4-muted">{isStandard(d) ? 'You are using the standard floor plan.' : 'Bought components are sold back; standard tiles go home with their levels.'}</small>
    </section>
    <ShareSection company={company} act={act} n={n} code={code} locked={locked} importText={importText} setImportText={setImportText} copied={copied} setCopied={setCopied} />
  </div>;
}

/** Synergy lines between adjacent tiles of each synergy (for the plan's SVG layer). */
export function synergyLinks(d: Parameters<typeof neighbours>[0], synergies: Synergy[]): [number, number][] {
  const out: [number, number][] = [];
  for (const s of synergies) for (const a of s.tiles) for (const b of s.tiles) if (a < b && neighbours(d, a).includes(b) && !out.some(([x, y]) => x === a && y === b)) out.push([a, b]);
  return out;
}
const tileName = (t: Pick<BoardTile, 'kind' | 'trap'>) => (t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : tileText(t.kind).name);
const componentName = (x: Component) => (x.kind === 'trap' ? trapText(x.trap!).name : tileText(x.kind).name);
const priceText = (p: { permits: number; gold: number }) => [p.permits ? `${p.permits} permit${p.permits === 1 ? '' : 's'}` : '', p.gold ? `${abbreviate(p.gold)} gold` : ''].filter(Boolean).join(' + ') || 'free';

export function TrayItem({ company, d, component, slot, locked, onBuy }: { company: CompanyState; d: DungeonState; component: Component; slot: number | null; locked: boolean; onBuy: (slot: number) => void }) {
  const price = componentPrice(d, component.id);
  const block = locked ? 'Locked during a raid' : slot === null ? 'Select an empty corridor' : price.gold > company.gold ? 'Not enough gold' : null;
  return <button type="button" className="v8-tray-item" data-component={component.id} disabled={!!block} title={block ?? undefined} onClick={() => { if (slot !== null) onBuy(slot); }}>
    {component.kind === 'trap' ? <TrapIcon trap={component.trap!} /> : <BoardTileIcon id={component.kind} />}
    <b>{componentName(component)}</b>
    <small>{priceText(price)}</small>
  </button>;
}

export function SelectedPanel({ company, act, n, slot, tile, locked, onDone }: { company: CompanyState; act: Act; n: number; slot: number; tile: BoardTile; locked: boolean; onDone: () => void }) {
  const refund = refundOf(tile);
  const bought = !!tile.paid;
  const left = permitsLeft(dungeonOf(company, n));
  return <section className="v8-selected-panel" aria-label={`Slot ${slot}`}>
    <div className="v8-selected-head">
      {tile.kind === 'trap' ? <TrapIcon trap={tile.trap ?? 'spikes'} /> : <BoardTileIcon id={tile.kind} />}
      <span><b>{tileName(tile)}{tile.level > 1 ? ` · Lv ${tile.level}` : ''}</b><small>Slot {slot} · {tile.kind === 'corridor' ? 'empty: buy a component below' : bought ? `bought for ${priceText(tile.paid!)}` : 'standard equipment'}</small></span>
    </div>
    <p className="v4-muted">{tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').description : tileText(tile.kind).description}</p>
    <div className="v8-actions">
      {tile.kind !== 'corridor' && <button type="button" className="v4-secondary danger" disabled={locked} onClick={() => { onDone(); act(c => removeTile(c, n, slot), 'tap'); }}>
        Remove{refund.permits || refund.gold ? ` · back ${priceText(refund)}` : ''}</button>}
      {(tile.kind === 'minion_room' || tile.kind === 'trap') && <button type="button" className="v4-buy" disabled={locked || !fitOutAllowed(tile) || left < FRANCHISE.fitPermits}
        onClick={() => act(c => fitOut(c, n, slot), 'level')}>Fit out Lv {tile.level + 1} · {FRANCHISE.fitPermits} permit</button>}
      <button type="button" className="v4-secondary" onClick={onDone}>Cancel</button>
    </div>
    {tile.kind !== 'corridor' && <small className="v4-muted">{bought ? `Removing returns every permit and ${FRANCHISE.goldRefundPct}% of the gold paid.` : 'Standard equipment is returned to the supplier for nothing; Reset to standard brings it back.'}{tile.level > 1 ? ' Its levels are lost.' : ''}
      {(tile.fit ?? 0) > 0 ? ` Fitted out ${tile.fit}/${FRANCHISE.fitCap} levels with permits.` : ''}</small>}
  </section>;
}

function ShareSection({ company, act, n, code, locked, importText, setImportText, copied, setCopied }: {
  company: CompanyState; act: Act; n: number; code: string; locked: boolean; importText: string; setImportText: (s: string) => void; copied: boolean; setCopied: (b: boolean) => void;
}) {
  const preview = useMemo((): { plan: LayoutPlan } | { error: string } | null => {
    if (!importText.trim()) return null;
    try { return { plan: planLayout(company, n, importLayout(importText)) }; } catch (e) { return { error: (e as Error).message }; }
  }, [company, n, importText]);
  return <section className="v8-share" aria-label="Share layout">
    <h2 className="v8-h">Layout code</h2>
    <label className="v8-field"><span>Your floor plan</span>
      <input type="text" readOnly value={code} onFocus={e => e.currentTarget.select()} aria-label="Your layout code" />
    </label>
    <button type="button" className="v4-secondary" onClick={() => {
      void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
    }}>{copied ? 'Copied' : 'Copy code'}</button>
    <label className="v8-field"><span>Apply a layout code</span>
      <input type="text" value={importText} placeholder="DA8-..." onChange={e => setImportText(e.currentTarget.value)} aria-label="Layout code to apply" spellCheck={false} autoCapitalize="off" autoCorrect="off" />
    </label>
    {preview && 'error' in preview && <p className="v8-error" role="alert">{preview.error}</p>}
    {preview && 'plan' in preview && <p className="v4-muted" data-layout-plan>
      {preview.plan.buy.length ? `Buys ${preview.plan.buy.length} component${preview.plan.buy.length === 1 ? '' : 's'} (${priceText({ permits: preview.plan.permits, gold: preview.plan.gold })}).` : 'Uses only tiles you already have.'}
      {preview.plan.remove.length ? ` Removes ${preview.plan.remove.length} tile${preview.plan.remove.length === 1 ? '' : 's'}${preview.plan.refundGold ? ` (back ${abbreviate(preview.plan.refundGold)} gold)` : ''}.` : ''}
    </p>}
    <button type="button" className="v4-primary" disabled={locked || !preview || 'error' in preview} onClick={() => { act(c => applyLayout(c, n, importText), 'level'); setImportText(''); }}>Apply layout</button>
    <small className="v4-muted">Codes carry the floor plan only: tiles keep your levels and staff where they match.</small>
  </section>;
}
