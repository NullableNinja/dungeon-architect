/**
 * v1 juice R-014 (PRIYA-12, DANA-15): the hire moment. Instead of a button greying out to "Hired", a "Welcome aboard"
 * polaroid drops onto the Hire page, taped at a slight tilt: the recruit in its action pose, its name, its employee
 * number, a first-day quote, where it was posted and a HIRED stamp. A new type adds NEW SPECIES foil; an Exit Interview
 * hire says so. Tap anywhere (or Back) to file it. Reduced motion shows it without the drop.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { monsterText } from '../../engine/content';
import { monsterRarity } from '../../engine/recruit';
import { MonsterSprite } from '../art05';
import { useBack } from '../nav';
import { useDrawerHold } from '../paper';
import { useDialogFocus } from '../focus'; // v1.0 W5 R-033
import { postText } from '../reward/moments';
import { RARITY_NAMES } from '../RosterUi';
import { buzz } from '../sound';
import { prefersReducedMotion } from './motion';
import { useCues } from './sfx';
import './juice.css';

export interface Welcome { uid: string; employeeNo: number; newSpecies: boolean; voucher: boolean }
/** The recruit a hire added (before → after), or null when nothing was hired. */
export function welcomeFor(before: CompanyState, after: CompanyState, voucher: boolean): Welcome | null {
  const had = new Set(before.monsters.map(m => m.uid));
  const idx = after.monsters.findIndex(m => !had.has(m.uid));
  if (idx < 0) return null;
  const m = after.monsters[idx]!;
  return { uid: m.uid, employeeNo: idx + 1, newSpecies: !before.monsters.some(x => x.type === m.type), voucher };
}

export function WelcomeAboard({ company, welcome: w, onDone, onViewCrew }: { company: CompanyState; welcome: Welcome; onDone: () => void; onViewCrew?: () => void }) {
  const done = useRef(onDone); done.current = onDone;
  const filed = useRef(false);
  const close = () => {
    if (filed.current) return false;
    filed.current = true;
    done.current();
    return true;
  };
  const reduced = useRef(prefersReducedMotion()).current;
  useDrawerHold(true);
  useBack(true, close);
  const box = useRef<HTMLDivElement>(null), file = useRef<HTMLButtonElement>(null); // v1.0 W5 R-033: take, trap, return focus
  useDialogFocus(true, box, file);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  useCues(w.uid, reduced ? [[0, 'stamp']] : [[0, 'paper_rustle'], [420, 'stamp'], ...(w.newSpecies ? [[620, 'foil_flash', { rarity: 'rare' }] as const] : [])]);
  const m = company.monsters.find(x => x.uid === w.uid);
  if (!m || typeof document === 'undefined') return null;
  const text = monsterText(m.type), rarity = monsterRarity(m);
  const name = m.name ?? text.name;
  const card = <div className={`jc-welcome ${reduced ? 'jc-still' : ''}`} role="dialog" aria-modal="true" aria-label={`Welcome aboard, ${name}`} data-welcome={m.uid} ref={box} onClick={() => { buzz(10); close(); }}>
    <figure className={`jc-welcome-card ${w.newSpecies ? 'jc-foil' : ''}`} style={{ '--rc': `var(--r-${rarity})` } as CSSProperties}>
      <i className="jc-tape" aria-hidden="true" />
      <small className="jc-kicker">{w.voucher ? 'Exit Interview hire' : 'Welcome aboard'}</small>
      <span className="jc-welcome-photo"><MonsterSprite look={m.look} type={m.type} pose="action" /></span>
      <figcaption>
        <b className="jc-welcome-name">{name}</b>
        <small>{text.name} · {RARITY_NAMES[rarity]} · Employee #{w.employeeNo}</small>
        {text.hireLines[0] && <q>{text.hireLines[0]}</q>}
        {w.voucher && <small className="jc-welcome-voucher">Free, with an Exit Interview voucher.</small>}
        <small className="jc-welcome-post" data-welcome-post>{postText(company, m.uid).replace(/^./, ch => ch.toUpperCase())}</small>
      </figcaption>
      {w.newSpecies && <span className="jc-new-species">New species</span>}
      <span className="jc-hired-stamp" role="img" aria-label="Hired">Hired</span>
    </figure>
    {/* v1.0 W5: a real button, so keyboard and switch users can file it too (the whole card still files on a tap) */}
    {onViewCrew ? <div className="draft-welcome-actions">
      <button type="button" className="v4-secondary" ref={file} onClick={e => { e.stopPropagation(); buzz(10); close(); }}>Done</button>
      <button type="button" className="v4-primary" onClick={e => {
        e.stopPropagation();
        buzz(10);
        if (close()) onViewCrew();
      }}>View crew</button>
    </div> : <button type="button" className="jc-tap-hint" ref={file} onClick={e => { e.stopPropagation(); buzz(10); close(); }}>Tap to file</button>}
  </div>;
  return createPortal(card, document.body);
}
