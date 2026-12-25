// @vitest-environment jsdom
// Package D §2.1 / §2.3: the motion mode (Settings › Motion), the press painted on pointerdown, haptics with a visual
// stand-in on every device, and the primitives keeping their accessible names.
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanMotion, haptic, installPress, motionMode, reducedMotion, setMotionChoice } from '../src/v04/ui/system/feel';
import { prefersReducedMotion } from '../src/v04/ui/juice/motion';
import { Badge, Button, Meter, Segment, Switch } from '../src/v04/ui/system/primitives';
import { readSettings, SETTINGS_KEY } from '../src/v04/ui/V04App';
import { noteGesture } from '../src/v04/ui/sound';

afterEach(() => { setMotionChoice(null); vi.restoreAllMocks(); });

describe('Settings › Motion: Full or Reduced, defaulting to the OS', () => {
  it('follows the OS until the player chooses, and mirrors the mode on <html data-motion>', () => {
    window.matchMedia ??= ((q: string) => ({ matches: false, media: q })) as unknown as typeof window.matchMedia;
    const mq = vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: q.includes('reduce'), media: q } as MediaQueryList));
    setMotionChoice(null);
    expect(motionMode()).toBe('reduced');
    expect(document.documentElement.dataset.motion).toBe('reduced');
    setMotionChoice('full');
    expect(reducedMotion()).toBe(false);
    expect(prefersReducedMotion()).toBe(false); // every older ceremony asks through this one helper
    expect(document.documentElement.dataset.motion).toBe('full');
    mq.mockImplementation(q => ({ matches: false, media: q } as MediaQueryList));
    setMotionChoice('reduced');
    expect(prefersReducedMotion()).toBe(true);
  });
  it('is saved with the other settings; an unknown value means "follow the OS"', () => {
    const store = (v: object) => ({ getItem: (k: string) => (k === SETTINGS_KEY ? JSON.stringify(v) : null) });
    expect(readSettings(store({ motion: 'reduced' })).motion).toBe('reduced');
    expect(readSettings(store({ motion: 'wobbly' })).motion).toBeNull();
    expect(readSettings(undefined).motion).toBeNull();
    expect([cleanMotion('full'), cleanMotion(3)]).toEqual(['full', null]);
  });
});

describe('the press and the haptics', () => {
  it('paints .is-pressed on pointerdown and drops it on release; a disabled control is not pressed', () => {
    installPress();
    const b = document.createElement('button'); b.className = 'ds-press'; document.body.appendChild(b);
    b.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(b.classList.contains('is-pressed')).toBe(true);
    document.dispatchEvent(new Event('pointerup', { bubbles: true }));
    expect(b.classList.contains('is-pressed')).toBe(false);
    b.setAttribute('aria-disabled', 'true');
    b.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(b.classList.contains('is-pressed')).toBe(false);
    b.remove();
  });
  it('every haptic shows its stand-in; only the player’s own tap vibrates', () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
    const el = document.createElement('div');
    haptic('light', el);
    expect(el.classList.contains('ds-hx-light')).toBe(true);
    expect(vibrate).not.toHaveBeenCalled(); // no gesture yet
    noteGesture();
    haptic('medium', el);
    expect(el.classList.contains('ds-hx-jolt')).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(18);
    haptic('nope', el);
    expect(el.classList.contains('ds-hx-nope')).toBe(true);
    expect(vibrate).toHaveBeenCalledTimes(1); // "nope" never buzzes
    delete (navigator as { vibrate?: unknown }).vibrate;
  });
});

describe('the primitives', () => {
  it('a disabled-with-reason button stays focusable and keeps its name', () => {
    const html = renderToStaticMarkup(<Button variant="primary" reason="Not enough gold" aria-label="Hire">Hire</Button>);
    expect(html).toMatch(/aria-disabled="true"/);
    expect(html).not.toMatch(/ disabled=""/);
    expect(html).toMatch(/aria-label="Hire"/);
    expect(html).toMatch(/class="ds-btn ds-btn--primary ds-press"/);
  });
  it('badges, meters, switches and segments render their roles', () => {
    expect(renderToStaticMarkup(<Badge kind="count" free>2</Badge>)).toMatch(/ds-badge--count is-free/);
    expect(renderToStaticMarkup(<Meter value={2} />)).toMatch(/--v:1/);
    expect(renderToStaticMarkup(<Switch checked onChange={() => {}}>Sound</Switch>)).toMatch(/role="switch" aria-checked="true"/);
    const seg = renderToStaticMarkup(<Segment legend="Motion" value="full" options={[{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }]} onChange={() => {}} />);
    expect(seg).toContain('<legend>Motion</legend>');
    expect(seg.match(/aria-pressed="true"/g)).toHaveLength(1);
  });
});
