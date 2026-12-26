/**
 * Package A 07 (docs/proposals/pkg-A §07): Special Projects on screen.
 *  - `ProjectsChip`: the Projects chip on the Dungeons strip (tickets at a glance); it opens the hub.
 *  - `ProjectsHub`: the two project cards (Hostile Takeover and Overtime) with their tickets and bests.
 *  - `TakeoverView`: the Takeover HUD: the raider, the damage bar with the milestone crates and your best, the board
 *    (BoardStage, read only: the raid's Diorama, or the Classic plan if Settings › Board says so) with his token,
 *    big floating numbers and the Roll button; the result sheet when he leaves.
 *  - `OvertimeView`: the Overtime lobby: the bank, the crew's stamina, the floor ladder, Clock in · floor N and
 *    Clock out · bank it all, with the stop cue.
 * Art is stand-ins from artSlots.ts (the raider, tickets and crates are queue item 20).
 */
import { armTapShield } from '../shell/tapShield'; // REX29-02
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import {
  PROJECTS, bestDungeon, clockIn, clockOut, crewStamina, fileOvertime, fileTakeover, floorMult, floorPay, nextTicketHours, overtimeBest, overtimeBlock, projectsLockLine,
  projectsOpen, startOvertime, startTakeover, takeoverBest, takeoverBlock, takeoverPct, takeoverRoll, ticketsAt, type TakeoverRun,
} from '../../engine/projects';
import type { Act } from '../act';
import { Drawer, useDrawerHold } from '../paper';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { BoardStage } from '../board/BoardStage';
import { UiIcon } from '../art';
import { StopCue } from '../ux2/StopCue';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { artUrl, type PkgAArt } from './artSlots';
import { useOverlay } from './overlaySeam';
import './projects.css';

const dname = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };
const CRATE_ART: Record<string, PkgAArt> = { supply: 'chestSupply', rare: 'chestRare', legendary: 'chestLegendary' };
const useNow = () => { const [now, setNow] = useState(() => Date.now()); useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []); return now; };

function Ticket({ kind, n }: { kind: 'approval' | 'shift'; n: number }) {
  const url = artUrl(kind === 'approval' ? 'ticketApproval' : 'ticketOvertime');
  return <span className="pa-ticket" data-ticket={kind}>{url ? <img src={url} alt="" aria-hidden="true" draggable={false} /> : null}<b>{n}</b></span>;
}

/** The Projects chip on the Dungeons strip. */
export function ProjectsChip({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState<null | 'hub' | 'takeover' | 'overtime'>(null);
  const now = useNow();
  const unlocked = projectsOpen(company);
  const t = ticketsAt(company, now);
  const live = company.projects?.takeover ? 'takeover' : company.projects?.overtime ? 'overtime' : null;
  return <>
    <button type="button" className={`pa-projects-chip${unlocked ? '' : ' locked'}`} data-projects-chip onClick={() => setOpen(live ?? 'hub')}>
      <b><span className="a11y-sr">Special </span>Projects</b>
      {unlocked ? <span className="pa-chip-tickets"><Ticket kind="approval" n={t.approval} /><span className="a11y-sr"> Board approvals, </span><Ticket kind="shift" n={t.shift} /><span className="a11y-sr"> Overtime shifts</span></span> : <small>D{PROJECTS.opensAt} clear<span className="a11y-sr">: {projectsLockLine}</span></small>}
      {live && <span className="pa-dot">!<span className="a11y-sr"> A project is in progress</span></span>}
    </button>
    <Drawer open={open === 'hub'} onClose={() => setOpen(null)} title="Special Projects">
      <ProjectsHub company={company} act={act} now={now} onOpen={k => setOpen(k)} />
    </Drawer>
    {open === 'takeover' && company.projects?.takeover && <TakeoverView company={company} act={act} onClose={() => setOpen(null)} />}
    {open === 'overtime' && company.projects?.overtime && <OvertimeView company={company} act={act} onClose={() => setOpen(null)} />}
  </>;
}

/** The hub: the two project cards. */
export function ProjectsHub({ company, act, now, onOpen }: { company: CompanyState; act: Act; now: number; onOpen: (k: 'takeover' | 'overtime') => void }) {
  if (!projectsOpen(company)) return <p className="pa-locked-line">{projectsLockLine} Two projects wait there: a damage race against a corporate raider, and an endless Overtime shift.</p>;
  const t = ticketsAt(company, now);
  const n = bestDungeon(company);
  const tb = takeoverBlock(company, now), ob = overtimeBlock(company, now);
  const best = n ? takeoverBest(company, n) : 0;
  return <div className="pa-hub" data-pkga="projects">
    <section className="pa-card tk">
      <span className="pa-card-kicker">Special Project · damage race</span>
      <div className="pa-card-hero"><RaiderSprite /><div><h3>Hostile Takeover</h3><p>A corporate raider walks {n ? dname(company, n) : 'your best dungeon'} for {PROJECTS.takeover.laps} laps. Every HP you knock off is banked toward the crates. It cannot be lost.</p></div></div>
      <DamageBar pct={best} best={best} />
      <div className="pa-meta"><span>Best: {Math.round(best)}%</span><span><Ticket kind="approval" n={t.approval} /> of {PROJECTS.tickets.cap} Board approvals</span><span>+1 a day{t.approval < PROJECTS.tickets.cap ? ` · next in ${Math.ceil(nextTicketHours(company, now, 'approval'))} h` : ''}</span></div>
      <button type="button" className="v4-primary" data-start-takeover disabled={!!tb && !company.projects?.takeover} onClick={() => { if (!company.projects?.takeover) act(c => startTakeover(c, Date.now()), 'card'); onOpen('takeover'); }}>
        {company.projects?.takeover ? 'Back to the Takeover' : 'Send him in'}<small>{company.projects?.takeover ? 'in progress' : tb ?? 'uses 1 approval · cannot be lost'}</small></button>
    </section>
    <section className="pa-card ot">
      <span className="pa-card-kicker">Special Project · endless</span>
      <div className="pa-card-hero"><span className="pa-ot-mark" aria-hidden="true"><UiIcon name="crew" /></span><div><h3>Overtime</h3><p>Party after party at your boss rooms, each floor {PROJECTS.overtime.floorStepPct}% tougher. They have walked your traps, so they arrive at {PROJECTS.overtime.arrivePct}% HP. The crew&apos;s stamina carries over. Clock out any time and bank the pay.</p></div></div>
      <div className="pa-meta"><span>Best: floor {n ? overtimeBest(company, n) : 0}</span><span><Ticket kind="shift" n={t.shift} /> of {PROJECTS.tickets.cap} shifts</span><span>+1 a day</span></div>
      <button type="button" className="pa-teal" data-start-overtime disabled={!!ob && !company.projects?.overtime} onClick={() => { if (!company.projects?.overtime) act(c => startOvertime(c, Date.now()), 'card'); onOpen('overtime'); }}>
        {company.projects?.overtime ? 'Back to the shift' : 'Open the overtime sheet'}<small>{company.projects?.overtime ? 'in progress' : ob ?? 'uses 1 shift · souls, bones and crates per floor'}</small></button>
    </section>
    <p className="pa-ethics">Tickets wait and never expire (3 at most). Nothing here is bought; banked rewards are yours.</p>
  </div>;
}

function RaiderSprite({ pose = 'idle', size }: { pose?: 'idle' | 'action'; size?: number }) {
  const url = artUrl('raider');
  const style: CSSProperties = { ...(size ? { width: size, height: size } : {}), ...(url ? { backgroundImage: `url("${url}")`, backgroundPosition: pose === 'action' ? '100% 0' : '0 0' } : {}) };
  return <span className={`pa-raider${url ? '' : ' css'}`} aria-hidden="true" style={style} />;
}

/** The damage bar: banked share, the five milestone crates, your best as a dashed line. */
export function DamageBar({ pct, best, dark = false }: { pct: number; best: number; dark?: boolean }) {
  return <div className={`pa-dbar${dark ? ' dark' : ''}`} role="img" aria-label={`Damage ${Math.round(pct)}% of his HP. Best ${Math.round(best)}%.`}>
    <div className="pa-dtrack"><i style={{ width: `${Math.min(100, pct)}%` }} />{best > 0 && <b style={{ left: `${Math.min(100, best)}%` }} />}</div>
    {PROJECTS.takeover.milestones.map((m, k) => { const art = artUrl(CRATE_ART[PROJECTS.takeover.crates[k]!]!); return <span key={m} className={`pa-ms${pct >= m ? ' hit' : ''}`} style={{ left: `${m}%` }}>{art && <img src={art} alt="" draggable={false} />}<small>{m}%</small></span>; })}
  </div>;
}

function Overlay({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  const shown = useOverlay(`pkga-project:${label}`, 'takeover', true, { origin: 'player' });
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(shown, box);
  useBack(shown, onClose);
  useDrawerHold(true);
  if (!shown) return null;
  const node = <div className="pa-overlay" role="dialog" aria-modal="true" aria-label={label} ref={box} data-pkga="project">{children}</div>;
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}

/** The Hostile Takeover HUD. */
export function TakeoverView({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  const t = company.projects?.takeover;
  const [busy, setBusy] = useState(false);
  const [floats, setFloats] = useState<{ key: number; text: string; big: boolean }[]>([]);
  const reduced = prefersReducedMotion();
  const last = useRef<TakeoverRun['last']>(t?.last);
  useEffect(() => {
    if (!t?.last || t.last === last.current) return;
    last.current = t.last;
    if (t.last.hit > 0) { const key = Date.now(); setFloats(f => [...f.slice(-2), { key, text: `−${abbreviate(t.last!.hit)}`, big: t.last!.hit >= t.maxHp * 0.05 }]); window.setTimeout(() => setFloats(f => f.filter(x => x.key !== key)), reduced ? 600 : 1300); }
    announce(`${t.last.text}${t.last.crate ? ` ${t.last.crate.at}% milestone: a ${t.last.crate.chest} crate.` : ''} ${Math.round(takeoverPct(t))}% banked.`, { priority: 1 });
  }, [t?.last]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t) return null;
  const d = dungeonOf(company, t.n);
  const best = takeoverBest(company, t.n);
  const pct = takeoverPct(t);
  const roll = () => { if (busy || t.done) return; setBusy(true); act(takeoverRoll, 'hit'); window.setTimeout(() => setBusy(false), reduced ? 60 : 450); };
  const finish = () => { act(c => { let x = c; for (let g = 0; g < PROJECTS.takeover.maxTurns + 2 && x.projects?.takeover && !x.projects.takeover.done; g++) x = takeoverRoll(x); return x; }, 'card'); };
  const file = () => { act(fileTakeover, 'win'); onClose(); armTapShield(); }; // REX29-02: the rest of the tap train can't hit what is under
  return <Overlay label="Hostile Takeover" onClose={onClose}>
    <header className="pa-top"><button type="button" className="v4-secondary pa-icon" aria-label="Back to the Dungeons (the Takeover waits)" onClick={onClose}>‹</button>
      <h2><small>Special Project · {dname(company, t.n)}</small>Hostile Takeover</h2></header>
    <section className="pa-boss" aria-label="The raider">
      <RaiderSprite size={52} pose={t.last?.hit ? 'action' : 'idle'} />
      <div className="pa-boss-mid">
        <div className="pa-nums-line"><span>Banked <b>{abbreviate(t.dmg)}</b> · {Math.floor(pct)}%</span><span>of {abbreviate(t.maxHp)} HP</span></div>
        <DamageBar pct={pct} best={best} dark />
      </div>
      <div className="pa-lap"><b>Lap {Math.min(PROJECTS.takeover.laps, t.laps + (t.done ? 0 : 1))} of {PROJECTS.takeover.laps}</b><small>Best {Math.round(best)}%</small></div>
    </section>
    <div className="pa-board">
      <BoardStage company={company} d={d} token={{ at: t.pos, look: t.raider.look, classId: t.raider.classId, count: 1, hopping: busy }} monsterHp={t.crewHp} gatesDone={t.gatesDone} follow />
      {floats.map(f => <span key={f.key} className={`pa-float${f.big ? ' big' : ''}`} aria-hidden="true">{f.text}</span>)}
      {t.last?.crate && <div className="pa-chestpop" role="status" key={`${t.turn}`}>{artUrl(CRATE_ART[t.last.crate.chest]!) && <img src={artUrl(CRATE_ART[t.last.crate.chest]!)} alt="" />}<b>{t.last.crate.at}% milestone</b><small>{t.last.crate.chest} crate · {t.last.crate.items} items banked</small></div>}
    </div>
    <p className="pa-step" role="status">{t.last?.text ?? `${t.raider.name}, Acquisitions Team of one, enters the lobby.`}{t.last?.hit ? <b>+{abbreviate(t.last.hit)}</b> : null}</p>
    <nav className="pa-dock2" aria-label="Takeover actions">
      {!t.done ? <>
        <button type="button" className="v4-secondary" data-finish-takeover onClick={finish}>Finish it<small>roll to the end</small></button>
        <button type="button" className="v4-primary pa-roll" data-roll-takeover disabled={busy} onClick={roll}><b>Roll dice</b><small>Every hit is banked</small></button>
      </> : <button type="button" className="v4-primary pa-roll" data-file-takeover onClick={file}><b>File the report</b><small>{Math.round(pct)}% · {t.milestones} crate{t.milestones === 1 ? '' : 's'}</small></button>}
    </nav>
    {t.done && <section className="pa-result" role="status" aria-label="Takeover result">
      <h3>{pct >= 100 ? 'Takeover repelled in full' : 'Takeover repelled'}</h3>
      <p>{abbreviate(t.dmg)} damage · {Math.round(pct)}% of his HP{pct > best ? ' · a new best' : ''}. {t.milestones} crate{t.milestones === 1 ? '' : 's'} banked. He comes back with a new approval; your best carries over.</p>
    </section>}
  </Overlay>;
}

/** The Overtime lobby. */
export function OvertimeView({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  const o = company.projects?.overtime;
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (o?.last) announce(o.last.won ? `Floor ${o.last.floor} repelled: plus ${o.last.souls} souls.` : `Floor ${o.last.floor}: the party got through. The shift is over and the bank is paid.`, { priority: 1 }); }, [o?.last]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!o) return null;
  const n = o.n;
  const stamina = crewStamina(company, o, n);
  const best = overtimeBest(company, n);
  const floors = Array.from({ length: 7 }, (_, i) => o.floor + 3 - i).filter(f => f >= 1);
  const clock = () => { if (busy) return; setBusy(true); act(clockIn, 'card'); window.setTimeout(() => setBusy(false), 300); };
  const out = () => { act(clockOut, 'coin'); };
  const done = () => { act(fileOvertime, 'tap'); onClose(); armTapShield(); }; // REX29-02
  const reached = o.floor - 1;
  return <Overlay label="Overtime" onClose={onClose}>
    <header className="pa-top"><button type="button" className="v4-secondary pa-icon" aria-label="Back to the Dungeons (the shift waits)" onClick={onClose}>‹</button>
      <h2><small>Special Project · {dname(company, n)}</small>Overtime</h2></header>
    <div className="pa-ot-body">
      <div className="pa-bank" aria-label={`Banked: ${o.bank.souls} souls, ${o.bank.bones} bones, ${o.bank.crates} crates`}>
        <div><UiIcon name="soul" /><b>+{abbreviate(o.bank.souls)}</b><small>souls banked</small></div>
        <div><UiIcon name="bones" /><b>+{abbreviate(o.bank.bones)}</b><small>bones banked</small></div>
        <div><UiIcon name="chest" /><b>{o.bank.crates}</b><small>gear crates</small></div>
      </div>
      <div className="pa-stam"><span>Crew stamina {stamina}% · it carries from floor to floor</span><div className="pa-bar teal"><i style={{ width: `${stamina}%` }} /></div></div>
      {o.last && <p className={`pa-ot-last ${o.last.won ? 'won' : 'lost'}`} role="status">{o.last.won ? `Floor ${o.last.floor} repelled at the ${o.last.gate === 'final' ? 'Heart' : o.last.gate === 'mid' ? 'Mid-boss room' : 'Mini-boss room'}: +${o.last.souls} souls, +${o.last.bones} bones${o.last.crate ? ', a gear crate' : ''}.` : `Floor ${o.last.floor}: they got through. The shift is over; everything banked is paid.`}</p>}
      {!o.done && reached >= 5 && <StopCue reason={`Floor ${reached} banked: a good place to clock out.`} onClockOut={out} />}
      <ol className="pa-ladder2" aria-label="Floors">
        {floors.map(f => { const pay = floorPay(n, f); const cls = f < o.floor ? 'done' : f === o.floor && !o.done ? 'now' : ''; return <li key={f} className={`pa-floor ${cls}${f === best ? ' best' : ''}`}>
          <span className="pa-fn"><small>Floor</small>{f}</span>
          <span className="pa-ft"><b>{f < o.floor ? 'Repelled · pay banked' : f === o.floor && !o.done ? `Next: +${Math.round((floorMult(f) / floorMult(1) - 1) * 100)}% stronger party` : `+${Math.round((floorMult(f) / floorMult(1) - 1) * 100)}% stronger party`}</b><small>{pay.crate ? 'Gear crate on this floor' : 'Souls and bones'}{f === best ? ' · your best' : ''}</small></span>
          <span className="pa-fp">{pay.crate ? 'crate' : `+${pay.souls}`}</span>
        </li>; })}
      </ol>
    </div>
    <footer className="pa-dock2">
      {!o.done ? <>
        <button type="button" className="v4-secondary" data-clock-out-ot onClick={out}>Clock out<small>bank it all</small></button>
        <button type="button" className="v4-primary pa-roll" data-clock-in disabled={busy} onClick={clock}><b>Clock in · floor {o.floor}</b><small>one more party</small></button>
      </> : <button type="button" className="v4-primary pa-roll" data-file-overtime onClick={done}><b>File the timesheet</b><small>floor {reached} · paid {o.bank.souls} souls</small></button>}
    </footer>
  </Overlay>;
}
