import { parseContentFile } from './content';
import { DIVISION_IDS, DIVISION_TEXT, DIVISION_TILE_TEXT } from './divisionsText';
import { CLASS_IDS, DIVISION_TILE_IDS, MEMO_EFFECTS, THEME_IDS, type ClassId, type DivisionTileId, type MemoEffect, type ThemeId } from './types';

/**
 * v0.7 text deliveries (docs/29_V07_CHATGPT_REQUEST.md §4–§12): directors, talents, careers, caseFiles, daily, audit,
 * buyout and divisions JSON in src/v04/content/. Each file is optional. Every merge function lays the delivery over the
 * in-code placeholders entry by entry: a valid entry replaces its placeholder; an invalid one (unknown id, duplicate,
 * empty, over the doc 29 hard length limit, a stray `{placeholder}`) keeps the placeholder and is reported in `problems`.
 * Counts are checked for ids (exact sets) but a list only needs one valid line at runtime (the "at least N" counts in
 * doc 29 are ChatGPT's delivery checks).
 *
 * This module is deliberately light (types and divisionsText only) so content05 can read the divisions text;
 * the placeholders that come from engine modules are built in text07.ts, which also holds the accessors.
 */
export type Obj = Record<string, unknown>;
export interface Merged<T> { value: T; problems: string[]; /** Ids (or keys) that came from the file. */ delivered: string[] }
export type Lines<K extends string> = Record<K, string[]>;

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const BRACES = /\{([a-z]+)\}/g;
/** A non-empty string within `max` characters whose `{placeholders}` are all in `vars`, and no other braces. */
export function okLine(v: unknown, max: number, vars: readonly string[] = []): v is string {
  if (typeof v !== 'string' || !v.trim() || v.length > max) return false;
  const stripped = v.replace(BRACES, (whole, name: string) => (vars.includes(name) ? '' : whole));
  return !/[{}]/.test(stripped);
}
/** A non-empty list of valid lines (copied), or null. */
export function okLines(v: unknown, max: number, vars: readonly string[] = [], exact?: number): string[] | null {
  if (!Array.isArray(v) || v.length === 0 || (exact !== undefined && v.length !== exact)) return null;
  return v.every(x => okLine(x, max, vars)) ? [...(v as string[])] : null;
}

/** Shared walker: the entries of `data[key]` with a known, unique id (problems for the rest). */
function entries(file: string, data: Obj, key: string, known: readonly string[], problems: string[], idKey = 'id'): Obj[] {
  const list = data[key];
  if (list === undefined) return [];
  if (!Array.isArray(list)) { problems.push(`${file}: ${key} must be an array`); return []; }
  const seen = new Set<string>();
  return list.filter((e): e is Obj => {
    const id = isObj(e) ? e[idKey] : undefined;
    if ((typeof id !== 'string' && typeof id !== 'number') || !known.includes(String(id))) { problems.push(`${file}: ${key} has unknown ${idKey} ${JSON.stringify(id)}`); return false; }
    if (seen.has(String(id))) { problems.push(`${file}: ${key} repeats ${idKey} ${JSON.stringify(id)}`); return false; }
    seen.add(String(id));
    return true;
  });
}
/** Start a merge: placeholders deep-copied; `undefined` (file absent) merges nothing; non-objects are one problem. */
function begin<T>(file: string, data: unknown, placeholder: T): { out: T; problems: string[]; delivered: string[]; obj: Obj | null } {
  const out = structuredClone(placeholder);
  if (data === undefined) return { out, problems: [], delivered: [], obj: null };
  if (data === null) return { out, problems: [`${file}.json is not valid JSON`], delivered: [], obj: null };
  if (!isObj(data)) return { out, problems: [`${file}.json must be an object`], delivered: [], obj: null };
  return { out, problems: [], delivered: [], obj: data };
}
/** Merge a `{ kind: string[] }` block: each valid list replaces its placeholder. */
function mergeLines<K extends string>(file: string, label: string, src: unknown, out: Lines<K>, limits: Record<K, number>, vars: Partial<Record<K, readonly string[]>>, problems: string[], delivered: string[]) {
  if (src === undefined) return;
  if (!isObj(src)) { problems.push(`${file}: ${label} must be an object`); return; }
  for (const [kind, list] of Object.entries(src)) {
    if (!(kind in limits)) { problems.push(`${file}: ${label}.${kind} is not a known line kind`); continue; }
    const k = kind as K;
    const ok = okLines(list, limits[k], vars[k] ?? []);
    if (ok) { out[k] = ok; delivered.push(`${label}.${kind}`); } else problems.push(`${file}: ${label}.${kind} needs non-empty lines of at most ${limits[k]} chars${vars[k]?.length ? ` (placeholders ${vars[k]!.map(v => `{${v}}`).join(', ')} only)` : ' (no {placeholders})'}`);
  }
}

// ---------- directors.json (doc 29 §4.4) ----------
export const DIRECTOR_LINE_KINDS = ['join', 'tenure', 'levelUp', 'seated', 'enter', 'ability', 'ko'] as const;
export type DirectorLineKind = typeof DIRECTOR_LINE_KINDS[number];
export interface DirectorText { id: ThemeId; title: string; bio: string; auraName: string; auraFlavor: string; abilityName: string; abilityFlavor: string; lines: Lines<DirectorLineKind> }
export const DIRECTOR_LIMITS = { title: 32, bio: 160, auraName: 24, auraFlavor: 90, abilityName: 24, abilityFlavor: 90,
  lines: { join: 110, tenure: 110, levelUp: 90, seated: 90, enter: 60, ability: 60, ko: 60 } as Record<DirectorLineKind, number> };
export function mergeDirectors(data: unknown, placeholder: DirectorText[]): Merged<DirectorText[]> {
  const { out, problems, delivered, obj } = begin('directors', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('directors', obj, 'directors', THEME_IDS, problems)) {
    const id = e.id as ThemeId;
    const strs = (['title', 'bio', 'auraName', 'auraFlavor', 'abilityName', 'abilityFlavor'] as const).filter(k => !okLine(e[k], DIRECTOR_LIMITS[k]));
    const lines = isObj(e.lines) ? e.lines : {};
    const badLines = DIRECTOR_LINE_KINDS.filter(k => !okLines(lines[k], DIRECTOR_LIMITS.lines[k]));
    if (strs.length || badLines.length) { problems.push(`directors.${id}: invalid ${[...strs, ...badLines.map(k => `lines.${k}`)].join(', ')}`); continue; }
    const i = out.findIndex(d => d.id === id);
    out[i] = { id, title: e.title as string, bio: e.bio as string, auraName: e.auraName as string, auraFlavor: e.auraFlavor as string,
      abilityName: e.abilityName as string, abilityFlavor: e.abilityFlavor as string,
      lines: Object.fromEntries(DIRECTOR_LINE_KINDS.map(k => [k, [...(lines[k] as string[])]])) as Lines<DirectorLineKind> };
    delivered.push(id);
  }
  return { value: out, problems, delivered };
}

// ---------- talents.json (doc 29 §6.3) ----------
export interface TalentBranchText { id: string; name: string; blurb: string; nodes: { node: number; title: string; flavor: string }[] }
export const TALENT_LIMITS = { name: 20, blurb: 60, title: 24, flavor: 80 };
export function mergeTalents(data: unknown, placeholder: TalentBranchText[]): Merged<TalentBranchText[]> {
  const { out, problems, delivered, obj } = begin('talents', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('talents', obj, 'branches', placeholder.map(b => b.id), problems)) {
    const branch = out.find(b => b.id === e.id)!;
    if (okLine(e.name, TALENT_LIMITS.name) && okLine(e.blurb, TALENT_LIMITS.blurb)) { branch.name = e.name; branch.blurb = e.blurb; delivered.push(branch.id); }
    else problems.push(`talents.${branch.id}: name ≤ ${TALENT_LIMITS.name} and blurb ≤ ${TALENT_LIMITS.blurb} chars, non-empty`);
    const numbers = branch.nodes.map(n => String(n.node));
    for (const n of entries(`talents.${branch.id}`, e, 'nodes', numbers, problems, 'node')) {
      const node = branch.nodes.find(x => String(x.node) === String(n.node))!;
      if (okLine(n.title, TALENT_LIMITS.title) && okLine(n.flavor, TALENT_LIMITS.flavor)) { node.title = n.title; node.flavor = n.flavor; delivered.push(`${branch.id}.${node.node}`); }
      else problems.push(`talents.${branch.id}.${node.node}: title ≤ ${TALENT_LIMITS.title} and flavor ≤ ${TALENT_LIMITS.flavor} chars, non-empty`);
    }
  }
  return { value: out, problems, delivered };
}

// ---------- careers.json (doc 29 §7.3) ----------
export interface CareersText {
  grades: { index: number; title: string; line: string }[];
  /** type -> path id -> name and flavour. */
  paths: Record<string, Record<string, { name: string; flavor: string }>>;
  choose: string[]; promotion: string[]; renewal: { offer: string[]; ceremony: string[] };
}
export const CAREER_LIMITS = { gradeTitle: 24, gradeLine: 100, pathName: 28, pathFlavor: 90, choose: 100, promotion: 90, renewal: 110 };
export function mergeCareers(data: unknown, placeholder: CareersText): Merged<CareersText> {
  const { out, problems, delivered, obj } = begin('careers', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const g of entries('careers', obj, 'grades', placeholder.grades.map(x => String(x.index)), problems, 'index')) {
    const grade = out.grades.find(x => String(x.index) === String(g.index))!;
    if (okLine(g.title, CAREER_LIMITS.gradeTitle) && okLine(g.line, CAREER_LIMITS.gradeLine)) { grade.title = g.title; grade.line = g.line; delivered.push(`grade.${grade.index}`); }
    else problems.push(`careers.grades.${grade.index}: title ≤ ${CAREER_LIMITS.gradeTitle} and line ≤ ${CAREER_LIMITS.gradeLine} chars, non-empty`);
  }
  if (obj.paths !== undefined) {
    if (!isObj(obj.paths)) problems.push('careers: paths must be an object');
    else for (const [type, paths] of Object.entries(obj.paths)) {
      if (!out.paths[type]) { problems.push(`careers: paths has unknown monster type "${type}"`); continue; }
      if (!isObj(paths)) { problems.push(`careers: paths.${type} must be an object`); continue; }
      for (const [pathId, p] of Object.entries(paths)) {
        if (!out.paths[type]![pathId]) { problems.push(`careers: paths.${type} has unknown path "${pathId}"`); continue; }
        if (isObj(p) && okLine(p.name, CAREER_LIMITS.pathName) && okLine(p.flavor, CAREER_LIMITS.pathFlavor)) { out.paths[type]![pathId] = { name: p.name, flavor: p.flavor }; delivered.push(`${type}.${pathId}`); }
        else problems.push(`careers.paths.${type}.${pathId}: name ≤ ${CAREER_LIMITS.pathName} and flavor ≤ ${CAREER_LIMITS.pathFlavor} chars, non-empty`);
      }
    }
  }
  const lists: Lines<'choose' | 'promotion'> = { choose: out.choose, promotion: out.promotion };
  mergeLines('careers', 'lines', Object.fromEntries((['choose', 'promotion'] as const).filter(k => obj[k] !== undefined).map(k => [k, obj[k]])), lists, { choose: CAREER_LIMITS.choose, promotion: CAREER_LIMITS.promotion }, {}, problems, delivered);
  out.choose = lists.choose; out.promotion = lists.promotion;
  mergeLines('careers', 'renewal', obj.renewal, out.renewal, { offer: CAREER_LIMITS.renewal, ceremony: CAREER_LIMITS.renewal }, {}, problems, delivered);
  return { value: out, problems, delivered };
}

// ---------- caseFiles.json (doc 29 §8.2) ----------
export const CASE_LINE_KINDS = ['pageComplete', 'shred', 'filed'] as const;
export type CaseLineKind = typeof CASE_LINE_KINDS[number];
export interface CaseFilesText { pages: { id: string; title: string; subtitle: string }[]; cards: Record<string, { blurb: string }>; lines: Lines<CaseLineKind> }
export const CASE_LIMITS = { title: 28, subtitle: 70, blurb: 120, lines: { pageComplete: 90, shred: 90, filed: 60 } as Record<CaseLineKind, number> };
/** `cardIds`: the Special Cases card ids the file may describe (album.ts specialCards). */
export function mergeCaseFiles(data: unknown, placeholder: CaseFilesText, cardIds: readonly string[]): Merged<CaseFilesText> {
  const { out, problems, delivered, obj } = begin('caseFiles', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('caseFiles', obj, 'pages', placeholder.pages.map(p => p.id), problems)) {
    const page = out.pages.find(p => p.id === e.id)!;
    if (okLine(e.title, CASE_LIMITS.title) && okLine(e.subtitle, CASE_LIMITS.subtitle)) { page.title = e.title; page.subtitle = e.subtitle; delivered.push(`page.${page.id}`); }
    else problems.push(`caseFiles.pages.${page.id}: title ≤ ${CASE_LIMITS.title} and subtitle ≤ ${CASE_LIMITS.subtitle} chars, non-empty`);
  }
  if (obj.cards !== undefined) {
    if (!isObj(obj.cards)) problems.push('caseFiles: cards must be an object');
    else for (const [id, card] of Object.entries(obj.cards)) {
      if (!cardIds.includes(id)) { problems.push(`caseFiles: cards has unknown card id "${id}"`); continue; }
      if (isObj(card) && okLine(card.blurb, CASE_LIMITS.blurb)) { out.cards[id] = { blurb: card.blurb }; delivered.push(`card.${id}`); }
      else problems.push(`caseFiles.cards.${id}: blurb must be 1–${CASE_LIMITS.blurb} chars`);
    }
  }
  mergeLines('caseFiles', 'lines', obj.lines, out.lines, CASE_LIMITS.lines, {}, problems, delivered);
  return { value: out, problems, delivered };
}

// ---------- daily.json (doc 29 §9.2) ----------
export interface DailyText { objectives: Record<string, string[]>; briefing: Lines<'headers' | 'allDone' | 'streak'> }
export const DAILY_LIMITS = { objective: 90, headers: 60, allDone: 90, streak: 90 };
/** Placeholders each objective kind's lines may use (doc 29 §9.2). */
export const objectiveVars = (kind: string): string[] => (kind === 'down_class' ? ['n', 'class'] : kind === 'chest' || kind === 'collect' ? [] : ['n']);
export function mergeDaily(data: unknown, placeholder: DailyText): Merged<DailyText> {
  const { out, problems, delivered, obj } = begin('daily', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  const kinds = Object.keys(placeholder.objectives);
  const limits = Object.fromEntries(kinds.map(k => [k, DAILY_LIMITS.objective])) as Record<string, number>;
  mergeLines('daily', 'objectives', obj.objectives, out.objectives, limits, Object.fromEntries(kinds.map(k => [k, objectiveVars(k)])), problems, delivered);
  mergeLines('daily', 'briefing', obj.briefing, out.briefing, { headers: DAILY_LIMITS.headers, allDone: DAILY_LIMITS.allDone, streak: DAILY_LIMITS.streak }, { streak: ['days'] }, problems, delivered);
  return { value: out, problems, delivered };
}

// ---------- audit.json (doc 29 §10.2) ----------
export const AUDIT_STAGE_IDS = ['weapon', 'armor', 'trinket', 'absurd'] as const;
export type AuditStageId = typeof AUDIT_STAGE_IDS[number];
export const AUDIT_LINE_KINDS = ['start', 'floorCleared', 'seniorCleared', 'cashOut', 'fallen'] as const;
export type AuditLineKind = typeof AUDIT_LINE_KINDS[number];
export interface AuditText { stages: { id: AuditStageId; name: string; floorNames: string[] }[]; seniorTitles: string[]; lines: Lines<AuditLineKind> }
export const AUDIT_LIMITS = { name: 28, floorName: 28, seniorTitle: 28, floors: 10,
  lines: { start: 110, floorCleared: 90, seniorCleared: 90, cashOut: 90, fallen: 90 } as Record<AuditLineKind, number> };
export const AUDIT_VARS: Record<AuditLineKind, string[]> = { start: ['item'], floorCleared: ['floor', 'item'], seniorCleared: ['floor'], cashOut: ['mastery'], fallen: ['floor'] };
export function mergeAudit(data: unknown, placeholder: AuditText): Merged<AuditText> {
  const { out, problems, delivered, obj } = begin('audit', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('audit', obj, 'stages', AUDIT_STAGE_IDS, problems)) {
    const stage = out.stages.find(s => s.id === e.id)!;
    const floors = okLines(e.floorNames, AUDIT_LIMITS.floorName, [], AUDIT_LIMITS.floors);
    if (okLine(e.name, AUDIT_LIMITS.name) && floors) { stage.name = e.name; stage.floorNames = floors; delivered.push(`stage.${stage.id}`); }
    else problems.push(`audit.stages.${stage.id}: name ≤ ${AUDIT_LIMITS.name} chars and exactly ${AUDIT_LIMITS.floors} floorNames ≤ ${AUDIT_LIMITS.floorName} chars`);
  }
  if (obj.seniorTitles !== undefined) {
    const titles = okLines(obj.seniorTitles, AUDIT_LIMITS.seniorTitle);
    if (titles) { out.seniorTitles = titles; delivered.push('seniorTitles'); } else problems.push(`audit: seniorTitles needs non-empty titles of at most ${AUDIT_LIMITS.seniorTitle} chars`);
  }
  mergeLines('audit', 'lines', obj.lines, out.lines, AUDIT_LIMITS.lines, AUDIT_VARS, problems, delivered);
  return { value: out, problems, delivered };
}

// ---------- buyout.json (doc 29 §11.2) ----------
export const INVESTOR_IDS = ['investor_01', 'investor_02', 'investor_03', 'investor_04', 'investor_05', 'investor_06'] as const;
export type InvestorId = typeof INVESTOR_IDS[number];
export interface InvestorText { id: InvestorId; name: string; firm: string; title: string; pitch: string; signLine: string }
export interface BuyoutText { investors: InvestorText[]; ceremony: { certificateTitle: string } & Lines<'opening' | 'terms' | 'signed'> }
export const BUYOUT_LIMITS = { name: 28, firm: 32, title: 32, pitch: 160, signLine: 90, certificateTitle: 32, opening: 160, terms: 160, signed: 110 };
export function mergeBuyout(data: unknown, placeholder: BuyoutText): Merged<BuyoutText> {
  const { out, problems, delivered, obj } = begin('buyout', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('buyout', obj, 'investors', INVESTOR_IDS, problems)) {
    const bad = (['name', 'firm', 'title', 'pitch', 'signLine'] as const).filter(k => !okLine(e[k], BUYOUT_LIMITS[k]));
    if (bad.length) { problems.push(`buyout.${String(e.id)}: invalid ${bad.join(', ')}`); continue; }
    const i = out.investors.findIndex(x => x.id === e.id);
    out.investors[i] = { id: e.id as InvestorId, name: e.name as string, firm: e.firm as string, title: e.title as string, pitch: e.pitch as string, signLine: e.signLine as string };
    delivered.push(String(e.id));
  }
  if (obj.ceremony !== undefined) {
    if (!isObj(obj.ceremony)) problems.push('buyout: ceremony must be an object');
    else {
      const { certificateTitle, ...lines } = obj.ceremony;
      if (certificateTitle !== undefined) {
        if (okLine(certificateTitle, BUYOUT_LIMITS.certificateTitle)) { out.ceremony.certificateTitle = certificateTitle; delivered.push('ceremony.certificateTitle'); }
        else problems.push(`buyout: ceremony.certificateTitle must be 1–${BUYOUT_LIMITS.certificateTitle} chars`);
      }
      const merged: Lines<'opening' | 'terms' | 'signed'> = { opening: out.ceremony.opening, terms: out.ceremony.terms, signed: out.ceremony.signed };
      mergeLines('buyout', 'ceremony', lines, merged, { opening: BUYOUT_LIMITS.opening, terms: BUYOUT_LIMITS.terms, signed: BUYOUT_LIMITS.signed }, { signed: ['shares'] }, problems, delivered);
      Object.assign(out.ceremony, merged);
    }
  }
  return { value: out, problems, delivered };
}

// ---------- divisions.json (doc 29 §12.2) ----------
export type BranchDivisionId = Exclude<typeof DIVISION_IDS[number], 'hq'>;
export const BRANCH_DIVISION_IDS = DIVISION_IDS.filter((id): id is BranchDivisionId => id !== 'hq');
/** Each division's own tiles (design v0.7 §9; divisions.ts DIVISIONS). */
export const DIVISION_TILES: Record<BranchDivisionId, readonly DivisionTileId[]> = { postal: ['sorting', 'dead_letter'], kitchen: ['walk_in', 'grill'] };
export interface DivisionMemoText { id: string; title: string; text: string; choices: { label: string; effect: MemoEffect; value: number }[] }
export interface DivisionText {
  id: BranchDivisionId; name: string; description: string; rule: string;
  tiles: Partial<Record<DivisionTileId, { name: string; description: string }>>;
  who: { text: string; classes: ClassId[] }[]; why: string[]; memos: DivisionMemoText[];
}
export const DIVISION_LIMITS = { name: 28, description: 110, rule: 140, tileName: 22, tileDescription: 110, who: 60, why: 70, memoTitle: 28, memoText: 140, choiceLabel: 28 };
const okMemo = (m: unknown): m is DivisionMemoText => isObj(m) && typeof m.id === 'string' && /^[a-z][a-z0-9_]*$/.test(m.id)
  && okLine(m.title, DIVISION_LIMITS.memoTitle) && okLine(m.text, DIVISION_LIMITS.memoText) && Array.isArray(m.choices) && m.choices.length === 2
  && m.choices.every(c => isObj(c) && okLine(c.label, DIVISION_LIMITS.choiceLabel) && (MEMO_EFFECTS as readonly unknown[]).includes(c.effect)
    && Number.isInteger(c.value) && (c.value as number) >= 1 && (c.value as number) <= 50);
export function mergeDivisions(data: unknown, placeholder: DivisionText[]): Merged<DivisionText[]> {
  const { out, problems, delivered, obj } = begin('divisions', data, placeholder);
  if (!obj) return { value: out, problems, delivered };
  for (const e of entries('divisions', obj, 'divisions', BRANCH_DIVISION_IDS, problems)) {
    const d = out.find(x => x.id === e.id)!;
    if (okLine(e.name, DIVISION_LIMITS.name) && okLine(e.description, DIVISION_LIMITS.description) && okLine(e.rule, DIVISION_LIMITS.rule)) {
      d.name = e.name; d.description = e.description; d.rule = e.rule; delivered.push(d.id);
    } else problems.push(`divisions.${d.id}: name ≤ ${DIVISION_LIMITS.name}, description ≤ ${DIVISION_LIMITS.description} and rule ≤ ${DIVISION_LIMITS.rule} chars, non-empty`);
    if (e.tiles !== undefined) {
      if (!isObj(e.tiles)) problems.push(`divisions.${d.id}: tiles must be an object`);
      else for (const [tile, t] of Object.entries(e.tiles)) {
        if (!(DIVISION_TILES[d.id] as readonly string[]).includes(tile)) { problems.push(`divisions.${d.id}: unknown tile "${tile}"`); continue; }
        if (isObj(t) && okLine(t.name, DIVISION_LIMITS.tileName) && okLine(t.description, DIVISION_LIMITS.tileDescription)) { d.tiles[tile as DivisionTileId] = { name: t.name, description: t.description }; delivered.push(`${d.id}.${tile}`); }
        else problems.push(`divisions.${d.id}.tiles.${tile}: name ≤ ${DIVISION_LIMITS.tileName} and description ≤ ${DIVISION_LIMITS.tileDescription} chars`);
      }
    }
    if (e.who !== undefined) {
      const ok = Array.isArray(e.who) && e.who.length > 0 && e.who.every(w => isObj(w) && okLine(w.text, DIVISION_LIMITS.who) && Array.isArray(w.classes)
        && w.classes.length >= 1 && w.classes.length <= 4 && w.classes.every(c => (CLASS_IDS as readonly unknown[]).includes(c)));
      if (ok) { d.who = (e.who as { text: string; classes: ClassId[] }[]).map(w => ({ text: w.text, classes: [...w.classes] })); delivered.push(`${d.id}.who`); }
      else problems.push(`divisions.${d.id}: who needs entries with text ≤ ${DIVISION_LIMITS.who} chars and 1–4 class ids`);
    }
    if (e.why !== undefined) {
      const why = okLines(e.why, DIVISION_LIMITS.why);
      if (why) { d.why = why; delivered.push(`${d.id}.why`); } else problems.push(`divisions.${d.id}: why needs lines of at most ${DIVISION_LIMITS.why} chars`);
    }
    if (e.memos !== undefined) {
      const list = Array.isArray(e.memos) ? e.memos : [];
      const ids = new Set<string>();
      const good = list.filter((m): m is DivisionMemoText => { const ok = okMemo(m) && !ids.has(m.id); if (ok) ids.add(m.id); else problems.push(`divisions.${d.id}: memo ${JSON.stringify(isObj(m) ? m.id : m)} rejected (snake_case id, title ≤ ${DIVISION_LIMITS.memoTitle}, text ≤ ${DIVISION_LIMITS.memoText}, 2 choices with a MEMO_EFFECTS effect and value 1–50)`); return ok; });
      if (good.length) { d.memos = good.map(m => ({ ...m, choices: m.choices.map(c => ({ ...c })) })); delivered.push(`${d.id}.memos`); }
    }
  }
  return { value: out, problems, delivered };
}

// ---------- reading the files ----------
export const TEXT07_FILES = ['directors', 'talents', 'careers', 'caseFiles', 'daily', 'audit', 'buyout', 'divisions'] as const;
export type Text07File = typeof TEXT07_FILES[number];
const files = import.meta.glob(['../content/*.json', '!../content/lootPools.json' /* heroes.ts imports it as JSON (K1 bundle pass) */], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
/** A v0.7 text file: undefined while it is absent, null when it is not valid JSON, else the parsed value. */
export const readText07 = (name: Text07File): unknown => parseText07(files[`../content/${name}.json`]);
/** Raw file text to a merge input: undefined (absent) stays undefined; text that is not JSON becomes null. */
export function parseText07(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  return parseContentFile(raw) ?? null;
}
export function warnRejected(file: string, problems: string[]): void {
  if (problems.length && import.meta.env?.DEV) console.warn(`[v0.7 content] ${file}.json entries rejected, using placeholders:`, problems);
}

// Divisions load here (not in text07) so content05's tile text can use them without an import cycle.
export const PLACEHOLDER_DIVISIONS: DivisionText[] = BRANCH_DIVISION_IDS.map(id => ({
  id, name: DIVISION_TEXT[id].name, description: DIVISION_TEXT[id].blurb, rule: '',
  tiles: Object.fromEntries(DIVISION_TILES[id].map(t => [t, { name: DIVISION_TILE_TEXT[t].name, description: DIVISION_TILE_TEXT[t].description }])),
  who: [], why: [], memos: [],
}));
const divisionsLoaded = mergeDivisions(readText07('divisions'), PLACEHOLDER_DIVISIONS);
warnRejected('divisions', divisionsLoaded.problems);
export const DIVISIONS_TEXT07 = divisionsLoaded;
/** Display name of a division (Headquarters keeps its code name). */
export const divisionName = (id: typeof DIVISION_IDS[number]): string => (id === 'hq' ? DIVISION_TEXT.hq.name : DIVISIONS_TEXT07.value.find(d => d.id === id)?.name ?? DIVISION_TEXT[id].name);
/** Name and description of a division tile (divisions.json over the divisionsText.ts placeholder). */
export function divisionTileText(id: DivisionTileId): { id: DivisionTileId; name: string; description: string } {
  for (const d of DIVISIONS_TEXT07.value) { const t = d.tiles[id]; if (t) return { id, ...t }; }
  return DIVISION_TILE_TEXT[id];
}
export const isDivisionTileId = (id: string): id is DivisionTileId => (DIVISION_TILE_IDS as readonly string[]).includes(id);

// v0.8 WP-10: human room names, assigned to a dungeon's minion rooms in route order; no tile numbers. The draft eight
// per theme; doc 55 (item 13) delivers the pools in roomNames.json, which win theme by theme (see ROOM_NAMES below).
export const ROOM_NAMES_DRAFT: Record<ThemeId, readonly string[]> = {
  basement: ['The Copy Room', 'Lost & Found', 'The Boiler Room', 'Archive B', 'The Supply Closet', 'The Mail Room', 'Old Server Room', 'The Laundry'],
  crypt: ['The Quiet Wing', 'Ossuary Admin', 'The Urn Store', 'Records of the Dead', 'The Vestry', 'The Long Hall', 'Candle Stores', 'The Bone Annex'],
  vault: ['The Counting House', 'Safe Deposit', 'The Ledger Room', 'Petty Cash', 'The Strongroom', 'Audit Prep', 'The Coin Sorter', 'Bullion Bay'],
  sewer: ['The Overflow', 'Pump Station', 'The Grease Trap', 'Outfall Office', 'The Sluice', 'Rat Relations', 'Junction 9', 'The Drain Desk'],
  foundry: ['The Smelter', 'Quality Control', 'The Anvil Line', 'Slag Office', 'The Kiln', 'Rivet Stores', 'Night Shift Bay', 'The Bellows'],
  tower: ['The Observatory', 'Spellcheck Office', 'The Library', 'Scroll Stores', 'The Spiral Stair', 'Familiar Kennels', 'The Lab', 'Top Floor Lounge'],
  // Doc 57 (item 15): draft names from its battle places, for the copy pass.
  parking: ['The Reserved Bay', 'The Trolley Graveyard', 'The Stairwell Landing', 'The Endless Ramp', 'The Car Wash', 'The Clamp Pound', 'The Loading Bay', 'Lost Ticket Office'],
  callcentre: ['The Cubicle Farm', 'The Headset Wall', 'Break-Out Booths', 'The Endless Aisle', 'The Training Room', 'Hold Music Studio', 'The Wallboard Hall', 'The Script Library'],
  servers: ['The Rack Aisle', 'Cable Tray Crawl', 'The Cooling Loop', 'The Cold Aisle', 'The Network Core', 'The Lava Chiller', 'The Patch Bench', 'Backup Tape Cage'],
  hr: ['The Interview Room', 'Training Video Lounge', 'Complaints Filing', 'Onboarding Corridor', 'Team-Building Hall', 'The Policy Library', 'The Benefits Counter', 'The Wellness Corner'],
  marketing: ['Mood Board Studio', 'Mascot Costume Room', 'The Print Shop', 'Billboard Alley', 'The Pitch Room', 'The Photo Studio', 'The Neon Workshop', 'The Swag Cupboard'],
  legal: ['The Law Library', 'The Contract Stacks', 'The Deposition Room', 'Corridor of Appeals', 'The Jury Box', 'The Sealing Room', 'Archive of Precedent', 'The Evidence Locker'],
  executive: ['The Open-Plan Lounge', 'The Golf Simulator', 'The Wine Cellar', 'The Glass Corridor', 'The Putting Green', 'The Helipad Lobby', 'The Portrait Gallery', 'The Trophy Cabinet'],
};
/**
 * Doc 55 (item 13): `roomNames.json` `themes.<theme>`, a list of at least 8 distinct names of at most 28 characters, replaces
 * that theme's draft; a missing or bad list keeps the draft. Room names are display text only (never saved), so an
 * existing dungeon simply shows the new names.
 */
export function mergeRoomNames(data: unknown, drafts: Record<ThemeId, readonly string[]>): { value: Record<ThemeId, readonly string[]>; problems: string[] } {
  const themes = (data as { themes?: Record<string, unknown> } | null | undefined)?.themes;
  const value = { ...drafts }, problems: string[] = [];
  if (data === undefined) return { value, problems };
  if (!themes || typeof themes !== 'object') return { value, problems: ['roomNames: no themes'] };
  for (const theme of Object.keys(drafts) as ThemeId[]) {
    const list = themes[theme];
    if (list === undefined) continue;
    const ok = Array.isArray(list) && list.length >= 8 && list.every(n => typeof n === 'string' && n.trim().length > 0 && n.length <= 28) && new Set(list).size === list.length;
    if (ok) value[theme] = list as string[]; else problems.push(`roomNames.${theme}: needs 8+ distinct names of 1-28 characters`);
  }
  return { value, problems };
}
const roomNamesLoaded = mergeRoomNames(parseText07(files['../content/roomNames.json']), ROOM_NAMES_DRAFT);
warnRejected('roomNames', roomNamesLoaded.problems);
export const ROOM_NAMES: Record<ThemeId, readonly string[]> = roomNamesLoaded.value;
/** Name of the minion room on `tile`: its place in route order among the dungeon's rooms picks a themed name. */
export function roomName(d: { theme: ThemeId; rooms: Record<string, unknown> }, tile: number): string {
  const order = Object.keys(d.rooms).map(Number).sort((a, b) => a - b);
  const at = order.indexOf(tile);
  const i = at >= 0 ? at : order.filter(t => t < tile).length;
  const names = ROOM_NAMES[d.theme] ?? ROOM_NAMES.basement;
  const base = names[i % names.length]!;
  return i < names.length ? base : `${base} Annex${i >= names.length * 2 ? ` ${Math.floor(i / names.length)}` : ''}`;
}
