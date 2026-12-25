import { useMemo, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { themeText } from '../engine/content05';
import { dungeonName } from '../engine/data05';
import { dungeonOf } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import {
  DIRECTORS, DIRECTOR_COUNTERS, DIRECTOR_SCALE, assignDirector, auraPower, countersParty, directorLevelCost, directorMaxLevel, directorName, directorStats, directorsOf,
  findDirector, levelUpDirector, recommendDirector, seatOf, type DirectorState,
} from '../engine/directors';
import { THEME_IDS, type ClassId, type ThemeId } from '../engine/types';
import { classText } from '../engine/content';
import { startRaid } from '../engine/raid';
import { bulkPlan, runPlan, type BulkStep } from '../engine/empireBulk';
import { Drawer, Stamp } from './paper';
import { frontierOf } from './defend';
import { BulkControl, useBulkMode } from './empire/BulkControl';
import './empire/empire.css';
import { ClassGlyph, DirectorSprite, directorPortraitUrl, v1ArtUrl, type Pose } from './art05';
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

/** Doc 48 A8: the black photo corners that mount a joined Lord's polaroid (the art is the top-left corner; the rest turn). */
function PhotoCorners() {
  const url = v1ArtUrl('corner_black');
  if (!url) return null;
  const at: [CSSProperties, number][] = [[{ left: 2, top: 2 }, 0], [{ right: 2, top: 2 }, 90], [{ right: 2, bottom: 2 }, 180], [{ left: 2, bottom: 2 }, 270]];
  return <>{at.map(([pos, turn]) => <img key={turn} src={url} alt="" aria-hidden="true" draggable={false} width={18} height={18}
    style={{ position: 'absolute', ...pos, width: 18, height: 18, rotate: `${turn}deg`, pointerEvents: 'none' }} />)}</>;
}

/** One-line description of what a Director does, for chairs and pickers. */
export const directorBlurb = (id: ThemeId) => `${DIRECTORS[id].auraText} · ${directorAbilityName(id)}`;

/** The next party at the frontier, as the threat read sees it (classes), or [] when no raid can start. */
function nextParty(c: CompanyState): { n: number; party: ClassId[] } {
  const n = frontierOf(c).n;
  try { return { n, party: startRaid({ ...c, raid: null }, n).raid!.heroes.map(h => h.classId) }; } catch { return { n, party: [] }; }
}
const className = (id: ClassId) => classText(id).name;
/** A chair in a parked division's track ("Postal D2"), shown so the roster never hides where a Director sits. */
const parkedSeat = (c: CompanyState, id: ThemeId): string | null => {
  for (const [track, list] of Object.entries(c.divisions ?? {})) { const d = (list ?? []).find(x => x.director === id); if (d) return `Sits in ${track === 'hq' ? 'HQ' : track.charAt(0).toUpperCase() + track.slice(1)} D${d.n}`; }
  return null;
};

/**
 * Package C step 3 (docs/proposals/pkg-C §10, prototype 08): the Board of Directors as a roster. The next party and who
 * counters it, six polaroids (portrait, level, chair or "No chair yet", a gold ring on the counter), one primary that
 * seats the best Director for the next raid, and a sheet per Director (aura in numbers, ability, Level up with the bulk
 * chip, the seat picker). Was six full cards over 3,033 px (C-23). The chair rules are the engine's own (R-081).
 */
export function DirectorsScreen({ company, act }: { company: CompanyState; act: Act }) {
  const joined = directorsOf(company).length;
  const [sheet, setSheet] = useState<ThemeId | null>(null);
  const next = useMemo(() => nextParty(company), [company]);
  const pick = joined ? recommendDirector(company, next.n, next.party) : null;
  const pickDir = pick ? findDirector(company, pick) : undefined;
  const seated = pick ? seatOf(company, pick) === next.n : false;
  const counters = THEME_IDS.filter(id => findDirector(company, id) && countersParty(id, next.party));
  const open = sheet ? findDirector(company, sheet) : undefined;
  return <section className="v7-directors em-room" aria-label="Directors">
    <h2 className="v4-section-title">Board of Directors <small>{joined} / {THEME_IDS.length} seated on the board</small></h2>
    {/* v1.0 W6 (C8): the boardroom seating chart, a wax seal pressed on the chair of each Lord who has joined */}
    <SeatingChart joined={THEME_IDS.map(id => !!findDirector(company, id))} />
    {next.party.length > 0 && <div className="em-next-raid" data-next-raid={next.n}>
      <span>Next raid · <b>D{next.n}</b> · {next.party.map((cls, i) => <span key={i} style={{ whiteSpace: 'nowrap' }}>{i ? ', ' : ''}<ClassGlyph classId={cls} size={20} />{className(cls)}</span>)}</span>{/* doc 60: the class glyphs */}
      <span>{counters.length ? `${counters.map(directorName).join(' and ')} counter${counters.length === 1 ? 's' : ''} this party: aura ×${DIRECTOR_SCALE.counterMult}` : `No Director counters this party (${DIRECTOR_SCALE.counterHeroes}+ of their classes)`}</span>
    </div>}
    <div className="em-polaroids">
      {THEME_IDS.map(id => {
        const dir = findDirector(company, id), seat = dir ? seatOf(company, id) : null, counter = counters.includes(id);
        return <button key={id} type="button" className="em-polaroid" data-director={id} data-locked={dir ? undefined : 'true'} data-counter={counter ? 'true' : undefined}
          onClick={() => setSheet(id)} style={{ position: 'relative' }}>
          {dir && <PhotoCorners />}<DirectorPortrait id={id} locked={!dir} />
          <b>{dir ? directorName(id) : 'Vacant seat'}</b>
          {dir ? <><small>Lv {dir.level} / {directorMaxLevel(company.rank)}</small><small className={seat || parkedSeat(company, id) ? undefined : 'em-unseated'}>{seat ? `Sits in D${seat}` : parkedSeat(company, id) ?? 'No chair yet'}</small>{counter && <small>×{DIRECTOR_SCALE.counterMult} next raid</small>}</>
            : <small>{themeText(id).name}</small>}
        </button>;
      })}
    </div>
    {pick && pickDir && <div className="em-dock">
      <button type="button" className="em-primary" disabled={seated} onClick={() => act(c => assignDirector(c, next.n, pick), 'tap')}>
        {seated ? `${directorName(pick)} sits in D${next.n}` : `Seat ${directorName(pick)} in D${next.n}`}
        <small>{DIRECTORS[pick].auraText} · aura ×{auraPower(pickDir, next.party).toFixed(2)} for the next raid</small></button>
    </div>}
    {!joined && <p className="v7-intro">Each dungeon theme’s Lord joins the board the first time you clear a dungeon of that theme. Seat a Director in a dungeon’s
      Director’s Chair: their aura covers every battle there, and they fight in person at the Dungeon Heart, using their ability every 3rd action.</p>}
    <Drawer open={!!sheet} onClose={() => setSheet(null)} title={sheet ? (open ? directorName(sheet) : 'Vacant seat') : 'Director'}>
      {sheet && (open ? <DirectorCard company={company} act={act} dir={open} party={next.party} nextN={next.n} /> : <VacantCard id={sheet} />)}
    </Drawer>
  </section>;
}

/**
 * Doc 48 A5: the seating chart is drawn for six chairs, and the board has a seat per dungeon theme (13 since doc 57). So
 * the strip is cut into its pinned ends and its chairs (x ranges in the 768 x 192 art) and laid out again, rows of at
 * most seven: the end chairs keep the strip's gentle arc, the middle ones repeat. A cell shrinks with its row on a narrow
 * phone (its height follows its width).
 */
const CHART_W = 768, CHART_H = 192;
const CHART_CAPS: [number, number][] = [[0, 58], [710, 768]];
const CHART_CHAIRS: [number, number][] = [[58, 166], [166, 275], [275, 384], [384, 493], [493, 601], [601, 710]];
const chartCell = ([x0, x1]: [number, number], on?: boolean, key?: string) => {
  const w = x1 - x0;
  return <i key={key ?? x0} data-on={on ? 'true' : undefined}
    style={{ width: Math.round(w * 0.4), aspectRatio: `${w} / ${CHART_H}`, ['--x' as string]: `${(x0 / (CHART_W - w)) * 100}%`, ['--bw' as string]: `${(CHART_W / w) * 100}%` }} />;
};
export function SeatingChart({ joined }: { joined: readonly boolean[] }) {
  const per = Math.ceil(joined.length / Math.ceil(joined.length / 7));
  const rows = Array.from({ length: Math.ceil(joined.length / per) }, (_, r) => joined.slice(r * per, r * per + per));
  return <div className="v1-seats" aria-hidden="true">{rows.map((row, r) => <span key={r} style={{ display: 'flex', justifyContent: 'center', maxWidth: '100%' }}>
    {chartCell(CHART_CAPS[0]!)}
    {row.map((on, i) => chartCell(i === 0 ? CHART_CHAIRS[0]! : i === row.length - 1 ? CHART_CHAIRS[5]! : CHART_CHAIRS[1 + ((i - 1) % 4)]!, on, `c${i}`))}
    {chartCell(CHART_CAPS[1]!)}
  </span>)}</div>;
}

export function VacantCard({ id }: { id: ThemeId }) {
  return <article className="v7-dir-card" data-locked="true" data-director={id}>
    <div className="v7-dir-head"><DirectorPortrait id={id} locked />
      <div><h3>Vacant seat</h3><Stamp text="Vacant" tone="pending" /><small>Clear {themeText(id).name.replace(/^The /, 'the ')} to recruit {directorName(id)}.</small>{/* doc 57: names like “The Hold Line” */}</div></div>
    <p className="v7-perk"><b>Aura</b> {DIRECTORS[id].auraText}</p>
  </article>;
}

/** Where a Lord sits, as the doc 48 rubber stamp: SEATED with the dungeon under it, or UNSEATED. */
function SeatStamp({ seat }: { seat: number | null }) {
  if (!seat) return <span className="v7-tag v7-seat-stamp"><Stamp text="Unseated" tone="void" /></span>;
  return <span className="v7-tag hot v7-seat-stamp"><Stamp text="Seated" tone="approved" /><span>Sits in D{seat}</span></span>;
}

/** One Director's sheet: numbers, aura and ability, Level up (bulk), and the seat picker. */
export function DirectorCard({ company, act, dir, party = [], nextN }: { company: CompanyState; act: Act; dir: DirectorState; party?: readonly ClassId[]; nextN?: number }) {
  const [mode, setMode] = useBulkMode('directors', 'x1');
  const spec = DIRECTORS[dir.id];
  const stats = directorStats(company, dir);
  const cap = directorMaxLevel(company.rank);
  const seat = seatOf(company, dir.id);
  const plan = bulkPlan(company, directorStep(dir.id), mode, Math.max(1, cap - dir.level), 'souls');
  const block = dir.level >= cap ? `At the level cap (${cap})` : company.souls < directorLevelCost(dir.level) ? `Need ${abbreviate(directorLevelCost(dir.level) - company.souls)} more souls` : null;
  return <article className="v7-dir-card" data-director={dir.id}>
    <div className="v7-dir-head"><DirectorPortrait id={dir.id} />
      <div><h3>{directorName(dir.id)}</h3><small>{directorTitle(dir.id) ?? `Lord of ${themeText(dir.id).name}`}</small>
        <div className="v7-dir-tags"><span className="v7-tag">Lv {dir.level} / {cap}</span>
          <span className="v7-tag">Tenure {dir.tenure}{dir.tenure ? ` (+${dir.tenure * 10}%)` : ''}</span>
          <SeatStamp seat={seat} /></div></div></div>
    <dl className="v7-stats">{(['hp', 'atk', 'def', 'spd'] as const).map(k => <div key={k}><dt>{k.toUpperCase()}</dt><dd>{abbreviate(Math.round(stats[k]))}</dd></div>)}</dl>
    <p className="v7-perk"><b>{directorAuraName(dir.id) || 'Aura'}</b> {spec.auraText} (every battle in their dungeon) · ×{auraPower(dir).toFixed(2)} at Lv {dir.level}{party.length ? `, ×${auraPower(dir, party).toFixed(2)} against the next party` : ''}</p>
    <p className="v7-perk"><b>{directorAbilityName(dir.id)}</b> {spec.abilityText} (every 3rd action, in the Dungeon Heart){directorText(dir.id).abilityFlavor ? <><br /><em>{directorText(dir.id).abilityFlavor}</em></> : null}</p>
    <p className="em-note">Strongest against {DIRECTOR_COUNTERS[dir.id].map(className).join(' and ')} parties ({DIRECTOR_SCALE.counterHeroes}+ of them): aura ×{DIRECTOR_SCALE.counterMult}.</p>
    {directorBio(dir.id) && <p className="v7-intro">{directorBio(dir.id)}</p>}
    <div className="em-dock-row"><BulkControl mode={mode} setMode={setMode} nextLabel="Next to cap" /></div>
    <div className="v7-row">
      <button type="button" className="g6-btn primary v1-act" disabled={!!block || !plan.affordable} onClick={() => act(c => runPlan(c, directorStep(dir.id), plan.count, 'souls'), 'level')}>
        Level up{plan.count > 1 ? ` +${plan.count}` : ''}<small>{block ?? `${abbreviate(plan.cost)} souls`}</small></button>
    </div>
    <h4 className="v6-label">Seat {directorName(dir.id)}</h4>
    <DungeonPicker company={company} act={act} id={dir.id} best={nextN} />
    <p className="em-note">{seat ? 'Reassign: pick another dungeon above.' : 'Assign a Director’s Chair above.'}</p>
  </article>;
}
const directorStep = (id: ThemeId): BulkStep => c => {
  const d = findDirector(c, id);
  if (!d || d.level >= directorMaxLevel(c.rank)) return null;
  return { cost: directorLevelCost(d.level), next: levelUpDirector(c, id) };
};

/** Pick the dungeon a Director sits in (or unseat them). */
export function DungeonPicker({ company, act, id, onDone, best }: { company: CompanyState; act: Act; id: ThemeId; onDone?: () => void; /** the next raid's dungeon, marked */ best?: number }) {
  const seat = seatOf(company, id);
  return <div className="v7-picker" role="group" aria-label={`Seat ${directorName(id)}`}>
    {company.dungeons.map(d => {
      const sitting = d.director && d.director !== id ? directorName(d.director as ThemeId) : null;
      return <button key={d.n} type="button" className="v7-pick" aria-pressed={seat === d.n}
        onClick={() => { act(c => assignDirector(c, d.n, id), 'tap'); onDone?.(); }}>
        <span><b>{placeName(company, d.n)}</b><small>{seat === d.n ? 'Sits here now' : sitting ? `Swap: replaces ${sitting}` : 'Empty chair'}{best === d.n ? ' · next raid' : ''}</small></span>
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
