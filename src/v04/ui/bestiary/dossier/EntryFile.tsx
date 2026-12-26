// E4b (docs/75 §3, §7): one Bestiary entry, opened from E4's page grid, the Crew "File" link or the Boardroom.
// - a monster type: the personnel dossier;
// - a hero class, a champion, the Nemesis or a story party: the wanted poster with HR complaints;
// - a Lord: the board biography;
// - a dungeon theme: the site report.
// Every file is layer-aware (0 Classified … 4 Secret), shows live statistics from the save, keeps long prose in reading
// sheets (C7), says what opens the next layer and offers that one step (C2, C8).
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { CompanyState } from '../../../engine/company';
import type { ClassId, MonsterId, ThemeId } from '../../../engine/types';
import { albumPage, copies } from '../../../engine/album';
import { classText, monsterText } from '../../../engine/content';
import { themeText } from '../../../engine/content05';
import { nemesisIdentity } from '../../../engine/nemesis';
import { rereadable, type StoryMoment } from '../../../engine/bestiary/story';
import { hqDungeons, isEntryId, layerOf, storyPartyFiled } from '../../../engine/bestiary/bestiary';
import { CharacterSprite, MonsterSprite, directorPortraitUrl } from '../../art05';
import { Drawer } from '../../paper';
import { v05File } from '../../artFiles';
import {
  BESTIARY, artUrl, championPoster, classPoster, lordBio, monsterDossier, nemesisPoster, parseEntry, siteReport, storyParty,
  type EntryKind, type HrComplaint,
} from './content';
import { championStats, classStats, fieldNotesOpen, lordStats, monsterStats, nemesisStats, siteStats } from './stats';
import { LayerTrack, Locked, NextLayer, ReadRow, ReadSheet, Secret, StatPanel, clampLayer, teaser, useLayerStamp, type Layer, type NextStep } from './parts';
import { StoryBeatSheet } from './StoryBeat';
import { cue } from './cues';
import './dossier.css';

export interface EntryFileProps {
  company: CompanyState;
  /** `monster:<type>`, `class:<id>`, `champion:<id>`, `nemesis`, `party:<id>` (or a `story:` card id), `lord:<theme>`, `site:<theme>`. */
  entryId: string;
  /** The entry's layer, 0 Classified … 4 Secret. Left out: E4's `layerOf` (story parties: filed = 2). */
  layer?: number;
  /** The one next step (E4's `nextStep`, wired to navigation by the room). */
  next?: NextStep | null;
  open: boolean;
  onClose: () => void;
  /** Open another entry (a site report's Lord, a poster's champion). */
  onOpen?: (entryId: string) => void;
  /** Mount in place (static-markup tests); the room leaves it out. */
  inline?: boolean;
}

const KIND_TITLE: Record<EntryKind, string> = {
  monster: 'Personnel file', heroClass: 'Wanted', champion: 'Wanted', nemesis: 'Wanted', storyParty: 'Wanted', lord: 'Board biography', site: 'Site report',
};
const look = (portrait: string) => portrait.replace(/^.*\//, '').replace(/\.webp$/, '');

/** An entry's layer from E4's engine; a story party is filed (2), seen once its dungeon is open (1), or classified. */
export function entryLayer(c: CompanyState, entryId: string): Layer {
  const ref = parseEntry(entryId);
  if (!ref) return 0;
  if (ref.kind === 'storyParty') {
    const p = storyParty(ref.id);
    return storyPartyFiled(c, ref.id) ? 2 : p && hqDungeons(c).some(d => d.n === p.dungeon) ? 1 : 0;
  }
  const id = ref.kind === 'heroClass' ? `class:${ref.id}` : ref.kind === 'nemesis' ? 'nemesis' : `${ref.kind}:${ref.id}`;
  return isEntryId(id) ? layerOf(c, id) : 0;
}

/** The entry as a sheet. Unknown ids render nothing. */
export function EntryFile(props: EntryFileProps) {
  const ref = parseEntry(props.entryId);
  const layer = clampLayer(props.layer ?? entryLayer(props.company, props.entryId));
  useEffect(() => { if (props.open && ref) cue('file_open'); }, [props.open, props.entryId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ref) return null;
  const close = () => { cue('file_close'); props.onClose(); };
  return <Drawer open={props.open} onClose={close} title={KIND_TITLE[ref.kind]} inline={props.inline} className={`bd-file-sheet bd-k-${ref.kind}`}>
    <FileBody {...props} kind={ref.kind} id={ref.id} layer={layer} />
  </Drawer>;
}

/** The file's body alone (also used inside E4's room when it lays a file out full-screen). */
export function FileBody({ company, entryId, kind, id, layer, next, onOpen }: Omit<EntryFileProps, 'layer' | 'open' | 'onClose'> & { kind: EntryKind; id: string; layer: Layer }) {
  const fresh = useLayerStamp(entryId, layer);
  const body = (() => {
    switch (kind) {
      case 'monster': return <MonsterFile company={company} type={id as MonsterId} layer={layer} next={next} />;
      case 'heroClass': return <ClassFile company={company} cls={id as ClassId} layer={layer} next={next} />;
      case 'champion': return <ChampionFile company={company} id={id} layer={layer} next={next} />;
      case 'nemesis': return <NemesisFile company={company} layer={layer} next={next} />;
      case 'storyParty': return <PartyFile id={id} layer={layer} />;
      case 'lord': return <LordFile company={company} theme={id as ThemeId} layer={layer} next={next} onOpen={onOpen} />;
      case 'site': return <SiteFile company={company} theme={id as ThemeId} layer={layer} next={next} onOpen={onOpen} />;
    }
  })();
  return <div className={`bd-file${fresh ? ' is-fresh' : ''}`} data-entry={entryId} data-layer={layer}>{body}</div>;
}

// ---------- shared ----------
interface Reading { title: string; body: ReactNode }
function useReading() {
  const [reading, setReading] = useState<Reading | null>(null);
  const sheet = <ReadSheet open={!!reading} title={reading?.title ?? ''} onClose={() => setReading(null)}>{reading?.body}</ReadSheet>;
  return { open: (title: string, body: ReactNode) => setReading({ title, body }), sheet };
}
const List = ({ items }: { items: readonly string[] }) => <ul className="bd-list">{items.map(x => <li key={x}>{x}</li>)}</ul>;
const Folder = ({ label, hint }: { label: string; hint: string }) => <div className="bd-folder" role="img" aria-label={`${label}: classified`} style={bestiaryArt('folder_classified')} {...artAttr('folder_classified')}>
  <span className="bd-folder-stamp" aria-hidden="true">Confidential</span><b>{label}</b><p>{hint}</p></div>;
function Complaints({ list }: { list: readonly HrComplaint[] }) {
  return <div className="bd-forms">{list.map(f => <div key={f.ref} className="bd-form"><small><span>{f.ref}</span><span>Filed by {f.filedBy}</span></small><p>{f.text}</p></div>)}</div>;
}
const rarityVar = (r: string): CSSProperties => ({ ['--rc' as string]: `var(--r-${r})` });
/** A1's Bestiary art (E4's BESTIARY_ART names), as a CSS var; absent until delivered, so the code-drawn look stays. */
const bestiaryArt = (id: string, name = '--bd-art'): CSSProperties => {
  const u = v05File('bestiary', id);
  return u ? { [name as string]: `url("${u}")` } as CSSProperties : {};
};
const artAttr = (id: string) => (v05File('bestiary', id) ? { 'data-art': id } : {});

// ---------- the personnel dossier ----------
function MonsterFile({ company, type, layer, next }: { company: CompanyState; type: MonsterId; layer: Layer; next?: NextStep | null }) {
  const d = monsterDossier(type);
  const read = useReading();
  const stats = useMemo(() => monsterStats(company, type), [company, type]);
  const notes = useMemo(() => fieldNotesOpen(company, type, d?.tier ?? 'common'), [company, type, d?.tier]);
  if (!d) return null;
  const name = d.name || monsterText(type)?.name || type;
  const sil = layer < 2;
  if (layer === 0) return <><Folder label={`Employee ${d.employeeNo}`} hint={d.silhouetteHint} /><NextLayer kind="monster" layer={0} next={next} /></>;
  const reached = new Set(company.monsters.filter(m => m.type === type).map(m => m.rarity as string));
  const bestGrade = stats.find(s => s.key === 'bestGrade')?.value;
  const gradeIx = BESTIARY.grades.findIndex(g => g.title === bestGrade);
  const frameGrade = layer >= 2 ? BESTIARY.grades[Math.max(0, gradeIx)]?.id ?? d.tier : d.tier;
  return <>
    <header className="bd-id" style={rarityVar(d.tier)}>
      <figure className={`bd-polaroid${sil ? ' is-sil' : ''}`} style={bestiaryArt(`frame_${frameGrade}`)} {...artAttr(`frame_${frameGrade}`)}><MonsterSprite look={look(d.portrait)} type={type} />
        {layer >= 2 && frameGrade !== 'common' && v05File('bestiary', `accessory_${frameGrade}`) && <img className="bd-accessory" src={v05File('bestiary', `accessory_${frameGrade}`)} alt="" draggable={false} />}
        {layer >= 3 && <figcaption className="bd-stamp" aria-hidden="true">{layer >= 4 ? 'Cleared' : 'On file'}</figcaption>}</figure>
      <div>
        <p className="bd-cap">{d.department} · <span className="bd-num">{d.employeeNo}</span></p>
        <h2 className="bd-name">{sil ? 'Name withheld' : name}</h2>
        <p className="bd-role">{d.jobTitle}</p>
        <p className="bd-line">{sil ? d.silhouetteHint : d.basics}</p>
      </div>
    </header>
    <LayerTrack layer={layer} />
    {layer >= 2 && <StatPanel stats={stats} title="Live statistics" />}
    {layer >= 2 && <section className="bd-sec" aria-label="Field notes">
      <h3 className="bd-h">Field notes · {d.fieldNotes.filter(n => notes[n.unlock]).length} of {d.fieldNotes.length}</h3>
      <ol className="bd-notes">{d.fieldNotes.map((n, i) => {
        const on = !!notes[n.unlock];
        return <li key={n.unlock} className={on ? undefined : 'is-off'}><i aria-hidden="true">{i + 1}</i>
          <span>{on ? n.text : <><span className="bd-dim">Opens when: </span>{FIELD_NOTE_RULE[n.unlock] ?? 'keep working'}</>}</span></li>;
      })}</ol>
    </section>}
    {layer >= 3 ? <>
      <section className="bd-sec bd-reads" aria-label="The dossier">
        <h3 className="bd-h">The dossier</h3>
        <ReadRow title="Backstory" teaser={teaser(d.backstory)} onOpen={() => read.open('Backstory', <><p className="bd-lede">{d.backstory}</p>
          <h4>Previous employers</h4><List items={d.previousEmployers} /></>)} />
        <ReadRow title="Performance review" teaser={`“${teaser(d.review.quote, 60)}”`} onOpen={() => read.open('Performance review', <blockquote className="bd-quote"><p>{d.review.quote}</p><footer>— {d.review.by}</footer></blockquote>)} />
        <ReadRow title="Likes and dislikes" teaser={`Likes ${d.likes[0]!.toLowerCase()}`} onOpen={() => read.open('Likes and dislikes', <div className="bd-two">
          <div><h4>Likes</h4><List items={d.likes} /></div><div><h4>Dislikes</h4><List items={d.dislikes} /></div></div>)} />
        <ReadRow title="Known incidents" teaser={`${d.incidents.length} on record`} onOpen={() => read.open('Known incidents', <div className="bd-incidents">
          {d.incidents.map(x => { const [ref, ...rest] = x.split(': '); return <p key={x}><b>{ref}</b> {rest.join(': ')}</p>; })}</div>)} />
      </section>
      <GradeStrip type={type} portrait={d.portrait} reached={reached} best={gradeIx} />
      {d.promotionLine && <p className="bd-aside">{d.promotionLine}</p>}
      <Secret text={d.funFact} open={layer >= 4} kind="monster" />
    </> : <Locked kind="monster" layer={3} current={layer} />}
    <NextLayer kind="monster" layer={layer} next={next} company={company} id={type} />
    {read.sheet}
  </>;
}
const FIELD_NOTE_RULE: Record<string, string> = {
  hired: 'you hire one', posted10: 'one has been posted for 10 repelled raids', level25: 'one reaches level 25',
  downs50: 'the type downs 50 heroes', promoted: 'one is promoted above its starting grade',
};

/** Every grade this type can reach, its art in each grade's frame; grades not reached yet are greyed (ART-B2 stand-in). */
function GradeStrip({ type, portrait, reached, best }: { type: MonsterId; portrait: string; reached: Set<string>; best: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const grades = BESTIARY.grades;
  const shown = pick ?? Math.max(0, best);
  return <section className="bd-sec" aria-label="Grade strip">
    <h3 className="bd-h">Grades · {grades[shown]?.title}</h3>
    <div className="bd-grades" role="radiogroup" aria-label="Grades">{grades.map((g, i) => {
      const on = i <= best || reached.has(g.id);
      return <button key={g.id} type="button" role="radio" aria-checked={i === shown} className={`bd-grade${on ? '' : ' is-off'}`} style={{ ...rarityVar(g.id), ...bestiaryArt(`frame_${g.id}`) }} {...artAttr(`frame_${g.id}`)}
        onClick={() => { cue('tab'); setPick(i); }} aria-label={`${g.title}${on ? '' : ', not reached yet'}`}>
        <MonsterSprite look={look(portrait)} type={type} /><span>{g.title}</span></button>;
    })}</div>
    <p className="bd-dim">{grades[shown]?.frame ? `Frame: ${grades[shown]!.frame}.` : ''} {shown <= best ? 'Reached.' : 'Not reached yet.'}</p>
  </section>;
}

// ---------- wanted posters ----------
function Poster({ kicker, title, alias, art, sil, children }: { kicker: string; title: string; alias: string; art: ReactNode; sil: boolean; children?: ReactNode }) {
  return <article className="bd-poster" style={bestiaryArt('poster_paper')} {...artAttr('poster_paper')}>
    <header className="bd-poster-h"><small>{kicker}</small><h2 className="bd-name">{title}</h2><p>{alias}</p></header>
    <div className={`bd-mug${sil ? ' is-sil' : ''}`}><figure className="bd-polaroid">{art}</figure>{children}</div>
  </article>;
}
function WantedFor({ items, lastSeen }: { items: readonly string[]; lastSeen: string }) {
  return <div className="bd-wanted"><h3 className="bd-h">Wanted for</h3><List items={items} /><p className="bd-dim"><b>Last seen:</b> {lastSeen}</p></div>;
}

function ClassFile({ company, cls, layer, next }: { company: CompanyState; cls: ClassId; layer: Layer; next?: NextStep | null }) {
  const p = classPoster(cls);
  const stats = useMemo(() => classStats(company, cls), [company, cls]);
  if (!p) return null;
  const name = classText(cls)?.name ?? cls;
  if (layer === 0) return <><Folder label="Unknown visitor" hint="Something with a sword has been asking about you." /><NextLayer kind="heroClass" layer={0} next={next} /></>;
  const filed = albumPage(cls).cards.filter(card => copies(company, card) > 0).slice(0, 12);
  return <>
    <Poster kicker="Wanted · by the crew" title={layer >= 2 ? name : 'Unidentified'} alias={p.alias} sil={layer < 2}
      art={<CharacterSprite look={look(p.portrait)} classId={cls} />}>
      {layer >= 2 ? <WantedFor items={p.wantedFor} lastSeen={p.lastSeen} /> : <p className="bd-line">{p.basics}</p>}
    </Poster>
    <LayerTrack layer={layer} />
    {layer >= 2 && <StatPanel stats={stats} title="Live statistics" />}
    {filed.length > 0 && <section className="bd-sec" aria-label="Mugshots"><h3 className="bd-h">Mugshots on file</h3>
      <div className="bd-mugs">{filed.map(card => <span key={card}><CharacterSprite look={card} classId={cls} /></span>)}</div></section>}
    {layer >= 3 ? <>
      <section className="bd-sec"><h3 className="bd-h">HR complaints</h3><Complaints list={p.hrComplaints} /></section>
      <section className="bd-sec"><h3 className="bd-h">Distinguishing marks</h3><p>{p.distinguishingMarks}</p>
        <h3 className="bd-h">Known associates</h3><p>{Array.isArray(p.knownAssociates) ? p.knownAssociates.join(', ') : p.knownAssociates}</p></section>
      <Secret text={p.secret} open={layer >= 4} kind="heroClass" />
    </> : layer >= 2 && <Locked kind="heroClass" layer={3} current={layer}>{`HR has ${p.hrComplaints.length} complaints sealed. Down 25 to open them.`}</Locked>}
    <NextLayer kind="heroClass" layer={layer} next={next} company={company} id={cls} />
  </>;
}

function ChampionFile({ company, id, layer, next }: { company: CompanyState; id: string; layer: Layer; next?: NextStep | null }) {
  const p = championPoster(id);
  const stats = useMemo(() => championStats(company, id), [company, id]);
  if (!p) return null;
  if (layer === 0) return <><Folder label="Special case" hint="A party with a reputation. They haven't arrived yet." /><NextLayer kind="champion" layer={0} next={next} /></>;
  return <>
    <Poster kicker={`Wanted · leads ${p.party}`} title={layer >= 2 ? p.name : 'Unidentified'} alias={p.alias} sil={layer < 2}
      art={<img src={artUrl(p.portrait)} alt="" draggable={false} />}>
      <WantedFor items={p.wantedFor} lastSeen={p.lastSeen} />
    </Poster>
    <LayerTrack layer={layer} />
    {layer >= 2 && <StatPanel stats={stats} title="Live statistics" />}
    {layer >= 3 ? <><section className="bd-sec"><h3 className="bd-h">HR complaint</h3><Complaints list={p.hrComplaints} /></section>
      <Secret text={p.secret} open={layer >= 4} kind="champion" /></> : layer >= 2 && <Locked kind="champion" layer={3} current={layer} />}
    <NextLayer kind="champion" layer={layer} next={next} company={company} id={id} />
  </>;
}

function NemesisFile({ company, layer, next }: { company: CompanyState; layer: Layer; next?: NextStep | null }) {
  const p = nemesisPoster();
  const who = useMemo(() => nemesisIdentity(company.seed), [company.seed]);
  const stats = useMemo(() => nemesisStats(company), [company]);
  if (layer === 0) return <><Folder label="A folder with your name on it" hint="Someone is keeping notes on your dungeon." /><NextLayer kind="nemesis" layer={0} next={next} /></>;
  return <>
    <Poster kicker="Wanted · your Nemesis" title={who.name} alias={p.alias} sil={false} art={<img src={artUrl(p.portrait)} alt="" draggable={false} />}>
      <div><p className="bd-line">{p.posterLine}</p><p className="bd-dim"><b>Led by</b> {who.leader}</p></div>
    </Poster>
    <LayerTrack layer={layer} />
    <StatPanel stats={stats} title="The rivalry" />
    {layer >= 2 && <section className="bd-sec"><WantedFor items={p.wantedFor} lastSeen={company.nemesis?.at ? `Dungeon ${company.nemesis.at}` : 'Not yet'} /></section>}
    {layer >= 3 ? <><section className="bd-sec"><h3 className="bd-h">HR complaint</h3><Complaints list={p.hrComplaints} /></section>
      <Secret text={p.secret} open={layer >= 4} kind="nemesis" /></> : <Locked kind="nemesis" layer={3} current={layer} />}
    <NextLayer kind="nemesis" layer={layer} next={next} company={company} id="nemesis" />
  </>;
}

function PartyFile({ id, layer }: { id: string; layer: Layer }) {
  const p = storyParty(id);
  if (!p) return null;
  if (layer === 0) return <Folder label="A story party" hint={`Expected at Dungeon ${p.dungeon}.`} />;
  return <article className="bd-poster">
    <header className="bd-poster-h"><small>Wanted · Dungeon {p.dungeon}</small><h2 className="bd-name">{p.name}</h2></header>
    {p.line && <p className="bd-line">{p.line}</p>}
    {layer >= 2 ? <Complaints list={[{ ref: `HR-SP-${String(p.dungeon).padStart(4, '0')}`, filedBy: 'the crew', text: p.complaint }]} /> : <Locked kind="storyParty" layer={2} current={layer} />}
  </article>;
}

// ---------- the board biography ----------
function Reread({ company, theme, label }: { company: CompanyState; theme: ThemeId; label: string }) {
  const [moment, setMoment] = useState<StoryMoment | null>(null);
  const list = rereadable(company, theme);
  if (list.length === 0) return null;
  return <section className="bd-sec bd-reread" aria-label={label}>
    <h3 className="bd-h">{label}</h3>
    {list.map(m => <button key={m.n} type="button" className="bd-read ds-press" onClick={() => { cue('memo_open'); setMoment(m); }}>
      <span><b>{m.kind === 'memo' ? 'Memo' : 'Board minute'} · Dungeon {m.n}</b><small>Reread</small></span><i aria-hidden="true">›</i></button>)}
    <StoryBeatSheet moment={moment} reread onClose={() => setMoment(null)} />
  </section>;
}

function LordFile({ company, theme, layer, next, onOpen }: { company: CompanyState; theme: ThemeId; layer: Layer; next?: NextStep | null; onOpen?: (id: string) => void }) {
  const b = lordBio(theme);
  const read = useReading();
  const stats = useMemo(() => lordStats(company, theme), [company, theme]);
  if (!b) return null;
  const site = themeText(theme)?.name ?? theme;
  if (layer === 0) return <><Folder label={`Seat ${b.seat}`} hint="An empty chair at the far end of the table." /><NextLayer kind="lord" layer={0} next={next} /></>;
  const portrait = directorPortraitUrl(theme);
  return <>
    <article className="bd-bio">
      <header className="bd-frame">
        <figure className={layer < 2 ? 'is-sil' : undefined} style={bestiaryArt('bio_frame')} {...artAttr('bio_frame')}>{portrait ? <img src={portrait} alt="" draggable={false} /> : <span className="bd-noart" aria-hidden="true" />}</figure>
        <div><p className="bd-cap">Seat {b.seat} · {site}</p><h2 className="bd-name">{layer >= 2 ? b.name : 'The Lord of the floor'}</h2>
          <p className="bd-role">{b.title}</p>{layer >= 2 && <p className="bd-line">{b.species}. {b.personality}</p>}</div>
      </header>
      <LayerTrack layer={layer} />
      {layer >= 2 && <StatPanel stats={stats} title="On the Board" dark />}
      {layer >= 3 ? <>
        <ReadRow title="Board biography" teaser={teaser(b.boardBio)} onOpen={() => read.open(b.name, <>
          <p className="bd-lede">{b.boardBio}</p><h4>Career</h4><ol className="bd-career">{b.careerHistory.map(x => <li key={x}>{x}</li>)}</ol>
          <h4>Committees</h4><List items={b.committees} /><h4>Boardroom habits</h4><p>{b.boardroomHabits}</p><h4>In the story</h4><p>{b.storyRole}</p></>)} />
        <blockquote className="bd-quote is-dark"><p>{b.quote}</p><footer>— {b.name}</footer></blockquote>
        <Secret text={b.secret} open={layer >= 4} dark kind="lord" />
      </> : layer >= 2 && <Locked kind="lord" layer={3} current={layer} />}
      {onOpen && layer >= 1 && <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={() => onOpen(`site:${theme}`)}>Site report · {site}</button>}
    </article>
    <Reread company={company} theme={theme} label="Memos from this floor" />
    <NextLayer kind="lord" layer={layer} next={next} company={company} id={theme} />
    {read.sheet}
  </>;
}

// ---------- the site report ----------
const Stars = ({ n }: { n: number }) => <span className="bd-stars" role="img" aria-label={`${n} of 5 stars`}>{'★'.repeat(n)}<i>{'★'.repeat(Math.max(0, 5 - n))}</i></span>;
function SiteFile({ company, theme, layer, next, onOpen }: { company: CompanyState; theme: ThemeId; layer: Layer; next?: NextStep | null; onOpen?: (id: string) => void }) {
  const s = siteReport(theme);
  const stats = useMemo(() => siteStats(company, theme), [company, theme]);
  if (!s) return null;
  if (layer === 0) return <><Folder label={`Floor ${s.cycleSlot}`} hint="The lift doesn't stop here yet." /><NextLayer kind="site" layer={0} next={next} /></>;
  const board = artUrl(s.art.board), boss = artUrl(s.art.supervisor);
  return <>
    <article className="bd-site">
      <figure className="bd-blueprint" style={board ? { ['--board' as string]: `url("${board}")` } : undefined}>
        <figcaption><span className="bd-cap">{s.floor} · {s.building === 'old' ? 'The Old Building' : 'The Tower Block'}</span><h2 className="bd-name">{s.name}</h2></figcaption>
      </figure>
      <LayerTrack layer={layer} />
      {layer >= 2 ? <>
        <p className="bd-line">{s.siteReport}</p>
        <div className="bd-super">{boss && <img src={boss} alt="" draggable={false} />}<p><b>{s.supervisor.name}</b><small>{s.supervisor.title}</small></p></div>
        <StatPanel stats={stats} title="Site statistics" />
        <div className="bd-two"><section className="bd-sec"><h3 className="bd-h">Hazards</h3><List items={s.hazards} /></section>
          <section className="bd-sec"><h3 className="bd-h">Amenities</h3><List items={s.amenities} /></section></div>
      </> : <Locked kind="site" layer={2} current={layer} />}
      {layer >= 3 ? <>
        <section className="bd-sec"><h3 className="bd-h">Visitor reviews</h3>{s.visitorReviews.map(r => <div key={r.by} className="bd-review">
          <Stars n={r.stars} /><p>{r.text}</p><small>— {r.by}</small></div>)}</section>
        <p className="bd-aside"><b>Landmark:</b> {s.landmark}</p>
        <Secret text={s.secret} open={layer >= 4} kind="site" />
      </> : layer >= 2 && <Locked kind="site" layer={3} current={layer} />}
      {onOpen && layer >= 1 && <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={() => onOpen(`lord:${theme}`)}>Board biography · {lordBio(theme)?.name}</button>}
    </article>
    <Reread company={company} theme={theme} label="Memos from this site" />
    <NextLayer kind="site" layer={layer} next={next} company={company} id={theme} />
  </>;
}
