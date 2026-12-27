// E4b (docs/75 §7): typed views of the Bestiary content (`engine/bestiary/content.json`, schema v1). Read only by the
// lazy Bestiary chunk and the story sheet, so the main bundle never carries the ~150 KB of prose.
// Named imports, so the build drops the file's unused top-level keys (status, design, voice, artNeeds ...; K1 bundle pass).
import { grades, heroes, layerRules, layers, lords, monsters, pages, sites, story } from '../../../engine/bestiary/content.json';
import type { ClassId, MonsterId, ThemeId } from '../../../engine/types';
import { v05File } from '../../artFiles';

export interface Quote { quote: string; by: string }
export interface FieldNote { unlock: 'hired' | 'posted10' | 'level25' | 'downs50' | 'promoted' | string; text: string }
export interface MonsterDossier {
  id: MonsterId; tier: string; page: string; name: string; specialName?: string; jobTitle: string; department: string; employeeNo: string;
  portrait: string; silhouetteHint: string; basics: string; backstory: string; previousEmployers: string[]; review: Quote;
  likes: string[]; dislikes: string[]; incidents: string[]; funFact: string; fieldNotes: FieldNote[]; promotionLine?: string;
}
export interface HrComplaint { ref: string; filedBy: string; text: string }
export interface ClassPoster {
  id: ClassId; page: string; portrait: string; alias: string; wantedFor: string[]; lastSeen: string; distinguishingMarks: string;
  basics: string; hrComplaints: HrComplaint[]; knownAssociates: string | string[]; secret: string;
}
export interface ChampionPoster {
  id: string; page: string; portrait: string; name: string; classId: ClassId; party: string; alias: string; wantedFor: string[];
  lastSeen: string; hrComplaints: HrComplaint[]; secret: string;
}
export interface NemesisPoster {
  id: 'nemesis'; page: string; portrait: string; nameRule: string; alias: string; wantedFor: string[]; posterLine: string;
  hrComplaints: HrComplaint[]; liveStats: string[]; secret: string;
}
export interface StoryParty { id: string; name: string; dungeon: number; complaint: string; line?: string }
export interface LordBio {
  id: ThemeId; name: string; title: string; seat: number; page: string; species: string; personality: string; boardBio: string;
  careerHistory: string[]; committees: string[]; boardroomHabits: string; quote: string; secret: string; storyRole: string;
}
export interface VisitorReview { by: string; stars: number; text: string }
export interface SiteReport {
  id: ThemeId; name: string; floor: string; building: string; page: string; cycleSlot: number;
  art: { board?: string; supervisor?: string }; supervisor: { name: string; title: string }; siteReport: string;
  hazards: string[]; amenities: string[]; visitorReviews: VisitorReview[]; secret: string; landmark: string;
}
export interface MemoLine { speaker: string; line: string }
export interface StoryBeat { dungeon: number; theme: ThemeId; boss: string; memo: MemoLine[]; next: string }
export interface PageDef {
  id: string; wing: string; name: string; flavour?: string; gems: number; cosmetic?: { kind: string; name: string } | null; expectedBy?: string;
}
export interface LayerDef { id: number; key: string; name: string; shows: string }
export interface Grade { id: string; title: string; frame: string }
export type EntryKind = 'monster' | 'heroClass' | 'champion' | 'nemesis' | 'storyParty' | 'lord' | 'site';

interface Content {
  layers: LayerDef[]; layerRules: Record<EntryKind, Record<string, string>>; grades: Grade[];
  pages: { list: PageDef[] }; monsters: MonsterDossier[];
  heroes: { classes: ClassPoster[]; champions: ChampionPoster[]; nemesis: NemesisPoster; parties: StoryParty[]; proposedParties: StoryParty[] };
  lords: LordBio[]; sites: SiteReport[];
  story: { premise: string; beats: StoryBeat[]; cycleTwo: { hook: string; rule: string } };
}
export const BESTIARY = { layers, layerRules, grades, pages, monsters, heroes, lords, sites, story } as unknown as Content;

const byId = <T extends { id: string }>(list: readonly T[]) => new Map(list.map(x => [x.id, x]));
const MONSTERS = byId(BESTIARY.monsters), CLASSES = byId(BESTIARY.heroes.classes), CHAMPIONS = byId(BESTIARY.heroes.champions);
const LORDS = byId(BESTIARY.lords), SITES = byId(BESTIARY.sites), PAGES = byId(BESTIARY.pages.list);
const PARTIES = byId([...BESTIARY.heroes.parties, ...BESTIARY.heroes.proposedParties]);

export const monsterDossier = (id: string) => MONSTERS.get(id);
export const classPoster = (id: string) => CLASSES.get(id);
export const championPoster = (id: string) => CHAMPIONS.get(id);
export const nemesisPoster = () => BESTIARY.heroes.nemesis;
export const storyParty = (id: string) => PARTIES.get(id);
export const lordBio = (id: string) => LORDS.get(id);
export const siteReport = (id: string) => SITES.get(id);
export const pageDef = (id: string) => PAGES.get(id);
export const beatFor = (theme: ThemeId) => BESTIARY.story.beats.find(b => b.theme === theme);
export const layerName = (layer: number) => BESTIARY.layers[layer]?.name ?? '';
/** What opens `layer` for an entry of `kind` (C8: every locked layer says what opens it). Drops the migration notes. */
export const layerRule = (kind: EntryKind, layer: number): string | undefined =>
  BESTIARY.layerRules[kind]?.[String(layer)]?.replace(/\s*\((migration|backfill)[^)]*\)/gi, '');

/** An entry id parsed: `monster:goblin_grunt`, `class:knight`, `champion:champion_paladin`, `nemesis`, `party:<id>`, `lord:basement`, `site:basement`. */
export interface EntryRef { kind: EntryKind; id: string }
export function parseEntry(entryId: string): EntryRef | null {
  if (entryId === 'nemesis') return { kind: 'nemesis', id: 'nemesis' };
  const at = entryId.indexOf(':');
  if (at < 0) return null;
  const head = entryId.slice(0, at), id = entryId.slice(at + 1).replace(/@\d+$/, '');
  const KINDS: Record<string, EntryKind> = { monster: 'monster', class: 'heroClass', heroClass: 'heroClass', champion: 'champion', party: 'storyParty', story: 'storyParty', lord: 'lord', site: 'site' };
  const kind = KINDS[head];
  if (!kind) return null;
  return { kind, id: kind === 'storyParty' && head === 'story' ? entryId : id };
}

/** `v05/monsters/goblin_grunt_a_03.webp` → the bundled URL, or undefined while the art is missing. */
export function artUrl(path: string | undefined): string | undefined {
  if (!path) return undefined;
  const m = /^v05\/(.+)\/([^/]+)\.webp$/.exec(path);
  return m ? v05File(m[1]!, m[2]!) : undefined;
}
