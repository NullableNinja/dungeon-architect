/**
 * The Employee Handbook's pages (design §6, §17), over the first-screen half in ./handbookCore (re-exported here, so
 * this module is the whole Handbook). v1.0 W8 C10 (docs/46_PLATFORM.md §6): only the Handbook drawer (./HandbookDrawer,
 * its own chunk) and tests import this module; first-screen code imports ./handbookCore.
 *
 * The page copy below is Claude's placeholder in the deadpan company voice; a validating handbook.json page replaces
 * the placeholder with the same id (see ./handbookCore).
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
import { HANDBOOK_JSON, PH_COACH, PH_EXPLAINERS, PH_GLOSSARY, deliveredPages, isObj, mergeHandbookText, type Handbook, type HandbookPage, type PageId } from './handbookCore';

export * from './handbookCore';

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
    body: 'Crew holds every personnel file. Each monster has a type, a level and three gear slots: weapon, armor and trinket. Monsters earn XP from raids they fight in and from managed dungeons. Open a file to change gear or move the monster to another post. Auto-equip hands out the best gear, frontier dungeon first; pin Keep my loadout to protect a hand-built set.',
    example: 'Tap Auto-equip best gear: your Dungeon Heart crew gets the sharpest swords before the break room gets anything.' },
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

export const PLACEHOLDER: Handbook = { pages: PH_PAGES, coach: PH_COACH, explainers: PH_EXPLAINERS, glossary: PH_GLOSSARY };

/**
 * Merge a handbook.json-shaped object over the placeholders, entry by entry. Unknown ids, duplicates, empty or
 * over-long strings are rejected (listed in `problems`) and that entry keeps its placeholder.
 */
export function mergeHandbook(data: unknown): Handbook & { problems: string[] } {
  const problems: string[] = [];
  const out: Handbook = { pages: PH_PAGES.map(p => ({ ...p })), coach: { ...PH_COACH }, explainers: { ...PH_EXPLAINERS }, glossary: { ...PH_GLOSSARY } };
  if (data === undefined) return { ...out, problems };
  if (!isObj(data)) return { ...out, problems: ['handbook.json must be an object'] };
  for (const e of deliveredPages(data, problems)) out.pages = out.pages.map(p => (p.id === e.id ? e : p));
  return { ...out, ...mergeHandbookText(data, problems), problems };
}

const loaded = mergeHandbook(HANDBOOK_JSON);
if (loaded.problems.length && import.meta.env?.DEV) console.warn('[v0.6 handbook] handbook.json entries rejected, using placeholders:', loaded.problems);

/** Handbook pages in display order. */
export const HANDBOOK: HandbookPage[] = loaded.pages;
/** Problems found in handbook.json (rejected entries fall back to the placeholders); empty when it is absent or clean. */
export const HANDBOOK_SOURCE = { rejected: loaded.problems };
export const handbookPage = (id: PageId): HandbookPage => HANDBOOK.find(p => p.id === id) ?? PH_PAGES.find(p => p.id === id)!;
