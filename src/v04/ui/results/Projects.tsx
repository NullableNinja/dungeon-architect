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
import { Suspense, lazy, useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { PROJECTS, projectsLockLine, projectsOpen, ticketsAt } from '../../engine/projects';
import type { Act } from '../act';
import { artUrl } from './artSlots';
import './projects.css';

/** What the chip has open: nothing, the hub sheet, or a project's view. */
export type ProjectsOpen = null | 'hub' | 'takeover' | 'overtime';
const loadViews = () => import('./ProjectsViews');
const ProjectsLayer = lazy(loadViews);
/** Fetch the hub's chunk before the tap lands (onPointerDown), so it opens at once. */
const prefetchProjects = () => { void loadViews(); };

const useNow = () => { const [now, setNow] = useState(() => Date.now()); useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []); return now; };

function Ticket({ kind, n }: { kind: 'approval' | 'shift'; n: number }) {
  const url = artUrl(kind === 'approval' ? 'ticketApproval' : 'ticketOvertime');
  return <span className="pa-ticket" data-ticket={kind}>{url ? <img src={url} alt="" aria-hidden="true" draggable={false} /> : null}<b>{n}</b></span>;
}

/** The Projects chip on the Dungeons strip. */
export function ProjectsChip({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState<ProjectsOpen>(null);
  const now = useNow();
  const unlocked = projectsOpen(company);
  const t = ticketsAt(company, now);
  const live = company.projects?.takeover ? 'takeover' : company.projects?.overtime ? 'overtime' : null;
  return <>
    <button type="button" className={`pa-projects-chip${unlocked ? '' : ' locked'}`} data-projects-chip onPointerDown={prefetchProjects} onClick={() => setOpen(live ?? 'hub')}>
      <b><span className="a11y-sr">Special </span>Projects</b>
      {unlocked ? <span className="pa-chip-tickets"><Ticket kind="approval" n={t.approval} /><span className="a11y-sr"> Board approvals, </span><Ticket kind="shift" n={t.shift} /><span className="a11y-sr"> Overtime shifts</span></span> : <small>D{PROJECTS.opensAt} clear<span className="a11y-sr">: {projectsLockLine}</span></small>}
      {live && <span className="pa-dot">!<span className="a11y-sr"> A project is in progress</span></span>}
    </button>
    {open !== null && <Suspense fallback={null}><ProjectsLayer company={company} act={act} open={open} setOpen={setOpen} now={now} /></Suspense>}{/* the hub and views: their own chunk */}
  </>;
}
