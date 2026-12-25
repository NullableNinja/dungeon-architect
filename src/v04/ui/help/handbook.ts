/**
 * The Employee Handbook, coach marks, first-time explainers and glossary (design §6, §17).
 *
 * The copy below is Claude's placeholder in the deadpan company voice: plain explanation first, the joke second. ChatGPT
 * may deliver `src/v04/content/handbook.json` (schema in docs/24_V06_CHATGPT_UI_KIT_REQUEST.md); every entry in it that
 * validates (known id, non-empty, within the length limit) replaces the placeholder with the same id, and anything
 * missing or invalid falls back here.
 */

import { PAGE_REWARD, SHRED_COPIES, albumPage } from '../../engine/album';
import { BUYOUT, buyoutShares } from '../../engine/buyout';
import { CAREER_GRADES, CAREER_UNLOCK_LEVEL, GRADE_BONUS_PCT, RENEWAL_STAR_PCT, RESPEC_GEMS, renewalCost } from '../../engine/careers';
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { OFFLINE, themeFor } from '../../engine/data05';
import { CONTRACT, MYTHIC_CONTRACT, PROMOTE, RARITY_STAT_MULT, TIER_UNLOCK_RANK } from '../../engine/data07';
import { DAILY_REWARD } from '../../engine/daily';
import { GEAR_MAX_LEVEL, MONSTER_LEVEL_CAP } from '../../engine/data';
import { DIRECTORS, DIRECTOR_TUNING, directorLevelCost } from '../../engine/directors';
import { AUDIT, auditEntryFee } from '../../engine/audit';
import { LEGENDARY_IDS, promoteFee } from '../../engine/roster';
import { MILESTONES, NODES_PER_BRANCH, TALENT_STEP, talentCost } from '../../engine/talents';
import { CLASS_IDS } from '../../engine/types';
import { EXIT_INTERVIEW } from '../../engine/data07';
import { RAID, TEMPS, tempSalary } from '../../engine/data05';
import { RED_TAPE } from '../../engine/redTape';
import { FRANCHISE } from '../../engine/franchise';
import { BOARD_MEETING } from '../../engine/boardMeeting'; // v1.0 R-061
import { NEMESIS } from '../../engine/nemesis'; // v1.0 docs/50
import { VISIT, VOUCHERS } from '../../engine/siteVisitData'; // v1 docs/54
import { STARS } from '../../engine/stars'; // Package A 05
import { PROJECTS } from '../../engine/projects'; // Package A 07
import { PETTY_CASH } from '../../engine/pettyCash'; // Petty Cash
// v1.0 B7 (docs/43 C6): the systems that had no page
import { DEFAULT_WINDOW, PAYBACK_WINDOWS, nextMilestone, windowLabel } from '../../engine/branches';
import { offerAt } from '../../engine/partners';
import { SHAPE_TEXT, shapeFamily } from '../../engine/board';
import { shapeFor } from '../../engine/dungeon';
import { FRANCHISE as REMODEL } from '../../engine/franchise';
import { opensAtLabel } from '../../engine/unlocks';
import { BRANCH_IDS, BRANCHES as INTEL_BRANCHES, BRIEFS, DIVISION_NODES, TERM_IDS, TERM_INTEL_PCT, TERM_FOES_PCT, TREE_COST } from '../../engine/siteVisitMeta';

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
 * Partners, board shapes and Renovate, Arrange posts, the Competitor Analysis meta), then Package A's three, which stay
 * hidden until their feature exists (`PENDING_PAGE_FEATURES` in ./seen).
 */
export const V1_EXPLAIN_PAGE_IDS = ['town', 'branch_offices', 'silent_partners', 'board_shapes', 'staffing_board', 'intel_division', 'market_research', 'contract_terms', 'hall_of_records'] as const;
export const PACKAGE_A_PAGE_IDS = ['stars', 'hostile_takeover', 'overtime_shifts'] as const;

/** v0.8 WP-14: the terms renamed for players; deliveries and old links that use the old words still find them. */
export const GLOSSARY_ALIASES: Record<string, string> = { 'career grade': 'Title', 'promotion (monster)': 'Merger' };

export const PAGE_IDS = ['raids', 'forks', 'alarm', 'stations', 'traps', 'cards', 'loot', 'managers', 'promotion', 'blacksmith', 'autopilot', 'tavern', 'crew', 'forge', 'treasury', ...V07_PAGE_IDS, ...V011_PAGE_IDS, ...V1_SPECIAL_PAGE_IDS, ...V1_SITE_VISIT_PAGE_IDS, ...PKG_A_PAGE_IDS, ...V1_EXPLAIN_PAGE_IDS, ...PACKAGE_A_PAGE_IDS] as const;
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
const PH_PAGES: HandbookPage[] = [
  { id: 'raids', title: 'Raids and the Board',
    body: 'One party of adventurers raids at a time. Each turn they roll a die and walk that far around your floor plan, and the tile they land on happens to them: rooms start fights, traps hurt, campfires heal. Every lap past the Ticket Booth pays you. You win when every hero is down; they win by beating your final boss. Win 5, 6, 8, then 10 raids to clear a dungeon. Repeat customers are the business model.',
    example: 'A party rolls a 3 and lands on Surprise Floor Spikes: every hero loses 9% of their max HP. Nobody files a complaint in time.' },
  { id: 'forks', title: 'Forks',
    body: 'Some corridors split. When the party reaches a fork, the move pauses and you choose the corridor; they walk the rest of their roll that way. Herd them into traps and staffed rooms, and away from campfires and the vault. Auto-path chooses for you. Free will is not included in the admission price.',
    example: 'A roll of 5 stops at a fork after 2 steps. Take the shortcut and the last 3 steps end in a staffed minion room.' },
  { id: 'alarm', title: 'Boss Alarm and Bosses',
    body: 'The boss alarm counts turns. On set turns (8, 16 and 24 in the first dungeon) it rings and pulls the party into your mini-boss, then the mid-boss, then the final boss at the Dungeon Heart. Down every hero at any boss and you win. If they get past the mini- or mid-boss, the raid goes on and your crew picks a card. If they beat the final boss, they win. An unstaffed boss room is waved through.',
    example: 'Turn 8: the alarm rings and the party is marched into the mini-boss room. Attendance is mandatory.' },
  { id: 'stations', title: 'Stations and Rooms',
    body: 'A station is a post your monsters guard: a minion room on the board or one of the three boss rooms. A minion room holds 1 monster (2 from level 15); boss rooms seat 1, 2 and 3, gaining a seat at ranks 3 and 6. Each monster holds one post at a time. An unstaffed room is just a room. Between rolls you can restaff the dungeon being raided, but knocked-out monsters stay out until the raid ends.',
    example: 'Move your goblin into the room two tiles past the Ticket Booth. Every party that lands there now has a meeting with a goblin.' },
  { id: 'traps', title: 'Traps and Building',
    body: 'A trap hits every standing hero for a share of their max HP when the party lands on it. Some add burn, freeze, shock or poison; a net holds the party for a turn. Spend gold to upgrade rooms and traps or to turn an empty corridor into a trap. Upgrades last for every later raid. A Build Permit tile offers a free upgrade or Fortify mid-raid. Capital expenditure, but pointier.',
    example: 'Upgrade Surprise Floor Spikes from level 1 to 6 and each landing takes 13% of every hero’s max HP instead of 9%.' },
  { id: 'cards', title: 'Cards, Skills and Evolutions',
    body: 'When the party lands on a Card Shrine, or gets past your mini- or mid-boss, you pick one of three: a card (a crew-wide perk such as lifesteal or thorns) or a skill your stationed monsters cast in fights. Picking a skill again levels it up; at level 5 it evolves into a stronger form. Cards and skills last for this raid only. The training budget resets at the end of every raid.',
    example: 'Pick Fireball three times and it hits 50% harder than at level 1. Two more picks and it evolves into Inferno.' },
  { id: 'loot', title: 'Loot, Souls and Theft',
    body: 'Every hero your crew downs drops all their gear and their soul, and you keep both either way. Win and you also take the prize pot, their loot sack with interest and their pocket money. Lose and each survivor still hands over one item at the door, you get a small consolation, and they steal 15% of your gold (capped) plus your best item not worn at a post, locked or not. A Leave costs the same but skips the toll.',
    example: 'They win while you hold 1,000 gold: they leave with 150 of it and your best spare sword. Lock the sword next time.' },
  { id: 'managers', title: 'Managers and Passive Income',
    body: `Clear a dungeon and you can hire its manager. A managed dungeon earns gold, souls and a trickle of gems every hour, and its stationed monsters earn XP: full pay while you play and for ${Math.round(OFFLINE.fullHours * 60)} minutes after you leave, then half pay every ${Math.round(OFFLINE.halfLifeHours * 60)} minutes more, so a long absence banks about ${Math.round((OFFLINE.fullHours + OFFLINE.halfLifeHours / Math.LN2) * 60)} minutes of pay. Tap Collect to bank it. Room and trap levels and staff raise the income; supervisor levels multiply it.`,
    example: 'Hire dungeon 1’s manager, come back after lunch and tap Collect: three hours of gold and souls, filed and banked.' },
  { id: 'promotion', title: 'Promotion and Reviews',
    body: 'Your rank is your job title. Spend gold on the five core attributes; each is capped at 10 × your rank. To promote, raise every core attribute to the cap and pass your performance review by winning enough raids in total (1, then 3, 6, 10…). Each promotion raises the caps, pays 20 gems and unlocks things: Fine-Tuning on the Strategy Board at rank 2, the full Blacksmith at rank 3. The ladder has no top you will enjoy.',
    example: 'As a Dungeon Intern, raise all five attributes to 10 and win 1 raid. File the paperwork. Congratulations, Shift Supervisor.' },
  { id: 'blacksmith', title: 'The Blacksmith',
    body: 'In HQ › Gear. Upgrade gear with bones and gold, up to level 100, from rank 1. The rest opens at rank 3. Merge three copies of the same item and rarity into one of the next rarity; Auto-merge does every eligible stack at once, highest rarity first. Reforge rerolls an item’s bonus stat for bones. Salvage scraps a spare item for bones. Locked and worn items are never merged or salvaged. Absurd merges wait for rank 9.',
    example: 'Three common Discount Wooden Swords merge into one uncommon one. Its level is re-priced at the new rarity: common level 100 becomes uncommon 96.' },
  { id: 'autopilot', title: 'Autopilot',
    body: 'Autopilot plays the dull parts. Off: you roll and choose everything. Auto-roll: it rolls; you choose forks, cards, builds and memos. Auto-path: it also herds the party at forks. Auto-continue: it does all of that, takes the picks and starts the next raid by itself. Change it any time on the raid screen. Delegation is a leadership skill.',
    example: 'Set Auto-continue, put the phone down, and the dungeon keeps taking meetings without you.' },
  { id: 'tavern', title: 'The Tavern',
    body: 'The Tavern lists monsters looking for work. Hiring is free until you employ 5 monsters; each hire after that costs more. A new hire joins at half your top five’s average level and reports to the first open post in your newest dungeon, or the break room if there is none. The candidates change after every raid, and better monster types join the pool as your rank rises. Every position is entry level. Forever.',
    example: 'Your sixth monster costs 30 gold. The seventh costs more. That is how hiring works everywhere, apparently.' },
  { id: 'crew', title: 'Crew and Gear',
    body: 'Crew holds every personnel file: filter, sort, or Select several to post, rest, pin or merge. Each monster has a level and three gear slots: weapon, armor and trinket. Monsters earn XP from raids and managed dungeons. Open a file to change or upgrade gear, post or merge. Crew actions › Auto-equip hands out the best gear, frontier first; pin a monster to keep a hand-built set.',
    example: 'Crew actions › Auto-equip best gear: your Dungeon Heart crew gets the sharpest swords before the break room gets anything.' },
  { id: 'forge', title: 'Bones and the Forge',
    body: 'Bones are the everyday forge currency. You earn them automatically on the board: every step the party takes, plus more when a trap hits them, a battle is fought or a hero goes down. They are banked the moment you earn them, so you keep them win or lose. Spend bones in HQ › Gear: upgrades from rank 1, reforge and salvage from rank 3. Rare and better items carry one bonus stat, called an affix.',
    example: 'In dungeon 1, a party walking 6 tiles earns you 12 bones before anyone is even hurt.' },
  { id: 'treasury', title: 'Gems and the Treasury',
    body: 'Gems are the rare currency. You earn them from first clears, champion raids, promotions and, slowly, managers. The Treasury sells chests of gear: a Supply Crate for gold, a Rare Chest for 40 gems (at least one rare item) and a Legendary Chest for 120 gems (at least one epic, and a legendary by the 10th chest at the latest). Chest items suit your newest dungeon.',
    example: 'Clear dungeon 1 for 30 gems, get promoted for 20 more, and buy a Rare Chest: three items, one of them rare or better.' },
];

// v0.7 pages: every number is read from the engine, so a tuning change updates the copy.
const pct = (mult: number) => Math.round((mult - 1) * 100);
const sharesAt = (deepest: number) => buyoutShares({ dungeons: [{ n: deepest, cleared: true }] } as unknown as CompanyState);
const firstClass = CLASS_IDS[0];
const firstClassName = CONTENT.adventurers.classes.find(c => c.id === firstClass)?.name ?? firstClass;
const repeatTheme = Array.from({ length: 24 }, (_, i) => i + 2).find(n => themeFor(n) === themeFor(1)) ?? 7;
const grades = CAREER_GRADES.slice(1, 4).map(g => `${g.name} at ${g.level}`).join(', ');
const FIRST_BUYOUT = BUYOUT.unlockDungeon, LATER_BUYOUT = BUYOUT.unlockDungeon + 3;

const PH_PAGES_V07: HandbookPage[] = [
  { id: 'strategy_board', title: 'The Strategy Board',
    body: `The Strategy Board, in HQ › Company, sells permanent upgrades for souls. Four branches of ${NODES_PER_BRANCH} nodes: Operations (traps, rooms), Human Resources (hiring, XP, slots), Finance (gold, supervisors, less theft) and R&D (skills, cards, evolutions). Each node needs the one before it in its branch, and every node bought raises the price of all the others. Its bottom row, Fine-Tuning, sells one stat at a time from rank 2.`,
    example: `Nodes cost ${talentCost(0)}, ${talentCost(1)}, then ${talentCost(2)} souls. ${MILESTONES.buildOption} Operations nodes: traps +${TALENT_STEP.trapDamagePct * MILESTONES.buildOption}% damage and a 4th build option.` },
  { id: 'case_files', title: 'Case Files',
    body: `Every hero your crew downs files one copy of their card in Case Files, in HQ › Company. Each hero class has a page of looks, and Special Cases collects the story parties and champions you defeat. Complete a page to claim ${PAGE_REWARD.gems} gems and a free Rare Chest; Special Cases pays a free Legendary Chest. Shred spare copies at ${SHRED_COPIES} per gem. The heroes are gone; the paperwork is forever.`,
    example: `The ${firstClassName} page holds ${albumPage(firstClass).cards.length} cards. File them all for ${PAGE_REWARD.gems} gems and a Rare Chest. ${SHRED_COPIES * 2} spare copies shred into 2 gems.` },
  { id: 'daily_briefing', title: 'The Daily Shift Briefing',
    body: `Each day the Dungeons screen posts three objectives, such as downing heroes, winning raids, upgrading or hiring. They change at local midnight. Each finished objective pays ${DAILY_REWARD.perObjective} gems when you claim it; claiming all three also opens a free Supply Crate and adds a day to your streak. Every ${DAILY_REWARD.streakDays}th complete day pays ${DAILY_REWARD.streakGems} gems more; a missed day never resets it. Anything finished but unclaimed at midnight is filed for you.`,
    example: `Claim all three today: ${3 * DAILY_REWARD.perObjective} gems and a Supply Crate. Keep it up and day ${DAILY_REWARD.streakDays} pays ${3 * DAILY_REWARD.perObjective + DAILY_REWARD.streakGems} gems plus the crate.` },
  { id: 'directors', title: 'Directors and the Chair',
    body: `The first time you clear a dungeon of a theme, that theme’s Lord joins your Board of Directors. Seat one in a dungeon’s Director's Chair, on Home: the Director fights in that dungeon’s final-boss battle and its aura covers the whole dungeon. Level Directors with souls, up to ${DIRECTOR_TUNING.levelsPerRank} levels per company rank. Each later first clear of the same theme adds tenure: +${DIRECTOR_TUNING.tenurePct}% stats. Board seats are not decorative.`,
    example: `Clear dungeon 1 and its Lord joins: ${DIRECTORS[themeFor(1)].auraText}. Level 2 costs ${directorLevelCost(1)} souls. Dungeon ${repeatTheme} shares the theme: +${DIRECTOR_TUNING.tenurePct}% tenure.` },
  { id: 'item_audits', title: 'Item Audits and Mastery',
    body: `Open an item in HQ › Gear and choose Internal audit. Up to ${AUDIT.crewMax} monsters fight Internal Auditors floor by floor, for a bones fee. Each floor cleared adds +${AUDIT.floorMastery} mastery at once; every ${AUDIT.seniorEvery}th floor is a Senior Auditor worth +${AUDIT.seniorMastery} and bones. Mastery adds to the item’s level for its stats, even past ${GEAR_MAX_LEVEL}. Wounds carry over, healed ${AUDIT.healPct}% a floor. Cash out any time: gains stay.`,
    example: `Auditing a common item costs ${auditEntryFee({ rarity: 'common', mastery: 0 })} bones, a rare one ${auditEntryFee({ rarity: 'rare', mastery: 0 })}. Clear ${AUDIT.seniorEvery} floors: +${(AUDIT.seniorEvery - 1) * AUDIT.floorMastery + AUDIT.seniorMastery} mastery, Senior Auditor included.` },
  { id: 'ranked_monsters', title: 'Monster Ranks and Merging',
    body: `Every monster has a rank: common, uncommon, rare, epic, legendary or mythic. Higher ranks have more HP, attack, defence, magic and resistance. The Tavern offers uncommon types from company rank ${TIER_UNLOCK_RANK.uncommon}, rare from ${TIER_UNLOCK_RANK.rare}, epic from ${TIER_UNLOCK_RANK.epic}. A Merger turns three of one type and rank into one of the next rank, up to ${PROMOTE.maxRarity}, for gold. The keeper takes the highest level; the other two leave.`,
    example: `Three common goblins merge into one uncommon goblin with ${pct(RARITY_STAT_MULT.uncommon)}% higher main stats. At company rank 1 the paperwork costs ${promoteFee({ rank: 1 }, 'common')} gold.` },
  { id: 'contracts', title: 'Hiring and Mythic Contracts',
    body: `Contracts, in Hire and in the Treasury, trade gems for a guaranteed recruit at your top five’s average level. A Hiring Contract costs ${CONTRACT.gems} gems for a legendary monster; a Mythic Contract costs ${MYTHIC_CONTRACT.gems} gems for a mythic one. Mythic never comes from the Tavern or from merging. Pity: after ${CONTRACT.pity - 1} contracts in a row bring a type you already employ, the next brings one you don’t, while any remain. Reloading changes nothing.`,
    example: `There are ${LEGENDARY_IDS.length} legendary types. If two Hiring Contracts in a row bring types you have, the third (${CONTRACT.gems} gems) brings a new one.` },
  { id: 'careers', title: 'Careers, Titles and Renewal',
    body: `Monsters earn titles by level: ${grades} and beyond. Each title above Intern adds +${GRADE_BONUS_PCT}% to their main stats. At ${CAREER_GRADES[1].name} (level ${CAREER_UNLOCK_LEVEL}) choose one of three career paths in Crew, free; switching costs ${RESPEC_GEMS} gems. A monster’s level cap is ${MONSTER_LEVEL_CAP(1)} × company rank. After your first Investor Buyout, Career Renewal at the cap resets it to level 1 for souls and a star: +${RENEWAL_STAR_PCT}% stats, +${MONSTER_LEVEL_CAP(0, 1)} cap.`,
    example: `At rank 2 a monster caps at ${MONSTER_LEVEL_CAP(2)}. Renew for ${renewalCost(0)} souls: level 1, one star, +${RENEWAL_STAR_PCT}% stats, cap ${MONSTER_LEVEL_CAP(2, 1)}. The next renewal costs ${renewalCost(1)}.` },
  { id: 'buyout', title: 'The Investor Buyout',
    body: `Once dungeon ${BUYOUT.unlockDungeon} is cleared, you can sell the company to investors. Gold, rank, training, dungeons and monster levels reset. What you collected stays: monsters with their rank, career, stars and gear, items, gems, souls, Case Files, the Strategy Board and Directors. You get shares; each adds +${BUYOUT.sharePct}% gold, XP, bones and monster stats for good. Clear deeper first for more shares.`,
    example: `Sell after clearing dungeon ${FIRST_BUYOUT}: ${sharesAt(FIRST_BUYOUT)} shares, +${sharesAt(FIRST_BUYOUT) * BUYOUT.sharePct}% for good. Hold out to dungeon ${LATER_BUYOUT}: ${sharesAt(LATER_BUYOUT)} shares, +${sharesAt(LATER_BUYOUT) * BUYOUT.sharePct}%.` },
];
PH_PAGES.push(...PH_PAGES_V07);

// v1.0 W4 (R-075): numbers read from the engine, like the v0.7 pages. Copy for the narrative owner to replace.
const PH_PAGES_V011: HandbookPage[] = [
  { id: 'red_tape', title: 'Red Tape',
    body: `Opens after Dungeon 2. Every raid starts with ${RED_TAPE.start} Red Tape token and holds ${RED_TAPE.max} at most; the ribbon in the raid header counts them. When the die lands, spend one to move the party one tile less or one tile more, onto a trap or into a staffed room. Memos and the build site's "File paperwork" add more. Unspent tokens are shredded when the raid ends.`,
    example: 'You roll a 4 and the Spikes are 5 tiles away. Spend one token: the 4 becomes a 5. Bureaucracy, weaponised.' },
  { id: 'remodel', title: 'Remodel',
    body: `Opens after Dungeon 4. The Remodel chip on Home redraws a dungeon between raids: swap two tiles, add rooms and traps, or try a designed floor plan that rearranges your own tiles for free. New parts cost permits (${FRANCHISE.permitsBase} in Dungeon 1, more in deeper dungeons), then gold. Some tiles side by side form synergies. Nothing is spent until you confirm the review.`,
    example: 'Move a campfire away from your Mini-boss room and put two traps side by side. Review, confirm, invoice.' },
  { id: 'temp_agency', title: 'The Temp Agency',
    body: `Opens after Dungeon 3. Temps fill empty desks so a dungeon never runs short-staffed. They fight at ${Math.round(TEMPS.strength * 100)}% of a real hire, never level up, wear no gear and each draws a salary from every raid's winnings. A real monster always takes a temp's desk. Post your idle monsters first: they cost nothing.`,
    example: `Two temps in Dungeon 1's Mini-boss room cost ${2 * tempSalary(1)} gold a raid. Nobody walks straight past it any more.` },
  { id: 'room_levels', title: 'Room Levels',
    body: `Tap a minion room or a trap on the floor plan to level it up with gold. Each room level above 1 makes the monsters posted there fight ${RAID.roomLevelBonusPct}% harder, and a room gets a second desk at level 15. Trap levels add damage. Level staffed rooms first: an empty room's level fights nobody. Not to be confused with Remodel, which moves the rooms.`,
    example: `A level 6 minion room: everyone posted there fights ${5 * RAID.roomLevelBonusPct}% harder than at level 1.` },
  { id: 'build_sites', title: 'Build Sites',
    body: `When the party lands on a build site, you sign off on one free job: a new trap on an empty corridor, a level on a room or trap, or Fortify (your next boss room fights ${RAID.fortifyPct}% stronger this raid). With Red Tape open, "File paperwork" adds ${RED_TAPE.paperwork} tokens instead. Traps and levels stay after the raid. A job ahead of the party pays off this raid; one behind pays from the next lap.`,
    example: 'The site offers Spikes on a corridor 3 tiles ahead. Sign off and the party walks straight into your new trap.' },
  { id: 'memos', title: 'Corporate Memos',
    body: 'Memo tiles hand you a choice from management: gold from the raid pot, a heal for your crew, a trap upgrade, souls, Red Tape, or damage to the heroes. Some options help the heroes instead, so every option shows its effect in gold or HP, a tick when it helps you and a cross when it helps them. Auto-continue signs the first option without reading it.',
    example: '"Heroes −141 HP each (~12% of their HP)" or "+54 gold". Hurting them now makes every boss fight easier.' },
  { id: 'vouchers', title: 'Exit Interview Vouchers',
    body: `Sometimes a beaten party leaves a job application behind: a won raid on a dungeon you have not cleared yet can pay an Exit Interview voucher. Each voucher makes one Tavern hire free. You can hold ${EXIT_INTERVIEW.cap}; a new one is lost while the tray is full. Your first 5 hires are free anyway, so keep vouchers for the expensive ones.`,
    example: `Hold ${EXIT_INTERVIEW.cap} vouchers and the next voucher is shredded. Spend one on your priciest Tavern candidate first.` },
  { id: 'divisions', title: 'Divisions',
    body: 'Divisions open after your first Investor Buyout. Beside Headquarters sit the Purgatory Postal Service and Hell\u2019s Kitchen, each with its own track of dungeons and its own house rule: parcels that pay gems, or heat that rises every turn. Switch with the tabs at the top of Home between raids. Your monsters hold one post across every division.',
    example: 'In Hell\u2019s Kitchen the heat climbs each turn; at full heat every fight starts in Overtime. Pack your strongest crew.' },
];
PH_PAGES.push(...PH_PAGES_V011);

// v1.0 "make it special" (docs/50). Draft copy for the narrative owner; numbers read from the engine.
const PH_PAGES_V1_SPECIAL: HandbookPage[] = [
  { id: 'board_meetings', title: 'Board Meetings',
    body: `Opens after Dungeon 3. Every ${BOARD_MEETING.everyMs / 3_600_000} hours the Infernal Board leaves a sealed envelope on the HQ desk. Break the seal to read ${BOARD_MEETING.offer} directives and adopt one for your next ${BOARD_MEETING.raids} raids: each has an upside and a downside. Envelopes never expire: up to ${BOARD_MEETING.hold} wait on the desk, and the next one comes ${BOARD_MEETING.everyMs / 3_600_000} hours after you open one. Raids you leave early don't use a directive up. Nothing here costs anything.`,
    example: 'Hostile Audit: raid gold +60%, but the heroes arrive 15% tougher. Good when you win easily; table it when you don’t.' },
  { id: 'nemesis', title: 'Your Nemesis',
    body: `From Dungeon ${NEMESIS.fromDungeon}, one party comes back for raid ${NEMESIS.raidNo} of every new dungeon. They remember the last fight: whatever beat them (a trap, or the stance your crew fought in), they bring a counter for. They get a little tougher every time you beat them. Beating them files them in Case Files and stamps your statement.`,
    example: 'Spikes finished them in Dungeon 4. In Dungeon 5 they arrive in steel-toed boots: your Spikes deal half damage to them. Try the fire jet.' },
];
PH_PAGES.push(...PH_PAGES_V1_SPECIAL);

// v1 Competitor Analysis (docs/54). Draft copy for the narrative owner; numbers read from the engine.
PH_PAGES.push({ id: 'site_visits', title: 'Competitor Analysis',
  body: `Opens after 3 wins in Dungeon 4. Pick one of 8 rival firms on the map, hire a hero from your Case Files and send them in for ${VISIT.days} business days. Each morning a d20 picks the day: a fight, a chest, the Break Room, a shop or a mystery. Elites stand on days 10 and 20, the CEO on day 30. Every level-up deals 3 skills; keep 1. Visits are free. A Travel Voucher (1 every ${VOUCHERS.everyMs / 3_600_000} h, hold ${VOUCHERS.hold}) adds crates and intel.`,
  example: 'A d20 lands on 8, a fight. Spend a Red Tape token for +1: 9, Lost Property. The chest holds a skill pick instead.' });

// Package A (docs/proposals/pkg-A §05, §07; Petty Cash). Draft copy for the narrative owner; numbers read from the engine.
PH_PAGES.push(
  { id: 'performance_stars', title: 'Performance Stars',
    body: `Each party is worth 3 stars, kept for good: Repelled (a win), Nothing stolen (no gold in their sack, nothing taken) and Under par. Par: the turn of the first boss room the forecast at the doors gives your crew, else the turn before the Heart; down them by then. A loss can earn Damage report (under half HP). Stars open ${STARS.reviewNames.length} reviews, each a perk, and ${STARS.chestTiers.length} star chests. Replay cleared parties for missing stars.`,
    example: 'The forecast gives your crew the Mid-boss room at turn 18: par is 18. Downed on turn 17, Under par.' },
  { id: 'special_projects', title: 'Special Projects',
    body: `Open after the Dungeon ${PROJECTS.opensAt} clear. Hostile Takeover: a raider walks your dungeon for ${PROJECTS.takeover.laps} laps; every HP knocked off is banked, with crates at ${PROJECTS.takeover.milestones.join(' / ')}%. It cannot be lost. Overtime: party after party, ${PROJECTS.overtime.floorStepPct}% tougher a floor; stamina carries over; clock out to bank it all. Tickets: ${PROJECTS.tickets.cap} at most, +1 a day, never lost.`,
    example: 'Overtime floor 6 falls at the Heart. The shift ends and the bank is paid: losing a floor costs nothing.' },
  { id: 'petty_cash', title: 'Petty Cash',
    body: `From Dungeon ${PETTY_CASH.fromDungeon}, after about 1 in ${Math.round(1 / PETTY_CASH.chance)} raid wins at a new dungeon, three envelopes wait on the statement. Pick one; the others show what you missed. ${PETTY_CASH.table.map(r => `${Math.round(r.p * 100)}% ${r.id === 'blank' ? 'nothing' : `${r.id} (${Math.round(r.value * 100)}% of the raid pot)`}`).join(', ')}. Never two blanks in a row. Always free; an unopened envelope opens by itself.`,
    example: 'You pick the left envelope: a medium prize, 12% of the pot. The right one held the large prize.' },
);
// v1.0 B7 (docs/43 C6): draft copy for the narrative owner; numbers read from the engine. handbook.json carries the
// same pages in the house voice (doc 55); these are the fallback and the numbers' source of truth (tests/v1-explain).
const remodelOpens = opensAtLabel('remodel').replace(/^Opens/, 'opens');
const d2Shape = shapeFor(2), firstNode = DIVISION_NODES[0]!;
PH_PAGES.push(
  { id: 'town', title: 'The Town',
    body: 'Home is the Town: one street in three districts, Main Street, Industrial Park and Uptown. Every building is a department: tap it to go in, or open the directory to jump to one. A red tag means something is free, an ink tag means work is waiting, and a bar shows progress. A fenced lot says when its department opens. The Elevator goes down to your dungeons.',
    example: 'The Tavern’s red tag reads “Free hire”. Tap the building, sign the candidate, take the Elevator back down. Commute: none.' },
  { id: 'branch_offices', title: 'Branch Offices',
    body: `Every cleared dungeon is a branch. Branch Offices, in HQ › Company, lists each supervisor’s gold an hour, its shift bar and its next ×2 (every ${nextMilestone(1)}th level). Buy ×1, ×10, Next or Max at once. Level all spends inside a payback window (${PAYBACK_WINDOWS.map(windowLabel).join(', ')}) on the best value first. While you are away pay is full for ${Math.round(OFFLINE.fullHours * 60)} minutes, then tapers.`,
    example: `Set Level all to ${windowLabel(DEFAULT_WINDOW)} and it buys only the levels that pay for themselves within the hour. Middle management, automated.` },
  { id: 'silent_partners', title: 'Silent Partners',
    body: `Silent Partners, in HQ › Company, is where you sell the company. It shows the shares you hold (each +${BUYOUT.sharePct}% gold, XP, bones and monster stats, for good), the offer from Dungeon ${BUYOUT.unlockDungeon} and two deeper forecasts. “Worth waiting” means a sale now adds under 25%. Monsters, gear, gems, souls, the Strategy Board and Directors stay; gold, rank, training and dungeons start over.`,
    example: `Clear Dungeon ${BUYOUT.unlockDungeon} and the offer is ${offerAt(BUYOUT.unlockDungeon)} shares. Hold out to Dungeon ${BUYOUT.unlockDungeon + 3} and it is ${offerAt(BUYOUT.unlockDungeon + 3)}. The partners stay silent either way.` },
  { id: 'board_shapes', title: 'Floor plan shapes',
    body: `Dungeon 1 keeps the original ring. Deeper dungeons get their own shape: a loop, a long run, braids, switchbacks, lanes or twin loops. On a loop the alarm calls the bosses; on a road the Heart waits at the end. Renovate, in Remodel › Plans, rebuilds a dungeon on any shape unlocked so far: levels stay, staff follow, bought parts return all permits and ${REMODEL.goldRefundPct}% gold. Remodel ${remodelOpens}.`,
    example: `Dungeon 2 is a ${SHAPE_TEXT[d2Shape].name.toLowerCase()}: ${shapeFamily(d2Shape) === 'run' ? 'the Heart waits at the end of the road. Post your best guards there, not at the door' : 'the alarm calls the bosses. Staff every boss room'}.` },
  { id: 'staffing_board', title: 'Arrange posts',
    body: 'Staffing plan › Arrange posts shows one dungeon at a time: each post with its guards, desks and PWR, and the break room below, strongest first. Drag a monster onto a post: an open desk takes it, a full post swaps it with its weakest guard. Drag a guard to the break room to bench it. Tap a monster, then a post, to do the same. A badge shows the PWR change before you drop. Undo puts the last move back.',
    example: 'Drag your strongest idle monster onto a full Dungeon Heart: its weakest guard goes to the break room. Seniority is a social construct.' },
  { id: 'intel_division', title: 'The Intelligence Division',
    body: `Competitor Analysis pays Intel for days, elites, CEOs and stamps. Spend it in the Intel Division tab: ${DIVISION_NODES.length} nodes in ${BRANCH_IDS.length} branches, bought top-down, Intel only, ${TREE_COST.toLocaleString('en-GB')} Intel for the lot. ${INTEL_BRANCHES.fo.name} adds up to +15% to stats; ${INTEL_BRANCHES.an.name} shows more of what is coming; ${INTEL_BRANCHES.lo.name} adds rerolls, Shreds and pins; Liaison acts back at HQ, never with gold. A node acts from the next visit.`,
    example: `${firstNode.name} costs ${firstNode.cost} Intel: ${firstNode.effect.charAt(0).toLowerCase()}${firstNode.effect.slice(1)}. The cheapest node, and the canteen shows it.` },
  { id: 'market_research', title: 'Market Research',
    body: `The Briefs tab holds Market Research. A daily brief arrives each morning (UTC) while its tray has room for ${BRIEFS.dailyHold}, and an Industry Report each Monday, ${BRIEFS.weeklyHold} at most. A brief is a goal for one visit, such as reaching a day or beating elites, and pays Intel when you claim it. A full tray waits; nothing expires. The Industry Report is one fixed visit for everyone that week, without Division bonuses.`,
    example: `An Industry Report pays ${BRIEFS.industryIntel} Intel and an Album polaroid. Same agent, same rival, same days for everyone: no excuses on file.` },
  { id: 'contract_terms', title: 'Contract Terms',
    body: `Beat a rival’s CEO and its dossier opens Contract Terms: ${TERM_IDS.length} optional clauses for your next visits there, such as no Break Room before the CEO or foes +${TERM_FOES_PCT}%. Each clause you sign adds +${TERM_INTEL_PCT}% Intel to that visit, never gold. Sign as many as you dare; the Hall of Records keeps your most on a CEO win.`,
    example: `Sign all ${TERM_IDS.length} and that visit pays +${TERM_IDS.length * TERM_INTEL_PCT}% Intel. The fine print is the whole print.` },
  { id: 'hall_of_records', title: 'The Hall of Records',
    body: `The Records tab is your own binder: your best day, your longest Overtime past day ${VISIT.days} and your Album polaroids; then, for each rival, your best day and the most Contract Terms on a CEO win; then your best day by hero class and by agent. It is local only: no ranking, no upload, nobody else’s numbers.`,
    example: 'Reach day 34 with a ranger and the ranger row says day 34. Framed, filed and private.' },
  // Package A (docs/proposals/pkg-A §05, §07), written ahead of the feature from the proposal; hidden until it exists.
  { id: 'stars', title: 'Performance Stars',
    body: 'Each party can earn up to 3 stars: Repelled (a win), Nothing stolen, and Under par (downed by the par turn). A loss can still earn Damage report when your crew took them below 50% HP. The star track on the Dungeons header files performance reviews at 6, 15 and 24 stars, each with a crate and one of three perks for that dungeon, and opens star chests at 10, 20 and 30. Nothing expires.',
    example: 'Win without losing a coin: 2 stars. Down them by the par turn as well: the third. Auditors love a hat-trick.' },
  { id: 'hostile_takeover', title: 'Hostile Takeover',
    body: 'A Special Project, from the Dungeons board. One corporate raider walks your best dungeon for 3 laps. Every HP your traps and crew knock off is banked; milestones at 10, 25, 50, 75 and 100% of his HP pay supply, rare and legendary crates. You cannot lose. Each run uses a Board approval: you hold 3 at most and get 1 back a day.',
    example: 'Knock 52% off him and the 10, 25 and 50% crates are yours. He calls it a strategic retreat.' },
  { id: 'overtime_shifts', title: 'Overtime shifts',
    body: 'A Special Project, from the Dungeons board. One floor plan, party after party, each floor a little tougher. The lobby shows what you have banked (souls, bones and gear crates), your crew’s stamina and each floor’s pay. Clock in for the next floor or clock out to bank it all. Each shift uses a ticket: 3 at most, 1 back a day. Not to be confused with a battle’s Overtime.',
    example: 'Floor 8 pays more than floor 7 and hits harder. Clock out after floor 7 and keep all of it. Nobody asks you to stay late.' },
);

// v0.8 WP-04: one line each (the chip sits above the control it names).
const PH_COACH: Record<CoachId, string> = {
  roll: 'Tap Roll. Whatever tile they land on happens to them.',
  fork: 'A fork! Herd them onto your trap or staffed room.',
  battle: 'Your crew fights on its own. Downed heroes pay out.',
  report: 'Raid filed. Win raids to clear the dungeon.',
};

const PH_EXPLAINERS: Record<ExplainerId, ExplainerText> = {
  forks: { title: 'Forks: You Choose',
    body: 'When the party stops at a fork, tap a corridor and they walk the rest of their roll that way. Steer them into traps and staffed rooms. Auto-path can do this for you, minus the satisfaction.' },
  cards: { title: 'Card Shrine',
    body: 'Card shrines and boss wins offer three picks: a perk for your whole crew or a skill your monsters cast in fights. Picking a skill again levels it; level 5 evolves it. All of it resets when the raid ends.' },
  blacksmith: { title: 'The Full Blacksmith',
    body: 'Rank 3 adds merging, reforging and salvage to the Forge: merge three copies into a rarer one, reforge a bonus stat, salvage spares for bones. Auto-merge does the tedious part.' },
  forge: { title: 'The Forge Is Open',
    body: 'Bones from every raid upgrade the gear your crew wears, in HQ › Gear, under Forge. Front line first: they take the hits. Merging, reforging and salvage join at rank 3.' },
  managers: { title: 'Dungeon Cleared',
    body: 'This dungeon is cleared and the next one is open. Hire its manager to earn gold, souls and gems every hour, even offline, then tap Collect. Level the supervisor to multiply it.' },
  soul_tuning: { title: 'Fine-Tuning',
    body: 'Fine-Tuning is open: the bottom row of the Strategy Board in HQ › Company. Souls buy permanent boosts to one stat at a time, such as attack, HP or crit, for your whole crew. The rest of the board opens after Dungeon 3.' }, // v0.10-int: shows at rank 2, with the row; v1 nav: rooms named
  treasury: { title: 'A Chest Is Affordable',
    body: 'You can afford a chest in the Treasury. Supply Crates cost gold; Rare and Legendary Chests cost gems and guarantee better rarities. Items suit your newest dungeon. Spending is encouraged.' },
  strategy_board: { title: 'Souls to Spend',
    body: `You can afford a Strategy Board node. It is in HQ › Company: four branches of ${NODES_PER_BRANCH} permanent upgrades, bought with souls. Every node raises the price of all the others, so pick an order.` },
  case_files: { title: 'Case Files',
    body: `Every hero you down files a card in Case Files, in HQ › Company. Complete a class page for ${PAGE_REWARD.gems} gems and a Rare Chest. Shred spare copies at ${SHRED_COPIES} per gem. Nobody leaves without a record.` },
  daily_briefing: { title: 'Your Daily Shift Briefing',
    body: `Three objectives a day, here on Home. Each claimed pays ${DAILY_REWARD.perObjective} gems; all three open a free Supply Crate. Claim all three ${DAILY_REWARD.streakDays} days running for ${DAILY_REWARD.streakGems} gems more. New orders at midnight.` },
  directors: { title: 'A Director Joins the Board',
    body: 'A Lord joined your Board of Directors. Seat them in a dungeon’s Director’s Chair on Home: they fight in its final-boss battle and their aura covers the dungeon. Level them with souls.' },
  item_audits: { title: 'Item Audits',
    body: `Open an item in HQ › Gear and choose Internal audit. Your crew fights auditors floor by floor; each floor adds +${AUDIT.floorMastery} mastery, raising the item’s stats past level ${GEAR_MAX_LEVEL}. Cash out any time: gains stay.` },
  ranked_monsters: { title: 'Three of a Kind',
    body: `You have three monsters of one type and rank. Open one in Crew and start a Merger: the other two merge into it, one rank up (to ${PROMOTE.maxRarity} at most), for gold. It keeps the highest level.` },
  careers: { title: 'New Title: Associate',
    body: `A monster reached ${CAREER_GRADES[1].name} (level ${CAREER_UNLOCK_LEVEL}). Open its file in Crew and choose a career path, free. Each title adds +${GRADE_BONUS_PCT}% stats, and the title climbs with every level.` },
  buyout: { title: 'Investors Are Interested',
    body: `Dungeon ${BUYOUT.unlockDungeon} is cleared, so you can sell the company. Gold, rank, training, dungeons and levels reset; monsters, gear, gems and souls stay. Each share: +${BUYOUT.sharePct}% gold, XP, bones and stats, for good.` },
};

const PH_GLOSSARY: Record<GlossaryTerm, string> = {
  Overtime: 'From a battle’s 60th action, damage is ×1.5 and healing ×0.5. Nobody gets paid extra.',
  Shatter: 'Ice Shard hitting a burning hero ends the burn and deals 50% bonus damage. A frank exchange of views.',
  'Ticket Booth': 'The start tile. Every lap the party passes it, they pay you a ticket fee in gold.',
  'Loot sack': 'Gold the heroes grab from your vault. Beat them and you get it back with 50% interest.',
  Fortify: 'A build option: your next boss room’s crew fights 25% stronger for the rest of the raid.',
  Replay: 'Raiding a dungeon you already cleared. Easier parties, still paid, still counts for your review.',
  'Boss alarm': 'A turn counter. When it rings, the party is pulled into your next boss room, ready or not.',
  Station: 'A post your monsters guard: a minion room or a boss room. One post per monster.',
  Evolve: 'A raid skill picked up to level 5 becomes its stronger evolved form until the raid ends.',
  Theft: 'If heroes win, they take 15% of your gold (capped) and your best item not worn at a post, locked or not.',
  Bones: 'Common currency earned on every board move, trap hit, battle and downed hero. Spent at the Forge.',
  Gems: 'Rare currency from first clears, champion wins, promotions and managers. Buys chests of gear.',
  Supervisor: 'A dungeon’s manager. Level them up with gold to multiply that dungeon’s gold and soul income.',
  Shares: `Earned by an Investor Buyout. Each adds +${BUYOUT.sharePct}% gold, XP, bones and monster stats, permanently.`,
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
  Voucher: `An Exit Interview voucher: one free Tavern hire. Hold ${EXIT_INTERVIEW.cap} at most.`,
  Division: 'A second company branch with its own dungeons and house rule. Opens after your first buyout.',
  'Room level': `A minion room's level, bought with gold. Each level above 1: monsters posted there fight ${RAID.roomLevelBonusPct}% harder.`,
  PWR: 'Power: one number for a monster\u2019s HP, attack, defence and resistance together. Higher fights better.',
  Resisted: 'This party shrugs off part of that element. The skill still works, just less. Pick another if you can.',
  // v1.0 docs/50
  Directive: `A Board Meeting order for your next ${BOARD_MEETING.raids} raids: an upside with a downside. Envelopes never expire.`,
  Nemesis: `The party that returns at raid ${NEMESIS.raidNo} of every new dungeon from Dungeon ${NEMESIS.fromDungeon}, with a counter to what beat it.`,
};

export const PLACEHOLDER: Handbook = { pages: PH_PAGES, coach: PH_COACH, explainers: PH_EXPLAINERS, glossary: PH_GLOSSARY };

// ---------- the ChatGPT delivery ----------
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const okStr = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/**
 * Merge a handbook.json-shaped object over the placeholders, entry by entry. Unknown ids, duplicates, empty or
 * over-long strings are rejected (listed in `problems`) and that entry keeps its placeholder.
 */
export function mergeHandbook(data: unknown): Handbook & { problems: string[] } {
  const problems: string[] = [];
  const out: Handbook = { pages: PH_PAGES.map(p => ({ ...p })), coach: { ...PH_COACH }, explainers: { ...PH_EXPLAINERS }, glossary: { ...PH_GLOSSARY } };
  if (data === undefined) return { ...out, problems };
  if (!isObj(data)) return { ...out, problems: ['handbook.json must be an object'] };
  const entries = (key: string, known: readonly string[]): Obj[] => {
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
  };
  for (const e of entries('pages', PAGE_IDS)) {
    if (okStr(e.title, LIMITS.pageTitle) && okStr(e.body, LIMITS.pageBody) && okStr(e.example, LIMITS.pageExample)) {
      out.pages = out.pages.map(p => (p.id === e.id ? { id: p.id, title: e.title as string, body: e.body as string, example: e.example as string } : p));
    } else problems.push(`pages.${String(e.id)}: title ≤ ${LIMITS.pageTitle}, body ≤ ${LIMITS.pageBody} and example ≤ ${LIMITS.pageExample} chars, all non-empty`);
  }
  for (const e of entries('coach', COACH_IDS)) {
    if (okStr(e.line, LIMITS.coach)) out.coach[e.id as CoachId] = e.line;
    else problems.push(`coach.${String(e.id)}: line must be 1–${LIMITS.coach} chars`);
  }
  for (const e of entries('explainers', EXPLAINER_IDS)) {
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
  return { ...out, problems };
}

const files = import.meta.glob('../../content/handbook.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
function parse(text: string | undefined): unknown {
  if (typeof text !== 'string') return undefined;
  try { return JSON.parse(text) as unknown; } catch { return null; }
}
const loaded = mergeHandbook(parse(files['../../content/handbook.json']));
if (loaded.problems.length && import.meta.env?.DEV) console.warn('[v0.6 handbook] handbook.json entries rejected, using placeholders:', loaded.problems);

/** Handbook pages in display order. */
export const HANDBOOK: HandbookPage[] = loaded.pages;
/** Coach marks for the guided first raid, keyed by step. */
export const COACH: Record<CoachId, string> = loaded.coach;
/** First-time explainer cards, keyed by id. */
export const EXPLAINERS: Record<ExplainerId, ExplainerText> = loaded.explainers;
/** One-line glossary definitions, keyed by term. */
export const GLOSSARY: Record<GlossaryTerm, string> = loaded.glossary;
/** Problems found in handbook.json (rejected entries fall back to the placeholders); empty when it is absent or clean. */
export const HANDBOOK_SOURCE = { rejected: loaded.problems };
/** v0.8 WP-04: the forks explainer while an autopilot is on ("you choose" was wrong under Auto-path). */
export const FORKS_AUTO: ExplainerText = { title: 'Forks: Auto-path Chooses',
  body: 'Some corridors split. Auto-path chooses for you, herding the party toward traps and staffed rooms. Turn autopilot off and you choose: tap a corridor and they walk the rest of their roll that way.' };

export const handbookPage = (id: PageId): HandbookPage => HANDBOOK.find(p => p.id === id) ?? PH_PAGES.find(p => p.id === id)!;
/** Glossary line for a term, case-insensitive; undefined for unknown terms. */
export function glossaryLine(word: string): string | undefined {
  const w = word.trim().toLowerCase();
  const term = GLOSSARY_TERMS.find(t => t.toLowerCase() === (GLOSSARY_ALIASES[w] ?? w).toLowerCase());
  return term ? GLOSSARY[term] : undefined;
}
