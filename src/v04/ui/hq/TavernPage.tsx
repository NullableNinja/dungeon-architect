/**
 * The Tavern (the six buildings, Tommy-approved 2026-12-26): adventurers only. One scrolling page with sections, never
 * drawers. Competitor Analysis (the visit's status and its one red primary), Adventurers (the heroes you've signed
 * as Field Agents, with their Seniority) and Case Files (the binder). Monster hiring moves to the Monster Mixer (S3).
 */
import { BuildingExpand } from '../kit/expand/BuildingExpand'; // K1, building levels (docs/92): nothing until buildingLevels is on
import type { CompanyState } from '../../engine/company';
import { classText } from '../../engine/content';
import { deptAt, siteVisitsOpen } from '../../engine/siteVisitSave';
import { rosterOf } from '../../engine/siteVisitAgents';
import { seniorityLevel } from '../../engine/siteVisitCore';
import { isUnlocked } from '../../engine/unlocks';
import type { ClassId } from '../../engine/types';
import type { Act } from '../act';
import { ClassGlyph } from '../art05';
import { bestiaryReplacesCaseFiles } from '../bestiary/BestiaryButton';
import { CaseFilesBinder, CaseFilesButton } from '../CaseFiles';
import { LockChip } from '../kit';
import { play } from '../sound';
import { CompetitorSection } from './CompetitorRoom';
import { HeroesSection } from './HeroesSection';
import { ladderOn } from '../../engine/rivalLadder';
import { lockText } from './locks';
import './hq.css';

/** The heroes signed as Field Agents (docs/58 §5), with their Seniority from days on visits; the visit's agent first. */
export function adventurers(c: CompanyState, now: number): { card: string; name: string; cls: ClassId; seniority: number; days: number; away: boolean }[] {
  const d = deptAt(c, now), away = c.siteVisit?.agent.card;
  return rosterOf(d).map(a => { const days = d?.agents[a.card]?.days ?? 0; return { card: a.card, name: a.name, cls: a.cls, seniority: seniorityLevel(days), days, away: a.card === away }; })
    .sort((x, y) => Number(y.away) - Number(x.away) || y.seniority - x.seniority || y.days - x.days);
}

export function TavernPage({ company: c, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const jump = (id: string) => { play('tap'); document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); };
  const open = siteVisitsOpen(c), team = open ? adventurers(c, now()) : [];
  const files = isUnlocked(c, 'case_files');
  // Tommy's "two sides" (2026-12-27): with the rival ladder on, the Tavern is the hero side's home and Heroes come first
  const heroes = open && ladderOn();
  const teamName = heroes ? 'Heroes' : 'Adventurers';
  const teamSec = <section key="team" id="tv-team" data-section="adventurers" className="ho-sec" aria-labelledby="tv-team-h">
    <h3 id="tv-team-h" className="ho-h">{teamName}</h3>
    {!open ? <LockChip what={lockText('site_visits')} />
      : heroes ? <HeroesSection company={c} act={act} now={now()} />
      : team.length ? <ul className="tv-team" aria-label="Your adventurers">{team.map(a => <li key={a.card} className="tv-hero" data-adventurer={a.card} data-away={a.away || undefined}>
        <ClassGlyph classId={a.cls} />
        <span><b>{a.name}</b><small>{classText(a.cls).name} · Seniority {a.seniority}{a.away ? ' · on a Site Visit' : ''}</small></span>
        <i className="hq-lv">{a.days} day{a.days === 1 ? '' : 's'}</i></li>)}</ul>
        : <p className="hq-note" data-no-adventurers>No adventurers signed yet. Start a Site Visit and sign the hero you send: they stay on your roster.</p>}
  </section>;
  const rivalSec = <section key="rivals" id="tv-rivals" data-section="competitor" className="ho-sec" aria-labelledby="tv-rivals-h">
    <h3 id="tv-rivals-h" className="ho-h">Competitor Analysis</h3>
    <CompetitorSection company={c} act={act} now={now} />
  </section>;
  const chips = ([['tv-rivals', 'Competitor Analysis'], ['tv-team', teamName], ['tv-files', 'Case Files']] as const);
  return <div className="v4-screen ho-page tv-page" data-tavern>
    <header className="hq-head"><h2>Tavern</h2><small>{heroes ? 'The hero side: your heroes, their trips and their files' : "Adventurers: the heroes you've beaten and signed"}</small></header>
    <BuildingExpand company={c} act={act} building="tavern" name="Tavern" />
    <nav className="ho-jump k-chiprow" aria-label="Tavern sections">
      {(heroes ? [chips[1], chips[0], chips[2]] : chips).map(([id, name]) =>
        <button key={id} type="button" className="k-chip ds-press" data-ho-jump={id} onClick={() => jump(id)}><span>{name}</span></button>)}
    </nav>
    {heroes ? [teamSec, rivalSec] : [rivalSec, teamSec]}

    <section id="tv-files" data-section="case_files" className="ho-sec" aria-labelledby="tv-files-h">
      <h3 id="tv-files-h" className="ho-h">Case Files</h3>
      {!files ? <LockChip what={lockText('case_files')} />
        : bestiaryReplacesCaseFiles(c) ? <CaseFilesButton company={c} act={act} />
        : <CaseFilesBinder company={c} act={act} />}
    </section>
  </div>;
}
