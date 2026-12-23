/**
 * v1 juice on the Quarterly Statement: the win and lose stingers (R-008), "So close" plus the one-line reason (R-015),
 * "Your calls" and the best combo (R-041, R-035), and the Grand Opening ceremony on a dungeon clear (R-008). Nothing
 * here offers anything for sale or changes when the next raid starts.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { directorName } from '../../engine/directors';
import { activeDivision } from '../../engine/divisions';
import { dungeonOf } from '../../engine/dungeon';
import type { RaidOutcome } from '../../engine/raid';
import { isUnlocked } from '../../engine/unlocks';
import { boardBackgroundUrl } from '../art05';
import { useBack } from '../nav';
import { useDrawerHold } from '../paper';
import { useDialogFocus } from '../focus'; // v1.0 W5 R-033
import { Confetti } from '../reward/RewardReveal';
import { buzz } from '../sound';
import { journalForOutcome } from './journal';
import { autoBeatMs, prefersReducedMotion } from './motion';
import { countRaid } from './playStats';
import { useCues, type CuePlan } from './sfx';
import { comboLine, lossReason, soCloseLine, yourCalls } from './statement';
import './juice.css';

/** The statement's identity: one stinger, one stats count and one ceremony per raid. */
export const outcomeKey = (c: CompanyState, o: RaidOutcome) => `${c.seed}:${o.dungeon}:${o.raidNo ?? ''}:${c.counters.raids}:${o.partyName}`;

const WIN: CuePlan = [[0, 'win'], [320, 'stamp']];
const LOSE: CuePlan = [[0, 'lose'], [420, 'stamp', { pitch: -3 }]];
const VOID: CuePlan = [[200, 'stamp', { pitch: -5 }]];
const played = new Set<string>();
/** R-008: `win` on APPROVED, `lose` on WRITTEN OFF (a clear leaves the fanfare to the Grand Opening). Counts R-067 raids. */
export function StatementStinger({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  const key = outcomeKey(company, o);
  const [fresh] = useState(() => !played.has(key));
  useEffect(() => { played.add(key); countRaid(key, !!o.cleared && o.won); }, [key, o.cleared, o.won]);
  useCues(fresh ? key : null, o.abandoned ? VOID : o.won ? (o.cleared ? VOID : WIN) : LOSE);
  return null;
}

/** R-015: the near-miss line and the reason, under the headline of a lost raid. */
export function SoClose({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  if (o.won || o.abandoned) return null;
  const j = journalForOutcome(o, company.seed);
  const close = soCloseLine(o, j), why = lossReason(company, o, j);
  if (!close && !why) return null;
  return <div className="jc-so-close" data-so-close={close ? 'yes' : 'no'}>
    {close && <p className="jc-close-line"><b>{close}</b></p>}
    {why && <p className="jc-why" data-loss-reason>{why}</p>}
  </div>;
}

/** R-041 + R-035: what the player chose by hand, and the raid's best trap combo. Hidden when there's nothing to credit. */
export function YourCalls({ company, o }: { company: CompanyState; o: RaidOutcome }) {
  if (o.abandoned) return null;
  const j = journalForOutcome(o, company.seed);
  const calls = yourCalls(j), combo = comboLine(j);
  if (!calls.length && !combo) return null;
  return <section className="jc-calls" aria-label="Your calls" data-your-calls={calls.length}>
    {calls.length > 0 && <><h3>Your calls</h3><ul>{calls.map(line => <li key={line}>{line}</li>)}</ul></>}
    {combo && <p className="jc-best-combo" data-best-combo>{combo}</p>}
  </section>;
}

const opened = new Set<string>();
/**
 * R-008 (PRIYA-01): every dungeon clear gets a Grand Opening. A horned wax seal stamps CLEARED, the dungeon's name is
 * hand-lettered, the next dungeon's blueprint unrolls, paper confetti and the fanfare, then Continue. It holds the
 * statement like a drawer (so Auto-continue's countdown waits under it) and, under Auto-continue, files itself after a
 * short beat. Reduced motion shows the finished card at once, without confetti.
 */
export function GrandOpening({ company, o, autopilot, speed = 1 }: { company: CompanyState; o: RaidOutcome; autopilot: string; speed?: number }) {
  const key = outcomeKey(company, o);
  const [open, setOpen] = useState(() => o.cleared && o.won && !opened.has(key));
  const reduced = useRef(prefersReducedMotion()).current;
  const close = () => { opened.add(key); setOpen(false); };
  useEffect(() => { if (open) opened.add(key); }, [open, key]);
  useDrawerHold(open);
  useBack(open, close);
  const box = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null); // v1.0 W5 R-033: take, trap, return focus
  useDialogFocus(open, box, go);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const auto = autopilot === 'continue';
  useEffect(() => {
    if (!open || !auto) return;
    const t = window.setTimeout(close, autoBeatMs(speed) + 800);
    return () => window.clearTimeout(t);
  }, [open, auto, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  useCues(open ? key : null, reduced ? [[0, 'rankup'], [0, 'stamp']] : [[0, 'rankup'], [620, 'stamp'], [700, 'seal_crack', { rarity: 'epic' }], [1100, 'coin_shower'], [1500, 'page_turn']]);
  if (!open || typeof document === 'undefined') return null;
  const d = dungeonOf(company, o.dungeon);
  const name = dungeonName(d.n, themeText(d.theme).name);
  const next = o.newDungeon && company.dungeons.some(x => x.n === o.newDungeon) ? dungeonOf(company, o.newDungeon) : null;
  const nextName = next ? dungeonName(next.n, themeText(next.theme).name) : null;
  const art = next ? boardBackgroundUrl(next.theme, activeDivision(company)) : undefined;
  const count = company.dungeons.length;
  const lord = o.director?.joined && isUnlocked(company, 'directors') ? directorName(o.director.id) : null;
  const sheet = <div className={`jc-grand ${reduced ? 'jc-still' : ''}`} role="dialog" aria-modal="true" aria-label={`Grand Opening: ${name} cleared`} data-grand-opening={o.dungeon} ref={box}>
    {!reduced && <Confetti delay={1000} />}
    <div className="jc-grand-card">
      <small className="jc-kicker">Grand Opening</small>
      <div className="jc-seal-row">
        <span className="jc-seal" aria-hidden="true" />
        <span className="jc-seal-stamp" role="img" aria-label="Cleared">Cleared</span>
      </div>
      <h2 className="jc-grand-name">{name}</h2>
      <p className="jc-grand-sub">is cleared and open for business. Hire a supervisor to run it for income while you're away.</p>
      {lord && <p className="jc-grand-lord" data-grand-lord><b>{lord}</b> joined the Board of Directors.</p>}
      {nextName && <div className="jc-blueprint" data-next-dungeon={next!.n} style={{ '--jc-next-art': art ? `url("${art}")` : 'none' } as CSSProperties}>
        <small>Next on the floor plan</small>
        <b>{nextName}</b>
        <span>Dungeon {next!.n}</span>
      </div>}
      <p className="jc-tally">Your company now runs {count} dungeon{count === 1 ? '' : 's'}{o.gems ? ` · +${o.gems} gems` : ''}.</p>
      {auto && <p className="v5-autonext">Auto-continue files this in a moment.</p>}
      <button type="button" ref={go} className="v4-primary v4-big jc-continue" onClick={() => { buzz(14); close(); }} data-grand-continue>Continue</button>
    </div>
  </div>;
  return createPortal(sheet, document.body);
}
