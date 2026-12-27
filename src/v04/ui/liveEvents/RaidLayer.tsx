/**
 * Live events · the raid layer (doc 72 §3): event stickers drawn on the live diorama's own tiles, the hot faces of the
 * next roll, the Multiplier chip (with Auto's setting), the Pending Tray and the Productivity streak. It reads the raid
 * and the slice; it changes only the slice. Shown only during an event on the frontier dungeon.
 */
import { Suspense, lazy, useEffect, useMemo, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { HOOKS } from '../../engine/liveEvents/config';
import { STICKER_TEXT } from '../../engine/liveEvents/stickerText';
import { drillLive } from '../../engine/liveEvents/drill';
import { autoPick, expectedBp, hotFaces, isFrontierRaid, raidStickers } from '../../engine/liveEvents/hooks';
import { casualOn, eventsHidden } from '../../engine/liveEvents/plugins';
import { eventRedTape } from '../../engine/liveEvents/bank';
import type { HeadlineId } from '../../engine/liveEvents/calendar';
import type { Act } from '../act';
import { BinIcon } from './binIcon';
import { JACKPOT_ART, STICKER_ART } from './art';
import { eventSfx, eventSfxReady, useEventCue } from './sound';
import { nowClock } from './store';
import './eager'; // E6's walkthrough check, and the runtime loader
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
  const ev = c.liveEvents!, s = raidStickers(c, ev); if (!s) return c;
  const mult = autoPick(ev.auto, expectedBp(hotFaces(c, s, drillLive(ev, clock, now)), ev), eventRedTape(c), casualOn(c, clock));
  return mult === ev.mult ? c : { ...c, liveEvents: { ...ev, mult } };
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
    const text = STICKER_TEXT[headlineOf(instance)];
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

const RaidStripLazy = lazy(() => import('./lazyCore').then(m => ({ default: m.RaidStrip })));
/** The strip over the roll controls (lazy chunk). Renders nothing unless an event runs on this frontier board. */
export function EventRaidStrip({ company, act }: { company: CompanyState; act: Act }) {
  if (!eventRaidOn(company)) return null;
  return <Suspense fallback={null}><RaidStripLazy company={company} act={act} /></Suspense>;
}
