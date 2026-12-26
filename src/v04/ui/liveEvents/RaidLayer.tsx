/**
 * Live events · the raid layer (doc 72 §3): event stickers drawn on the live diorama's own tiles, the hot faces of the
 * next roll, the Multiplier chip (with Auto's setting), the Pending Tray and the Productivity streak. It reads the raid
 * and the slice; it changes only the slice. Shown only during an event on the frontier dungeon.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import {
  EVENT_TEXT, HOOKS, armAuto, casualOn, drillLive, expectedBp, hitCount, hotFaces, isFrontierRaid, multiplierCost, nextNeed, raidStickers, setAutoMultiplier, setMultiplier, stepsReached, weekPlan, instanceWeek,
  type AutoMultiplier, type HeadlineId, type MultiplierChoice,
} from '../../engine/liveEvents';
import type { Act } from '../act';
import { BinIcon, BpIcon, TapeIcon } from './icons';
import { nowClock, openEvents, useClock } from './store';
import './liveEvents.css';
import { useCue } from '../music';

const headlineOf = (instance: string): HeadlineId => (instance.split('@')[0] as HeadlineId) ?? 'shred_week';
/** Whether the raid layer shows for this company right now. */
export function eventRaidOn(c: CompanyState): boolean {
  const ev = c.liveEvents;
  return featureOn('liveEvents') && !!ev?.instance && !!c.raid && isFrontierRaid(c);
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
  // E7 (doc 77 §6): a sticker tile ticks; the Jackpot corner plays its run; at ×5 it is Bullseye (doc 72 §3).
  useCue(stickers && hit && hitKey ? `le:${seed}:${hitKey}` : null, !stickers || !hit ? null : hit.tile === stickers.jackpot ? (hit.mult >= 5 ? 'bullseye' : 'jackpot') : 'event_tile');
  return useMemo(() => {
    if (!stickers) return undefined;
    const text = EVENT_TEXT[headlineOf(instance)];
    return (tile: number) => {
      const jackpot = tile === stickers.jackpot, sticker = stickers.tiles.includes(tile);
      const float = hit && hitKey && hit.tile === tile ? <span key={hitKey} className="le-float" aria-hidden="true">+{Math.round(hit.bp)}{hit.mult > 1 ? ` ×${hit.mult}` : ''}</span> : null;
      if (!jackpot && !sticker) return float ? <span className="le-floatwrap">{float}</span> : null;
      return <span className={`le-sticker ${jackpot ? 'jackpot' : ''}`} data-tile={tile}>
        {(jackpot || sticker) && <><BinIcon size={jackpot ? 22 : 16} jackpot={jackpot} /><b aria-hidden="true">+{jackpot ? HOOKS.bpJackpot : HOOKS.bpEventTile}</b><span className="a11y-sr">{jackpot ? `${text.jackpot}: +${HOOKS.bpJackpot} Brownie Points` : `${text.sticker}: +${HOOKS.bpEventTile} Brownie Points`}</span></>}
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
  const step = stepsReached(ev), need = nextNeed(ev), hits = hitCount(faces), exp = expectedBp(faces, ev);
  const week = instanceWeek(ev.instance);
  const season = week !== null ? weekPlan(week) : null;
  return <section className="le-strip" aria-label={`${text.name} on this board`}>
    <div className="le-strip-head">
      <button type="button" className="le-strip-name" onClick={() => openEvents('week')} aria-label={`Open ${text.name}: ${Math.round(ev.bp)} Brownie Points, step ${step} of ${ev.steps}`}>
        <b>{text.name}</b><span><BpIcon size={14} />{Math.round(ev.bp).toLocaleString('en-US')} BP · step {step} of {ev.steps}</span>
      </button>
      {drill && <span className="le-badge drill" title="Every corner pays ×3 and every sticker drops a stub">Fire Drill</span>}
      {season && <span className="le-badge quiet">Season {season.season} · wk {season.seasonWeek}</span>}
    </div>
    <div className="le-faces" role="group" aria-label={faces ? `${hits} of 6 faces hit a sticker` : 'No roll this turn'}>
      {[1, 2, 3, 4, 5, 6].map(n => { const f = faces?.[n - 1]; return <span key={n} className={`le-face ${f && f.bp > 0 ? (f.bp >= HOOKS.bpJackpot ? 'jackpot' : 'hot') : ''}`} aria-hidden="true"><b>{n}</b><small>{f ? (f.bp > 0 ? `+${f.bp}` : '—') : '·'}</small></span>; })}
    </div>
    <div className="le-strip-foot">
      <button type="button" className={`le-mult ${ev.mult > 1 ? 'armed' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span>Multiplier</span><b>×{ev.mult}</b><small><TapeIcon size={13} />{ev.redTape}</small>
      </button>
      <span className="le-read">{faces ? `${hits} of 6 faces hit` : 'No roll this turn'}{faces && exp > 0 ? ` · ~${Math.round(exp)} BP` : ''}</span>
      <span className="le-tray" aria-label={`Pending Tray: ${ev.slips} of ${HOOKS.trayMax} slips; streak ${ev.streak}`}>
        {Array.from({ length: HOOKS.trayMax }, (_, i) => <i key={i} className={i < ev.slips ? 'on' : ''} />)}
        <small>streak {ev.streak}</small>
      </span>
    </div>
    {need.target > 0 && <div className="le-bar" role="progressbar" aria-label="Next step" aria-valuemin={0} aria-valuemax={need.target} aria-valuenow={Math.round(ev.bp)}><i style={{ width: `${Math.min(100, (ev.bp / need.target) * 100)}%` }} /></div>}
    {open && <div className="le-pop" ref={pop} role="dialog" aria-label="Multiplier">
      <p>Spend Red Tape on this roll's Brownie Points. Resets to ×1 after the roll.</p>
      <div className="le-pop-row">
        {([1, 2, 5] as const).map(m => <button key={m} type="button" className={ev.mult === m ? 'on' : ''} disabled={m !== 1 && ev.redTape < multiplierCost(m, casual)} onClick={() => choose(m)}>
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
