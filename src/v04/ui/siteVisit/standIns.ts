// Competitor Analysis v2 (docs/58 §15): every art stand-in the mode draws until the ChatGPT art lands (queue item 18,
// batches CA-1 to CA-5), in one table so each swap is one line. Everything here is the game's own existing art or a CSS
// shape; nothing new was generated. When a CA batch lands, point its row at the new file and keep the stand-in as the
// fallback (docs/58 §16 P11). The CEOs' battle stand-ins are content (`ceo.art` in src/v04/content/siteVisit/siteVisitRivals.json).
import type { StageKind } from '../../engine/artLibrary';
import type { SkillId } from '../../engine/types';
import type { UiIconName } from '../art';

/** A doc 58 AV-1 walk panel, processed into stages/<biome>-walk_<n>.webp (stage size), drawn where the stages were. */
const walk = (...n: number[]) => n.map(i => `walk_${i}` as unknown as StageKind);

export const STAND_INS = {
  /** The Competitor Map's backdrop (docs/58 §3.5): the game's own company map. CA: AV-7b pins over it. */
  map: { group: 'backgrounds', id: 'company_map', width: 390, height: 585 },
  /**
   * The walk's rooms per biome (AV-1 walk panels replace these): the biome library's stages that exist today. A biome
   * with no stage yet (doc 57's seven) borrows another (docs/58 §3.1: Pandemonium and Infernal Holdings borrow the
   * Postal floor and the Vault; the rest play their first premises).
   */
  rooms: {
    // CA-1 (PR #69): Undertow's sewer and postal walk panels, any order joins
    basement: ['boss_mini', 'boss_mid'], sewer: walk(1, 2, 3, 4), postal: walk(1, 2, 3, 4),
    crypt: ['boss_mini', 'boss_mid'], vault: ['boss_mini', 'boss_mid'], kitchen: ['battle', 'boss_mini', 'boss_mid'],
    foundry: ['battle', 'boss_mini', 'boss_mid'], tower: ['battle', 'boss_mini', 'boss_mid'],
  } as Record<string, readonly StageKind[]>,
  /**
   * The blank sign plate on each CA-1 walk panel (walk_1..walk_4), as its centre [x, y] in the 960×640 stage's pixels,
   * measured on the processed stages (20261225-claude-fixes-004). The department sign hangs on it.
   */
  plates: {
    sewer: [[487.5, 103.5], [483, 105], [487, 76], [484, 76]],
    postal: [[481, 88], [481.5, 87.5], [481, 83.5], [481, 84.5]],
  } as Record<string, readonly (readonly [number, number])[]>,
  /** Where a biome without art borrows its rooms. */
  borrow: { parking: 'basement', legal: 'crypt', servers: 'foundry', marketing: 'tower', callcentre: 'postal', hr: 'postal', executive: 'vault' } as Record<string, string>,
  /** The CEO's room (day 30): the biome's final boss stage. */
  ceoRoom: 'boss_final' as StageKind,
  /** The secret room behind a Bullseye door (AV-1c, CA-1): the sewer's Maintenance Washroom (stages/sewer-secret.webp). */
  secretRoom: { kit: 'sewer', kind: 'secret' as unknown as StageKind },
  /** Rival logos (AV-7a): a CSS dot in the rival's accent colour (siteVisitRivals.json `accent`) with its initial. */
  logo: 'css-dot',
  /** Dossier and pin portraits (AV-6b busts): the CEO's roster stand-in (`ceo.art`), drawn as a monster sprite. */
  portrait: 'ceo.art',
  /** Dossier stars and the CLEARED stamp: CSS stars and the ui-kit stamp. */
  cleared: { kind: 'stamp', id: 'cleared' },
  locked: { kind: 'ui', id: 'lock' },
  /** The Intel folder (AV-7c cell 0): an inline SVG folder in sky. */
  intel: 'svg-folder',
  /** Keycards (AV-7c cell 1): an inline SVG card; Red Tape uses the ui-kit emblem. */
  keycard: 'svg-keycard', redTape: { kind: 'emblem', id: 'red_tape' }, shred: { kind: 'emblem', id: 'shred' },
  /**
   * Event vignettes (AV-4 replaces these): each event's `art` key (siteVisitEvents.json) to a ui-kit icon. Unlisted keys
   * fall back by kind (`eventKind`).
   */
  events: {
    chest: ['chest', 'rare_closed'], mimic: ['chest', 'legendary_closed'], cabinet: ['ui', 'lock'], lunch: ['stat', 'hp'], cupboard: ['chest', 'supply_closed'], badge: ['stat', 'promotion'],
    envelopes: ['ui', 'gold'], vending: ['ui', 'gold'], cake: ['stat', 'luck'], pod: ['stat', 'hp'], coffee: ['stat', 'speed'], cooler: ['stat', 'luck'], seminar: ['ui', 'handbook'],
    catalogue: ['stat', 'card'], auction: ['ui', 'gold'], giftshop: ['chest', 'supply_closed'], audit: ['stamp', 'past_due'], suggestion: ['stat', 'card'], wellness: ['stat', 'hp'],
    contract: ['stamp', 'confidential'], rivals: ['ui', 'crew'], photocopier: ['stat', 'card'], firedrill: ['ui', 'alert'], trustfall: ['stat', 'grit'], pet: ['stat', 'might'],
    lift: ['ui', 'dungeons'], card: ['stamp', 'filed'], desk: ['ui', 'company'], raffle: ['ui', 'roll'], casual: ['stat', 'dodge'], printer: ['stat', 'card'], intern: ['ui', 'help'],
    assessment: ['stamp', 'certified'], doors: ['ui', 'leave'], ooo: ['stamp', 'void'], spreadsheet: ['stat', 'sorcery'], allhands: ['ui', 'crew'], chair: ['stat', 'defence'],
    shredder: ['emblem', 'shred'], phone: ['ui', 'company'], stapler: ['stamp', 'promoted'], clock: ['ui', 'speed'], defector: ['stamp', 'hired'], mirror: ['stat', 'crit'], party: ['stat', 'luck'],
    servers: ['stat', 'sorcery'], bunker: ['chest', 'supply_open'], washroom: ['stat', 'hp'], archive: ['stamp', 'filed'], warroom: ['stamp', 'confidential'],
  } as Record<string, readonly [string, string]>,
  eventKind: { treasure: ['chest', 'rare_closed'], shrine: ['stat', 'luck'], merchant: ['ui', 'gold'], mystery: ['stat', 'card'], rare: ['stamp', 'favoured'], secret: ['stamp', 'confidential'] } as Record<string, readonly [string, string]>,
  /**
   * Card icons (AV-5, the doc 58 §15 manifest ids `card_<card id>`): until the sheets land, the four new actives borrow
   * a v1 run skill's effect art and each Merger draws its evolved active's art in a teal frame (CSS) with its
   * catalyst's stat icon in the corner.
   */
  cards: {
    card_shredder: { effect: 'paper_cut' }, card_coffee_spill: { effect: 'fireball' }, card_hold_music: { effect: 'chain_lightning' }, card_audit_trail: { effect: 'arcane_memo' },
    card_burnout: { effect: 'fireball', badge: 'speed' }, card_cold_shoulder: { effect: 'ice_shard', badge: 'defence' }, card_static_office: { effect: 'chain_lightning', badge: 'defence' },
    card_toxic_positivity: { effect: 'poison_cloud', badge: 'hp' }, card_paper_trail: { effect: 'paper_cut', badge: 'crit' }, card_star_performer: { effect: 'throwing_stars', badge: 'might' },
    card_policy_update: { effect: 'arcane_memo', badge: 'sorcery' }, card_restructuring: { effect: 'meteor', badge: 'crit' },
  } as Record<string, { effect: SkillId; badge?: UiIconName }>,
  /**
   * CA-1 (PR #69) processed art by doc 58 manifest id -> its runtime file [group, id] (src/v04/art/v05/<group>/<id>.webp).
   * Drawn today: the walk panels (`rooms`), the secret room, the eight Merger icons (`card_<id>`, over `cards`' stand-in)
   * and the day track (`days`). Waiting for their screens: logos, map pins, Intel icons, tree nodes, the report kit, the
   * Undertow CEO and bust, the doors.
   */
  art: Object.fromEntries([
    ...['brimstone', 'undertow', 'ossuary', 'gildmaw', 'slagworks', 'spire', 'pandemonium', 'holdings'].map(r => `logo_${r}`),
    ...['card', 'pushpin', 'padlock_tag', 'red_string_end'].map(p => `map_pin_${p}`),
    ...['folder', 'keycard', 'shred', 'merger_seal'].map(i => `intel_${i}`),
    ...['fo', 'an', 'lo', 'li'].flatMap(b => [1, 2, 3, 4, 5, 6].map(n => `node_${b}_${n}`)),
    ...['enemy', 'treasure', 'shrine', 'merchant', 'mystery', 'elite', 'boss', 'secret'].map(d => `day_${d}`),
    ...['burnout', 'cold_shoulder', 'static_office', 'toxic_positivity', 'paper_trail', 'star_performer', 'policy_update', 'restructuring'].map(c => `card_${c}`),
    'ceo_undertow', 'ceo_undertow_bust', 'report_kit', 'sewer_door', 'postal_door',
  ].map(id => [id, ['competitor', id] as const])) as Record<string, readonly [group: string, id: string]>,
  /**
   * The walk's doorways (AV-1b `<biome>_door`, doorways.ts): a door stands at a stop where the agent goes through one.
   * `days` are the day kinds that open into an event room; the Bullseye's secret door and the CEO's Corner Office door
   * are their own kinds. Each kind lists the manifest ids it tries in order (`{biome}`, `{rival}` filled in) and draws
   * the first one `art` holds; with none (CA-2 to CA-5 still to come) it draws its CSS stand-in arch.
   */
  doors: {
    days: { treasure: 'event', shrine: 'event', merchant: 'event', mystery: 'event', boss: 'ceo' } as Record<string, 'event' | 'ceo'>,
    art: { event: ['{biome}_door'], secret: ['{biome}_door'], ceo: ['{biome}_door'] } as Record<'event' | 'secret' | 'ceo', readonly string[]>,
  },
  /** The day track's icons (AV-7e, CA-1): a day kind -> its manifest id in `art` (mysteries stay "?" until the die lands). */
  days: { enemy: 'day_enemy', treasure: 'day_treasure', shrine: 'day_shrine', rest: 'day_shrine', merchant: 'day_merchant', elite: 'day_elite', ambush: 'day_elite',
    boss: 'day_boss', secret: 'day_secret' } as Record<string, string>,
  /** Field Kit items (docs/58 §5.4): the gear library's icons. */
  kit: { kit_stapler: 'weapon_stationery_01', kit_umbrella: 'weapon_staff_01', kit_jacket: 'armor_coat_01', kit_boots: 'armor_boots_01', kit_hardhat: 'armor_helm_01',
    kit_mug: 'trinket_mug_01', kit_lanyard: 'trinket_lanyard_01', kit_inkwell: 'trinket_inkwell_01', kit_broom: 'weapon_spear_01', kit_bicycle: 'trinket_hourglass_01' } as Record<string, string>,
} as const;
