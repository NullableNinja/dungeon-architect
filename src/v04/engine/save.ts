import { repairActiveStreak } from './activeStreak'; // v1.0 W2 R-074
import { useSaveEcon } from './econV2'; // E1b: economy v2 for new companies only
import { migrateBoardShapes, repairBoardNote } from './reshape'; // v0.12
import type { CompanyState } from './company';
import { migrateBranches } from './branches'; // Package C rules batch 1
import { CONTENT } from './content';
import { CONTENT05 } from './content05';
import { autoStation, capacity, fitTemps, newDungeon, type DungeonState, type Post } from './dungeon';
import { drawOffer, isSkillOffer, offerSkill } from './raid';
import { RED_TAPE, applyEventTrayFold, repairWalletRedTape } from './redTape'; // v0.9 WP-02; v1.0 E9 wallet Red Tape and the event tray fold
import { applyCurrencyMerge } from './currency'; // v1.0 E9 currency merge (switch in features.ts)
import { repairStances } from './stances'; // v0.10 battle controls
import { isStanceId } from './battleControls'; // v0.10 R-039
import { BOSS_GATES, SKILL_IDS, SUBS, type MonsterInstance } from './types';
import { rollIdentity } from './names';
import { tavernOffers, tavernRarities } from './actions';
import { careerPath } from './careers';
import { autoCareers, repairCareerChanges, repairCareerNotice } from './careerAuto'; // v1.0 automatic careers
import { repairRivalLadder } from './rivalLadderGold'; // the rival ladder (the leaf module: no Site Visit code in the entry)
import { monsterRarity } from './recruit';
import { repairChairs, repairDirectors } from './directors';
import { repairAudit } from './audit';
import { repairAlbum, repairAlbumClaimed } from './album';
import { repairDaily } from './daily';
import { repairStats } from './lifetime';
import { repairTalents } from './talents';
import { repairDivisions } from './divisions'; // v0.7b divisions
import { repairMilestones } from './milestones'; // v0.8 X-07
import { EXIT_INTERVIEW } from './data07'; // v0.8 recruiting D2
import { MONSTER_LOOKS, pickMonsterLook } from './monsterLooks';
import { sanitizeCompany, sanitizeWorld } from './saveGuard';
import { repairFranchise } from './franchise'; // v0.8 franchise
import { repairNemesis, repairRaidNemesis } from './nemesis'; // v1.0 docs/50
import { isDirectiveId, repairBoardMeeting } from './boardMeeting'; // v1.0 R-061
import { repairIntro } from './intro/state';
import { repairActs } from './acts/state'; // C3 docs/90
import { quietVeterans } from './intro/progress'; // v1.0 E6: established companies never see the orientation offer (intro on only) // v1.0 E6 docs/74
import { repairBuildings } from './buildingsCore'; // H1 h1-035 docs/92 (h1-040: the entry's part)
import { grandfatherBuildings } from './unlocks'; // H1 h1-039
import { repairSiteVisit, repairSiteVisits } from './siteVisitSave'; // v1 docs/54 (v2: the light repair; the mode itself is a lazy chunk)
import { repairPackageA } from './outcomeHooks'; // Package A seam
import { withBestiary } from './bestiary/bestiary'; // v1 E4: the Bestiary slice (absent stays absent with the switch off)
import { repairEndless } from './endless/repair'; // v1 E2
import { repairLiveEvents } from './liveEvents/state'; // v1.0 E3 live events

export const V04_SAVE_KEY = 'dungeon-architect:v04:company';
const FORMAT = 'dungeon-architect-v04';
/**
 * The save epoch (Tommy, 2026-12-27: everyone starts fresh for v1). Every save written carries it in the envelope. A save
 * with no epoch or a lower one is not loaded: the stored copy moves to PRE_EPOCH_KEY (recoverable by hand) and the game
 * starts a fresh company; a save code or backup from before it is refused with PRE_EPOCH_SAVE. Settings are other keys
 * and are never touched. Raise it only by the owner's order.
 */
export const SAVE_EPOCH = 2;
export const PRE_EPOCH_KEY = `${V04_SAVE_KEY}:pre-epoch-${SAVE_EPOCH}`;
export const PRE_EPOCH_SAVE = 'This save is from before the v1 fresh start, so it can’t be loaded. Start a new company.';
/** The envelope's epoch (0 when absent). */
export const epochOf = (envelope: unknown): number => {
  const e = (envelope as { epoch?: unknown } | null)?.epoch;
  const n = typeof e === 'string' && e.trim() !== '' ? Number(e) : e;
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
};

/**
 * v0.9.2 R-001: `rev` is the save's write counter, kept in the envelope (outside CompanyState) so a tab can tell that
 * another tab wrote since it last read. Optional: saves without it read as revision 0.
 */
export function encodeSave(company: CompanyState, rev?: number): string {
  return JSON.stringify(rev === undefined ? { format: FORMAT, version: 2, epoch: SAVE_EPOCH, company } : { format: FORMAT, version: 2, rev, epoch: SAVE_EPOCH, company });
}

/** REX22-02: decodeSave's message for a save written by a newer build (the app shows its own banner for it). */
export const NEWER_SAVE = 'This save comes from a newer version of the game.';

const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;

/** Parse and sanity-check a save; v0.4 (version 1) saves are migrated. Throws on anything unreadable; the caller keeps the raw text. */
export function decodeSave(text: string): CompanyState {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error('Save is not valid JSON.'); }
  const raw = parsed as { format?: string; version?: unknown; company?: Record<string, unknown> };
  // REX22-02: a version written as text reads as its number (as save codes do, V1-10); a higher one than this build
  // knows is a newer game's save, told apart from a foreign format so the player updates instead of clearing it.
  const version = typeof raw?.version === 'string' && raw.version.trim() !== '' ? Number(raw.version) : raw?.version;
  if (raw?.format === FORMAT && raw.company && typeof version === 'number' && version > 2) {
    throw new Error(NEWER_SAVE);
  }
  const envelope = { ...raw, version } as { format?: string; version?: number; company?: Record<string, unknown> };
  if (envelope?.format !== FORMAT || !envelope.company || (envelope.version !== 1 && envelope.version !== 2)) throw new Error('Not a Dungeon Architect save.');
  if (epochOf(raw) < SAVE_EPOCH) throw new Error(PRE_EPOCH_SAVE); // the v1 fresh start
  const c = envelope.company as unknown as CompanyState & { lineup?: string[] };
  // v0.9.2 R-004 (REX-09): a null, negative or non-finite gold, souls or rank is repaired by sanitizeCompany (to 0, 0
  // and rank 1 at worst) instead of refusing the whole save; only a missing company or crew is refused.
  if (typeof c !== 'object' || typeof c.seed !== 'string'
      || !Array.isArray(c.monsters) || !Array.isArray(c.inventory) || !c.attributes || !c.soulLevels) {
    throw new Error('Save is missing company data.');
  }
  if (envelope.version === 1) return useSaveEcon(migrateV1(sanitizeCompany(c) as unknown as V1Company)); // E1b: a v0.4 save is today's economy
  if (!Array.isArray(c.dungeons) || !c.dungeons.length || !c.counters) throw new Error('Save is missing dungeon data.');
  return useSaveEcon(repair(c)); // E1b: the loaded save's economy (econ: 2, or today's) is the one in force
}

interface V1Company { seed: string; gold: number; souls: number; rank: number; attributes: CompanyState['attributes']; soulLevels: CompanyState['soulLevels'];
  monsters: MonsterInstance[]; lineup?: string[]; inventory: CompanyState['inventory']; tavern?: CompanyState['tavern']; nextUid?: number;
  counters?: { shifts?: number; kills?: number; promotions?: number } }

/** v0.4 → v0.5: keep the whole company; floors and shifts are gone; the old crew guards the Dungeon Heart. */
export function migrateV1(old: V1Company): CompanyState {
  const first = newDungeon(old.seed, 1);
  const lineup = (old.lineup ?? []).filter(uid => old.monsters.some(m => m.uid === uid));
  let c: CompanyState = {
    version: 2, seed: old.seed, gold: old.gold, souls: old.souls, rank: old.rank, attributes: old.attributes, soulLevels: old.soulLevels,
    monsters: old.monsters, inventory: old.inventory,
    tavern: old.tavern ?? { candidates: ['goblin_grunt', 'slime_intern', 'skeleton_clerk'], refresh: 0 },
    nextUid: old.nextUid ?? old.monsters.length + old.inventory.length + 1,
    counters: { raids: old.counters?.shifts ?? 0, raidsWon: 0, raidsLost: 0, kills: old.counters?.kills ?? 0, promotions: old.counters?.promotions ?? 0, laps: 0 },
    dungeons: [first], raid: null, lastOutcome: null, prefs: { autoEquip: true },
    bones: 0, gems: 0, gemDust: 0, chestPity: 0, chestsOpened: 0, seen: [], contractPity: 0, mythicPity: 0, shares: 0, buyouts: 0,
    album: {}, albumClaimed: [], daily: null, talents: repairTalents(null), stats: repairStats(null),
  };
  for (const uid of [...lineup, ...old.monsters.map(m => m.uid).filter(uid => !lineup.includes(uid))]) c = autoStation(c, uid);
  return repair(c);
}

/**
 * v0.7 art plumbing (doc 29 §14 item 3): a monster hired before its type had art keeps the bare type id as its look
 * (pickMonsterLook's fallback). Once the library has looks for that type, it gets a real one at load, picked
 * deterministically from the company seed and uid (the same key rollIdentity uses), so every reload agrees. Chosen
 * at load rather than at render so the save, the battle units and every screen show the same look.
 */
export function repairLook(seed: string, m: Pick<MonsterInstance, 'type' | 'uid' | 'look'>): string | undefined {
  if (m.look !== m.type || !(MONSTER_LOOKS[m.type]?.length)) return m.look;
  return pickMonsterLook(m.type, `${seed}:${m.uid}`);
}

/** Make a loaded save safe to play: drop references to missing monsters/items/content, never throw. */
export function repair(loaded: CompanyState): CompanyState {
  // Mechanics audit A-01: every field the engine reads is well-formed before the reference repairs below.
  const c = sanitizeWorld(loaded);
  const owned = new Set(c.monsters.map(m => m.uid));
  const items = new Set(c.inventory.map(i => i.uid));
  const seen = new Set<string>();
  // v0.7: talents first, because Strategy Board HR nodes add station slots.
  const talents = repairTalents(c.talents);
  const slotsFor = { rank: c.rank, talents };
  const keep = (uids: unknown) => (Array.isArray(uids) ? uids : []).filter((uid): uid is string => typeof uid === 'string' && owned.has(uid) && !seen.has(uid) && (seen.add(uid), true));
  const dungeons: DungeonState[] = c.dungeons.map(repairFranchise).map(d => { // v0.8 franchise: tiles and layout record first
    const fixed: DungeonState = { ...d, bosses: { mini: [], mid: [], final: [] }, rooms: {} };
    // v0.7 review I-1: desks shrank with the economy package. Monsters that no longer fit their post move to a free desk
    // in the same dungeon (Heart first, then mid, mini, minion rooms) instead of silently dropping to the break room.
    const overflow: string[] = [];
    for (const gate of BOSS_GATES) { const all = keep(d.bosses?.[gate]); const cap = capacity(fixed, { kind: 'boss', gate }, slotsFor); fixed.bosses[gate] = all.slice(0, cap); overflow.push(...all.slice(cap)); }
    d.tiles.forEach((t, i) => {
      if (t.kind !== 'minion_room') return;
      const post: Post = { kind: 'room', tile: i };
      const all = keep(d.rooms?.[String(i)]); const cap = capacity(fixed, post, slotsFor);
      fixed.rooms[String(i)] = all.slice(0, cap); overflow.push(...all.slice(cap));
    });
    for (const uid of overflow) {
      const gate = (['final', 'mid', 'mini'] as const).find(g => fixed.bosses[g].length < capacity(fixed, { kind: 'boss', gate: g }, slotsFor));
      if (gate) { fixed.bosses[gate] = [...fixed.bosses[gate], uid]; continue; }
      const room = Object.keys(fixed.rooms).find(k => fixed.rooms[k]!.length < capacity(fixed, { kind: 'room', tile: Number(k) }, slotsFor));
      if (room) fixed.rooms[room] = [...fixed.rooms[room]!, uid];
    }
    if (!finite(fixed.lastClaim)) fixed.lastClaim = 0;
    // v0.9.2 R-003 (REX-10): a fraction of one item, like gemDust. A huge value used to make the next Collect grant
    // (and loop over) that many items, hanging the tab.
    if (fixed.itemDust !== undefined) fixed.itemDust = finite(fixed.itemDust) ? Math.min(0.999999, fixed.itemDust) : 0;
    if (fixed.staffAtClaim !== undefined && !(finite(fixed.staffAtClaim) && fixed.staffAtClaim >= 0)) delete fixed.staffAtClaim;
    if (fixed.claims !== undefined && !(finite(fixed.claims) && fixed.claims >= 0)) fixed.claims = 0;
    if (fixed.clockDebtMs !== undefined && !(finite(fixed.clockDebtMs) && fixed.clockDebtMs > 0)) delete fixed.clockDebtMs; // v0.8 X-08
    if (fixed.clockForfeitMs !== undefined && !(finite(fixed.clockForfeitMs) && fixed.clockForfeitMs > 0)) delete fixed.clockForfeitMs; // v0.8 review M-1
    // Temp Agency: whole, non-negative temp counts only (tempsAt also caps them at the free desks).
    if (fixed.temps !== undefined) {
      const temps = Object.fromEntries(Object.entries(typeof fixed.temps === 'object' && fixed.temps ? fixed.temps : {}).filter(([, k]) => finite(k) && (k as number) >= 1).map(([key, k]) => [key, Math.floor(k as number)]));
      if (Object.keys(temps).length) fixed.temps = temps; else delete fixed.temps;
    }
    // Rex fuzz F1: no post keeps more temps than the desks its monsters leave free (overflow above included).
    const fitted = fitTemps(fixed, slotsFor);
    if (fitted !== fixed) { if (fitted.temps) fixed.temps = fitted.temps; else delete fixed.temps; }
    // v0.10 battle controls: known stances on real post keys only (absent = every post Balanced); a stance on a slot that
    // is not a minion room any more is dropped (20261225-claude-remodel-drag-001).
    if (fixed.stances !== undefined) { const stances = repairStances(fixed.stances, fixed); if (stances) fixed.stances = stances; else delete fixed.stances; }
    // v0.10.3 milestone crate: a whole, positive count (absent = 0).
    if (fixed.crateRaids !== undefined) { if (finite(fixed.crateRaids) && fixed.crateRaids >= 1) fixed.crateRaids = Math.floor(fixed.crateRaids); else delete fixed.crateRaids; }
    return fixed;
  });
  // Older saves: every employee gets a persistent identity once, keyed by company seed and uid (stable across reloads).
  const monsters = c.monsters.map(m => ({ ...(m.name && m.look && m.personality !== undefined ? {} : rollIdentity(m.type, `${c.seed}:${m.uid}`)), ...m, gear: Object.fromEntries(Object.entries(m.gear ?? {}).filter(([, uid]) => uid && items.has(uid))) }))
    // v0.7 careers: a path must be one of the type's three; renewal stars are whole and non-negative.
    .map(({ career, renewals, careerChanges, ...m }) => { const changes = repairCareerChanges(careerChanges); return ({ ...m, rarity: monsterRarity(m), ...(careerPath(m.type, career) ? { career } : {}), ...(finite(renewals) && Number.isInteger(renewals) && renewals! > 0 ? { renewals } : {}), ...(changes !== undefined ? { careerChanges: changes } : {}) }); }) // v1.0: career changes made (the first is free)
    .map(m => { const look = repairLook(c.seed, m); return look === m.look ? m : { ...m, look }; });
  let raid = c.raid;
  if (raid && !dungeons.some(d => d.n === raid!.dungeon)) raid = null;
  if (raid) {
    if (raid.stage === 'battle' && !raid.battle) raid = { ...raid, stage: 'roll' };
    const validOffer = (id: string) => (isSkillOffer(id) ? SKILL_IDS.includes(offerSkill(id)) : CONTENT.cards.some(card => card.id === id));
    if (raid.stage === 'pick' && (!raid.offer?.length || !raid.offer.every(validOffer))) raid = { ...raid, offer: drawOffer(raid) };
    if (raid.stage === 'memo' && !CONTENT05.memos.some(m => m.id === raid!.memo)) raid = { ...raid, memo: CONTENT05.memos[0]!.id };
    if (raid.stage === 'build' && !raid.build?.length) raid = { ...raid, stage: 'roll', build: null };
    if (raid.stage === 'fork' && !raid.fork?.options?.length) raid = { ...raid, stage: 'roll', fork: null };
    // v0.9 WP-02: Red Tape tokens are a whole number 0–3; anything else means the raid has none (optional field).
    if (raid.redTape !== undefined) {
      const { redTape, ...rest } = raid;
      raid = typeof redTape === 'number' && Number.isFinite(redTape) ? { ...rest, redTape: Math.max(0, Math.min(RED_TAPE.max, Math.floor(redTape))) } : rest;
    }
    // v0.10 battle controls: flags are `true` or absent; a complaint names a hero of this party, during a battle only.
    { const { incidents, stanceLocked, tapeStun, autoStance, ...rest } = raid;
      raid = { ...rest, ...(incidents === true ? { incidents } : {}), ...(stanceLocked === true && rest.stage === 'battle' ? { stanceLocked } : {}),
        ...(typeof tapeStun === 'string' && rest.stage === 'battle' && rest.heroes.some(h => h.id === tapeStun) ? { tapeStun } : {}),
        ...(isStanceId(autoStance) && rest.stage === 'battle' ? { autoStance } : {}) }; } // v0.10 R-039
    // v1.0 docs/50 and R-061: a Nemesis record and a directive id are kept only when well formed (absent = none).
    { const { nemesis, directive, ...rest } = raid; const nem = repairRaidNemesis(nemesis);
      raid = { ...rest, ...(nem ? { nemesis: nem } : {}), ...(isDirectiveId(directive) ? { directive } : {}) }; }
  }
  const tavern = { ...c.tavern, offers: tavernOffers(c), rarities: tavernRarities(c) };
  const count = (n: unknown) => (finite(n) ? (n as number) : 0);
  // v0.6 Forge: drop malformed affixes and reforge counters rather than the item.
  const inventory = c.inventory.map(i => {
    const { affix, reforges, mastery, auditDepth, ...rest } = i;
    const okAffix = affix && (SUBS as readonly string[]).includes(affix.stat) && finite(affix.value);
    // v0.7 Item Audits: whole, non-negative mastery and audit depth (absent = 0).
    const audit = { ...(finite(mastery) && Math.floor(mastery!) > 0 ? { mastery: Math.floor(mastery!) } : {}), ...(finite(auditDepth) && Math.floor(auditDepth!) > 0 ? { auditDepth: Math.floor(auditDepth!) } : {}) };
    return { ...rest, ...(okAffix ? { affix: { stat: affix.stat, value: affix.value } } : {}), ...(finite(reforges) && Number.isInteger(reforges) ? { reforges } : {}), ...audit };
  });
  // v0.7 Directors: valid unique Directors; each chair names a joined Director, and a Director sits in one chair.
  const directors = repairDirectors(c.directors);
  const chaired = repairChairs(dungeons, directors);
  const fixed = { ...c, monsters, inventory };
  const { milestones: rawMilestones, exitVouchers: rawVouchers, lossStreak: rawStreak, lastActive: rawActive, activeStreak: rawActiveStreak, nemesis: rawNemesis, boardMeeting: rawBoard, siteVisit: rawVisit, siteVisits: rawVisits, intro: rawIntro, acts: rawActs, liveEvents: rawEvents, redTape: rawWalletTape, careerNotice: rawCareerNotice, rivalLadder: rawLadder, buildings: rawBuildings, ...rest } = c; // v0.8 X-07: repaired below (absent stays absent)
  const nemesis = repairNemesis(rawNemesis), boardMeeting = repairBoardMeeting(rawBoard); // v1.0 docs/50, R-061
  const siteVisit = repairSiteVisit(rawVisit), siteVisits = repairSiteVisits(rawVisits); // v1 docs/54
  const acts = repairActs(rawActs); // C3: absent stays absent (migrated on first sync, acts on)
  const intro = repairIntro(rawIntro); // v1.0 E6 docs/74: absent stays absent (an old save never sees the walkthrough)
  const liveEvents = repairLiveEvents(rawEvents); // v1.0 E3: absent stays absent
  const lastActive = finite(rawActive) && (rawActive as number) >= 0 ? rawActive as number : undefined; // v1.0 readiness #1
  const activeStreak = repairActiveStreak(rawActiveStreak); // v1.0 W2 R-074
  // v0.9.2 R-071: losses in a row (Auto-continue's three-loss pause), a whole number; absent or 0 means none.
  const lossStreak = finite(rawStreak) ? Math.min(1000, Math.floor(rawStreak as number)) : 0;
  const milestones = repairMilestones(rawMilestones);
  const walletTape = repairWalletRedTape(rawWalletTape); // v1.0 E9: absent stays absent
  const careerNotice = repairCareerNotice(rawCareerNotice); // v1.0 automatic careers: the notice not yet shown
  const buildings = repairBuildings(rawBuildings); // H1 h1-035: absent stays absent
  const rivalLadder = repairRivalLadder(rawLadder); // Tommy 2026-12-27: the rival ladder (absent stays absent)
  // v0.8 recruiting D2: Exit Interview vouchers, a whole number 0–3 (absent on older saves stays absent).
  const exitVouchers = rawVouchers === undefined ? undefined : Math.min(EXIT_INTERVIEW.cap, Math.max(0, Math.floor(count(rawVouchers))));
  const out = repairDivisions({ // v0.7b divisions: parked division tracks and division raid fields
    ...rest, dungeons: chaired, monsters, inventory, raid, tavern, directors, audit: repairAudit(fixed, c.audit), auditsRun: Math.floor(count(c.auditsRun)), lastOutcome: c.lastOutcome ?? null, prefs: { autoEquip: c.prefs?.autoEquip ?? true, ...((c.prefs as { showAllFeatures?: unknown } | undefined)?.showAllFeatures === true ? { showAllFeatures: true } : {}) }, // v0.8 rollout: optional
    bones: count(c.bones), gems: Math.floor(count(c.gems)), gemDust: Math.min(0.999999, count(c.gemDust)),
    chestPity: Math.floor(count(c.chestPity)), chestsOpened: Math.floor(count(c.chestsOpened)),
    seen: Array.isArray(c.seen) ? [...new Set(c.seen.filter((x): x is string => typeof x === 'string'))] : [],
    // v0.7 Case Files, Daily Briefing, Strategy Board and lifetime counters (design §10): additive, repaired to defaults.
    album: repairAlbum(c.album), albumClaimed: repairAlbumClaimed(c.albumClaimed), daily: repairDaily(c.daily), talents,
    stats: repairStats(c.stats, c.counters?.raidsWon),
    contractPity: Math.floor(count(c.contractPity)), mythicPity: Math.floor(count(c.mythicPity)),
    shares: Math.floor(count(c.shares)), buyouts: Math.floor(count(c.buyouts)),
    ...(milestones ? { milestones } : {}),
    ...(exitVouchers !== undefined ? { exitVouchers } : {}), // v0.8 recruiting D2
    ...(walletTape !== undefined ? { redTape: walletTape } : {}), // v1.0 E9 wallet Red Tape
    ...(careerNotice ? { careerNotice } : {}), // v1.0 automatic careers
    ...(rivalLadder ? { rivalLadder } : {}), // the rival ladder
    ...(buildings ? { buildings } : {}), // H1 h1-035 docs/92
    ...(lossStreak > 0 ? { lossStreak } : {}), // v0.9.2 R-071
    ...(lastActive !== undefined ? { lastActive } : {}), // v1.0 readiness #1
    ...(activeStreak ? { activeStreak } : {}), // v1.0 W2 R-074
    ...(nemesis ? { nemesis } : {}), ...(boardMeeting ? { boardMeeting } : {}), // v1.0 docs/50, R-061
    ...(siteVisit ? { siteVisit } : {}), ...(siteVisits ? { siteVisits } : {}), // v1 docs/54
    ...(intro ? { intro } : {}), // v1.0 E6
    ...(acts ? { acts } : {}), // C3
    ...(liveEvents ? { liveEvents } : {}), // v1.0 E3 live events
  });
  // v0.8 franchise: parked division tracks get the same floor-plan repair.
  const floors = out.divisions ? { ...out, divisions: Object.fromEntries(Object.entries(out.divisions).map(([id, list]) => [id, list?.map(repairFranchise)])) } : out;
  // v0.12 board redesign (docs/53 §7.1): the update note is kept only when well formed; dungeons from before v0.12 are reshaped.
  const note = repairBoardNote(floors.boardNote);
  const noted = note ? { ...floors, boardNote: note } : (({ boardNote: _n, ...r }) => r)(floors) as CompanyState;
  // v1.0 E9: with `FEATURES.currencyMerge` on, bones fold into gold and gem dust into gems (identity while off).
  // v1.0 E9: with currencyMerge and liveEvents both on, the event Red Tape tray folds into the wallet (identity otherwise).
  // v1.0 (Tommy, 2026-12-26): a monster at Lv 10+ with no career gets its automatic path (careerAuto.ts), once.
  return grandfatherBuildings(autoCareers(quietVeterans(repairEndless(withBestiary(applyEventTrayFold(applyCurrencyMerge(repairPackageA(migrateBranches(migrateBoardShapes(noted)))))))))); // H1 h1-039: a save without the buildings slice keeps every department it opened // Package C rules batch 1: supervisor levels → branch levels, once; Package A: stars, Special Projects and Petty Cash fields (outcomeHooks.ts)
}

/** Whether stored text is one of this game's saves from before SAVE_EPOCH (unreadable text is not: it keeps the error path). */
export function isPreEpochSave(text: string | null): boolean {
  if (!text) return false;
  try { const raw = JSON.parse(text) as { format?: unknown; company?: unknown }; return raw?.format === FORMAT && !!raw.company && epochOf(raw) < SAVE_EPOCH; } catch { return false; }
}
/**
 * The v1 fresh start: a stored save from before SAVE_EPOCH is copied to PRE_EPOCH_KEY (the first copy is kept) and
 * removed, so the game opens on a fresh company. Idempotent; settings keys are untouched. True when it moved one.
 */
export function retirePreEpochSave(storage: Partial<Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>>): boolean {
  try {
    const text = storage.getItem?.(V04_SAVE_KEY) ?? null;
    if (!isPreEpochSave(text) || !storage.setItem || !storage.removeItem) return false;
    if ((storage.getItem?.(PRE_EPOCH_KEY) ?? null) === null) storage.setItem(PRE_EPOCH_KEY, text!);
    storage.removeItem(V04_SAVE_KEY);
    return true;
  } catch { return false; }
}

export function loadSave(storage: Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem' | 'removeItem'>>): { status: 'empty' } | { status: 'ok'; company: CompanyState } | { status: 'error'; message: string } {
  let text: string | null;
  retirePreEpochSave(storage); // Tommy 2026-12-27: saves from before the v1 epoch start fresh (kept in PRE_EPOCH_KEY)
  try { text = storage.getItem(V04_SAVE_KEY); } catch (e) { return { status: 'error', message: (e as Error).message }; }
  if (isPreEpochSave(text)) return { status: 'empty' }; // read-only storage: the old save stays put but is not loaded
  if (text === null) return { status: 'empty' };
  try { return { status: 'ok', company: decodeSave(text) }; } catch (e) { return { status: 'error', message: (e as Error).message }; }
}
export function writeSave(storage: Pick<Storage, 'setItem'>, company: CompanyState): void {
  storage.setItem(V04_SAVE_KEY, encodeSave(company));
}
