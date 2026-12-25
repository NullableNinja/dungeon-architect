// Competitor Analysis v2, phase P10 (docs/58 §13.2–13.3 [C10], charter M5): one mode chip ("Auto · 2x") in place of
// v1's Auto toggle and 1/2/4 row. It opens a pop-over with Auto, Watch, the speed and the Auto-pick preset. Watch is
// Auto with nothing asking for a tap until the Field Report, which is a hard stop: it never starts a second visit.
// Skip to the next choice (⏭) plays at 12× until a choice, an elite or the CEO; speed and skip never change a result.
import type { AutoPreset } from '../../engine/siteVisitCore';
import { PresetPicker } from './BuildSheets';
import { Sheet } from './VisitSheets';

/** The skip-to-choice speed (docs/58 §13.3). */
export const RUSH_SPEED = 12;
export const modeLabel = (auto: boolean, watch: boolean, speed: number) => `${watch ? 'Watch' : auto ? 'Auto' : 'Manual'} \u00b7 ${speed}x`;
export function ModeChip({ auto, watch, speed, hint, onOpen }: { auto: boolean; watch: boolean; speed: number; hint: boolean; onOpen: () => void }) {
  return <span className="sv-modewrap">
    <button type="button" className="sv-modechip" data-mode-chip data-auto={auto || undefined} data-watch={watch || undefined} aria-haspopup="dialog"
      aria-label={`Mode: ${modeLabel(auto, watch, speed)}. Change Auto, Watch, the speed and the Auto-pick preset`} onClick={onOpen}>
      <b>{watch ? 'Watch' : auto ? 'Auto' : 'Manual'}</b><small>{speed}x</small></button>
    {hint && speed === 1 && <span className="sv-hint" data-speed-hint aria-hidden="true">Tap to speed up</span>}
  </span>;
}
/** The mode pop-over (docs/58 §13.2): each control 44 px or more. */
export function ModeSheet({ auto, watch, speed, preset, onAuto, onWatch, onSpeed, onPreset, onClose }: {
  auto: boolean; watch: boolean; speed: 1 | 2 | 4; preset: AutoPreset;
  onAuto: (on: boolean) => void; onWatch: (on: boolean) => void; onSpeed: (s: 1 | 2 | 4) => void; onPreset: (p: AutoPreset) => void; onClose: () => void;
}) {
  return <Sheet label="Mode" data="mode">
    <h2>Mode</h2>
    <div className="sv-sheet-sub">How the visit plays. Speed is free and never changes a result.</div>
    <div className="sv-menu-row"><span>Auto<small>Days walk on by themselves; choices take the gold-outlined pick after a visible countdown. Tap any card to overrule it.</small></span>
      <button type="button" className="sv-toggle" aria-pressed={auto} data-auto-toggle onClick={() => onAuto(!auto)}>Auto<br />{auto ? 'on' : 'off'}</button></div>
    <div className="sv-menu-row"><span>Watch<small>Auto, and nothing asks for a tap until the Field Report. It never starts another visit.</small></span>
      <button type="button" className="sv-toggle" aria-pressed={watch} data-watch-toggle onClick={() => onWatch(!watch)}>Watch<br />{watch ? 'on' : 'off'}</button></div>
    <div className="sv-menu-row"><span>Speed<small>1x reads at a person&rsquo;s pace; 4x keeps the quick pace.</small></span>
      <div className="sv-seg" role="group" aria-label="Speed">
        {([1, 2, 4] as const).map(x => <button key={x} type="button" aria-pressed={speed === x} aria-label={`Speed ${x}x`} data-speed={x} onClick={() => onSpeed(x)}>{x}x</button>)}
      </div></div>
    <PresetPicker value={preset} onChange={onPreset} />
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-mode-close onClick={onClose}>Done</button></div>
  </Sheet>;
}
