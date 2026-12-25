// The system's React primitives (Package D §2.2 step 1): the same names as the ds- classes in system.css. Each keeps
// the element, its children and every aria-* the caller gives, so accessible names never change in a migration.
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** Inline SVG icons (no emoji, no icon font): menu, close, plus, back, next, lock, clock, check. */
const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7',
  lock: 'M5 10.5h14v10H5zM8 10.5V8a4 4 0 0 1 8 0v2.5',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 7.5V12l3 2',
} as const;
export type IconName = keyof typeof PATHS;
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={`ds-i ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={PATHS[name]} /></svg>;
}

type Variant = 'primary' | 'buy' | 'secondary' | 'ghost' | 'icon';
/** The one button: five variants. `reason` makes it disabled-with-reason (aria-disabled, still focusable). */
export function Button({ variant = 'secondary', wide, reason, className = '', onClick, children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; wide?: boolean; reason?: string; children?: ReactNode }) {
  return <button type="button" {...rest} aria-disabled={reason ? true : rest['aria-disabled']} onClick={reason ? undefined : onClick}
    className={`ds-btn ds-btn--${variant} ds-press${wide ? ' ds-btn--wide' : ''} ${className}`.trim()}>{children}</button>;
}

/** Badges: a red dot or count only means something free; ink counts are work waiting; timers are never red. */
export function Badge({ kind, children, free = false, label }: { kind: 'dot' | 'count' | 'timer' | 'lock'; children?: ReactNode; free?: boolean; label?: string }) {
  return <span className={`ds-badge ds-badge--${kind}${free ? ' is-free' : ''}`} aria-hidden={label ? undefined : true} aria-label={label}>
    {kind === 'lock' && <Icon name="lock" />}{kind === 'timer' && <Icon name="clock" />}{children}</span>;
}

/** A meter: a bar filled to `value` (0–1); the number it stands for is always shown next to it by the caller. */
export function Meter({ value, tone = 'crew', className = '' }: { value: number; tone?: 'crew' | 'gold'; className?: string }) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return <span className={`ds-meter${tone === 'gold' ? ' ds-meter--gold' : ''} ${className}`.trim()} aria-hidden="true" style={{ ['--v' as string]: v }}><i /></span>;
}

/** The paper-tab switch (role="switch"), 48 px row, with an optional one-line note. */
export function Switch({ checked, onChange, children, note }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode; note?: ReactNode }) {
  return <button type="button" role="switch" aria-checked={checked} className="ds-switch ds-press" onClick={() => onChange(!checked)}>
    <span>{children}{note && <small>{note}</small>}</span><span className="ds-switch-track" aria-hidden="true" /></button>;
}

/** A segment: 2–4 options, the pressed one raised. A fieldset with a legend names the group. */
export function Segment<T extends string>({ legend, value, options, onChange }: { legend: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return <fieldset className="ds-seg"><legend>{legend}</legend>
    {options.map(o => <button key={o.value} type="button" className="ds-press" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
  </fieldset>;
}
