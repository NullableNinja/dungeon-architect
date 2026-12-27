import { CONTENT, parseContentFile } from './content';
import { divisionTileText } from './content07'; // v0.7b divisions (divisions.json over divisionsText.ts)
import type { DivisionTileId } from './types'; // v0.7b divisions
import type { FranchiseTileId } from './types'; // v0.8 franchise
import { FRANCHISE_TILE_TEXT } from './franchiseText'; // v0.8 franchise
import { CLASS_IDS, MEMO_EFFECTS, SKILL_IDS, STATUS_IDS, THEME_IDS, TILE_IDS, TRAP_IDS, type ClassId, type MemoEffect, type SkillId, type StatusId, type ThemeId, type TileId, type TrapId } from './types';

/** v0.5 text content contract shared with ChatGPT (docs/21_V05_WORK_SPLIT_AND_CHATGPT_PROMPT.md, Part A). */
export interface ThemeText { id: ThemeId; name: string; description: string; lordName: string; managerName: string; managerTitle: string; managerLine: string }
export interface PartyMemberText { name: string; classId: ClassId; personalityId: string; line: string }
export interface StoryParty { dungeon: 1 | 2 | 3; slot: 'first' | 'mid' | 'champion'; name: string; goal: string; intro: string; midLine: string; heroesWin: string; heroesLose: string; members: PartyMemberText[] }
export interface PartiesText { story: StoryParty[]; who: { text: string; classes: ClassId[] }[]; why: string[] }
export interface SkillText { id: SkillId; name: string; flavor: string; evolvedName: string; evolvedFlavor: string }
export interface BoardText {
  tiles: { id: TileId; name: string; description: string }[];
  traps: { id: TrapId; name: string; description: string }[];
  statuses: { id: StatusId; name: string; description: string }[];
  bosses: { mini: string; mid: string; final: string };
}
export interface MemoText { id: string; title: string; text: string; choices: { label: string; effect: MemoEffect; value: number }[] }
export interface HeroEventsText { campfire: string[]; shrines: { id: 'attack' | 'defence' | 'speed' | 'luck'; name: string; line: string }[]; vault: string[]; lap: string[] }
export interface Content05 { dungeons: { themes: ThemeText[] }; parties: PartiesText; skills: SkillText[]; board: BoardText; memos: MemoText[]; heroEvents: HeroEventsText; source: Record<string, 'chatgpt' | 'placeholder'> }

const m = (name: string, classId: ClassId, personalityId: string, line: string): PartyMemberText => ({ name, classId, personalityId, line });
const story = (dungeon: 1 | 2 | 3, slot: StoryParty['slot'], name: string, goal: string, members: PartyMemberText[]): StoryParty =>
  ({ dungeon, slot, name, goal, intro: `${name} kicks the door in. ${goal}`, midLine: 'Is it just me, or are these rooms getting meaner?', heroesWin: 'Thanks for the loot! Five stars, would raid again.', heroesLose: 'Tell my guild… I want a refund…', members });

/** Placeholder text (Claude) until ChatGPT's v0.5 files land. */
export const PLACEHOLDER05: Omit<Content05, 'source'> = {
  dungeons: { themes: [
    { id: 'basement', name: 'The Basement', description: 'Damp, cheap and full of potential.', lordName: 'Grumbles the Goblin King', managerName: 'Pip Ledgerworth', managerTitle: 'Floor Manager', managerLine: 'I’ll keep the lights on. Mostly.' },
    { id: 'crypt', name: 'The Crypt Annex', description: 'Coffins repurposed as filing cabinets.', lordName: 'Countess Overdue', managerName: 'Mortimer Filewright', managerTitle: 'Records Keeper', managerLine: 'Everything here is permanent. Especially me.' },
    { id: 'vault', name: 'The Vault Level', description: 'Where adventurers come for the gold.', lordName: 'Baron Compound Interest', managerName: 'Chesterfield Lid', managerTitle: 'Vault Supervisor', managerLine: 'Nothing leaves without a receipt.' },
    { id: 'sewer', name: 'Sewer Services', description: 'Unexpectedly profitable drainage.', lordName: 'The Grand Clog', managerName: 'Ooze McAllister', managerTitle: 'Flow Coordinator', managerLine: 'It all goes downhill from here.' },
    { id: 'foundry', name: 'Infernal Foundry', description: 'Industrial-scale unfortunate surprises.', lordName: 'Forgemaster Overtime', managerName: 'Clank Ironfingers', managerTitle: 'Shift Lead', managerLine: 'Hard hats are optional. Hard heads are not.' },
    { id: 'tower', name: 'Anomalous Tower', description: 'Magical research, questionable paperwork.', lordName: 'Archmage Red Tape', managerName: 'Professor Bindery', managerTitle: 'Head of Research', managerLine: 'Please do not touch the floating stairs.' },
    // Doc 57 (item 15): the seven new dungeons' draft text (art-source/director-library/v1/<id>.json).
    {id: "parking", name: "Level B13", description: "The car park under the car park. The exit ramp has been under review since the Bronze Age.", lordName: "Warden Clampjaw", managerName: "Gristle Ticketwhistle", managerTitle: "Bay Attendant", managerLine: "Pay at the machine. The machine is also a mimic."},
    {id: "callcentre", name: "The Hold Line", description: "An endless call centre where the company has kept the same customers waiting for centuries.", lordName: "Duchess Queuella Holdwell", managerName: "Barry Headsett", managerTitle: "Team Leader, Inbound", managerLine: "Calls are recorded for training purposes. Mine."},
    {id: "servers", name: "The Server Pits", description: "A basalt server farm cooled by a lava loop. The blinking racks never get a day off.", lordName: "Lord Rootkit Vexbyte", managerName: "Ticket Gremlin #404", managerTitle: "Helpdesk Lead", managerLine: "It works on my machine."},
    {id: "hr", name: "Inhuman Resources", description: "A rose-carpeted office where every complaint has a file and every file can file a complaint.", lordName: "Madame Grievance Thornquill", managerName: "Doris Formwell", managerTitle: "Onboarding Coordinator", managerLine: "Welcome aboard. Sign here, here, and in blood here."},
    {id: "marketing", name: "The Brand Pit", description: "An ad agency in a lava cave, with blank billboards, neon paper and a stage for anything.", lordName: "Vicereine Spinwell Glossmaw", managerName: "Kip Hashtagg", managerTitle: "Social Media Imp", managerLine: "Smile. You're content now."},
    {id: "legal", name: "Hall of Litigation", description: "A courtroom buried in a law library where every appeal leads to another tied bundle of contracts.", lordName: "Archbarrister Clauseworth Hexwrit", managerName: "Paralegal Mumsby Quillfeather", managerTitle: "Clerk of Appeals", managerLine: "Objection noted, filed and lost."},
    {id: "executive", name: "The Executive Floor", description: "A penthouse above the lava lake, with a private lift, immaculate carpet, and an unread pile of memos.", lordName: "Lord Tarquin Gilt-Hornsby", managerName: "Ms Pennywhistle Sharpe", managerTitle: "Executive Assistant", managerLine: "He's in a meeting. He is always in a meeting."},
  ] },
  parties: {
    story: [
      story(1, 'first', 'The Lost Receipt Society', 'We’re here for a stolen holy expense report.', [m('Sir Reginald', 'paladin', 'CAUTIOUS', 'Receipts are sacred.'), m('Fingers McGee', 'rogue', 'GREEDY', 'I’ll hold the gold.'), m('Professor Ink', 'mage', 'LAZY', 'Can we hurry?')]),
      story(1, 'mid', 'Grog, Alone', 'A barbarian who refuses to work with anyone.', [m('Grog', 'barbarian', 'RECKLESS', 'GROG NEEDS NO TEAM.')]),
      story(1, 'champion', 'The Bardic Collective', 'Four bards looking for a dungeon with good acoustics.', [m('Lute Legend', 'bard', 'GREEDY', 'Check, one, two.'), m('Viola Volume', 'bard', 'RECKLESS', 'LOUDER!'), m('Harp Harmony', 'bard', 'CAUTIOUS', 'Mind the echo.'), m('Drum Dave', 'bard', 'LAZY', 'Do I have to carry the drum?')]),
      story(2, 'first', 'Three Clerics, No Fighting', 'They came to talk you into a peaceful resolution.', [m('Brother Calm', 'cleric', 'CAUTIOUS', 'Violence is never the answer.'), m('Sister Serene', 'cleric', 'LAZY', 'Prayer break?'), m('Father Finesse', 'cleric', 'GREEDY', 'Donations welcome.')]),
      story(2, 'champion', 'The Rival Interns', 'Interns from a rival dungeon, here to steal your best ideas.', [m('Intern Kevin', 'rogue', 'RECKLESS', 'Taking notes!'), m('Intern Mei', 'ranger', 'CAUTIOUS', 'Mapping the traps.'), m('Intern Hugo', 'knight', 'GREEDY', 'Ooh, a stapler.')]),
      story(3, 'first', 'The Treasure Accountants', 'An audit team that thinks your vault is under-taxed.', [m('Auditor Asha', 'mage', 'CAUTIOUS', 'Show me the ledger.'), m('Clerk Omar', 'knight', 'LAZY', 'Is it five o’clock?')]),
      story(3, 'champion', 'Dame Terribly Professional’s Elite', 'The most famous raiding party in the realm, on a scheduled visit.', [m('Dame Terribly Professional', 'paladin', 'RECKLESS', 'Your defeat is at 3 p.m.'), m('Nia Swift', 'rogue', 'GREEDY', 'Mine. Also mine.'), m('Leon Sparks', 'mage', 'CAUTIOUS', 'Calculating.'), m('Imani Song', 'bard', 'LAZY', 'Encore later.')]),
    ],
    who: [
      { text: 'A disgraced knight and her accountant', classes: ['knight', 'mage'] }, { text: 'Two rogues who swear they’re just tourists', classes: ['rogue', 'rogue'] },
      { text: 'A ranger with a very large dog (it’s a bard)', classes: ['ranger', 'bard'] }, { text: 'A barbarian and his emotional-support cleric', classes: ['barbarian', 'cleric'] },
      { text: 'A full-service adventuring firm', classes: ['knight', 'mage', 'cleric', 'rogue'] }, { text: 'A paladin on a gap year', classes: ['paladin'] },
    ],
    why: ['…seeking the Lost Stapler of Destiny.', '…on a team-building retreat.', '…because the brochure said “all you can loot”.', '…to collect an overdue library book.', '…looking for the bathroom.', '…to prove a point on the internet.'],
  },
  skills: [
    { id: 'throwing_stars', name: 'Throwing Stars', flavor: 'Paper shuriken, sharpened with spite.', evolvedName: 'Hazard Pay Stars', evolvedFlavor: 'Now with bleeding and a pension plan.' },
    { id: 'fireball', name: 'Fireball', flavor: 'Hot take, delivered in person.', evolvedName: 'Inferno', evolvedFlavor: 'Splashes the whole meeting.' },
    { id: 'chain_lightning', name: 'Chain Lightning', flavor: 'Forwarded to everyone on the thread.', evolvedName: 'Storm Front', evolvedFlavor: 'Ignores all firewalls and armour.' },
    { id: 'ice_shard', name: 'Ice Shard', flavor: 'A frosty reception.', evolvedName: 'Glacier', evolvedFlavor: 'Freezes the whole party once per fight.' },
    { id: 'poison_cloud', name: 'Poison Cloud', flavor: 'Someone microwaved fish.', evolvedName: 'Toxic Workplace', evolvedFlavor: 'Poison stacks. HR is aware.' },
    { id: 'meteor', name: 'Meteor', flavor: 'Rare, expensive, devastating.', evolvedName: 'Extinction Event', evolvedFlavor: 'Also stuns the survivors.' },
    { id: 'paper_cut', name: 'Paper Cut', flavor: 'Death by a thousand memos.', evolvedName: 'Thousand Cuts', evolvedFlavor: 'More paper, more bleeding.' },
    { id: 'arcane_memo', name: 'Arcane Memo', flavor: 'Mandatory reading that ignores resistance.', evolvedName: 'Mandatory Reading', evolvedFlavor: 'Also lowers hero attack.' },
  ],
  board: {
    tiles: [
      { id: 'start', name: 'Ticket Booth', description: 'Each lap pays you admission. Heroes get a little stronger.' },
      { id: 'minion_room', name: 'Minion Room', description: 'Your stationed monsters fight here.' },
      { id: 'trap', name: 'Trap', description: 'Fires at whoever lands here.' },
      { id: 'vault', name: 'Treasure Vault', description: 'Heroes stuff raid loot into their sack.' },
      { id: 'campfire', name: 'Campfire', description: 'Heroes heal and revive a fallen friend.' },
      { id: 'shrine', name: 'Shrine', description: 'Heroes gain a blessing for the raid.' },
      { id: 'build', name: 'Build Site', description: 'You build or upgrade something.' },
      { id: 'card_shrine', name: 'Card Shrine', description: 'Your monsters learn a new trick.' },
      { id: 'memo', name: 'Memo', description: 'A corporate event with a choice.' },
      { id: 'corridor', name: 'Corridor', description: 'Nothing here. Yet.' },
    ],
    traps: [
      { id: 'spikes', name: 'Spike Pit', description: 'Pointy and to the point.' },
      { id: 'fire_jet', name: 'Fire Jet', description: 'Burns over time.' },
      { id: 'ice_floor', name: 'Ice Floor', description: 'May freeze a hero in place.' },
      { id: 'lightning_rod', name: 'Lightning Rod', description: 'Shocked heroes take more damage.' },
      { id: 'poison_gas', name: 'Poison Gas', description: 'Poisons the whole party.' },
      { id: 'net', name: 'Net', description: 'The party loses a turn.' },
    ],
    statuses: [
      { id: 'burn', name: 'Burn', description: 'Takes fire damage each turn.' },
      { id: 'freeze', name: 'Freeze', description: 'Skips the next action.' },
      { id: 'shock', name: 'Shock', description: 'Takes extra damage.' },
      { id: 'poison', name: 'Poison', description: 'Takes poison damage each turn.' },
      { id: 'bleed', name: 'Bleed', description: 'Takes damage; crits make it worse.' },
    ],
    bosses: { mini: 'Guard Captain’s Office', mid: 'Vault Antechamber', final: 'The Dungeon Heart' },
  },
  memos: [
    { id: 'union_break', title: 'Union Break', text: 'The minions demand a coffee break right now.', choices: [{ label: 'Approve it', effect: 'monster_heal', value: 30 }, { label: 'Deny it', effect: 'gold_gain', value: 10 }] },
    { id: 'safety_inspection', title: 'Safety Inspection', text: 'An inspector is measuring your spike pits.', choices: [{ label: 'Bribe them', effect: 'gold_loss', value: 15 }, { label: 'Hide the traps', effect: 'party_buff', value: 10 }] },
    { id: 'lost_and_found', title: 'Lost & Found', text: 'Someone left a glowing card in the break room.', choices: [{ label: 'Keep it', effect: 'card_draw', value: 1 }, { label: 'Sell it', effect: 'gold_gain', value: 20 }] },
    { id: 'pizza_party', title: 'Pizza Party', text: 'The heroes smell pizza. So do your monsters.', choices: [{ label: 'Share with heroes', effect: 'party_heal', value: 15 }, { label: 'Monsters only', effect: 'monster_heal', value: 20 }] },
    { id: 'trap_rnd', title: 'R&D Budget', text: 'Engineering wants to tinker with a trap.', choices: [{ label: 'Fund it', effect: 'trap_upgrade', value: 1 }, { label: 'Pocket it', effect: 'gold_gain', value: 15 }] },
    { id: 'ghost_audit', title: 'Ghost Audit', text: 'A ghost offers to haunt the heroes for a fee.', choices: [{ label: 'Hire the ghost', effect: 'party_damage', value: 12 }, { label: 'Collect souls', effect: 'soul_gain', value: 5 }] },
  ],
  heroEvents: {
    campfire: ['The party roasts marshmallows and their wounds close.', 'Someone tells a ghost story. It is about you.', 'They share snacks and feel much better.'],
    shrines: [
      { id: 'attack', name: 'Shrine of Fury', line: 'The heroes feel suddenly stabby.' },
      { id: 'defence', name: 'Shrine of Paperwork', line: 'The heroes are now very well documented.' },
      { id: 'speed', name: 'Shrine of Haste', line: 'The heroes walk with purpose.' },
      { id: 'luck', name: 'Shrine of Fortune', line: 'The heroes find a lucky penny.' },
    ],
    vault: ['“Ooh, shiny!”', '“Into the sack it goes.”', '“Finders keepers!”'],
    lap: ['“Didn’t we just pass this?”', '“Another ticket? Seriously?”', '“We are definitely going in circles.”'],
  },
};

const PERSONALITY_IDS = () => new Set(CONTENT.adventurers.personalities.map(p => p.id));

/** Validate a ChatGPT v0.5 delivery. Returns readable problems; empty means safe to use. */
export function validateContent05(name: string, data: unknown): string[] {
  const errors: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) errors.push(`${name}: ${message}`); };
  const str = (v: unknown, max: number, label: string) => need(typeof v === 'string' && v.length > 0 && v.length <= max * 1.5, `${label} must be a string up to ~${max} chars`);
  const strs = (v: unknown, min: number, label: string) => need(Array.isArray(v) && v.length >= min && v.every(x => typeof x === 'string' && x.length > 0), `${label} needs at least ${min} strings`);
  const ids = (list: unknown, expected: readonly string[], label: string) => {
    need(Array.isArray(list), `${label} must be an array`);
    if (!Array.isArray(list)) return;
    for (const id of expected) need(list.filter(x => (x as { id?: string })?.id === id).length === 1, `${label} must contain "${id}" exactly once`);
  };
  try {
    if (name === 'dungeons') {
      const d = data as Content05['dungeons'];
      ids(d?.themes, THEME_IDS, 'themes');
      for (const t of d?.themes ?? []) for (const k of ['name', 'description', 'lordName', 'managerName', 'managerTitle', 'managerLine'] as const) str(t[k], k === 'description' ? 110 : k === 'managerLine' ? 90 : 28, `${t.id}.${k}`);
    }
    if (name === 'parties') {
      const p = data as PartiesText;
      need(Array.isArray(p?.story), 'story must be an array');
      const known = PERSONALITY_IDS();
      for (const dungeon of [1, 2, 3]) for (const slot of ['first', 'champion'] as const) {
        need((p?.story ?? []).filter(s => s.dungeon === dungeon && s.slot === slot).length === 1, `dungeon ${dungeon} needs exactly one ${slot} story party`);
      }
      for (const s of p?.story ?? []) {
        for (const k of ['name', 'goal', 'intro', 'midLine', 'heroesWin', 'heroesLose'] as const) str(s[k], k === 'name' ? 32 : 120, `story "${s.name}".${k}`);
        need(Array.isArray(s.members) && s.members.length >= 1 && s.members.length <= 4, `story "${s.name}" needs 1-4 members`);
        for (const mem of s.members ?? []) {
          need((CLASS_IDS as readonly string[]).includes(mem.classId), `story "${s.name}" member ${mem.name} has unknown classId`);
          need(known.has(mem.personalityId), `story "${s.name}" member ${mem.name} has unknown personalityId`);
          str(mem.name, 28, `member name`);
        }
      }
      need(Array.isArray(p?.who) && p.who.length >= 3 && p.who.every(w => typeof w.text === 'string' && Array.isArray(w.classes) && w.classes.length >= 1 && w.classes.length <= 4 && w.classes.every(c => (CLASS_IDS as readonly string[]).includes(c))), 'who needs templates with 1-4 valid classes');
      strs(p?.why, 3, 'why');
    }
    if (name === 'skills') { ids(data, SKILL_IDS, 'skills'); for (const s of (data as SkillText[]) ?? []) for (const k of ['name', 'flavor', 'evolvedName', 'evolvedFlavor'] as const) str(s[k], k.endsWith('lavor') ? 80 : 24, `${s.id}.${k}`); }
    if (name === 'board') {
      const b = data as BoardText;
      ids(b?.tiles, TILE_IDS, 'tiles'); ids(b?.traps, TRAP_IDS, 'traps'); ids(b?.statuses, STATUS_IDS, 'statuses');
      for (const k of ['mini', 'mid', 'final'] as const) str(b?.bosses?.[k], 24, `bosses.${k}`);
    }
    if (name === 'memos') {
      const list = data as MemoText[];
      need(Array.isArray(list) && list.length >= 3 && new Set(list.map(x => x.id)).size === list.length, 'memos needs at least 3 with unique ids');
      for (const memo of Array.isArray(list) ? list : []) {
        str(memo.title, 28, `${memo.id}.title`); str(memo.text, 140, `${memo.id}.text`);
        need(Array.isArray(memo.choices) && memo.choices.length === 2, `${memo.id} needs exactly 2 choices`);
        for (const c of memo.choices ?? []) {
          need((MEMO_EFFECTS as readonly string[]).includes(c.effect), `${memo.id} has unknown effect ${c.effect}`);
          need(Number.isInteger(c.value) && c.value >= 1 && c.value <= 50, `${memo.id} choice value must be 1-50`);
          str(c.label, 24, `${memo.id} choice label`);
        }
      }
    }
    if (name === 'heroEvents') {
      const h = data as HeroEventsText;
      strs(h?.campfire, 3, 'campfire'); strs(h?.vault, 3, 'vault'); strs(h?.lap, 3, 'lap');
      ids(h?.shrines, ['attack', 'defence', 'speed', 'luck'], 'shrines');
    }
  } catch (error) { errors.push(`${name}: unreadable (${(error as Error).message})`); }
  return errors;
}

const files = import.meta.glob(['../content/*.json', '!../content/lootPools.json' /* heroes.ts imports it as JSON (K1 bundle pass) */], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
function load(): Content05 {
  const source: Content05['source'] = {};
  const pick = <K extends keyof Omit<Content05, 'source'>>(key: K): Omit<Content05, 'source'>[K] => {
    const data = parseContentFile(files[`../content/${key}.json`]);
    if (data !== undefined) {
      const problems = validateContent05(key, data);
      if (!problems.length) { source[key] = 'chatgpt'; return data as Omit<Content05, 'source'>[K]; }
      if (import.meta.env?.DEV) console.warn(`[v0.5 content] ${key}.json rejected, using placeholders:`, problems);
    }
    source[key] = 'placeholder';
    return PLACEHOLDER05[key];
  };
  return { dungeons: pick('dungeons'), parties: pick('parties'), skills: pick('skills'), board: pick('board'), memos: pick('memos'), heroEvents: pick('heroEvents'), source };
}
export const CONTENT05 = load();
export const themeText = (id: ThemeId) => CONTENT05.dungeons.themes.find(t => t.id === id) ?? PLACEHOLDER05.dungeons.themes.find(t => t.id === id)!;
export const skillText = (id: SkillId) => CONTENT05.skills.find(s => s.id === id) ?? PLACEHOLDER05.skills.find(s => s.id === id)!;
export const tileText = (id: TileId) => CONTENT05.board.tiles.find(t => t.id === id) ?? PLACEHOLDER05.board.tiles.find(t => t.id === id)
  ?? divisionTileText(id as DivisionTileId) // v0.7b divisions: division tiles have their own text
  ?? FRANCHISE_TILE_TEXT[id as FranchiseTileId]; // v0.8 franchise: special rooms too
export const trapText = (id: TrapId) => CONTENT05.board.traps.find(t => t.id === id) ?? PLACEHOLDER05.board.traps.find(t => t.id === id)!;
