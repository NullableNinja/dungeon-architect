/**
 * v1.0 S6 (bundle budget, doc 78 §1.4 Q3): the Menu sheet's lazy half: search results, quick settings, the help rows
 * and "Where did it go?". ./HelpMenu keeps the button, the search box and "What should I do next?" in the first chunk
 * and prefetches this one on idle, so a first tap rarely waits.
 */
import type { KeyboardEvent } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureUnlock, isUnlocked, opensAtLabel, pendingAnnouncements } from '../../engine/unlocks';
import { UiIcon, uiIconUrl, type UiIconName } from '../art';
import { everythingShown, type NavTarget } from '../rooms';
import { play } from '../sound';
import { Icon } from '../system/primitives';
import type { PageId } from './handbookCore';
import { movesFor } from './moved';
import { CHAPTERS, matches } from './questions';
import { pageHidden } from './seen';
import type { QuickSettings } from './HelpMenu';
export { MovedSheet } from './Moved';

const img = (name: UiIconName) => (uiIconUrl(name) ? <img src={uiIconUrl(name)} alt="" /> : <UiIcon name={name} />);

export interface HubMoreProps {
  company: CompanyState;
  /** The search box's text: results when non-empty, else quick settings and the help rows. */
  q: string;
  quick: QuickSettings;
  onQuick: (patch: Partial<QuickSettings>) => void;
  onGo: (t: NavTarget) => void;
  onRule: (page: PageId) => void;
  onHandbook: () => void;
  onMoved: () => void;
  onAtoZ: () => void;
  onSettings: () => void;
}

/** Below the answer: search results, or quick settings and the help rows (a role="menu"). */
export function HubMore(p: HubMoreProps) {
  if (p.q.trim()) return <SearchResults company={p.company} q={p.q} onGo={p.onGo} onRule={p.onRule} />;
  const moves = movesFor(p.company).length, unread = pendingAnnouncements(p.company).length;
  return <>
    <div className="hh-section"><h2>Quick settings</h2><small>change at once</small></div>
    <div className="hh-quick">
      <Quick label="Text size" value={p.quick.textSize} options={[['normal', 'Normal'], ['large', 'Large']]} onChange={textSize => p.onQuick({ textSize })} />
      <Quick label="Sound" value={p.quick.sound ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onChange={v => p.onQuick({ sound: v === 'on' })} />
      <Quick label="Motion" value={p.quick.motion} options={[['full', 'Full'], ['reduced', 'Reduced']]} onChange={motion => p.onQuick({ motion })} />
    </div>
    <div className="hh-section"><h2>More help</h2></div>
    <div className="hh-list" role="menu" aria-label="More help" onKeyDown={arrows}>
      <Row icon="handbook" title="Employee Handbook" line="Every rule, as a question" id="handbook" onClick={p.onHandbook} />
      {moves > 0 && <Row icon="company" title="Where did it go?" line="Rooms and buttons that moved" id="moved" onClick={p.onMoved} />}
      {/* K1 (the lead's ruling, 2026-12-27): the A to Z opens on "New", the departments not yet read; its row says how many. */}
      <Row icon="help" title="Everything, A to Z" line={unread ? `${unread} new department${unread === 1 ? '' : 's'} to read` : 'Every room and where it lives'} id="everything" onClick={p.onAtoZ} />
      <Row icon="settings" title="Settings" line="Board, save code, this device" id="settings" onClick={p.onSettings} />
    </div>
  </>;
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
  // K1 Phase 3: older names are search words. S6 (audit A35): a place whose own name matches comes first ("replay" finds Replay before Orientation replay).
  const rooms = everythingShown().filter(e => matches(q, e.name, e.where, ...(e.also ?? [])))
    .sort((a, b) => Number(!matches(q, a.name)) - Number(!matches(q, b.name)) || Number(!a.name.toLowerCase().startsWith(q.trim().toLowerCase())) - Number(!b.name.toLowerCase().startsWith(q.trim().toLowerCase())));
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
