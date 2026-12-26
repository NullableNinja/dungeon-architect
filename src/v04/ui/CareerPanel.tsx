import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import {
  CAREER_GRADES, CAREER_UNLOCK_LEVEL, GRADE_BONUS_PCT, RENEWAL_STAR_PCT, careerGrade, careerOf, careerPathText, careerPaths, chooseCareer,
  gradeBonusPct, monsterLevelCap, renewCareer, renewalCost, renewalStars, renewalVisible, respecCareer,
} from '../engine/careers';
import { abbreviate } from '../engine/format';
import type { MonsterInstance } from '../engine/types';
import type { Act } from './act';
import { gradeBadgeUrl, renewalStarUrl } from './art05'; // v0.7 art plumbing: badges, names and career moments
import { CareerMoments } from './CareerFx';
import { careerPathName, gradeTitle } from '../engine/text07';
import { careerChangeCost, careerChangeLabel } from '../engine/careerAuto'; // E9: the first change is free, then RESPEC_GEMS
import './v07.css';

/** Grade badge: the company-library badge art once it exists (cell capped at 8), else the code-drawn plaque with the grade number. */
export function GradeBadge({ level, compact = false }: { level: number; compact?: boolean }) {
  const grade = careerGrade(level);
  const name = gradeTitle(grade.index), art = gradeBadgeUrl(grade.index);
  const distinction = Math.max(0, grade.index - CAREER_GRADES.length + 1); // Legendary Distinction N (0 below it)
  return <span className={`v7-grade grade-${Math.min(grade.index, 8)} ${compact ? 'compact' : ''}`} data-grade={grade.index} data-art={art ? 'true' : undefined} title={name}>
    {art
      ? <span className="v7-grade-art" style={{ position: 'relative', display: 'inline-block', width: '1.8em', height: '1.8em' }}>
          <img src={art} alt="" aria-hidden="true" draggable={false} style={{ width: '100%', height: '100%' }} />
          {/* Paper Material batch 3: the Legendary Distinction badge leaves its centre clear for the runtime numeral. */}
          {distinction > 0 && <b className="v7-grade-num" aria-hidden="true">{distinction}</b>}
        </span>
      : <b aria-hidden="true">{grade.index + 1}</b>}{!compact && <span>{name}</span>}
  </span>;
}

/** Renewal stars as text glyph-free pips (no emoji). */
export function RenewalStars({ stars }: { stars: number }) {
  if (stars <= 0) return null;
  const star = renewalStarUrl(); // Paper Material batch 3 art; the CSS star stays the fallback
  return <span className="v7-stars" data-stars={stars} aria-label={`${stars} Career Renewal star${stars === 1 ? '' : 's'}`}>
    {Array.from({ length: Math.min(stars, 5) }, (_, i) => star
      ? <img key={i} src={star} alt="" aria-hidden="true" draggable={false} data-art="true" style={{ width: 14, height: 14 }} />
      : <i key={i} />)}{stars > 5 && <small>×{stars}</small>}
  </span>;
}

export type CareerPanelMode = 'idle' | 'respec' | 'renew';
/**
 * v0.7 personnel-file block (design §12): grade, career path, renewal stars, the "Choose your career path" card at
 * Associate, path changes for gems, and Career Renewal with a confirmation of what is kept.
 */
export function CareerPanel({ company, monster, act, initialMode = 'idle' }: { company: CompanyState; monster: MonsterInstance; act: Act; initialMode?: CareerPanelMode }) {
  const [mode, setMode] = useState<CareerPanelMode>(initialMode);
  const grade = careerGrade(monster.level);
  const stars = renewalStars(monster);
  const cap = monsterLevelCap(company, monster);
  const path = careerOf(monster);
  const changeCost = careerChangeCost(monster); // E9: 0 for the first change, then RESPEC_GEMS
  const paths = careerPaths(monster.type);
  const raid = !!company.raid;
  const cost = renewalCost(stars);
  const nextGrade = careerGrade(grade.next);
  return <section className="v7-career" data-career-panel style={{ position: 'relative' }}>
    <CareerMoments monster={monster} />
    <header className="v7-career-head">
      <GradeBadge level={monster.level} />
      <span className="v7-career-meta">
        <small>Lv {monster.level} of {cap}{grade.next <= cap ? ` · ${gradeTitle(nextGrade.index)} at Lv ${grade.next}` : ''}</small>
        <small>Title bonus +{gradeBonusPct(monster.level)}% stats{stars ? ` · Renewal +${RENEWAL_STAR_PCT * stars}%` : ''}</small>
      </span>
      <RenewalStars stars={stars} />
    </header>

    {/* E9 (careerAuto): the first change of path is free */}
    {path ? <div className="v7-career-current" data-career={path.id}>
      <span className="v6-label">Career path</span>
      <b>{careerPathName(monster.type, path.id)}</b><small>{careerPathText(path)}</small>
      <button type="button" className="v4-secondary" onClick={() => setMode(mode === 'respec' ? 'idle' : 'respec')}>{mode === 'respec' ? 'Keep this path' : careerChangeLabel(monster)}</button>
    </div>
      : monster.level >= CAREER_UNLOCK_LEVEL ? <div className="v7-career-choose" data-choose-career>
        <span className="v6-label">New title: Associate</span>{/* v0.8 WP-14: career grade is a Title */}
        <h4>Choose your career path</h4>
        <p className="v4-muted">Picked for where they work. Change any time; the first change is free.</p>
        {paths.map(p => <button type="button" key={p.id} className="v7-path" data-path={p.id} onClick={() => act(c => chooseCareer(c, monster.uid, p.id), 'level')}>
          <b>{careerPathName(monster.type, p.id)}</b><small>{careerPathText(p)}</small>
        </button>)}
      </div>
      : <p className="v4-muted v7-career-locked">Career paths open at Lv {CAREER_UNLOCK_LEVEL} (Associate): {CAREER_UNLOCK_LEVEL - monster.level} to go. {GRADE_BONUS_PCT}% stats for every title.</p>}

    {path && mode === 'respec' && <div className="v7-career-choose" data-respec>
      {paths.filter(p => p.id !== path.id).map(p => <button type="button" key={p.id} className="v7-path" data-path={p.id} disabled={raid || (company.gems ?? 0) < changeCost}
        onClick={() => { act(c => respecCareer(c, monster.uid, p.id), 'level'); setMode('idle'); }}>
        <b>{careerPathName(monster.type, p.id)}</b><small>{careerPathText(p)}</small><em>{raid ? 'After the raid' : changeCost === 0 ? 'Free' : `${changeCost} gems`}</em>
      </button>)}
    </div>}

    {/* v0.9 C-3: Career Renewal stays hidden until the first Investor Buyout (or a monster that already renewed). */}
    {!renewalVisible(company) ? null : monster.level >= cap
      ? mode === 'renew'
        ? <div className="v7-renewal-confirm" role="alertdialog" aria-label="Career Renewal" data-renew-confirm>
          <h4>Career Renewal (optional)</h4>
          <p>Back to Lv 1, with a permanent Renewal star: +{RENEWAL_STAR_PCT}% stats and +25 to the level cap.</p>
          <p className="v7-kept"><b>Kept:</b> name, look, personality, gear, career path and loadout pin. Stars are kept through Investor Buyouts too.</p>
          <p className="v7-cost">Costs {abbreviate(cost)} souls · you have {abbreviate(company.souls)}</p>
          <div className="v4-detail-actions">
            <button type="button" className="v4-primary" disabled={raid || company.souls < cost} onClick={() => { act(c => renewCareer(c, monster.uid), 'star_pop'); /* doc 62 §2: the renewal's foil star stamps on */ setMode('idle'); }}>Renew contract</button>
            <button type="button" className="v4-secondary" onClick={() => setMode('idle')}>Not now</button>
          </div>
        </div>
        : <button type="button" className="v4-primary v7-renew" data-renew onClick={() => setMode('renew')}>Career Renewal · {abbreviate(cost)} souls</button>
      : stars > 0 || monster.level >= cap - 5 ? <small className="v4-muted">Career Renewal opens at the level cap (Lv {cap}).</small> : null}
  </section>;
}
