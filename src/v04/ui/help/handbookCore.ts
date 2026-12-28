/**
 * The Employee Handbook's first-screen half (design §6, §17): ids, coach marks, first-time explainers, the glossary and
 * page titles. v1.0 W8 C10 (docs/46_PLATFORM.md §6): the page bodies (`./handbook`) and the Handbook drawer
 * (`./HandbookDrawer`) load as their own chunk after the first screen; everything shown before a page opens lives here.
 *
 * The copy below is Claude's placeholder in the deadpan company voice: plain explanation first, the joke second. ChatGPT
 * may deliver handbook.json (schema in docs/24_V06_CHATGPT_UI_KIT_REQUEST.md; since v1.0 S6 kept as content/help/handbook-text.json + handbook-pages.json); every entry in it that
 * validates (known id, non-empty, within the length limit) replaces the placeholder with the same id, and anything
 * missing or invalid falls back here.
 */

import { PAGE_REWARD, SHRED_COPIES } from '../../engine/album';
import { partnerRules } from '../../engine/buyout'; // v1.0 S6 (Q2): economy v2's partner numbers when it is on
import { CAREER_GRADES, CAREER_UNLOCK_LEVEL, GRADE_BONUS_PCT, RENEWAL_STAR_PCT } from '../../engine/careers';
import { CONTRACT, MYTHIC_CONTRACT, PROMOTE } from '../../engine/data07';
import { DAILY_REWARD } from '../../engine/daily';
import { GEAR_MAX_LEVEL, MONSTER_LEVEL_CAP } from '../../engine/data';
import { DIRECTOR_TUNING } from '../../engine/directors';
import { AUDIT } from '../../engine/audit';
import { NODES_PER_BRANCH } from '../../engine/talents';
import { EXIT_INTERVIEW } from '../../engine/data07';
import { RAID, TEMPS } from '../../engine/data05';
import { RED_TAPE } from '../../engine/redTape';
import { BOARD_MEETING } from '../../engine/boardMeeting'; // v1.0 R-061
import { NEMESIS } from '../../engine/nemesis'; // v1.0 docs/50
import { currentRecord, currentWords } from './copyRules'; // v1.0 S6

/** The v0.7 additions (Strategy Board, Case Files, Daily Briefing, Directors, Item Audits, roster, careers, buyout). */
export const V07_PAGE_IDS = ['strategy_board', 'case_files', 'daily_briefing', 'directors', 'item_audits', 'ranked_monsters', 'contracts', 'careers', 'buyout'] as const;
export const V07_EXPLAINER_IDS = ['strategy_board', 'case_files', 'daily_briefing', 'directors', 'item_audits', 'ranked_monsters', 'careers', 'buyout'] as const;
export const V07_GLOSSARY_TERMS = ['Shares', 'Mastery', 'Tenure', 'Director', 'Title', 'Renewal star', 'Merger', 'Contract', 'Pity', 'Briefing streak', 'Talent'] as const;

/**
 * v1.0 W4 (R-075, JUN-02): the v0.8–v0.9 systems that had no page (Red Tape, Remodel, temps, room levels, build sites,
 * memos, vouchers, Divisions), and the jargon the glossary was missing (R-046).
 */
export const V011_PAGE_IDS = ['red_tape', 'remodel', 'temp_agency', 'room_levels', 'build_sites', 'memos', 'vouchers', 'divisions'] as const;
export const V011_GLOSSARY_TERMS = ['Red Tape', 'Permit', 'Synergy', 'Temp', 'Voucher', 'Division', 'Room level', 'PWR', 'Resisted'] as const;
/** v1.0 "make it special" (docs/50): Board Meetings (R-061) and the Nemesis. */
export const V1_SPECIAL_PAGE_IDS = ['board_meetings', 'nemesis'] as const;
export const V1_SPECIAL_GLOSSARY_TERMS = ['Directive', 'Nemesis'] as const;
/** v1 Competitor Analysis (docs/54). */
export const V1_SITE_VISIT_PAGE_IDS = ['site_visits'] as const;
/** Package A: Performance Stars (with the par rule), Special Projects and Petty Cash. */
export const PKG_A_PAGE_IDS = ['performance_stars', 'special_projects', 'petty_cash'] as const;
/**
 * v1.0 B7 (docs/43 C6): the systems that shipped without a page (the Town, Package C's Branch Offices and Silent
 * Partners, board shapes and Renovate, Arrange posts, the Competitor Analysis meta), then Package A's three, which open
 * with Package A's own gates; their engine-read duplicates are retired (FQ-01, `RETIRED_PAGES` in ./seen).
 */
export const V1_EXPLAIN_PAGE_IDS = ['town', 'branch_offices', 'silent_partners', 'board_shapes', 'staffing_board', 'intel_division', 'market_research', 'contract_terms', 'hall_of_records'] as const;
export const PACKAGE_A_PAGE_IDS = ['stars', 'hostile_takeover', 'overtime_shifts'] as const;
/** v1.0 S6 (doc 72, copy drafted by E3): live events, shown while the `liveEvents` switch is on. */
export const V1_EVENT_PAGE_IDS = ['live_events'] as const;

/** v0.8 WP-14: the terms renamed for players; deliveries and old links that use the old words still find them. */
export const GLOSSARY_ALIASES: Record<string, string> = { 'career grade': 'Title', 'promotion (monster)': 'Merger' };

export const PAGE_IDS = ['raids', 'forks', 'alarm', 'stations', 'traps', 'cards', 'loot', 'managers', 'promotion', 'blacksmith', 'autopilot', 'tavern', 'crew', 'forge', 'treasury', ...V07_PAGE_IDS, ...V011_PAGE_IDS, ...V1_SPECIAL_PAGE_IDS, ...V1_SITE_VISIT_PAGE_IDS, ...PKG_A_PAGE_IDS, ...V1_EXPLAIN_PAGE_IDS, ...PACKAGE_A_PAGE_IDS, ...V1_EVENT_PAGE_IDS] as const;
// v0.8 WP-04: the 7 coach marks became 4 one-line chips that advance on the action (was intro, stations, roll, tiles, alarm, fork, outcome).
export const COACH_IDS = ['roll', 'fork', 'battle', 'report'] as const;
/** Coach ids of the v0.6 seven-step tour (replaced in v0.8); delivered lines for them are ignored. */
export const RETIRED_COACH_IDS: readonly string[] = ['intro', 'stations', 'tiles', 'alarm', 'outcome', 'forks', 'cards'];
// v0.9.2 R-016 (JUN-03): `forge` is the card for the Forge opening at the Dungeon 1 clear; `blacksmith` is the rank 3 extras.
export const EXPLAINER_IDS = ['forks', 'cards', 'blacksmith', 'managers', 'soul_tuning', 'treasury', ...V07_EXPLAINER_IDS, 'forge'] as const;
export const GLOSSARY_TERMS = ['Overtime', 'Shatter', 'Ticket Booth', 'Loot sack', 'Fortify', 'Replay', 'Boss alarm', 'Station', 'Evolve', 'Theft', 'Bones', 'Gems', 'Supervisor', ...V07_GLOSSARY_TERMS, ...V011_GLOSSARY_TERMS, ...V1_SPECIAL_GLOSSARY_TERMS] as const;
export type PageId = typeof PAGE_IDS[number];
export type CoachId = typeof COACH_IDS[number];
export type ExplainerId = typeof EXPLAINER_IDS[number];
export type GlossaryTerm = typeof GLOSSARY_TERMS[number];

export interface HandbookPage { id: PageId; title: string; body: string; example: string }
export interface ExplainerText { title: string; body: string }
export interface Handbook {
  pages: HandbookPage[];
  coach: Record<CoachId, string>;
  explainers: Record<ExplainerId, ExplainerText>;
  glossary: Record<GlossaryTerm, string>;
}

/** Character limits from the ChatGPT request (docs/24). */
export const LIMITS = { pageTitle: 32, pageBody: 420, pageExample: 160, coach: 110, explainerTitle: 32, explainerBody: 220, glossary: 110 } as const;

// ---------- placeholder copy ----------
/** Placeholder page titles in display order (the bodies are in ./handbook; tests/v06-help checks the two agree). */
export const PH_PAGE_TITLES: Record<PageId, string> = {
  raids: 'Raids and the Board',
  forks: 'Forks',
  alarm: 'Boss Alarm and Bosses',
  stations: 'Stations and Rooms',
  traps: 'Traps and Building',
  cards: 'Cards, Skills and Evolutions',
  loot: 'Loot, Souls and Theft',
  managers: 'Managers and Passive Income',
  promotion: 'Promotion and Reviews',
  blacksmith: 'The Blacksmith',
  autopilot: 'Autopilot',
  tavern: 'The Tavern',
  crew: 'Monster files and gear',
  forge: 'Bones and the Forge',
  treasury: 'Gems and the Treasury',
  strategy_board: 'The Strategy Board',
  case_files: 'Case Files',
  daily_briefing: 'The Briefing',
  directors: 'Directors and the Chair',
  item_audits: 'Item Audits and Mastery',
  ranked_monsters: 'Monster Ranks and Merging',
  contracts: 'Hiring and Mythic Contracts',
  careers: 'Careers, Titles and Renewal',
  buyout: 'The Investor Buyout',
  red_tape: 'Red Tape',
  remodel: 'Remodel',
  temp_agency: 'The Temp Agency',
  room_levels: 'Room Levels',
  build_sites: 'Build Sites',
  memos: 'Corporate Memos',
  vouchers: 'Exit Interview Vouchers',
  divisions: 'Divisions',
  board_meetings: 'Board Meetings',
  nemesis: 'Your Nemesis',
  site_visits: 'Competitor Analysis',
  performance_stars: 'Performance Stars',
  special_projects: 'Special Projects',
  petty_cash: 'Petty Cash',
  town: 'The Town',
  branch_offices: 'Branch Offices',
  silent_partners: 'Silent Partners',
  board_shapes: 'Floor plan shapes',
  staffing_board: 'Arrange posts',
  intel_division: 'The Intelligence Division',
  market_research: 'Market Research',
  contract_terms: 'Contract Terms',
  hall_of_records: 'The Hall of Records',
  stars: 'Performance Stars',
  hostile_takeover: 'Hostile Takeover',
  overtime_shifts: 'Overtime shifts',
  live_events: 'Live events',
};

// v0.8 WP-04: one line each (the chip sits above the control it names).
export const PH_COACH: Record<CoachId, string> = {
  roll: 'Tap Roll. Whatever tile they land on happens to them.',
  fork: 'A fork! Herd them onto your trap or staffed room.',
  battle: 'Your crew fights on its own. Downed heroes pay out.',
  report: 'Raid filed. Win raids to clear the dungeon.',
};

export const PH_EXPLAINERS: Record<ExplainerId, ExplainerText> = {
  forks: { title: 'Forks: You Choose',
    body: 'When the party stops at a fork, tap a corridor and they walk the rest of their roll that way. Steer them into traps and staffed rooms. Auto-path can do this for you, minus the satisfaction.' },
  cards: { title: 'Card Shrine',
    body: 'Card shrines and boss wins offer three picks: a perk for your whole crew or a skill your monsters cast in fights. Picking a skill again levels it; level 5 evolves it. All of it resets when the raid ends.' },
  blacksmith: { title: 'The Full Blacksmith',
    body: 'Rank 3 adds merging, reforging and salvage to the Forge: merge three copies into a rarer one, reforge a bonus stat, salvage spares for bones. Auto-merge does the tedious part.' },
  forge: { title: 'The Forge Is Open',
    body: 'Bones from every raid upgrade the gear your crew wears, at the Blacksmith, under Forge. Front line first: they take the hits. Merging, reforging and salvage join at rank 3.' },
  managers: { title: 'Dungeon Cleared',
    body: 'This dungeon is cleared and the next one is open. Hire its manager to earn gold, souls and gems every hour, even offline, then tap Collect. Level the supervisor to multiply it.' },
  soul_tuning: { title: 'Fine-Tuning',
    body: 'Fine-Tuning is open: the bottom row of the Strategy Board at Head Office. Souls buy permanent boosts to one stat at a time, such as attack, HP or crit, for your whole crew. The rest of the board opens after Dungeon 3.' }, // v0.10-int: shows at rank 2, with the row; v1 nav: rooms named
  treasury: { title: 'A Chest Is Affordable',
    body: 'You can afford a chest in the Treasury. Supply Crates cost gold; Rare and Legendary Chests cost gems and guarantee better rarities. Items suit your newest dungeon. Spending is encouraged.' },
  strategy_board: { title: 'Souls to Spend',
    body: `You can afford a Strategy Board node. It is at Head Office: four branches of ${NODES_PER_BRANCH} permanent upgrades, bought with souls. Every node raises the price of all the others, so pick an order.` },
  case_files: { title: 'Case Files',
    body: `Every hero you down files a card in Case Files, at Head Office. Complete a class page for ${PAGE_REWARD.gems} gems and a Rare Chest. Shred spare copies at ${SHRED_COPIES} per gem. Nobody leaves without a record.` },
  daily_briefing: { title: 'Your Briefing',
    body: `Three objectives a day, here on Home. Each claimed pays ${DAILY_REWARD.perObjective} gems; all three open a free Supply Crate. Claim all three ${DAILY_REWARD.streakDays} days running for ${DAILY_REWARD.streakGems} gems more. New orders at midnight.` },
  directors: { title: 'A Director Joins the Board',
    body: 'A Lord joined your Board of Directors. Seat them in a dungeon’s Director’s Chair on Home: they fight in its final-boss battle and their aura covers the dungeon. Level them with souls.' },
  item_audits: { title: 'Item Audits',
    body: `Open an item at the Blacksmith and choose Internal audit. Your crew fights auditors floor by floor; each floor adds +${AUDIT.floorMastery} mastery, raising the item’s stats past level ${GEAR_MAX_LEVEL}. Cash out any time: gains stay.` },
  ranked_monsters: { title: 'Three of a Kind',
    body: `You have three monsters of one type and rank. Open one at the Monster Mixer and start a Merger: the other two merge into it, one rank up (to ${PROMOTE.maxRarity} at most), for gold. It keeps the highest level.` },
  careers: { title: 'Career Paths Are Open', // H1, Q1-015: was "New Title: Associate", which read as a company demotion
    body: `A monster reached ${CAREER_GRADES[1].name} (level ${CAREER_UNLOCK_LEVEL}). Open its file at the Monster Mixer and choose a career path, free. Each title adds +${GRADE_BONUS_PCT}% stats, and the title climbs with every level.` },
  buyout: { title: 'Investors Are Interested',
    body: `Dungeon ${partnerRules().unlockDungeon} is cleared, so you can sell the company. Gold, rank, training, dungeons and levels reset; monsters, gear, gems and souls stay. Each share: +${partnerRules().sharePct}% gold, XP, bones and stats, for good.` },
};

export const PH_GLOSSARY: Record<GlossaryTerm, string> = {
  Overtime: 'From a battle’s 60th action, damage is ×1.5 and healing ×0.5. Nobody gets paid extra.',
  Shatter: 'Ice Shard hitting a burning hero ends the burn and deals 50% bonus damage. A frank exchange of views.',
  'Ticket Booth': 'The start tile. Every lap the party passes it, they pay you a ticket fee in gold.',
  'Loot sack': 'Gold the heroes grab from your vault. Beat them and you get it back with 50% interest.',
  Fortify: 'A build option: your next boss room’s crew fights 25% stronger for the rest of the raid.',
  Replay: 'A raid on a dungeon you cleared: easier, still paid. Open it on Dungeons and tap the big Replay button.',
  'Boss alarm': 'A turn counter. When it rings, the party is pulled into your next boss room, ready or not.',
  Station: 'A post your monsters guard: a minion room or a boss room. One post per monster.',
  Evolve: 'A raid skill picked up to level 5 becomes its stronger evolved form until the raid ends.',
  Theft: 'If heroes win, they take 15% of your gold (capped) and your best item not worn at a post, locked or not.',
  Bones: 'Common currency earned on every board move, trap hit, battle and downed hero. Spent at the Forge.',
  Gems: 'Rare currency from first clears, champion wins, promotions and managers. Buys chests of gear.',
  Supervisor: 'A dungeon’s manager. Level them up with gold to multiply that dungeon’s gold and soul income.',
  Shares: `Earned by an Investor Buyout. Each adds +${partnerRules().sharePct}% gold, XP, bones and monster stats, permanently.`,
  Mastery: 'Bonus levels from Item Audits. Added to an item’s level for its stats, with no cap.',
  Tenure: `A Director’s seniority: +${DIRECTOR_TUNING.tenurePct}% stats for each later first clear of a dungeon of its theme.`,
  Director: 'A theme’s Lord on your board. Seated in a dungeon’s chair, it fights the final-boss battle there.',
  Title: `A monster’s career title by level, ${CAREER_GRADES[0].name} to ${CAREER_GRADES.at(-1)!.name}. Each title above ${CAREER_GRADES[0].name} adds +${GRADE_BONUS_PCT}% stats.`,
  'Renewal star': `From Career Renewal at the level cap: back to level 1, +${RENEWAL_STAR_PCT}% stats and +${MONSTER_LEVEL_CAP(0, 1)} level cap, for good.`,
  Merger: `Merging three monsters of one type and rank into one of the next rank, up to ${PROMOTE.maxRarity}, for gold.`,
  Contract: `Gems for a guaranteed recruit: ${CONTRACT.gems} for a legendary, ${MYTHIC_CONTRACT.gems} for a mythic. Pity applies.`,
  Pity: `Contract insurance: after ${CONTRACT.pity - 1} in a row bring types you employ, the next brings a new one.`,
  'Briefing streak': `Days with all three briefing objectives claimed (missed days never reset it). Every ${DAILY_REWARD.streakDays}th day pays +${DAILY_REWARD.streakGems} gems.`,
  Talent: 'A Strategy Board node: a permanent upgrade bought with souls. Each one bought makes every other dearer.',
  // v1.0 W4 (R-046, JUN-02)
  'Red Tape': `A token that moves a roll one tile less or more. ${RED_TAPE.start} per raid, ${RED_TAPE.max} at most; spent ones are gone.`,
  Permit: 'Remodel allowance: each dungeon has a few for new rooms and traps. After that, parts cost gold.',
  Synergy: 'Tiles side by side on the route that boost each other. Remodel shows which pairs count.',
  Temp: `A stand-in from the Temp Agency: fights at ${Math.round(TEMPS.strength * 100)}% strength, never levels, draws a salary each raid.`,
  Voucher: `An Exit Interview voucher: one free monster hire. Hold ${EXIT_INTERVIEW.cap} at most.`,
  Division: 'A second company branch with its own dungeons and house rule. Opens after your first buyout.',
  'Room level': `A minion room's level, bought with gold. Each level above 1: monsters posted there fight ${RAID.roomLevelBonusPct}% harder.`,
  PWR: 'Power: one number for a monster\u2019s HP, attack, defence and resistance together. Higher fights better.',
  Resisted: 'This party shrugs off part of that element. The skill still works, just less. Pick another if you can.',
  // v1.0 docs/50
  Directive: `A Board Meeting order for your next ${BOARD_MEETING.raids} raids: an upside with a downside. Envelopes never expire.`,
  Nemesis: `The party that returns at raid ${NEMESIS.raidNo} of every new dungeon from Dungeon ${NEMESIS.fromDungeon}, with a counter to what beat it.`,
};
// ---------- the ChatGPT delivery ----------
type Obj = Record<string, unknown>;
/** A plain object (not an array or null). */
export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const okStr = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** The entries of one handbook.json list that name a known id once; the rest are listed in `problems`. */
function deliveredEntries(data: Obj, key: string, known: readonly string[], problems: string[]): Obj[] {
  const list = data[key];
  if (list === undefined) return [];
  if (!Array.isArray(list)) { problems.push(`${key} must be an array`); return []; }
  const seen = new Set<string>();
  return list.filter((e): e is Obj => {
    const id = isObj(e) ? e.id : undefined;
    // v0.8 WP-04 retired the seven-step tour; its delivered coach lines are skipped quietly, not rejected.
    if (key === 'coach' && typeof id === 'string' && RETIRED_COACH_IDS.includes(id)) return false;
    if (typeof id !== 'string' || !known.includes(id)) { problems.push(`${key}: unknown id ${JSON.stringify(id)}`); return false; }
    if (seen.has(id)) { problems.push(`${key}: duplicate id "${id}"`); return false; }
    seen.add(id);
    return true;
  });
}

/** The delivered pages that validate (title, body and example within the limits); the rest go to `problems`. */
export function deliveredPages(data: Obj, problems: string[]): HandbookPage[] {
  const out: HandbookPage[] = [];
  for (const e of deliveredEntries(data, 'pages', PAGE_IDS, problems)) {
    if (okStr(e.title, LIMITS.pageTitle) && okStr(e.body, LIMITS.pageBody) && okStr(e.example, LIMITS.pageExample)) {
      out.push({ id: e.id as PageId, title: e.title as string, body: e.body as string, example: e.example as string });
    } else problems.push(`pages.${String(e.id)}: title ≤ ${LIMITS.pageTitle}, body ≤ ${LIMITS.pageBody} and example ≤ ${LIMITS.pageExample} chars, all non-empty`);
  }
  return out;
}

/** The delivered coach lines, explainers and glossary over the placeholders, entry by entry (problems appended). */
export function mergeHandbookText(data: Obj, problems: string[]): Pick<Handbook, 'coach' | 'explainers' | 'glossary'> {
  const out = { coach: { ...PH_COACH }, explainers: { ...PH_EXPLAINERS }, glossary: { ...PH_GLOSSARY } };
  for (const e of deliveredEntries(data, 'coach', COACH_IDS, problems)) {
    if (okStr(e.line, LIMITS.coach)) out.coach[e.id as CoachId] = e.line;
    else problems.push(`coach.${String(e.id)}: line must be 1–${LIMITS.coach} chars`);
  }
  for (const e of deliveredEntries(data, 'explainers', EXPLAINER_IDS, problems)) {
    if (okStr(e.title, LIMITS.explainerTitle) && okStr(e.body, LIMITS.explainerBody)) out.explainers[e.id as ExplainerId] = { title: e.title, body: e.body };
    else problems.push(`explainers.${String(e.id)}: title ≤ ${LIMITS.explainerTitle} and body ≤ ${LIMITS.explainerBody} chars, non-empty`);
  }
  if (data.glossary !== undefined) {
    if (!isObj(data.glossary)) problems.push('glossary must be an object');
    else for (const [term, line] of Object.entries(data.glossary)) {
      const known = GLOSSARY_TERMS.find(t => t.toLowerCase() === (GLOSSARY_ALIASES[term.toLowerCase()] ?? term).toLowerCase());
      if (!known) problems.push(`glossary: unknown term "${term}"`);
      else if (!okStr(line, LIMITS.glossary)) problems.push(`glossary.${term}: must be 1–${LIMITS.glossary} chars`);
      else out.glossary[known] = line;
    }
  }
  return out;
}

/**
 * v1.0 S6 (bundle budget, doc 78 §1.4 Q3): ChatGPT's handbook.json (docs/24) is kept as two files in content/help/:
 * handbook-text.json (coach, explainers, glossary, drafts) loads with the first screen; handbook-pages.json (the pages)
 * loads with the Handbook's own chunk (./handbook). The subfolder keeps both out of the engine's content/*.json loaders.
 * Together they are exactly the old handbook.json.
 */
const files = import.meta.glob('../../content/help/handbook-text.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
export function parseJson(text: string | undefined): unknown {
  if (typeof text !== 'string') return undefined;
  try { return JSON.parse(text) as unknown; } catch { return null; }
}
/** The delivered first-screen text (coach, explainers, glossary): undefined when absent, null when it does not parse. */
export const HANDBOOK_TEXT_JSON: unknown = parseJson(files['../../content/help/handbook-text.json']);
const text0 = isObj(HANDBOOK_TEXT_JSON) ? mergeHandbookText(HANDBOOK_TEXT_JSON, []) : { coach: { ...PH_COACH }, explainers: { ...PH_EXPLAINERS }, glossary: { ...PH_GLOSSARY } };
// v1.0 S6: today's words (partners; gold once the currency merge is on): ./copyRules
const text = { coach: currentRecord(text0.coach), explainers: currentRecord(text0.explainers), glossary: currentRecord(text0.glossary) };
const titles: Record<PageId, string> = { ...PH_PAGE_TITLES };
for (const id of Object.keys(titles) as PageId[]) titles[id] = currentWords(titles[id]);
/** ./handbook (lazy) passes the delivered page titles once it loads, so "?" labels and page titles agree. */
export function setDeliveredTitles(pages: readonly Pick<HandbookPage, 'id' | 'title'>[]): void {
  for (const p of pages) titles[p.id] = currentWords(p.title);
}

/** Coach marks for the guided first raid, keyed by step. */
export const COACH: Record<CoachId, string> = text.coach;
/** First-time explainer cards, keyed by id. */
export const EXPLAINERS: Record<ExplainerId, ExplainerText> = text.explainers;
/** One-line glossary definitions, keyed by term. */
export const GLOSSARY: Record<GlossaryTerm, string> = text.glossary;
/** v0.8 WP-04: the forks explainer while an autopilot is on ("you choose" was wrong under Auto-path). */
export const FORKS_AUTO: ExplainerText = { title: 'Forks: Auto-path Chooses',
  body: 'Some corridors split. Auto-path chooses for you, herding the party toward traps and staffed rooms. Turn autopilot off and you choose: tap a corridor and they walk the rest of their roll that way.' };
/** A page's title (the delivered one when it validates), without loading the page bodies. */
export const pageTitle = (id: PageId): string => titles[id];
/** A page's section mark in the Contents ("§1" for the first page). */
export const pageSection = (id: PageId): string => `§${PAGE_IDS.indexOf(id) + 1}`;
/** Glossary line for a term, case-insensitive; undefined for unknown terms. */
export function glossaryLine(word: string): string | undefined {
  const w = word.trim().toLowerCase();
  const term = GLOSSARY_TERMS.find(t => t.toLowerCase() === (GLOSSARY_ALIASES[w] ?? w).toLowerCase());
  return term ? GLOSSARY[term] : undefined;
}
