// v1.0 W5 R-042 (docs/47_ACCESSIBILITY.md): the readable-text options in Settings. Saved with the other settings
// (sound, vibration, speed, autopilot) in localStorage; no company or save change.
import { useEffect, useId } from 'react';

export type FontChoice = 'hand' | 'readable';
export type TextSize = 'normal' | 'large';
export const FONT_CHOICES: readonly FontChoice[] = ['hand', 'readable'];
export const TEXT_SIZES: readonly TextSize[] = ['normal', 'large'];

/** A stored value that is not one of the choices falls back to the default (an old or hand-edited settings blob). */
export const cleanFont = (v: unknown): FontChoice => (FONT_CHOICES.includes(v as FontChoice) ? (v as FontChoice) : 'hand');
export const cleanSize = (v: unknown): TextSize => (TEXT_SIZES.includes(v as TextSize) ? (v as TextSize) : 'normal');

/**
 * Put the choices on <html>: `data-font="readable"` swaps the hand-lettered fonts (Caveat Brush, Patrick Hand, Architects
 * Daughter) for the body face through the theme's font tokens; `data-text-size="large"` raises the root size one step
 * (every size in the theme is in rem, so the whole interface scales). a11y.css holds the rules.
 */
export function applyTextPrefs(font: FontChoice, size: TextSize, root: HTMLElement | null = typeof document === 'undefined' ? null : document.documentElement): void {
  if (!root) return;
  if (font === 'readable') root.dataset.font = 'readable'; else delete root.dataset.font;
  if (size === 'large') root.dataset.textSize = 'large'; else delete root.dataset.textSize;
}
/**
 * R-088: `data-big-text` on <html> while the root text is 150% or more (the browser's or phone's text size, or 200% zoom
 * of text only), so the few fixed-width rows (the bar, the raid's controls) switch to layouts that fit. Measured, not
 * guessed: whatever made the root larger, the layout follows it.
 */
export const BIG_TEXT_PX = 24;
export function markBigText(root: HTMLElement | null = typeof document === 'undefined' ? null : document.documentElement): boolean {
  if (!root || typeof getComputedStyle !== 'function') return false;
  const big = parseFloat(getComputedStyle(root).fontSize) >= BIG_TEXT_PX;
  if (big) root.dataset.bigText = 'true'; else delete root.dataset.bigText;
  return big;
}
export function useTextPrefs(font: FontChoice, size: TextSize): void {
  useEffect(() => { applyTextPrefs(font, size); markBigText(); }, [font, size]);
  useEffect(() => {
    const again = () => markBigText();
    window.addEventListener('resize', again);
    document.addEventListener('visibilitychange', again);
    return () => { window.removeEventListener('resize', again); document.removeEventListener('visibilitychange', again); };
  }, []);
}

/** Settings › Text: a switch for the plain font and a two-step size choice (radio buttons, 44 px rows). */
export function TextSettings({ font, size, onFont, onSize }: { font: FontChoice; size: TextSize; onFont: (f: FontChoice) => void; onSize: (s: TextSize) => void }) {
  const hint = useId();
  return <fieldset className="a11y-text-settings">
    <legend>Text</legend>
    <label className="v4-toggle"><input type="checkbox" checked={font === 'readable'} aria-describedby={hint} onChange={e => onFont(e.target.checked ? 'readable' : 'hand')} /> Readable text</label>
    <p className="v4-muted small v8u-setting-note" id={hint}>Plain letters instead of the hand-lettered titles, buttons and notes.</p>
    <fieldset className="a11y-size"><legend>Text size</legend>
      {TEXT_SIZES.map(s => <label key={s} className="v4-toggle"><input type="radio" name="a11y-text-size" value={s} checked={size === s} onChange={() => onSize(s)} /> {s === 'normal' ? 'Normal' : 'Large'}</label>)}
    </fieldset>
  </fieldset>;
}
