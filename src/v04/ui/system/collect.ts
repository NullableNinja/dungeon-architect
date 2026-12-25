// Collect and spend (Package D §6, prototype 04): source → travel → landing → settle.
//   source:  the pressed control bursts (1.12) and "+N" rises at it (32 px brush numerals);
//   travel:  up to 10 chits (12 at most) arc 450 ms, 30 ms apart, ±40 px control points, to the wallet stubs;
//   landing: the first chit releases the odometer (which rolls about 1,200 ms) and fires the tick haptic; each arrival
//            bumps its stub (1.06, the last 1.12) one semitone higher, capped at 8;
//   settle:  "+400K · 1 h 12 min of work" shows under the wallet for 1.5 s.
// The engine pays one frame behind the paint (`afterPaint`, the engine owners' rule): the press, the burst and the
// "+N" reach the screen first. Reduced motion: no travel, the "+N" fades in place, the odometer shows the final number
// with a highlight, and the sounds stay. Everything here is transform and opacity on throwaway elements.
import { abbreviate as abbr } from '../../engine/format';
import { play } from '../sound';
import { haptic, reducedMotion } from './feel';
import { holdOdometer, type HoldKey } from './Odometer';

/** Run `fn` after the next frame has been painted (requestAnimationFrame, then a task), or soon when there are no frames. */
export function afterPaint(fn: () => void): void {
  if (typeof window === 'undefined') { fn(); return; }
  if (typeof window.requestAnimationFrame !== 'function') { window.setTimeout(fn, 0); return; }
  window.requestAnimationFrame(() => window.setTimeout(fn, 0));
}

export type WalletCoin = 'gold' | 'souls';
/** The HUD stub a chit flies to (shell/Hud.tsx marks each with `data-currency`); souls fall back to gold off-screen. */
export function walletStub(k: WalletCoin): Element | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector(`.v4-wallet [data-currency="${k}"]`) ?? (k === 'souls' ? document.querySelector('.v4-wallet [data-currency="gold"]') : null);
}
const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const animates = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === 'function';
const canAnimate = (el: HTMLElement): boolean => typeof el.animate === 'function';

/** A number that rises (or, for a spend, drops) at an element and fades: "+400K", "−37.3K". */
export function floatText(at: Element | null, text: string, kind: 'gain' | 'big' | 'spend' = 'gain'): void {
  if (!at || typeof document === 'undefined') return;
  const r = at.getBoundingClientRect(), p = centre(r);
  const el = document.createElement('b');
  el.className = `ds-float${kind === 'big' ? ' is-big' : kind === 'spend' ? ' is-spend' : ''}`;
  el.setAttribute('aria-hidden', 'true');
  el.dataset.text = text; // drawn by CSS (::before): a fading number is decoration, never page text (axe, screen readers)
  document.body.appendChild(el);
  const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
  const x = Math.max(4, Math.min(window.innerWidth - w - 4, p.x - w / 2)), y = (kind === 'spend' ? r.top : r.top - h * 0.2);
  if (!canAnimate(el)) { el.remove(); return; }
  const travel = reducedMotion() ? 0 : kind === 'spend' ? 18 : -32;
  const a = el.animate([
    { transform: `translate(${x}px, ${y}px)`, opacity: 0 },
    { transform: `translate(${x}px, ${y + travel * 0.3}px)`, opacity: 1, offset: 0.2 },
    { transform: `translate(${x}px, ${y + travel}px)`, opacity: 0 },
  ], { duration: kind === 'spend' ? 650 : 900, easing: 'ease-out', fill: 'forwards' });
  a.onfinish = () => el.remove();
}

/** The caption under the wallet after a collect settles ("+400K · 1 h 12 min of work"), 1.5 s. */
export function walletCaption(text: string): void {
  if (typeof document === 'undefined' || !text) return;
  const wallet = document.querySelector('.v4-wallet');
  if (!wallet) return;
  const r = wallet.getBoundingClientRect();
  const el = document.createElement('span');
  el.className = 'ds-caption';
  el.setAttribute('aria-hidden', 'true');
  el.dataset.text = text;
  el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.bottom + 6}px`;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 1600);
}

function bump(stub: Element | null, last: boolean) {
  if (!animates(stub)) return;
  stub.animate([{ transform: 'scale(1)' }, { transform: `scale(${last ? 1.12 : 1.06})` }, { transform: 'scale(1)' }], { duration: last ? 220 : 140, easing: 'ease-out' });
}

export interface CollectSpec {
  /** Where the money comes from (the pressed button, the pill, the sheet's tally). */
  from: Element | null;
  /** Extra sources that burst 80 ms apart into one shower (the away sheet's rows). */
  rows?: readonly Element[];
  gold?: number;
  souls?: number;
  /** "+N" at the source (defaults to the gold amount). */
  label?: string;
  /** Under the wallet once it settles. */
  caption?: string;
  /** Chits in the air (default 10, at most 12). */
  chits?: number;
  /** The haptic on the press: `light` for one pill, `success` look (medium) for Collect all. */
  press?: 'light' | 'medium';
  /** Hold the wallet's odometers until the first chit lands (default true; false when the engine has already paid). */
  hold?: boolean;
}
export interface CollectRun { /** ms until the first chit lands (the odometer starts) */ landAt: number; /** ms until the last chit lands */ doneAt: number }

/**
 * Play a collect and run `pay` (the engine call) one frame after the press is painted. The wallet's odometers hold
 * their numbers until the first chit lands. Returns when the travel lands, so a sheet can fall after the last chit.
 */
export function collect(spec: CollectSpec, pay: () => void): CollectRun {
  const coins: WalletCoin[] = [...(spec.gold || !spec.souls ? ['gold' as const] : []), ...(spec.souls ? ['souls' as const] : [])];
  const label = spec.label ?? (spec.gold ? `+${shortNum(spec.gold)}` : spec.souls ? `+${shortNum(spec.souls)}` : '');
  if (spec.hold !== false) haptic(spec.press ?? 'light', spec.from);
  const reduced = reducedMotion() || typeof document === 'undefined';
  if (reduced) {
    if (label) floatText(spec.from, label, 'big');
    play('coin_tick');
    afterPaint(pay);
    if (spec.caption) window.setTimeout(() => walletCaption(spec.caption!), 320);
    return { landAt: 0, doneAt: 300 };
  }
  const release = spec.hold === false ? () => {} : holdOdometer(coins as HoldKey[], 1600);
  const sources = [spec.from, ...(spec.rows ?? [])].filter((e): e is Element => !!e);
  sources.forEach((s, i) => { if (animates(s)) s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 200, delay: i * 80, easing: 'ease-out' }); });
  if (label) floatText(spec.from, label, 'big');
  if (spec.hold !== false) { play('coin_shower'); afterPaint(pay); }
  const n = Math.max(1, Math.min(12, spec.chits ?? 10));
  const TRAVEL = 450, STEP = 30, ROW = 80;
  let landed = 0, doneAt = 0;
  for (let i = 0; i < n; i++) {
    const soul = coins.length > 1 && i % 3 === 2;
    const src = sources[i % Math.max(1, sources.length)] ?? null;
    const stub = walletStub(soul ? 'souls' : coins[0]!);
    const delay = i * STEP + (i % Math.max(1, sources.length)) * (sources.length > 1 ? ROW : 0);
    doneAt = Math.max(doneAt, delay + TRAVEL);
    const a = src?.getBoundingClientRect(), b = stub?.getBoundingClientRect();
    const p0 = a ? { x: a.left + a.width * (0.2 + 0.6 * ((i * 37) % 10) / 10), y: a.top + a.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const p2 = b ? centre(b) : { x: window.innerWidth / 2, y: -20 };
    const side = i % 2 ? 1 : -1;
    const c = { x: (p0.x + p2.x) / 2 + side * 40, y: Math.min(p0.y, p2.y) - 40 + ((i * 13) % 20) };
    const chit = document.createElement('i');
    chit.className = `ds-chit${soul ? ' is-soul' : ''}`;
    chit.setAttribute('aria-hidden', 'true');
    document.body.appendChild(chit);
    const at = (t: number) => ({ x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t ** 2 * p2.x, y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t ** 2 * p2.y });
    const frames = [0, 0.25, 0.5, 0.75, 1].map(t => { const q = at(t); return { transform: `translate(${q.x}px, ${q.y}px) scale(${1 - 0.35 * t}) rotate(${Math.round(t * (300 + i * 20))}deg)`, opacity: t < 1 ? 1 : 0.4, offset: t }; });
    const onLand = () => {
      chit.remove();
      const k = landed++;
      if (k === 0) { release(); haptic('tick', stub); }
      bump(stub, k === n - 1);
      play('coin_tick', { pitch: Math.min(8, k) });
      if (k === n - 1 && spec.caption) window.setTimeout(() => walletCaption(spec.caption!), 900);
    };
    if (!canAnimate(chit)) { chit.remove(); window.setTimeout(onLand, delay + TRAVEL); continue; }
    const anim = chit.animate(frames, { duration: TRAVEL, delay, easing: 'cubic-bezier(.4, 0, .9, .6)', fill: 'both' });
    anim.onfinish = onLand;
    anim.oncancel = () => chit.remove();
  }
  return { landAt: TRAVEL, doneAt };
}

/** "−37.3K" at the control that spent it (the HUD odometer ticks down by itself). */
export function spendFloat(at: Element | null, amount: number): void {
  if (amount > 0) floatText(at, `\u2212${shortNum(amount)}`, 'spend');
}
const shortNum = (n: number) => (Math.abs(n) < 100_000 ? Math.floor(n).toLocaleString('en-US') : abbr(n));
