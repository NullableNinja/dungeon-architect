// The Boardroom (Redesign v2, Lane 4 prototype `boardroom`; merge map: Directors and the Strategy Board in one room,
// both spent with souls). S5 builds it while R5 has no session (I1, 2026-12-26). One two-way switch, "Directors 6/13 ·
// Strategy Board 8/40". Directors: the next raid and the best pick with the engine's own reason, two counts in words,
// a filter, polaroids with their two counter classes and one status, one primary that changes with the state (seat the
// pick in the next raid's dungeon; once seated, Level up), and the existing file sheet. Strategy Board: today's board.
// Presentation only: every action is the engine's assignDirector / levelUpDirector / buyTalent.
import { useMemo, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { classText } from '../../engine/content';
import {
  DIRECTOR_COUNTERS, DIRECTOR_SCALE, DIRECTORS, assignDirector, countersParty, directorLevelCost, directorMaxLevel, directorName, directorsOf, findDirector,
  levelUpDirector, recommendDirector, seatOf, type DirectorState,
} from '../../engine/directors';
import { startRaid } from '../../engine/raid';
import { BRANCHES, NODES_PER_BRANCH, talentsOwned } from '../../engine/talents';
import { isUnlocked } from '../../engine/unlocks';
import { THEME_IDS, type ClassId, type ThemeId } from '../../engine/types';
import type { Act } from '../act';
import { ClassGlyph } from '../art05';
import { frontierOf } from '../defend';
import { DirectorCard, DirectorPortrait, VacantCard } from '../Directors';
import { StrategySection } from './StrategySection';
import { Drawer } from '../paper';
import { Chip, ChipRow, KitButton, LockChip, Num, PaperTabs } from '../kit';
import { lockText } from './locks';
import { BoardMeetingPanel } from '../special/Special'; // docs/50: the Board Meeting, on the Boardroom page
import { boardAt } from '../../engine/boardMeeting';
import './boardroom.css';

export type BoardroomSection = 'directors' | 'strategy_board' | 'board_meeting'; // S5 (case study Phase 1): Board Meeting in the Boardroom

/** The next party at the frontier, as the threat read sees it (classes), or [] when no raid can start. */
export function nextParty(c: CompanyState): { n: number; party: ClassId[] } {
  const n = frontierOf(c).n;
  try { return { n, party: startRaid({ ...c, raid: null }, n).raid!.heroes.map(h => h.classId) }; } catch { return { n, party: [] }; }
}
const cls = (id: ClassId) => classText(id).name;
/** The polaroid's short name (Lane 4: "Baron Grundel"): up to " of ", at most two words. */
export const shortName = (id: ThemeId) => directorName(id).split(/ of /)[0]!.split(' ').slice(0, 2).join(' ');
const listOf = (xs: readonly string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} + ${xs.at(-1)}`);

/** Why the pick is the pick, in one line, from recommendDirector's own order (counter, then aura, then tenure). */
export function pickReason(c: CompanyState, pick: ThemeId, party: readonly ClassId[]): string {
  const name = directorName(pick), classes = [...new Set(party)].map(cls);
  if (countersParty(pick, party)) return `${name} counters ${listOf(DIRECTOR_COUNTERS[pick].filter(k => party.includes(k)).map(cls))}: the aura doubles (×${DIRECTOR_SCALE.counterMult}).`;
  const all = directorsOf(c), lv = findDirector(c, pick)!.level;
  const nobody = party.length ? `Nobody counters ${listOf(classes)} (a counter needs ${DIRECTOR_SCALE.counterHeroes} of a Director’s classes). ` : '';
  if (all.every(d => d.level === lv)) return `${nobody}All are Lv ${lv}, so the longest-serving goes first.`;
  return `${nobody}${name} has the strongest aura (Lv ${lv}).`;
}

type Filter = 'all' | 'counters' | 'seated';

export function Boardroom({ company: c, act, section, onSection }: { company: CompanyState; act: Act; section: BoardroomSection; onSection: (s: BoardroomSection) => void }) {
  const joined = directorsOf(c).length, nodes = talentsOwned(c), total = BRANCHES.length * NODES_PER_BRANCH;
  const dirsOpen = isUnlocked(c, 'directors') || joined > 0;
  const meetOpen = isUnlocked(c, 'board_meetings'), held = meetOpen ? boardAt(c, Date.now())?.held ?? 0 : 0;
  return <section className="br-room" aria-label="Boardroom" data-boardroom={section}>
    <PaperTabs label="Boardroom" value={section} onChange={onSection} items={[
      { id: 'directors', label: dirsOpen ? `Directors ${joined}/${THEME_IDS.length}` : 'Directors' },
      { id: 'strategy_board', label: `Strategy Board ${nodes}/${total}` },
      ...(meetOpen ? [{ id: 'board_meeting' as const, label: held ? `Board Meeting · ${held}` : 'Board Meeting' }] : []),
    ]} />
    {section === 'board_meeting' && meetOpen ? <BoardMeetingPanel company={c} act={act} />
      : section === 'directors'
      ? dirsOpen ? <DirectorsSection company={c} act={act} /> : <div className="br-shut"><p className="br-sub">Beaten Dungeon Lords join as Directors. Seat one in a dungeon to boost its raids.</p><LockChip what={lockText('directors')} /></div>
      : <StrategySection company={c} act={act} />}
  </section>;
}

export function DirectorsSection({ company: c, act }: { company: CompanyState; act: Act }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sheet, setSheet] = useState<ThemeId | null>(null);
  const next = useMemo(() => nextParty(c), [c]);
  const joined = directorsOf(c);
  const pick = joined.length ? recommendDirector(c, next.n, next.party) : null;
  const pickDir = pick ? findDirector(c, pick) : undefined;
  const seatedHere = !!pick && seatOf(c, pick) === next.n;
  const chairs = c.dungeons.filter(d => d.director).length;
  const counters = (id: ThemeId) => !!findDirector(c, id) && countersParty(id, next.party);
  const shown = THEME_IDS.filter(id => filter === 'all' || (filter === 'counters' ? counters(id) : !!findDirector(c, id) && seatOf(c, id) !== null));
  const open = sheet ? findDirector(c, sheet) : undefined;
  return <div className="br-directors" data-directors>
    <p className="br-sub">Seat a Director in a dungeon to boost its raids</p>
    {pick && pickDir && <div className="br-next" data-next-raid={next.n}>
      <div className="br-next-head"><span>Next raid · D{next.n}</span>
        <span className="br-party">{[...new Set(next.party)].map(k => <span key={k}><ClassGlyph classId={k} size={18} />{cls(k)}</span>)}</span></div>
      <button type="button" className="br-pick ds-press" data-pick={pick} onClick={() => setSheet(pick)}>
        <DirectorPortrait id={pick} small />
        <span><small>Best pick</small><b>{directorName(pick)}</b><span data-pick-why>{pickReason(c, pick, next.party)}</span></span>
      </button>
    </div>}
    <div className="br-counts">
      <span data-count="board"><b>{joined.length} of {THEME_IDS.length}</b><small>On the board</small></span>
      <span data-count="chairs"><b>{chairs} of {c.dungeons.length}</b><small>Dungeons with a Director</small></span>
    </div>
    <ChipRow label="Show">
      {([['all', 'All'], ['counters', 'Counters next raid'], ['seated', 'Seated']] as const).map(([f, l]) => <Chip key={f} pressed={filter === f} onClick={() => setFilter(f)}>{l}</Chip>)}
    </ChipRow>
    {shown.length ? <ul className="br-polaroids" aria-label="Directors">{shown.map(id => <li key={id}><Polaroid company={c} id={id} counter={counters(id)} pick={id === pick} onOpen={() => setSheet(id)} /></li>)}</ul>
      : <p className="br-sub" data-empty-filter>{filter === 'counters' ? 'No Director counters this party.' : 'No Director has a chair yet.'}</p>}
    {pick && pickDir && <div className="br-dock">
      {seatedHere ? <LevelUp company={c} act={act} dir={pickDir} />
        : <KitButton variant="primary" wide data-seat-pick sub={DIRECTORS[pick].auraText} onClick={() => act(x => assignDirector(x, next.n, pick), 'tap')}>Seat {directorName(pick)} in D{next.n}</KitButton>}
    </div>}
    <Drawer open={!!sheet} onClose={() => setSheet(null)} title={sheet ? (open ? directorName(sheet) : 'Not on the board yet') : 'Director'}>
      {sheet && (open ? <DirectorCard company={c} act={act} dir={open} party={next.party} nextN={next.n} /> : <VacantCard id={sheet} />)}
    </Drawer>
  </div>;
}

function LevelUp({ company: c, act, dir }: { company: CompanyState; act: Act; dir: DirectorState }) {
  const cap = directorMaxLevel(c.rank), cost = directorLevelCost(dir.level);
  const reason = dir.level >= cap ? `At the level cap (Lv ${cap}): promotion raises it` : c.souls < cost ? `Need ${Math.ceil(cost - c.souls).toLocaleString('en-US')} more souls` : undefined;
  return <KitButton variant="primary" wide data-level-pick reason={reason} sub={reason ?? <><Num value={cost} /> souls</>}
    onClick={() => act(x => levelUpDirector(x, dir.id), 'level')}>Level up {directorName(dir.id)} · Lv {dir.level + 1}</KitButton>;
}

/** One polaroid: Lv chip, the two counter classes as stickers, the portrait, the short name and one status. */
function Polaroid({ company: c, id, counter, pick, onOpen }: { company: CompanyState; id: ThemeId; counter: boolean; pick: boolean; onOpen: () => void }) {
  const dir = findDirector(c, id), seat = dir ? seatOf(c, id) : null;
  return <button type="button" className={`br-polaroid ds-press${pick ? ' is-pick' : ''}`} data-director={id} data-locked={dir ? undefined : 'true'} data-counter={counter || undefined} onClick={onOpen}>
    {dir && <span className="br-lv">Lv {dir.level}</span>}
    <span className="br-stickers" aria-hidden="true">{DIRECTOR_COUNTERS[id].map(k => <ClassGlyph key={k} classId={k} size={18} />)}</span>
    <DirectorPortrait id={id} locked={!dir} />
    <b title={directorName(id)}>{shortName(id)}</b>
    <small>{dir ? (seat ? `In D${seat}` : 'No chair') : `Clear ${themeText(id).name.replace(/^The /, 'the ')}`}</small>
    {counter && <span className="ds-sr">, counters the next raid</span>}
  </button>;
}
