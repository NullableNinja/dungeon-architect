// The feel library (Package D §2.1, docs/proposals/pkg-D/01-components/feel.js): the motion mode, the press painted on
// pointerdown, and haptics with a visual stand-in on every device. Presentation only: no game state here.
import { useSyncExternalStore } from 'react';
import { buzz, play, type Sfx } from '../sound';

// ---------- the motion mode: Settings › Motion, Full or Reduced, defaulting to the OS ----------
export type MotionChoice = 'full' | 'reduced';
export const MOTION_CHOICES: readonly MotionChoice[] = ['full', 'reduced'];
/** A stored value that is not a choice means "follow the OS" (null). */
export const cleanMotion = (v: unknown): MotionChoice | null => (MOTION_CHOICES.includes(v as MotionChoice) ? (v as MotionChoice) : null);
const osReduced = (): boolean => {
  try { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
let chosen: MotionChoice | null = null;
const motionListeners = new Set<() => void>();
/** The motion mode in effect: the player's choice, else the OS setting. */
export const motionMode = (): MotionChoice => chosen ?? (osReduced() ? 'reduced' : 'full');
/** True while motion is Reduced (the player chose it, or the OS asks for it and the player chose nothing). */
export const reducedMotion = (): boolean => motionMode() === 'reduced';
/** Set the player's choice (null: follow the OS) and mirror it on <html data-motion>, which system.css reads. */
export function setMotionChoice(choice: MotionChoice | null, root: HTMLElement | null = typeof document === 'undefined' ? null : document.documentElement): void {
  chosen = choice;
  if (root) root.dataset.motion = motionMode();
  for (const l of motionListeners) l();
}
export function useMotionMode(): MotionChoice {
  return useSyncExternalStore(l => { motionListeners.add(l); return () => motionListeners.delete(l); }, motionMode, () => 'full');
}

// ---------- the press: .is-pressed on pointerdown, in the same frame as the touch (D2 §7.9 rule 1) ----------
let pressed: Element | null = null;
let installed = false;
/** The control the player touched or clicked last, and when: a spend floats its "−N" there (system/collect.ts). */
let lastTouch: { el: Element; at: number } | null = null;
/** The control the player pressed within the last `ms` (the button that just spent gold), or null. */
export function recentPress(ms = 800): Element | null {
  return lastTouch && Date.now() - lastTouch.at <= ms && lastTouch.el.isConnected ? lastTouch.el : null;
}
/** Install the one press listener (idempotent). Every `.ds-press` element scales on touch-down and springs back. */
export function installPress(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (installed || !doc) return;
  installed = true;
  const release = () => { pressed?.classList.remove('is-pressed'); pressed = null; };
  const note = (e: Event) => { const t = (e.target as Element | null)?.closest?.('button, [role="button"], a'); if (t) lastTouch = { el: t, at: Date.now() }; };
  doc.addEventListener('click', note, { capture: true, passive: true });
  doc.addEventListener('pointerdown', e => {
    note(e);
    const el = (e.target as Element | null)?.closest?.('.ds-press');
    if (!el || el.getAttribute('aria-disabled') === 'true') return;
    release();
    pressed = el; el.classList.add('is-pressed');
  }, { capture: true, passive: true });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) doc.addEventListener(type, release, { capture: true, passive: true });
}
/** Drop any painted press (a drag that turned into a scroll must not leave a building pressed). */
export function cancelPress(): void { pressed?.classList.remove('is-pressed'); pressed = null; }

// ---------- haptics (D2 §7.6) with the iPhone stand-ins ----------
export type Haptic = 'tick' | 'light' | 'medium' | 'heavy' | 'success' | 'fanfare' | 'nope';
// Package D §7 (the reward ladder) adds heavy, success and fanfare: one buzz each (sound.ts takes a length), and a gold
// ring that bursts from the element on every device (two rings for the fanfare).
const PATTERN: Record<Haptic, number> = { tick: 6, light: 10, medium: 18, heavy: 30, success: 24, fanfare: 40, nope: 0 };
const LOOK: Record<Haptic, string> = { tick: 'ds-hx-tick', light: 'ds-hx-light', medium: 'ds-hx-jolt', heavy: 'ds-hx-jolt', success: 'ds-hx-light', fanfare: 'ds-hx-jolt', nope: 'ds-hx-nope' };
const RINGS: Partial<Record<Haptic, number>> = { heavy: 1, success: 1, fanfare: 2 };
function ring(el: Element, delay: number) {
  const r = el.getBoundingClientRect();
  const o = document.createElement('i');
  o.className = 'ds-hx-ring';
  o.setAttribute('aria-hidden', 'true');
  o.style.left = `${r.left + r.width / 2}px`; o.style.top = `${r.top + r.height / 2}px`;
  o.style.animationDelay = `${delay}ms`;
  document.body.appendChild(o);
  window.setTimeout(() => o.remove(), 700 + delay);
}
function restart(el: Element, cls: string) {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth; // restart the animation
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), 500);
}
/**
 * One haptic per gesture, on commit: Android vibrates (only within the gesture window, sound.ts `buzz`) and every
 * device shows the visual stand-in on `el` (a flash, a thump, a jolt or the "nope" wobble).
 */
export function haptic(name: Haptic, el?: Element | null): void {
  if (PATTERN[name]) buzz(PATTERN[name]);
  if (el && typeof window !== 'undefined') {
    restart(el, LOOK[name]);
    for (let i = 0; i < (RINGS[name] ?? 0); i++) ring(el, i * 160);
  }
}
/** The "nope" for a blocked action: a wobble on the control and the miss sound; no vibration. */
export function nope(el?: Element | null): void { play('miss'); haptic('nope', el); }
/** A tap that commits: the sound plus its haptic. */
export function commit(el: Element | null | undefined, sfx: Sfx = 'tap', h: Haptic = 'tick'): void { play(sfx); haptic(h, el); }
