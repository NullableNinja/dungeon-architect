/**
 * v1.0 S6 (doc 69 step 6, lane 5 Menu MN-1..3): the Menu as the help hub. The HUD's menu button opens one tall sheet:
 * - one search for rooms and rules (Rooms from the A to Z, Rules from the Handbook's questions);
 * - "What should I do next?", the same ranking as the Now cell (./whatNext), with one tap to do it;
 * - the three settings players change most (Text size, Sound, Motion), applied at once;
 * - Handbook, Where did it go?, Everything A to Z and Settings.
 * E6 coach targets (`data-intro`, engine/intro/beats.ts COACH_TARGETS): `menu` on the HUD button, `next-step` on the
 * answer's Go (proposed to E6; the coach layer rings only listed targets, so they are inert until listed).
 */
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { CompanyState } from '../../engine/company';
import { localDateKey } from '../../engine/daily';
import { featureUnlock, isUnlocked, opensAtLabel } from '../../engine/unlocks';
import type { NextStep } from '../../engine/nextStep';
import { dismissOutcome } from '../../engine/raid';
import type { Act } from '../act';
import { UiIcon, uiIconUrl, type UiIconName } from '../art';
import type { TextSize } from '../a11y/textPrefs';
import { KitButton } from '../kit';
import { Drawer } from '../paper';
import { EVERYTHING, type NavTarget } from '../rooms';
import { play } from '../sound';
import { haptic } from '../system/feel';
import type { MotionChoice } from '../system/feel';
import { Icon } from '../system/primitives';
import { MovedSheet } from './Moved';
import { movesFor } from './moved';
import { CHAPTERS, matches } from './questions';
import { pageHidden } from './seen';
import type { PageId } from './handbookCore';
import { runStep, stepTarget } from './runStep';
import { whatNext, type ReadyPrompt, type WhatNext } from './whatNext';
import './hub.css';

export interface QuickSettings { textSize: TextSize; sound: boolean; motion: MotionChoice }
export interface HelpMenuProps {
  company: CompanyState;
  act: Act;
  go: (t: NavTarget) => void;
  quick: QuickSettings;
  onQuick: (patch: Partial<QuickSettings>) => void;
  onSettings: () => void;
  onHandbook: (page?: PageId) => void;
  onAtoZ: () => void;
  /** Reopen the raid in progress (Defend's Resume): "Finish the raid" is then one tap (Q1, what-next spec). */
  onResume?: () => void;
  /** The engine's Ready prompt (progression.readyForNext), once it reaches claude/v1-build; it outranks every row. */
  ready?: ReadyPrompt | null | ((c: CompanyState) => ReadyPrompt | null);
  /**
   * The walkthrough's gate for the answer (`introAllows(company, 'next_step')`, E6): false hides the card (hidden means
   * absent: during Dungeon 1 the walkthrough is the only guide voice). Search, settings and the help rows stay.
   */
  showNext?: boolean;
  /** Fixed time and day (tests and shots); live by default. */
  now?: number;
  today?: string;
}

const img = (name: UiIconName) => (uiIconUrl(name) ? <img src={uiIconUrl(name)} alt="" /> : <UiIcon name={name} />);

/** The HUD's menu button and its help hub sheet. */
export function HelpMenu(p: HelpMenuProps) {
  const [open, setOpen] = useState(false);
  const [moved, setMoved] = useState(false);
  const close = () => setOpen(false);
  return <>
    <button type="button" className="ds-menu ds-press" aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} data-help-menu data-intro="menu"
      onClick={e => { play('tap'); haptic('tick', e.currentTarget); setOpen(o => !o); }}><span><Icon name="menu" /></span></button>
    <Drawer open={open} onClose={close} title="Menu" className="hh-sheet">
      {open && <HelpHub {...p} onClose={close} onMoved={() => { close(); setMoved(true); }} />}
    </Drawer>
    <MovedSheet open={moved} company={p.company} onClose={() => setMoved(false)} onGo={t => { setMoved(false); p.go(t); }} />
  </>;
}

/** The sheet's body (exported for static-markup tests). */
export function HelpHub(p: HelpMenuProps & { onClose: () => void; onMoved: () => void }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  // A function is read only while the menu is open: readyForNext runs scratch raids for each new state.
  const answer = useMemo(() => whatNext(p.company, p.now ?? Date.now(), p.today ?? localDateKey(new Date()), { ready: typeof p.ready === 'function' ? p.ready(p.company) : p.ready }), [p.company, p.now, p.today, p.ready]);
  const run = (s: NextStep) => {
    play('tap'); p.onClose();
    // A finished report covers the board: a row that needs the board files it first (as the report's own Stations link does).
    if (s.id === 'resume-raid' && p.onResume) { p.onResume(); return; } // straight back into the raid, as Defend's Resume
    if (p.company.lastOutcome && s.id !== 'read-report' && stepTarget(s)?.room === 'dungeons') p.act(dismissOutcome);
    runStep(s, { act: p.act, go: p.go });
  };
  const moves = movesFor(p.company).length;
  return <div className="hh">
    <label className="hh-search">{img('help')}
      <input ref={input} type="search" placeholder="Find a room or a rule" aria-label="Find a room or a rule" value={q} onChange={e => setQ(e.target.value)} data-help-search />
    </label>
    {q.trim() ? <SearchResults company={p.company} q={q} onGo={t => { p.onClose(); p.go(t); }} onRule={page => { p.onClose(); p.onHandbook(page); }} /> : <>
      {p.showNext !== false && <NextCard answer={answer} onRun={run} />}
      <div className="hh-section"><h2>Quick settings</h2><small>change at once</small></div>
      <div className="hh-quick">
        <Quick label="Text size" value={p.quick.textSize} options={[['normal', 'Normal'], ['large', 'Large']]} onChange={textSize => p.onQuick({ textSize })} />
        <Quick label="Sound" value={p.quick.sound ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onChange={v => p.onQuick({ sound: v === 'on' })} />
        <Quick label="Motion" value={p.quick.motion} options={[['full', 'Full'], ['reduced', 'Reduced']]} onChange={motion => p.onQuick({ motion })} />
      </div>
      <div className="hh-section"><h2>More help</h2></div>
      <div className="hh-list" role="menu" aria-label="More help" onKeyDown={arrows}>
        <Row icon="handbook" title="Employee Handbook" line="Every rule, as a question" id="handbook" onClick={() => { p.onClose(); p.onHandbook(); }} />
        {moves > 0 && <Row icon="company" title="Where did it go?" line="Rooms and buttons that moved" id="moved" onClick={p.onMoved} />}
        <Row icon="help" title="Everything, A to Z" line="Every room and where it lives" id="everything" onClick={() => { p.onClose(); p.onAtoZ(); }} />
        <Row icon="settings" title="Settings" line="Board, save code, this device" id="settings" onClick={() => { p.onClose(); p.onSettings(); }} />
      </div>
    </>}
  </div>;
}

/** The big answer: what to do, why, what it costs, and one button. */
export function NextCard({ answer, onRun }: { answer: WhatNext; onRun: (s: NextStep) => void }) {
  const s = answer.step;
  if (!s) return <section className="hh-next is-done" data-next-answer="caught-up" aria-label="What should I do next?">
    <span className="hh-next-k">What should I do next?</span>
    <b className="hh-next-t">All caught up</b>
    <span className="hh-next-m">Nothing needs you right now. Press Defend to raid again, or come back when your supervisors have earned.</span>
    <Wait w={answer.waiting} />
  </section>;
  return <section className="hh-next" data-next-answer={answer.kind} data-step={s.id} aria-label="What should I do next?">
    <span className="hh-next-k">What should I do next?</span>
    {answer.context && <span className="hh-next-ctx">{answer.context}</span>}
    <b className="hh-next-t">{s.text}</b>
    <span className="hh-next-m">{s.why}</span>
    <div className="hh-next-foot">
      <span className={`hh-cost${s.free ? ' is-free' : ''}`}>{s.cost}</span>
      <KitButton variant="primary" className="hh-next-go" data-next-go data-intro="next-step" onClick={() => onRun(s)}>{s.free ? 'Go' : 'Do it'}</KitButton>
    </div>
    {answer.more.length > 0 && <ol className="hh-more" aria-label="Also worth doing">
      {answer.more.map(m => <li key={m.id} data-step={m.id}><button type="button" className="hh-more-row ds-press" onClick={() => onRun(m)}>
        <span><b>{m.text}</b><small>{m.cost}</small></span><Icon name="next" /></button></li>)}
    </ol>}
    <Wait w={answer.waiting} />
  </section>;
}

/** "Promotion · Might 60 of 70" with a bar (the lock / progress form; never a cut-off sentence). */
function Wait({ w }: { w: WhatNext['waiting'] }) {
  if (!w) return null;
  return <div className="hh-next-wait" data-waiting><span>{w.text}</span>
    <span className="hh-bar" role="progressbar" aria-label={w.text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(w.progress * 100)}><i style={{ width: `${Math.round(Math.min(1, w.progress) * 100)}%` }} /></span>
  </div>;
}

/** One quick setting: its name, then two options that apply at once (a 56 px row, lane 5 Settings ST-1). */
function Quick<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return <div className="hh-q" role="group" aria-label={label} data-quick={label}><span>{label}</span>
    <span className="hh-seg">{options.map(([v, text]) => <button key={v} type="button" className="ds-press" aria-pressed={v === value} onClick={() => { play('tap'); onChange(v); }}>{text}</button>)}</span>
  </div>;
}

/** Up and Down move between the menu's rows (as the old pop-over did). */
function arrows(e: KeyboardEvent<HTMLDivElement>) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const at = all.indexOf(document.activeElement as HTMLButtonElement);
  all[(at + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
}

function Row({ icon, title, line, id, onClick }: { icon: UiIconName; title: string; line: string; id: string; onClick: () => void }) {
  return <button type="button" role="menuitem" className="hh-row ds-press" data-menu={id} onClick={() => { play('tap'); onClick(); }}>
    {img(icon)}<span><b>{title}</b><small>{line}</small></span><Icon name="next" /></button>;
}

/** Rooms (the A to Z) and Rules (the Handbook's questions) that match, each with where it lives. */
export function SearchResults({ company, q, onGo, onRule }: { company: CompanyState; q: string; onGo: (t: NavTarget) => void; onRule: (page: PageId) => void }) {
  const rooms = EVERYTHING.filter(e => matches(q, e.name, e.where));
  const rules = CHAPTERS.flatMap(ch => ch.rows.filter(r => !pageHidden(company, r.page) && matches(q, r.q, ch.title, r.page.replace(/_/g, ' '))).map(r => ({ ...r, chapter: ch.title })));
  if (!rooms.length && !rules.length) return <p className="hh-empty" data-search-empty>Nothing called “{q.trim()}”. Try one word, like “hire” or “gems”.</p>;
  return <div className="hh-results">
    {rooms.length > 0 && <><p className="hh-cap">Rooms</p><div className="hh-list">
      {rooms.slice(0, 6).map(e => {
        const open = !e.feature || isUnlocked(company, e.feature);
        return open
          ? <button key={e.name} type="button" className="hh-row ds-press" data-result="room" onClick={() => onGo(e.target)}><span><b>{e.name}</b><small>{e.where}</small></span><Icon name="next" /></button>
          : <div key={e.name} className="hh-row is-locked" data-result="room" data-locked={e.feature}><span><b>{e.name}</b><small>{featureUnlock(e.feature!).name} · {opensAtLabel(e.feature!)}</small></span></div>;
      })}
    </div></>}
    {rules.length > 0 && <><p className="hh-cap">Rules</p><div className="hh-list">
      {rules.slice(0, 6).map(r => <button key={r.page} type="button" className="hh-row ds-press" data-result="rule" onClick={() => onRule(r.page)}>
        <span><b>{r.q}</b><small>Handbook · {r.chapter}</small></span><Icon name="next" /></button>)}
    </div></>}
  </div>;
}
