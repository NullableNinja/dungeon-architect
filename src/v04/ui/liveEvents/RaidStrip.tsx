/** Live events · the raid strip (lazy chunk; RaidLayer.tsx renders it through React.lazy). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { HOOKS } from '../../engine/liveEvents/config';
import { EVENT_TEXT } from '../../engine/liveEvents/names';
import { drillLive } from '../../engine/liveEvents/drill';
import { expectedBp, hitCount, hotFaces, multiplierCost, raidStickers } from '../../engine/liveEvents/hooks';
import { casualOn } from '../../engine/liveEvents/plugins';
import { eventRedTape } from '../../engine/liveEvents/bank';
import { setAutoMultiplier, setMultiplier } from '../../engine/liveEvents/actions';
import { stepsReached } from '../../engine/liveEvents/track';
import type { HeadlineId } from '../../engine/liveEvents/calendar';
import type { AutoMultiplier, MultiplierChoice } from '../../engine/liveEvents/state';
import type { Act } from '../act';
import { BpIcon, TapeIcon } from './icons';
import { nowClock, openEvents, useClock } from './store';
import { eventRaidOn } from './RaidLayer';
import './liveEvents.css';

const headlineOf = (instance: string): HeadlineId => (instance.split('@')[0] as HeadlineId) ?? 'shred_week';
const AUTO_LABEL: Record<AutoMultiplier, string> = { off: 'Off', smart: 'Smart', always2: 'Always ×2' };
/** The strip over the roll controls: score, hot faces, the Multiplier chip, the tray and the streak. */
export default function EventRaidStripImpl({ company, act }: { company: CompanyState; act: Act }) {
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
  // One line (~36 px, H1 / raid-room.e2e: the board keeps ≥ 55% of the screen): name and BP, the six faces, the Multiplier.
  return <section className={`le-strip ${drill ? 'drill' : ''}`} aria-label={`${text.name} on this board${drill ? ', Fire Drill live' : ''}`}>
    <div className="le-strip-head">
      <button type="button" className="le-strip-name" onClick={() => openEvents('week', 'Raid')}>
        <b>{text.name}</b><span><BpIcon size={13} />{Math.round(ev.bp).toLocaleString('en-US')}</span>
      </button>
      <div className="le-faces" role="img" aria-label={`${faces ? `${hits} of 6 faces hit a sticker${exp > 0 ? `, about ${Math.round(exp)} Brownie Points` : ''}` : 'No roll this turn'}. Step ${step} of ${ev.steps}. Pending Tray ${ev.slips} of ${HOOKS.trayMax}, streak ${ev.streak}.`}>
        {[1, 2, 3, 4, 5, 6].map(n => { const f = faces?.[n - 1]; return <span key={n} className={`le-face ${f && f.bp > 0 ? (f.bp >= HOOKS.bpJackpot ? 'jackpot' : 'hot') : ''}`}>{n}</span>; })}
      </div>
      <button type="button" className={`le-mult ${ev.mult > 1 ? 'armed' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span className="a11y-sr">Multiplier </span><b>×{ev.mult}</b><small><TapeIcon size={12} /> {eventRedTape(company)}<span className="a11y-sr"> Red Tape</span></small>
      </button>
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
