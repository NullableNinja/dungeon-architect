import { CONTENT, gearDef } from './content';
import {
  AUDIT_LINE_KINDS, AUDIT_STAGE_IDS, CASE_LINE_KINDS, DIRECTOR_LINE_KINDS, DIVISIONS_TEXT07, INVESTOR_IDS, mergeAudit, mergeBuyout, mergeCareers,
  mergeCaseFiles, mergeDaily, mergeDirectors, mergeTalents, readText07, warnRejected,
  type AuditLineKind, type AuditStageId, type AuditText, type BuyoutText, type CareersText, type CaseFilesText, type CaseLineKind, type DailyText,
  type DirectorLineKind, type DirectorText, type InvestorId, type InvestorText, type Lines, type Merged, type TalentBranchText, type Text07File,
} from './content07';
import { CAREER_GRADES, CAREER_PATHS, gradeBadgeCell } from './careers';
import { DIRECTORS } from './directors';
import { BRANCHES, type BranchId } from './talents';
import { PAGE_IDS, SPECIAL_PAGE, specialCards, type AlbumPageId } from './album';
import { OBJECTIVE_KINDS, type DailyObjective, type ObjectiveKind } from './daily';
import { MONSTER_IDS, THEME_IDS, type ItemInstance, type MonsterId, type ThemeId } from './types';

/**
 * v0.7 text accessors (doc 29 §14 item 4). The placeholders are the strings the code shipped with (Director ability
 * names, Strategy Board titles, career grade and path names, page names); flavour that has no code version yet
 * (bios, lines, floor names) is empty until ChatGPT's file lands, and the accessors then return undefined so the UI
 * shows nothing extra. Loaded once at start; `TEXT07_SOURCE` lists what came from the files and what was rejected.
 */
const empty = <K extends string>(kinds: readonly K[]): Lines<K> => Object.fromEntries(kinds.map(k => [k, [] as string[]])) as Lines<K>;

export const PLACEHOLDER07 = {
  directors: (): DirectorText[] => THEME_IDS.map(id => ({ id, title: '', bio: '', auraName: 'Aura', auraFlavor: '',
    abilityName: DIRECTORS[id].abilityName, abilityFlavor: '', lines: empty(DIRECTOR_LINE_KINDS) })),
  talents: (): TalentBranchText[] => BRANCHES.map(b => ({ id: b.id, name: b.name, blurb: b.blurb, nodes: b.nodes.map((n, i) => ({ node: i + 1, title: n.title, flavor: '' })) })),
  careers: (): CareersText => ({
    grades: [...CAREER_GRADES.map((g, index) => ({ index, title: g.name as string, line: '' })), { index: CAREER_GRADES.length, title: 'Legendary Distinction', line: '' }],
    paths: Object.fromEntries(MONSTER_IDS.map(type => [type, Object.fromEntries(CAREER_PATHS[type].map(p => [p.id, { name: p.name, flavor: '' }]))])),
    choose: [], promotion: [], renewal: { offer: [], ceremony: [] },
  }),
  caseFiles: (): CaseFilesText => ({
    pages: PAGE_IDS.map(id => ({ id, title: id === SPECIAL_PAGE ? 'Special Cases' : CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id, subtitle: '' })),
    cards: {}, lines: empty(CASE_LINE_KINDS),
  }),
  daily: (): DailyText => ({ objectives: Object.fromEntries(OBJECTIVE_KINDS.map(k => [k, [] as string[]])), briefing: { headers: [], allDone: [], streak: [] } }),
  audit: (): AuditText => ({ stages: AUDIT_STAGE_IDS.map(id => ({ id, name: '', floorNames: [] })), seniorTitles: ['Senior Auditor'], lines: empty(AUDIT_LINE_KINDS) }),
  buyout: (): BuyoutText => ({
    investors: INVESTOR_IDS.map((id, i) => ({ id, name: `Investor ${i + 1}`, firm: '', title: '', pitch: '', signLine: '' })),
    ceremony: { certificateTitle: 'Share Certificate', opening: [], terms: [], signed: [] },
  }),
};

function load() {
  const directors = mergeDirectors(readText07('directors'), PLACEHOLDER07.directors());
  const talents = mergeTalents(readText07('talents'), PLACEHOLDER07.talents());
  const careers = mergeCareers(readText07('careers'), PLACEHOLDER07.careers());
  const caseFiles = mergeCaseFiles(readText07('caseFiles'), PLACEHOLDER07.caseFiles(), specialCards().map(s => s.id));
  const daily = mergeDaily(readText07('daily'), PLACEHOLDER07.daily());
  const audit = mergeAudit(readText07('audit'), PLACEHOLDER07.audit());
  const buyout = mergeBuyout(readText07('buyout'), PLACEHOLDER07.buyout());
  const all: { [K in Text07File]: Merged<unknown> } & { directors: Merged<DirectorText[]>; talents: Merged<TalentBranchText[]>; careers: Merged<CareersText>; caseFiles: Merged<CaseFilesText>; daily: Merged<DailyText>; audit: Merged<AuditText>; buyout: Merged<BuyoutText> } =
    { directors, talents, careers, caseFiles, daily, audit, buyout, divisions: DIVISIONS_TEXT07 };
  for (const [file, m] of Object.entries(all)) if (file !== 'divisions') warnRejected(file, m.problems);
  return all;
}
const T = load();

/** Per file: 'placeholder' (absent), 'delivered' (every entry accepted) or 'partial' (some rejected), with the problems. */
export const TEXT07_SOURCE: Record<Text07File, { status: 'placeholder' | 'delivered' | 'partial'; delivered: number; problems: string[] }> =
  Object.fromEntries(Object.entries(T).map(([file, m]) => [file, {
    status: m.problems.length ? 'partial' : m.delivered.length ? 'delivered' : 'placeholder', delivered: m.delivered.length, problems: m.problems,
  }])) as Record<Text07File, { status: 'placeholder' | 'delivered' | 'partial'; delivered: number; problems: string[] }>;

// ---------- picking and filling lines ----------
const hash = (s: string) => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 2166136261);
/** Deterministic line for a key (the same key always gets the same line), or undefined for an empty list. */
export const pickLine = (list: readonly string[], key: string): string | undefined => (list.length ? list[hash(key) % list.length] : undefined);
/** Replace `{name}` placeholders; unknown names are left as they are. */
export const fill = (line: string, vars: Record<string, string | number>) => line.replace(/\{([a-z]+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole));
const nonEmpty = (s: string) => (s ? s : undefined);

// ---------- Directors ----------
export const directorText = (id: ThemeId): DirectorText => T.directors.value.find(d => d.id === id)!;
/** The Director's ability name (directors.json, else DIRECTORS[id].abilityName). */
export const directorAbilityName = (id: ThemeId) => directorText(id).abilityName;
export const directorAuraName = (id: ThemeId) => directorText(id).auraName;
export const directorTitle = (id: ThemeId) => nonEmpty(directorText(id).title);
export const directorBio = (id: ThemeId) => nonEmpty(directorText(id).bio);
export const directorLine = (id: ThemeId, kind: DirectorLineKind, key: string) => pickLine(directorText(id).lines[kind], `${id}:${kind}:${key}`);

// ---------- Strategy Board ----------
const branchText = (id: BranchId) => T.talents.value.find(b => b.id === id)!;
export const branchName = (id: BranchId) => branchText(id).name;
export const branchBlurb = (id: BranchId) => branchText(id).blurb;
/** Node title, 1-based node number. */
export const talentTitle = (id: BranchId, node: number) => branchText(id).nodes.find(n => n.node === node)?.title ?? `Node ${node}`;
export const talentFlavor = (id: BranchId, node: number) => nonEmpty(branchText(id).nodes.find(n => n.node === node)?.flavor ?? '');

// ---------- careers ----------
export { gradeBadgeCell };
/** Grade title: careers.json over the code names; Legendary Distinction keeps its number (index 8 = distinction 1). */
export function gradeTitle(index: number): string {
  const cell = gradeBadgeCell(index);
  const title = T.careers.value.grades.find(g => g.index === cell)!.title;
  return cell === CAREER_GRADES.length ? `${title} ${index - CAREER_GRADES.length + 1}` : title;
}
export const gradeLine = (index: number) => nonEmpty(T.careers.value.grades.find(g => g.index === gradeBadgeCell(index))!.line);
export const careerPathName = (type: MonsterId, pathId: string) => T.careers.value.paths[type]?.[pathId]?.name ?? CAREER_PATHS[type]?.find(p => p.id === pathId)?.name ?? pathId;
export const careerPathFlavor = (type: MonsterId, pathId: string) => nonEmpty(T.careers.value.paths[type]?.[pathId]?.flavor ?? '');
export function careerLine(kind: 'choose' | 'promotion' | 'offer' | 'ceremony', key: string): string | undefined {
  const c = T.careers.value;
  return pickLine(kind === 'offer' || kind === 'ceremony' ? c.renewal[kind] : c[kind], `${kind}:${key}`);
}

// ---------- Case Files ----------
export const albumPageTitle = (id: AlbumPageId) => T.caseFiles.value.pages.find(p => p.id === id)?.title ?? id;
export const albumPageSubtitle = (id: AlbumPageId) => nonEmpty(T.caseFiles.value.pages.find(p => p.id === id)?.subtitle ?? '');
export const caseFileBlurb = (cardId: string) => T.caseFiles.value.cards[cardId]?.blurb;
export const caseFilesLine = (kind: CaseLineKind, key: string) => pickLine(T.caseFiles.value.lines[kind], `${kind}:${key}`);

// ---------- Daily Shift Briefing ----------
/** A flavour subtitle for an objective (daily.json), with {n} and {class} filled; undefined until the file lands. */
export function objectiveFlavor(o: Pick<DailyObjective, 'id' | 'kind' | 'target' | 'classId'>): string | undefined {
  const line = pickLine(T.daily.value.objectives[o.kind as ObjectiveKind] ?? [], `${o.kind}:${o.id}`);
  if (!line) return undefined;
  const cls = CONTENT.adventurers.classes.find(c => c.id === o.classId)?.name ?? 'adventurer';
  return fill(line, { n: o.target, class: cls });
}
export const briefingLine = (kind: 'headers' | 'allDone' | 'streak', key: string, days = 0) => {
  const line = pickLine(T.daily.value.briefing[kind], `${kind}:${key}`);
  return line ? fill(line, { days }) : undefined;
};

// ---------- Item Audits ----------
/** The audit stage for an item: its slot, or `absurd` for Absurd items (doc 29 §10). */
export const auditStageOf = (item: Pick<ItemInstance, 'defId' | 'rarity'>): AuditStageId => (item.rarity === 'absurd' ? 'absurd' : gearDef(item.defId).slot);
const stageText = (id: AuditStageId) => T.audit.value.stages.find(s => s.id === id)!;
export const auditStageName = (id: AuditStageId) => nonEmpty(stageText(id).name);
/** Floor N's name: floorNames[(N − 1) % 10]. */
export const auditFloorName = (id: AuditStageId, floor: number) => { const names = stageText(id).floorNames; return names.length ? names[(Math.max(1, floor) - 1) % names.length] : undefined; };
export const auditSeniorTitle = (floor: number) => pickLine(T.audit.value.seniorTitles, `senior:${floor}`) ?? 'Senior Auditor';
export const auditLine = (kind: AuditLineKind, key: string, vars: Record<string, string | number> = {}) => {
  const line = pickLine(T.audit.value.lines[kind], `${kind}:${key}`);
  return line ? fill(line, vars) : undefined;
};

// ---------- Investor Buyout ----------
export const investorText = (id: InvestorId): InvestorText => T.buyout.value.investors.find(i => i.id === id)!;
export const buyoutCeremony = () => T.buyout.value.ceremony;
export const buyoutLine = (kind: 'opening' | 'terms' | 'signed', key: string, shares = 0) => {
  const line = pickLine(T.buyout.value.ceremony[kind], `${kind}:${key}`);
  return line ? fill(line, { shares }) : undefined;
};

// ---------- Expansion Divisions (loaded in content07 so content05 can read the tile text) ----------
export { divisionName, divisionTileText } from './content07';
export const divisionText = (id: 'postal' | 'kitchen') => DIVISIONS_TEXT07.value.find(d => d.id === id)!;
