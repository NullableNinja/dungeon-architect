/**
 * Live events · the raid layer (doc 72 §3): event stickers drawn on the live diorama's own tiles, the hot faces of the
 * next roll, the Multiplier chip (with Auto's setting), the Pending Tray and the Productivity streak. It reads the raid
 * and the slice; it changes only the slice. Shown only during an event on the frontier dungeon.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import {
  EVENT_TEXT, HOOKS, armAuto, casualOn, eventRedTape, eventsHidden, drillLive, expectedBp, hitCount, hotFaces, isFrontierRaid, multiplierCost, raidStickers, setAutoMultiplier, setMultiplier, stepsReached,
  type AutoMultiplier, type HeadlineId, type MultiplierChoice,
} from '../../engine/liveEvents';
import type { Act } from '../act';
import { BinIcon, BpIcon, TapeIcon } from './icons';
import { JACKPOT_ART, STICKER_ART } from './art';
import { eventSfx, eventSfxReady, useEventCue } from './sound';
import { nowClock, openEvents, useClock } from './store';
import './liveEvents.css';

const headlineOf = (instance: string): HeadlineId => (instance.split('@')[0] as HeadlineId) ?? 'shred_week';
/** Whether the raid layer shows for this company right now. */
export function eventRaidOn(c: CompanyState): boolean {
  const ev = c.liveEvents;
  return featureOn('liveEvents') && !!ev?.instance && !!c.raid && isFrontierRaid(c) && !eventsHidden(c);
}
/** Auto's roll arms the Multiplier from the six faces first (RaidView calls this before `rollDie` under autopilot). */
export function armForAuto(c: CompanyState): CompanyState {
  if (!eventRaidOn(c)) return c;
  const { clock, now } = nowClock();
  return armAuto(c, clock, now);
}

/** The board's per-tile decor: a sticker on sticker tiles, the Jackpot bin, and a float on the tile just landed on. */
export function useStickerDecor(c: CompanyState): ((tile: number) => ReactNode) | undefined {
  const ev = c.liveEvents, r = c.raid, on = eventRaidOn(c);
  const instance = ev?.instance ?? '', seed = r?.seed ?? '';
  const stickers = useMemo(() => (on && ev ? raidStickers(c, ev) : null), [on, instance, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = ev?.hit, hitKey = hit && hit.bp > 0 ? `${hit.move}:${hit.tile}:${hit.bp}` : '';
  // E7 (doc 77 §6): a sticker ticks; the Jackpot corner plays its run; at ×5 it is Bullseye (doc 72 §3).
  const isJackpot = !!stickers && !!hit && hit.tile === stickers.jackpot;
  // A sticker plays sticker_peel (pack 3) with the tile cue music-only, so nothing doubles; the Jackpot keeps its cue.
  useEventCue(stickers && hit && hitKey ? `le:${seed}:${hitKey}` : null, !stickers || !hit ? null : isJackpot ? (hit.mult >= 5 ? 'bullseye' : 'jackpot') : 'event_tile', !isJackpot && eventSfxReady() ? { musicOnly: true } : undefined);
  const slipKey = hit && hit.kind === 'slip' ? `${hit.move}:${hit.tile}` : '', peelKey = hitKey && !isJackpot ? hitKey : '';
  useEffect(() => { if (peelKey) eventSfx('sticker_peel'); }, [peelKey]);
  useEffect(() => { if (slipKey) eventSfx('tray_slip'); }, [slipKey]);
  return useMemo(() => {
    if (!stickers) return undefined;
    const text = EVENT_TEXT[headlineOf(instance)];
    return (tile: number) => {
      const jackpot = tile === stickers.jackpot, sticker = stickers.tiles.includes(tile);
      const float = hit && hitKey && hit.tile === tile ? <span key={hitKey} className="le-float" aria-hidden="true">+{Math.round(hit.bp)}{hit.mult > 1 ? ` ×${hit.mult}` : ''}</span> : null;
      if (!jackpot && !sticker) return float ? <span className="le-floatwrap">{float}</span> : null;
      return <span className={`le-sticker ${jackpot ? 'jackpot' : ''}`} data-tile={tile}>
        {(jackpot || sticker) && <><BinIcon size={jackpot ? 22 : 16} jackpot={jackpot} art={(jackpot ? JACKPOT_ART : STICKER_ART)[headlineOf(instance)]} /><b aria-hidden="true">+{jackpot ? HOOKS.bpJackpot : HOOKS.bpEventTile}</b><span className="a11y-sr">{jackpot ? `${text.jackpot}: +${HOOKS.bpJackpot} Brownie Points` : `${text.sticker}: +${HOOKS.bpEventTile} Brownie Points`}</span></>}
        {float}
      </span>;
    };
  }, [stickers, instance, hitKey]); // eslint-disable-line react-hooks/exhaustive-deps
}

const AUTO_LABEL: Record<AutoMultiplier, string> = { off: 'Off', smart: 'Smart', always2: 'Always ×2' };
/** The strip over the roll controls: score, hot faces, the Multiplier chip, the tray and the streak. */
export function EventRaidStrip({ company, act }: { company: CompanyState; act: Act }) {
  const { clock, now } = useClock();
  const [open, setOpen] = useState(false);
  const ev = company.liveEvents;
  const on = eventRaidOn(company);
  const stickers = useMemo(() => (on && ev ? raidStickers(company, ev) : null), [on, ev?.instance, company.raid?.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const drill = !!ev && drillLive(ev, clock, now);
  const casual = casualOn(company, clock); // E3b's Casual Friday: ×5 costs 2
  const faces = stickers ? hotFaces(company, stickers, drill) : null;
  const choose = useCallback((m: MultiplierChoice) => { act(c => (c.liveEvents ? setMultiplier(c, m, casualOn(c, nowClock().clock)) : c), 'tap'); setOpen(false); }, [act]);
  const pop = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [open]);
  if (!on || !ev || !stickers) return null;
  const text = EVENT_TEXT[headlineOf(ev.instance)];
  const step = stepsReached(ev), hits = hitCount(faces), exp = expectedBp(faces, ev);
  return <section className="le-strip" aria-label={`${text.name} on this board`}>
    <div className="le-strip-head">
      <button type="button" className="le-strip-name" onClick={() => openEvents('week', 'Raid')}>
        <b>{text.name}</b><span><BpIcon size={14} />{Math.round(ev.bp).toLocaleString('en-US')} BP · step {step} of {ev.steps}</span>
      </button>
      {drill && <span className="le-badge drill" title="Every corner pays ×3 and every sticker drops a stub">Fire Drill</span>}
      <button type="button" className={`le-mult ${ev.mult > 1 ? 'armed' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span>Multiplier</span><b>×{ev.mult}</b><small><TapeIcon size={13} />{eventRedTape(company)}</small>
      </button>
    </div>
    <div className="le-strip-row">
      <div className="le-faces" role="group" aria-label={faces ? `${hits} of 6 faces hit a sticker${exp > 0 ? `, about ${Math.round(exp)} Brownie Points` : ''}` : 'No roll this turn'}>
        {[1, 2, 3, 4, 5, 6].map(n => { const f = faces?.[n - 1]; return <span key={n} className={`le-face ${f && f.bp > 0 ? (f.bp >= HOOKS.bpJackpot ? 'jackpot' : 'hot') : ''}`} aria-hidden="true"><b>{n}</b><small>{f ? (f.bp > 0 ? `+${f.bp}` : '—') : '·'}</small></span>; })}
      </div>
      <span className="le-tray" role="img" aria-label={`Pending Tray: ${ev.slips} of ${HOOKS.trayMax} slips; streak ${ev.streak}`}>
        {Array.from({ length: HOOKS.trayMax }, (_, i) => <i key={i} className={i < ev.slips ? 'on' : ''} />)}
        <small aria-hidden="true">×{ev.streak}</small>
      </span>
    </div>
    {open && <div className="le-pop" ref={pop} role="dialog" aria-label="Multiplier">
      <p>Spend Red Tape on this roll's Brownie Points. Resets to ×1 after the roll.</p>
      <div className="le-pop-row">
        {([1, 2, 5] as const).map(m => <button key={m} type="button" className={ev.mult === m ? 'on' : ''} disabled={m !== 1 && eventRedTape(company) < multiplierCost(m, casual)} onClick={() => choose(m)}>
          ×{m}<small>{m === 1 ? 'free' : `${multiplierCost(m, casual)} Red Tape`}</small></button>)}
      </div>
      <p className="le-pop-sub">On Auto</p>
      <div className="le-pop-row">
        {(['off', 'smart', 'always2'] as const).map(a => <button key={a} type="button" className={ev.auto === a ? 'on' : ''} onClick={() => act(c => (c.liveEvents ? setAutoMultiplier(c, a) : c), 'tap')}>{AUTO_LABEL[a]}</button>)}
      </div>
      <small className="le-pop-sub">Smart spends ×5 when a roll is worth about 15 BP, ×2 at about 7.</small>
    </div>}
  </section>;
}
