import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import {
  DIRECTORS, assignDirector, directorLevelCost, directorMaxLevel, directorName, directorStats, directorsOf, findDirector, levelUpDirector, seatOf,
  type DirectorState,
} from '../engine/directors';
import { THEME_IDS, type ThemeId } from '../engine/types';
import { DirectorSprite, directorPortraitUrl, type Pose } from './art05';
import { directorAbilityName, directorAuraName, directorBio, directorText, directorTitle } from '../engine/text07'; // v0.7 art plumbing: directors.json names; art wire: title, bio, aura
import type { Act } from './act';
import './v07.css';

/**
 * v0.7 Directors (design 2026-12-23 §3): the roster (level, tenure, aura, ability, Level up, Assign) and the
 * Director's Chair for a dungeon's home screen. Until the director-library art lands: the theme's monster with a crown.
 */
const placeName = (c: CompanyState, n: number) => `D${n} · ${dungeonName(n, themeText(dungeonOf(c, n).theme).name)}`;

/** Director portrait: the director-library bust once it exists, else the theme's monster, gold-lit, with a CSS crown. */
export function DirectorPortrait({ id, pose = 'idle', small = false, locked = false }: { id: ThemeId; pose?: Pose; small?: boolean; locked?: boolean }) {
  const art = directorPortraitUrl(id);
  return <span className={`v7-portrait ${small ? 'small' : ''}`} data-theme={id} data-locked={locked ? 'true' : undefined} data-art={art ? 'true' : undefined} aria-hidden="true">
    {art ? <img src={art} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <DirectorSprite theme={id} pose={pose} />}
  </span>;
}

/** One-line description of what a Director does, for chairs and pickers. */
export const directorBlurb = (id: ThemeId) => `${DIRECTORS[id].auraText} · ${directorAbilityName(id)}`;

/** Company tab → Directors: every theme Lord, joined or not. */
export function DirectorsScreen({ company, act }: { company: CompanyState; act: Act }) {
  const joined = directorsOf(company).length;
  return <section className="v7-directors" aria-label="Directors">
    <h2 className="v4-section-title">Board of Directors <small>{joined} / {THEME_IDS.length} seated on the board</small></h2>
    {/* v1.0 W6 (C8): the board's six seats as wax seals, pressed for each Lord who has joined */}
    <div className="v1-seats" aria-hidden="true">{THEME_IDS.map(id => <i key={id} data-on={findDirector(company, id) ? 'true' : undefined} />)}</div>
    <p className="v7-intro">Each dungeon theme’s Lord joins the board the first time you clear a dungeon of that theme. Seat a Director in a dungeon’s
      Director’s Chair: their aura covers every battle there, and they fight in person at the Dungeon Heart, using their ability every 3rd action.
      Clearing a later dungeon of the same theme adds tenure (+10% stats).</p>
    {THEME_IDS.map(id => {
      const dir = findDirector(company, id);
      return dir ? <DirectorCard key={id} company={company} act={act} dir={dir} /> : <VacantCard key={id} id={id} />;
    })}
  </section>;
}

function VacantCard({ id }: { id: ThemeId }) {
  return <article className="v7-dir-card" data-locked="true" data-director={id}>
    <div className="v7-dir-head"><DirectorPortrait id={id} locked />
      <div><h3>Vacant seat</h3><small>Clear {themeText(id).name.replace(/^The /, 'the ')} to recruit {directorName(id)}.</small>{/* doc 57: names like “The Hold Line” */}</div></div>
    <p className="v7-perk"><b>Aura</b> {DIRECTORS[id].auraText}</p>
  </article>;
}

function DirectorCard({ company, act, dir }: { company: CompanyState; act: Act; dir: DirectorState }) {
  const [picking, setPicking] = useState(false);
  const spec = DIRECTORS[dir.id];
  const stats = directorStats(company, dir);
  const cap = directorMaxLevel(company.rank);
  const cost = directorLevelCost(dir.level);
  const seat = seatOf(company, dir.id);
  const block = dir.level >= cap ? `At the level cap (${cap})` : company.souls < cost ? `Need ${abbreviate(cost - company.souls)} more souls` : null;
  return <article className="v7-dir-card" data-director={dir.id}>
    <div className="v7-dir-head"><DirectorPortrait id={dir.id} />
      <div><h3>{directorName(dir.id)}</h3><small>{directorTitle(dir.id) ?? `Lord of ${themeText(dir.id).name}`}</small>
        <div className="v7-dir-tags"><span className="v7-tag">Lv {dir.level} / {cap}</span>
          <span className="v7-tag">Tenure {dir.tenure}{dir.tenure ? ` (+${dir.tenure * 10}%)` : ''}</span>
          <span className={`v7-tag ${seat ? 'hot' : ''}`}>{seat ? `Sits in D${seat}` : 'Unseated'}</span></div></div></div>
    <dl className="v7-stats">{(['hp', 'atk', 'def', 'spd'] as const).map(k => <div key={k}><dt>{k.toUpperCase()}</dt><dd>{abbreviate(Math.round(stats[k]))}</dd></div>)}</dl>
    {directorBio(dir.id) && <p className="v7-intro">{directorBio(dir.id)}</p>}
    <p className="v7-perk"><b>{directorAuraName(dir.id) || 'Aura'}</b> {spec.auraText} (every battle in their dungeon)</p>
    <p className="v7-perk"><b>{directorAbilityName(dir.id)}</b> {spec.abilityText} (every 3rd action, in the Dungeon Heart){directorText(dir.id).abilityFlavor ? <><br /><em>{directorText(dir.id).abilityFlavor}</em></> : null}</p>
    <div className="v7-row">
      <button type="button" className="g6-btn primary v1-act" disabled={!!block} onClick={() => act(c => levelUpDirector(c, dir.id), 'level')}>
        Level up<small>{block ?? `${abbreviate(cost)} souls`}</small></button>
      <button type="button" className="g6-btn v1-act" aria-expanded={picking} onClick={() => setPicking(p => !p)}>{seat ? 'Reassign' : 'Assign'}<small>Director’s Chair</small></button>
    </div>
    {picking && <DungeonPicker company={company} act={act} id={dir.id} onDone={() => setPicking(false)} />}
  </article>;
}

/** Pick the dungeon a Director sits in (or unseat them). */
export function DungeonPicker({ company, act, id, onDone }: { company: CompanyState; act: Act; id: ThemeId; onDone?: () => void }) {
  const seat = seatOf(company, id);
  return <div className="v7-picker" role="group" aria-label={`Seat ${directorName(id)}`}>
    {company.dungeons.map(d => {
      const sitting = d.director && d.director !== id ? directorName(d.director as ThemeId) : null;
      return <button key={d.n} type="button" className="v7-pick" aria-pressed={seat === d.n}
        onClick={() => { act(c => assignDirector(c, d.n, id), 'tap'); onDone?.(); }}>
        <span><b>{placeName(company, d.n)}</b><small>{seat === d.n ? 'Sits here now' : sitting ? `Replaces ${sitting}` : 'Empty chair'}</small></span>
      </button>;
    })}
    {seat !== null && <button type="button" className="v7-pick" onClick={() => { act(c => assignDirector(c, seat, null), 'tap'); onDone?.(); }}>
      <span><b>Unseat</b><small>Leave every chair</small></span></button>}
  </div>;
}

/** The Director's Chair of dungeon n, for the dungeon home screen. */
export function DirectorChair({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  const [picking, setPicking] = useState(false);
  const d = dungeonOf(company, n);
  const seated = d.director ? findDirector(company, d.director) : undefined;
  const all = directorsOf(company);
  if (!all.length) return <div className="v7-chair" data-empty="true" aria-label="Director’s Chair">
    <span className="v7-chair-copy"><small>Director’s Chair</small><b>Empty</b><small>Clear a dungeon to recruit its Lord as a Director.</small></span>
  </div>;
  return <div className="v7-directors">
    <div className="v7-chair" data-empty={seated ? undefined : 'true'} aria-label="Director’s Chair">
      {seated && <DirectorPortrait id={seated.id} small />}
      <span className="v7-chair-copy"><small>Director’s Chair</small>
        <b>{seated ? directorName(seated.id) : 'Empty'}</b>
        <small>{seated ? `Lv ${seated.level} · ${directorBlurb(seated.id)}` : 'Seat a Director: aura on every battle here, and a boss at the Heart.'}</small></span>
      <button type="button" className="g6-btn v1-act" aria-expanded={picking} onClick={() => setPicking(p => !p)}>{seated ? 'Change' : 'Seat'}</button>
    </div>
    {picking && <div className="v7-picker" role="group" aria-label="Choose a Director">
      {all.map(dir => {
        const at = seatOf(company, dir.id);
        return <button key={dir.id} type="button" className="v7-pick" aria-pressed={at === n}
          onClick={() => { act(c => assignDirector(c, n, dir.id), 'tap'); setPicking(false); }}>
          <DirectorPortrait id={dir.id} small />
          <span><b>{directorName(dir.id)}</b><small>Lv {dir.level} · {directorBlurb(dir.id)}{at && at !== n ? ` · leaves D${at}` : ''}</small></span>
        </button>;
      })}
      {seated && <button type="button" className="v7-pick" onClick={() => { act(c => assignDirector(c, n, null), 'tap'); setPicking(false); }}>
        <span><b>Empty the chair</b><small>{directorName(seated.id)} goes back to the boardroom</small></span></button>}
    </div>}
  </div>;
}
