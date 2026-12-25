// Competitor Analysis v2 P7 (docs/58 §6, §13): the build's own surfaces: the Merger scene (a popup in the one overlay
// queue), the visible Epic pity meter, the policy-set line, the Auto-pick preset and the agent's pins. The look is the
// v2 prototype's (docs/proposals/adventurer-mode-v2): the proposal card in teal, the two cards sliding together, the
// APPROVED stamp; reduced motion shows the result at once (docs/58 §13.4).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AUTO_PRESETS, activeSets, epicMeter, pinSlots, pinnable, type AutoPreset, type SiteVisitState } from '../../engine/siteVisitCore';
import { EPIC_PITY, SETS, visitCard, type SetId } from '../../engine/siteVisitData';
import { SKILL_MAX_LEVEL } from '../../engine/skills';
import { cardEffect, cardName, setName, setTierText } from '../../engine/siteVisitText';
import type { ClassId } from '../../engine/types';
import { useOverlay } from '../shell/overlay';
import { useBack } from '../nav';
import { useDialogFocus } from '../focus';
import { stampArtUrl } from '../art';
import { play } from '../sound';
import { CardArt } from './visitArt';

/**
 * A surface the Site Visit opens on top of itself, in the one overlay queue (shell/overlay.ts): it waits its turn,
 * takes focus, closes on Back. Drawn inside the visit's own root, so it sits over the scene and under nothing else.
 */
export function QueuedSurface({ id, kind, open, label, onClose, children, data }: { id: string; kind: 'sheet' | 'popup'; open: boolean; label: string; onClose: () => void; children: ReactNode; data?: string }) {
  // Both answer a tap inside the visit (a card filed, Pin cards), so both take the player's turn at once: the visit
  // itself is open over HQ, whose own sheet may hold the lane; a game-origin popup would wait behind it.
  const shown = useOverlay(`sv:${id}`, 'sheet', open, { origin: 'player' });
  const box = useRef<HTMLElement>(null);
  useBack(shown, onClose);
  useDialogFocus(shown, box);
  if (!shown) return null;
  const surface = <div className="sv-ov-scrim" data-overlay={kind} onClick={kind === 'sheet' ? onClose : undefined}>
    <section ref={box} tabIndex={-1} className={kind === 'popup' ? 'sv-ov-pop' : 'sv-sheet sv-ov-sheet'} role="dialog" aria-modal="true" aria-label={label} data-sheet={data} onClick={e => e.stopPropagation()}>{children}</section>
  </div>;
  // Over the whole visit, not inside the sheet that opened it (that one may be scrolled, or slide in on a transform).
  const host = typeof document !== 'undefined' ? document.querySelector('[data-site-visit] .sv-app') : null;
  return host ? createPortal(surface, host) : surface;
}

// ---------------------------------------------------------------- the Merger scene (docs/58 §6.3)
/** The moment a Merger is filed: the evolved active and its catalyst slide together, the APPROVED stamp, the new card. */
export function MergerScene({ id, auto, speed, reduced, onDone }: { id: string; auto: boolean; speed: number; reduced: boolean; onDone: () => void }) {
  const card = visitCard(id)!;
  const m = card.merger!;
  const [step, setStep] = useState<'apart' | 'in' | 'done'>(reduced ? 'done' : 'apart');
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (reduced) return;
    const s = (ms: number) => ms / Math.max(1, speed);
    const a = window.setTimeout(() => setStep('in'), s(350));
    const b = window.setTimeout(() => { setStep('done'); play('stamp'); }, s(1050));
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [reduced, speed]);
  // Auto files it after a read; a person taps File it.
  useEffect(() => {
    if (!auto || step !== 'done') return;
    const t = window.setTimeout(() => done.current(), Math.max(900, 2200 / Math.max(1, speed)));
    return () => window.clearTimeout(t);
  }, [auto, step, speed]);
  const stamp = stampArtUrl('Approved');
  const active = cardName(m.active, SKILL_MAX_LEVEL), catalyst = cardName(m.catalyst);
  return <QueuedSurface id="merger" kind="popup" open label={`Merger approved: ${cardName(id)}`} onClose={onDone} data="merger">
    <div className="sv-kick sv-kick-teal"><span>Mergers and Acquisitions</span></div>
    <h2>Merger approved: {cardName(id)}</h2>
    <div className="sv-sheet-sub">{active} and {catalyst} are now one card. {catalyst} stays and keeps its own effect.</div>
    <div className="sv-merge" data-step={step} aria-hidden="true">
      <div className="sv-mc sv-mc-a"><CardArt id={m.active} /></div>
      <span className="sv-merge-plus">+</span>
      <div className="sv-mc sv-mc-b"><CardArt id={m.catalyst} /></div>
      <div className="sv-merge-res"><CardArt id={id} /></div>
      {step === 'done' && (stamp ? <img className="sv-merge-stamp" src={stamp} alt="" /> : <span className="sv-merge-stamp sv-stamp-text">APPROVED</span>)}
    </div>
    <p className="sv-merge-ef" data-merger-effect>{cardEffect(id)}</p>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-merger-ok onClick={onDone}>File it</button></div>
  </QueuedSurface>;
}

// ---------------------------------------------------------------- the visible Epic pity (docs/58 §6.5)
export function EpicMeter({ v }: { v: SiteVisitState }) {
  const m = epicMeter(v);
  if (!m) return null;
  const odds = Math.round(EPIC_PITY.step ** m.pity * 10) / 10; // the weight's growth per pick without an Epic (siteVisitCards.json)
  return <div className="sv-pity" data-pity={m.pity} role="img" aria-label={`Epic odds ${odds} times normal. The next Epic is offered within ${m.within} pick${m.within === 1 ? '' : 's'} at most.`}>
    <span className="sv-pity-pips" aria-hidden="true">{Array.from({ length: EPIC_PITY.max }, (_, i) => <i key={i} data-on={i < m.pity || undefined} />)}</span>
    <span className="sv-pity-tx">{m.pity ? <>Epic odds <b>×{odds}</b> · </> : null}next Epic within <b>{m.within}</b> pick{m.within === 1 ? '' : 's'}</span>
  </div>;
}

// ---------------------------------------------------------------- policy sets (docs/58 §6.4)
/** The build row's set line: the best set held ("Wellness Programme ×2: +5% max HP"), or the next one in reach. */
export function setLine(owned: Record<string, number>): string | null {
  const sets = activeSets(owned);
  if (!sets.length) return null;
  const best = [...sets].sort((a, b) => b.n - a.n || a.id.localeCompare(b.id))[0]!;
  const top = SETS[best.id].tiers.filter(t => t.n <= best.n).length - 1;
  return `${setName(best.id)} \u00d7${best.n}: ${setTierText(best.id, top)}${sets.length > 1 ? ` (+${sets.length - 1} more set${sets.length > 2 ? 's' : ''})` : ''}`;
}
/** A set's tag on a card, with how many of it the build holds. */
export const setTag = (id: SetId, held: number) => `${setName(id)}${held ? ` ${held}/4` : ''}`;

// ---------------------------------------------------------------- Auto-pick presets (docs/58 §6.5, §13.2)
const PRESET_NAME: Record<AutoPreset, string> = { balanced: 'Balanced', damage: 'Damage', survival: 'Survival' };
const PRESET_SUB: Record<AutoPreset, string> = { balanced: 'v1\u2019s policy: actives to evolve, then staying power.', damage: 'Actives and attack first.', survival: 'Healing, HP and defence first.' };
export function PresetPicker({ value, onChange }: { value: AutoPreset; onChange: (p: AutoPreset) => void }) {
  return <div className="sv-menu-row sv-preset"><span id="sv-preset-label">Auto-pick leans towards<small>{PRESET_SUB[value]} Auto never signs a pact; it always files a Merger.</small></span>
    <div className="sv-seg sv-seg-preset" role="group" aria-labelledby="sv-preset-label">
      {AUTO_PRESETS.map(p => <button key={p} type="button" aria-pressed={value === p} data-preset={p} onClick={() => { onChange(p); play('tap'); }}>{PRESET_NAME[p]}</button>)}
    </div></div>;
}

// ---------------------------------------------------------------- pins (docs/58 §6.5)
/** The agent's pins: one from Seniority 3, two from Seniority 8; a pinned card is in the first hand of every visit. */
export function PinsRow({ cls, seniority, pins, onOpen }: { cls: ClassId; seniority: number; pins: string[]; onOpen: () => void }) {
  const slots = pinSlots(seniority);
  if (!slots) return <p className="sv-fine" data-pins="locked">Seniority 3 pins a card to this agent: it is in the first hand of every visit. Seniority 8 pins a second.</p>;
  void cls;
  return <div className="sv-pins" data-pins={pins.length}>
    <span className="sv-pins-lbl">Pinned {pins.length}/{slots}</span>
    <span className="sv-pins-list">{pins.length ? pins.map(id => <span key={id} className="sv-tag" data-pin={id}>{cardName(id)}</span>) : <span className="sv-fine">Nothing pinned yet</span>}</span>
    <button type="button" className="sv-btn" data-pin-open onClick={onOpen}>Pin cards</button>
  </div>;
}
export function PinsSheet({ cls, seniority, pins, onSave, onClose }: { cls: ClassId; seniority: number; pins: string[]; onSave: (pins: string[]) => void; onClose: () => void }) {
  const slots = pinSlots(seniority);
  const [sel, setSel] = useState<string[]>(pins);
  const list = pinnable(cls, seniority);
  const toggle = (id: string) => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id].slice(-slots)));
  return <QueuedSurface id="pins" kind="sheet" open label="Pin cards" onClose={onClose} data="pins">
    <h2>Pin cards</h2>
    <div className="sv-sheet-sub">Pick {slots === 1 ? 'one card' : `up to ${slots} cards`}. They are dealt in the first hand of every visit.</div>
    <div className="sv-pin-grid" role="group" aria-label="Cards you can pin">
      {list.map(c => <button key={c.id} type="button" className="sv-pin-card" aria-pressed={sel.includes(c.id)} data-pin-card={c.id} aria-label={`${cardName(c.id)}: ${cardEffect(c.id)}`} onClick={() => toggle(c.id)}>
        <span className="sv-art"><CardArt id={c.id} /></span><span className="sv-nm">{cardName(c.id)}</span></button>)}
    </div>
    <div className="sv-row"><button type="button" className="sv-btn" onClick={onClose}>Cancel</button>
      <button type="button" className="sv-btn" data-primary data-pin-save onClick={() => onSave(sel)}>Pin {sel.length ? sel.length : 'nothing'}</button></div>
  </QueuedSurface>;
}
