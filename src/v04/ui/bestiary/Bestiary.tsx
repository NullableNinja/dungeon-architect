import { useMemo, useState, type CSSProperties, type ReactElement } from 'react';
import type { CompanyState } from '../../engine/company';
import B from '../../engine/bestiary/content.json';
import {
  bestiaryLayers, bestiaryPages, isEntryId, claimAllBestiary, claimBestiaryPage, crewOfPage, markBestiaryViewed, syncBestiary, typeStats,
  type BestiaryPageProgress, type EntryId, type Layer,
} from '../../engine/bestiary/bestiary';
import { BESTIARY_PAGES, OLD_THEMES, TOWER_THEMES, gradeOfPage, pageDef, type BestiaryPageId, type BestiaryWing, type CrewPageId, type GradePageId } from '../../engine/bestiary/pages';
import { nextStep, type NextStep } from '../../engine/bestiary/next';
import { SHRED_COPIES, copies, duplicates, pageProgress as albumProgress, shredDuplicates, shredValue, specialCards } from '../../engine/album';
import { RivalryFile } from '../special/Special'; // v1.0 docs/50: the Nemesis's file, kept from Case Files
import { APPEARANCES } from '../../engine/appearances';
import { CHAMPION_IDS, MONSTER_IDS, MONSTER_RARITIES, type ChampionId, type ClassId, type MonsterId, type ThemeId } from '../../engine/types';
import { v05File } from '../artFiles';
import { EntryFile } from './dossier/EntryFile'; // E4b: every entry's file (dossier, poster, biography, report)
import { PageComplete } from './dossier/PageComplete'; // E4b: one page's ceremony
import type { Act } from '../act';
import './bestiary.css';

/**
 * E4 (docs/75 §1–§5, §9): the Bestiary room. Home (five wings, Claim all), a wing's pages (tabs, tiles), each entry's
 * file in a sheet, and the page-complete ceremony. Content is `engine/bestiary/content.json` (this chunk only).
 * The monster dossier here is the basic one; E4b owns the full dossier (`ui/bestiary/dossier/**`).
 */
type Content = typeof B;
type MonsterC = Content['monsters'][number];
const LAYER_NAMES = ['Classified', 'Silhouette', 'Basics', 'Full dossier', 'Secret'] as const;
const GRADE_T: Record<string, string> = Object.fromEntries(B.grades.map(g => [g.id, g.title]));
/** Art for a content path `v05/<group>/<id>.webp`: its bundled URL, and whether it is a two-frame strip (idle, action). */
export interface Art { url: string; strip: boolean }
const STRIPS = new Set(['monsters', 'characters']);
export function artOf(path: string | null | undefined): Art | undefined {
  const m = path && /^v05\/(.+)\/([^/]+)\.webp$/.exec(path);
  const url = m ? v05File(m[1]!, m[2]!) : undefined;
  return url ? { url, strip: STRIPS.has(m![1]!) } : undefined;
}
const stripArt = (group: 'characters' | 'monsters', id: string): Art | undefined => { const url = v05File(group, id); return url ? { url, strip: true } : undefined; };
/**
 * docs/75 §8 art (ART-B2/B6/B7/B8/B10), wired by name so A1 only drops files into `src/v04/art/v05/bestiary/`:
 * `frame_<grade>` (six grade frames), `wing_<crew|grades|visitors|board|sites>`, `poster_paper`, `folder_classified`,
 * `bio_frame`. Each piece falls back to today's look on its own until its file lands.
 */
export const BESTIARY_ART = ['frame_common', 'frame_uncommon', 'frame_rare', 'frame_epic', 'frame_legendary', 'frame_mythic',
  'wing_crew', 'wing_grades', 'wing_visitors', 'wing_board', 'wing_sites', 'poster_paper', 'folder_classified', 'bio_frame'] as const;
const bArt = (id: (typeof BESTIARY_ART)[number]) => v05File('bestiary', id);
const monsterC = (id: MonsterId) => B.monsters.find(m => m.id === id)! as MonsterC;
const rc = (grade: string): CSSProperties => ({ ['--rc' as string]: `var(--r-${grade})` });

interface WingDef { id: Exclude<BestiaryWing, 'orientation' | 'all'>; name: string; sub: string; art: string }
const WINGS: readonly WingDef[] = [
  { id: 'crew', name: 'Crew Files', sub: 'Monster dossiers', art: 'v05/monsters/kobold_trap_technician_03.webp' },
  { id: 'grades', name: 'Grade Ledger', sub: 'Every grade', art: 'v05/monsters/archdemon_vp_01.webp' },
  { id: 'visitors', name: 'Visitors', sub: 'Wanted posters', art: 'v05/characters/knight_a_01.webp' },
  { id: 'board', name: 'The Board', sub: 'The 13 Lords', art: 'v05/directors/portrait_basement.webp' },
  { id: 'sites', name: 'Site Reports', sub: 'Every dungeon', art: 'v05/boards/basement.webp' },
];
const pagesOf = (wing: BestiaryWing) => BESTIARY_PAGES.filter(p => p.wing === wing).map(p => p.id);
const SHORT_TAB: Partial<Record<BestiaryPageId, string>> = {
  'crew-ground': 'Ground', 'crew-mezzanine': 'Mezz.', 'crew-middle': 'Middle', 'crew-senior': 'Corner', 'crew-top': 'Top',
  'grade-uncommon': 'Confirmed', 'grade-rare': 'Senior', 'grade-epic': 'Principal', 'grade-legendary': 'Distinguished', 'grade-mythic': 'Emeritus',
  'visitors-special': 'Special', 'visitors-repeat': 'Repeat', 'board-old': 'Founding', 'board-tower': 'Full Board', 'sites-old': 'Old Building', 'sites-tower': 'Tower Block',
};
const tabName = (id: BestiaryPageId) => SHORT_TAB[id] ?? pageDef(id).name;

type View = { at: 'home' } | { at: 'wing'; wing: WingDef['id']; page: BestiaryPageId };

/** The room. Mount it inside a sheet (BestiaryButton) or a section. */
export function Bestiary({ company, act, initialPage, entry: initialEntry, onGo }: { company: CompanyState; act: Act; initialPage?: BestiaryPageId; /** Deep link: open this entry's file at once (`monster:goblin_grunt`, `lord:crypt`, a story card id…). */ entry?: string; /** Navigate to a next step's room (the mount point decides; absent = no button). */ onGo?: (where: NonNullable<NextStep['where']>) => void }) {
  const start: View = initialPage ? { at: 'wing', wing: wingOf(initialPage), page: initialPage } : { at: 'home' };
  const [view, setView] = useState<View>(start);
  const [entry, setEntry] = useState<string | null>(initialEntry ?? null);
  const [ceremony, setCeremony] = useState<{ ids: BestiaryPageId[]; gems: number } | null>(null);
  const [single, setSingle] = useState<BestiaryPageId | null>(null);
  const c = useMemo(() => syncBestiary(company), [company]);
  const pages = useMemo(() => bestiaryPages(c), [c]);
  const layers = useMemo(() => bestiaryLayers(c), [c]);
  const fresh = new Set(c.bestiary?.fresh ?? []);
  const ready = pages.filter(p => p.complete && !p.claimed);
  const readyGems = ready.reduce((t, p) => t + p.gems, 0);
  const prog = (id: BestiaryPageId) => pages.find(p => p.id === id)!;
  const open = (id: string) => { setEntry(id); if (isEntryId(id) && fresh.has(id)) act(x => markBestiaryViewed(x, [id])); };
  const claim = (ids: BestiaryPageId[]) => {
    if (ids.length === 1) { setSingle(ids[0]!); return; }
    setCeremony({ ids, gems: ids.reduce((t, id) => t + prog(id).gems, 0) });
  };
  const confirm = () => {
    const ids = ceremony!.ids;
    act(x => (ids.length > 1 ? claimAllBestiary(syncBestiary(x)) : claimBestiaryPage(syncBestiary(x), ids[0]!)), 'coin');
    setCeremony(null);
  };

  if (!c.bestiary) return <p className="b-sub">The Bestiary opens soon.</p>;
  if (ceremony) return <Ceremony ids={ceremony.ids} gems={ceremony.gems} onClaim={confirm} onSkip={() => setCeremony(null)} />;

  const body = view.at === 'home'
    ? <Home pages={pages} onWing={w => setView({ at: 'wing', wing: w, page: firstPage(w, pages) })} />
    : <WingView c={c} act={act} wing={view.wing} page={view.page} prog={prog} layers={layers} fresh={fresh} onPage={p => setView({ ...view, page: p })} onOpen={open}
        onBack={() => setView({ at: 'home' })} onClaim={id => claim([id])} />;
  const done = pages.filter(p => p.claimed).length;
  return <div className="b-room" data-room="bestiary" data-view={view.at}>
    {view.at === 'home' && <p className="b-sub">Everyone who works here, and everyone who broke in · {done} of {pages.length} pages · nothing expires</p>}
    {body}
    <div className="b-foot">
      <span>{ready.length ? <><b>{ready.length}</b> <small>page{ready.length === 1 ? '' : 's'} ready</small></> : <><b>{prog('day-one').have}/6</b> <small>Day One</small></>}</span>
      {ready.length
        ? <button type="button" className="b-primary" onClick={() => claim(ready.map(p => p.id))}>Claim all<small>{readyGems ? `+${readyGems} gems` : 'rewards waiting'}</small></button>
        : <span className="b-hint">{nextHint(c, prog('day-one'))}</span>}
    </div>
    {entry && <EntryFile company={c} entryId={entry} open onClose={() => setEntry(null)} onOpen={id => setEntry(id)} next={goStep(c, entry, onGo)} />}
    {single && <PageComplete pageId={single} open claimed={prog(single).claimed} onClaim={() => act(x => claimBestiaryPage(syncBestiary(x), single), 'coin')} onClose={() => setSingle(null)} />}
  </div>;
}

/** With nothing to claim, the footer names the next page's next step (C2: the one thing to do next). */
function nextHint(c: CompanyState, dayOne: BestiaryPageProgress): string {
  if (!dayOne.complete) return 'Clear Dungeon 1 and down a hero for Day One';
  const crew = (['crew-ground', 'crew-mezzanine', 'crew-middle'] as const).map(id => bestiaryPages(c).find(p => p.id === id)!).find(p => !p.complete);
  return crew ? `${pageDef(crew.id).name}: ${crew.need - crew.have} full dossiers to go` : 'Every page waits for you';
}
const GO_LABEL: Record<NonNullable<NextStep['where']>, string> = { tavern: 'Tavern', defend: 'Defend', hr: 'Crew', boardroom: 'Boardroom', contracts: 'Tavern' };
/** The file's one primary (C2): the next step, when the mount point can navigate there. */
function goStep(c: CompanyState, entry: string, onGo?: (where: NonNullable<NextStep['where']>) => void): { label: string; onGo: () => void } | null {
  if (!onGo || !isEntryId(entry)) return null;
  const s = nextStep(c, entry);
  return s.where ? { label: `${s.text.split(' · ')[0]} · ${GO_LABEL[s.where]}`, onGo: () => onGo(s.where!) } : null;
}
function wingOf(page: BestiaryPageId): WingDef['id'] {
  const w = pageDef(page).wing;
  return w === 'orientation' || w === 'all' ? 'crew' : w;
}
const firstPage = (w: WingDef['id'], pages: BestiaryPageProgress[]): BestiaryPageId => {
  const ids = pagesOf(w);
  return pages.find(p => ids.includes(p.id) && p.complete && !p.claimed)?.id ?? pages.find(p => ids.includes(p.id) && !p.complete)?.id ?? ids[0]!;
};

function Home({ pages, onWing }: { pages: BestiaryPageProgress[]; onWing: (w: WingDef['id']) => void }) {
  const p = (id: BestiaryPageId) => pages.find(x => x.id === id)!;
  return <>
    <PageRow p={p('day-one')} />
    <div className="b-grid" role="list">
      {WINGS.map(w => {
        const ids = pagesOf(w.id), ps = ids.map(p), done = ps.filter(x => x.complete).length, readyN = ps.filter(x => x.complete && !x.claimed).length;
        return <button key={w.id} type="button" role="listitem" className="b-card" onClick={() => onWing(w.id)} aria-label={`${w.name}: ${done} of ${ids.length} pages complete`}>
          {readyN > 0 && <span className="b-tag is-ready">{readyN} ready</span>}
          <Pic src={(() => { const u = bArt(`wing_${w.id}` as (typeof BESTIARY_ART)[number]); return u ? { url: u, strip: false } : artOf(w.art); })()} />
          <span className="b-card-n">{w.name}</span>
          <span className="b-card-m">{w.sub}</span>
          <Meter v={done / ids.length} gold={readyN > 0} />
          <span className="b-card-m">{done} of {ids.length} pages</span>
        </button>;
      })}
    </div>
    <PageRow p={p('complete')} />
  </>;
}

function PageRow({ p, onClaim }: { p: BestiaryPageProgress; onClaim?: () => void }) {
  const def = pageDef(p.id);
  const reward = [p.gems ? `${p.gems} gems` : '', def.album && def.album !== 'special' ? 'a Rare Chest' : def.album === 'special' ? 'a Legendary Chest' : '', p.cosmetic?.name ?? ''].filter(Boolean).join(' · ');
  return <div className={`b-row ${p.complete ? 'is-done' : ''}`} data-page={p.id}>
    <span><b>{def.name}</b><small>{p.claimed ? 'Claimed' : p.complete ? 'Complete · claim it' : `${p.have} of ${p.need}`} · {reward}</small></span>
    {onClaim && p.complete && !p.claimed ? <button type="button" className="b-primary" onClick={onClaim}>Claim</button> : <b>{Math.min(p.have, p.need)}/{p.need}</b>}
  </div>;
}

interface WingProps {
  c: CompanyState; act: Act; wing: WingDef['id']; page: BestiaryPageId; prog: (id: BestiaryPageId) => BestiaryPageProgress; layers: Record<EntryId, Layer>; fresh: Set<EntryId>;
  onPage: (p: BestiaryPageId) => void; onOpen: (id: string) => void; onBack: () => void; onClaim: (id: BestiaryPageId) => void;
}
function WingView({ c, act, wing, page, prog, layers, fresh, onPage, onOpen, onBack, onClaim }: WingProps) {
  const w = WINGS.find(x => x.id === wing)!, ids = pagesOf(wing), p = prog(page), def = pageDef(page);
  const flavour = (B.pages.list.find(x => x.id === page) as { flavour?: string } | undefined)?.flavour;
  return <>
    <div className="b-head" style={{ gridTemplateColumns: 'auto 1fr' }}>
      <button type="button" className="b-outline" onClick={onBack} aria-label="Back to the Bestiary">‹ Bestiary</button>
      <h3>{w.name}</h3>
    </div>
    <div className="b-tabs" role="tablist" aria-label={`${w.name} pages`}>
      {ids.map(id => { const x = prog(id); return <button key={id} type="button" role="tab" aria-selected={id === page} onClick={() => onPage(id)}>{tabName(id)} {Math.min(x.have, x.need)}/{x.need}</button>; })}
    </div>
    <div className="b-head">
      <span><h3>{def.name}</h3><p>{p.claimed ? 'Claimed' : `${Math.min(p.have, p.need)} of ${p.need}`}{p.gems ? ` · +${p.gems} gems` : ''}{p.cosmetic ? ` · ${p.cosmetic.name}` : ''}</p>{flavour && <p>{flavour}</p>}</span>
      {p.complete && !p.claimed && <button type="button" className="b-primary" onClick={() => onClaim(page)}>Claim</button>}
    </div>
    <PageTiles c={c} page={page} layers={layers} fresh={fresh} onOpen={onOpen} />
    {wing === 'visitors' && <Shredder c={c} act={act} />}
    {page === 'visitors-repeat' && <RivalryFile company={c} />}
  </>;
}

/** Case Files' duplicate shredder, kept unchanged in the Visitors wing (docs/75 §2: every card, claim and reward kept). */
function Shredder({ c, act }: { c: CompanyState; act: Act }) {
  const dupes = duplicates(c), gems = shredValue(c);
  return <div className="b-row" data-shred={dupes}>
    <span><b>Duplicate mugshots</b><small>{dupes} spare cop{dupes === 1 ? 'y' : 'ies'} · every {SHRED_COPIES} shred into 1 gem · replays file new cards only</small></span>
    <button type="button" className="b-outline" disabled={gems < 1} onClick={() => act(shredDuplicates, 'coin')}>Shred{gems > 0 ? ` +${gems}` : ''}</button>
  </div>;
}

function Tile({ id, name, meta, src, layer, sil, grade, isNew, onOpen, tag }: { id: EntryId | string; name: string; meta: string; src?: Art; layer: number; sil?: boolean; grade?: string; isNew?: boolean; tag?: string; onOpen?: () => void }) {
  return <button type="button" role="listitem" className="b-card" data-entry={id} data-layer={layer} style={grade ? rc(grade) : undefined} onClick={onOpen} disabled={!onOpen} aria-label={`${name}, ${LAYER_NAMES[layer] ?? ''}`}>
    {tag && <span className="b-tag">{tag}</span>}
    {isNew && <span className="b-new">New</span>}
    <Pic src={layer >= 1 ? src : undefined} sil={sil} />
    <span className="b-card-n">{name}</span>
    <span className="b-card-m">{meta}</span>
  </button>;
}

function PageTiles({ c, page, layers, fresh, onOpen }: { c: CompanyState; page: BestiaryPageId; layers: Record<EntryId, Layer>; fresh: Set<EntryId>; onOpen: (id: string) => void }) {
  const def = pageDef(page);
  const tile = (id: EntryId, name: string, meta: string, src: Art | undefined, grade?: string) => {
    const L = layers[id];
    return <Tile key={id} id={id} name={L >= 2 ? name : L === 1 ? 'Seen' : 'Classified'} meta={L >= 2 ? meta : nextStep(c, id, L).text} src={src} layer={L} sil={L === 1} grade={grade}
      tag={L >= 1 ? LAYER_NAMES[L] : undefined} isNew={fresh.has(id)} onOpen={() => onOpen(id)} />;
  };
  let tiles: ReactElement[];
  if (def.wing === 'crew' || def.wing === 'grades') {
    const types = def.wing === 'crew' ? crewOfPage(page as CrewPageId)
      : MONSTER_IDS.filter(t => MONSTER_RARITIES.indexOf(typeStats(c, t).bestGrade) >= MONSTER_RARITIES.indexOf(gradeOfPage(page as GradePageId)));
    tiles = types.map(t => { const m = monsterC(t), st = typeStats(c, t); return tile(`monster:${t}`, m.name, st.onStaff || st.hired ? `Lv ${st.bestLevel} · ${GRADE_T[st.bestGrade]}` : m.department, artOf(m.portrait), st.bestGrade); });
    if (def.wing === 'grades' && !tiles.length) return <p className="b-sub">No type has reached {GRADE_T[gradeOfPage(page as GradePageId)]} yet. Merge three of a kind at HR to raise one.</p>;
  } else if (def.album && def.album !== 'special') {
    const cls = def.album as ClassId, h = B.heroes.classes.find(x => x.id === cls)!, a = albumProgress(c, cls);
    const looks = APPEARANCES[cls] ?? [];
    tiles = [tile(`class:${cls}`, `The ${cls[0]!.toUpperCase()}${cls.slice(1)}`, `${a.owned}/${a.total} mugshots`, artOf(h.portrait), 'common'),
      ...looks.map(look => { const have = copies(c, look) > 0; return <Tile key={look} id={look} name={have ? 'Filed' : 'Missing'} meta={have ? `${copies(c, look)} on file` : 'Down one to file'} src={stripArt('characters', look)} layer={have ? 2 : 0} />; })];
  } else if (page === 'visitors-special') {
    tiles = specialCards().map(s => { const have = copies(c, s.id) > 0; return <Tile key={s.id} id={s.id} name={have ? s.name : 'Unfiled'} meta={s.note} src={stripArt('characters', s.look)} layer={have ? 2 : 0} onOpen={s.id.startsWith('story:') ? () => onOpen(s.id) : undefined} />; });
  } else if (page === 'visitors-repeat') {
    tiles = [...CHAMPION_IDS.map(id => { const ch = B.heroes.champions.find(x => x.id === id)!; return tile(`champion:${id}`, ch.name, ch.party, artOf(ch.portrait)); }),
      tile('nemesis', B.heroes.nemesis.alias, `Beaten ${c.nemesis?.beaten ?? 0}`, artOf(B.heroes.nemesis.portrait))];
  } else if (def.wing === 'board') {
    tiles = (page === 'board-old' ? OLD_THEMES : TOWER_THEMES).map(t => { const l = B.lords.find(x => x.id === t)!; return tile(`lord:${t}`, l.name, l.title, artOf(`v05/directors/portrait_${t}.webp`)); });
  } else if (def.wing === 'sites') {
    tiles = (page === 'sites-old' ? OLD_THEMES : TOWER_THEMES).map(t => { const s = B.sites.find(x => x.id === t)!; return tile(`site:${t}`, s.name, s.floor, artOf(s.art.board)); });
  } else tiles = [];
  return <div className="b-grid" role="list">{tiles}</div>;
}

/** One picture: a strip shows its idle frame; a silhouette is the art in black; no art is a closed folder. */
const Pic = ({ src, sil }: { src?: Art; sil?: boolean }) => {
  if (!src) { const f = bArt('folder_classified'); return f ? <img src={f} alt="" className="b-folder-art" draggable={false} /> : <span className="b-folder" aria-hidden="true">?</span>; }
  if (!src.strip) return <img src={src.url} alt="" className={sil ? 'b-sil' : undefined} draggable={false} />;
  return <span className={`b-strip ${sil ? 'b-sil' : ''}`} aria-hidden="true" style={{ backgroundImage: `url("${src.url}")` }} />;
};
const Meter = ({ v, gold }: { v: number; gold?: boolean }) => <span className={`b-meter ${gold ? 'is-gold' : ''}`}><i style={{ ['--v' as string]: `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` }} /></span>;

/** The page-complete ceremony: the page name stamps in, the gems and cosmetics, one deep-red Claim. */
function Ceremony({ ids, gems, onClaim, onSkip }: { ids: BestiaryPageId[]; gems: number; onClaim: () => void; onSkip: () => void }) {
  const defs = ids.map(pageDef);
  const cos = defs.map(d => d.cosmetic?.name).filter(Boolean) as string[];
  const chests = defs.filter(d => d.album).map(d => (d.album === 'special' ? 'a Legendary Chest' : 'a Rare Chest'));
  return <section className="b-cer" role="dialog" aria-label="Page complete" data-ceremony={ids.join(' ')}>
    <button type="button" className="b-outline" style={{ justifySelf: 'end' }} onClick={onSkip}>Not now</button>
    <p className="b-cap">{ids.length > 1 ? `${ids.length} pages complete` : 'Page complete'}</p>
    <h3 className="b-stampin">{ids.length > 1 ? `${ids.length} pages` : defs[0]!.name}</h3>
    {ids.length > 1 && <p className="b-names">{defs.map(d => <span key={d.id}>{d.name}</span>)}</p>}
    {gems > 0 && <span className="b-gems">+{gems} gems</span>}
    {[...cos, ...chests].map(x => <span key={x} className="b-cos">{x}</span>)}
    <button type="button" className="b-primary" onClick={onClaim}>{gems > 0 ? `Claim · +${gems} gems` : 'Claim'}</button>
    <p className="b-sub">Pages never expire. Rewards wait until you claim them.</p>
  </section>;
}

/**
 * The Bestiary as one full room, for I2's "New in preview" hub and later the HQ (lead, 2026-12-26). The save's repair
 * (`withBestiary`) creates the slice once the switch is on; without a slice the room says it opens soon.
 */
export function BestiaryRoom({ company, act, onBack, onGo, initialPage, entry }: { company: CompanyState; act: Act; onBack: () => void; onGo?: (where: NonNullable<NextStep['where']>) => void; initialPage?: BestiaryPageId; entry?: string }) {
  return <section className="b-page" aria-label="Bestiary">
    <header className="b-head" style={{ gridTemplateColumns: 'auto 1fr' }}>
      <button type="button" className="b-outline" onClick={onBack} aria-label="Back">‹ Back</button>
      <h3>Bestiary</h3>
    </header>
    <Bestiary company={company} act={act} onGo={onGo} initialPage={initialPage} entry={entry} />
  </section>;
}
