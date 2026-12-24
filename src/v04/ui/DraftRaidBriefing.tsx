import { useRef, type ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { threatRead } from '../engine/threat';
import type { BossGate } from '../engine/types';
import { HeroFace } from './art05';
import { useDialogFocus } from './focus';
import { Sheet, Stamp } from './paper';
import { ThreatList } from './Threat08';
import { purposeOfVisit } from './ux2/copy';
import './DraftRaidBriefing.css';

const GATE_NAME: Record<BossGate, string> = {
  mini: 'Mini-boss',
  mid: 'Mid-boss',
  final: 'Dungeon Heart',
};

export function DraftRaidBriefing({ company, auto, premise, onGo, onRestaff }: {
  company: CompanyState;
  auto: boolean;
  premise: ReactNode;
  onGo: () => void;
  onRestaff: (gate: BossGate) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(true, box);
  const raid = company.raid!;
  const reads = threatRead(company);
  const post = reads.find(gate => !gate.staffed) ?? reads.find(gate => gate.level === 'risky');
  const threat = raid.info.champion ? 'Extreme' : raid.heroes.length >= 4 ? 'High' : raid.heroes.length >= 2 ? 'Moderate' : 'Unusual';

  return <div className="v5-overlay v5-intro draft-raid-briefing" role="dialog" aria-modal="true"
    aria-label="Incident report: a raiding party arrives" ref={box} tabIndex={-1}>
    <div className="draft-briefing-scroll" tabIndex={0}>
      <Sheet kind="report" title="Incident Report" level={2} stamp={<Stamp text={raid.info.champion ? 'Priority' : 'Filed'} tone={raid.info.champion ? 'void' : 'pending'} />}
        meta={[['Case', `DA-${raid.dungeon}-${raid.raidNo}`], ['Party', raid.info.name], ['Threat', threat]]}>
        <ThreatList company={company} inlineStaffing />
        {premise}
        <details className="draft-briefing-file">
          <summary>Party file</summary>
          <p><b>Purpose of visit:</b> {purposeOfVisit(raid)}</p>
          <div className="v5-intro-heroes">
            {raid.heroes.map(hero => <figure key={hero.id}>
              <HeroFace raid={raid} hero={hero} pose="action" />
              <figcaption><b>{hero.name}</b><small>Lv {hero.level} {CONTENT.adventurers.classes.find(klass => klass.id === hero.classId)?.name ?? hero.classId}</small><q>{hero.line}</q></figcaption>
            </figure>)}
          </div>
          <blockquote>“{raid.info.intro}”</blockquote>
        </details>
      </Sheet>
    </div>
    <footer className="draft-briefing-actions">
      {auto && <small>Auto-continue opens the doors shortly.</small>}
      <div>
        {post && <button type="button" className="v4-secondary" onClick={() => onRestaff(post.gate)}>
          {post.staffed ? 'Restaff' : 'Staff'} {GATE_NAME[post.gate]}
        </button>}
        <button type="button" className="v4-primary v4-big" onClick={onGo}>Open the doors</button>
      </div>
    </footer>
  </div>;
}
