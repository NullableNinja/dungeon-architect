import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import families from '../art-source/gear-library/families.json';
import gearManifest from '../art-source/gear-library/manifest.json';
import fxManifest from '../art-source/fx-library/manifest.json';
import biomeManifest from '../art-source/biome-library/manifest.json';
import { ART_LIBRARY, artKit, gearArtId, stageFloor, trapLook } from '../src/v04/engine/artLibrary';
import { FX, LOOT_SACK_STATES, VAULT_DOOR_STATES, fxBaseline, fxStates, lootSackStateFor } from '../src/v04/engine/fx';
import { CONTENT } from '../src/v04/engine/content';
import { BOSS_GATES, CHAMPION_IDS, DIVISION_TILE_IDS, THEME_IDS, TILE_IDS, TRAP_IDS } from '../src/v04/engine/types';
import { BRANCHES } from '../src/v04/engine/talents';
import { INVESTOR_IDS, TEXT07_FILES } from '../src/v04/engine/content07';
import { TEXT07_SOURCE } from '../src/v04/engine/text07';
import { HANDBOOK_SOURCE } from '../src/v04/ui/help/handbook';
import { GearIcon, RankBadge, UiIcon, chestArtUrl, gearIconUrl, rankPinUrl, stampArtUrl, uiIconUrl, uiKitUrl, type UiIconName } from '../src/v04/ui/art';
import {
  BoardTileIcon, FxState, FxSprite, HeroFace, InvestorSprite, LootSack, TrapIcon, VaultDoor, auditStageUrl, auditStampUrl, battleStageUrl, boardBackgroundUrl,
  bossRoomUrl, branchIconUrl, championIdOf, championPortraitUrl, companyArtUrl, directorPortraitUrl, directorStripUrl, fxStateUrl, groundShift, investorStripUrl,
  kitTileUrl, legacyBattleTheme, lootSackState, talentIconUrl, trapLevelUrl, trapTriggeredUrl, vaultDoorState,
} from '../src/v04/ui/art05';
import { Stamp } from '../src/v04/ui/paper';
import { ChestArt } from '../src/v04/ui/GearScreen';
import { LootCeremony, doorSequence, sackFor } from '../src/v04/ui/LootCeremony';
import { AUDIT_STAGE_IDS } from '../src/v04/engine/content07';

const KITS = [...THEME_IDS, 'postal', 'kitchen'] as const;

describe('art wire: fx-library batch 2 states are addressable by name, with ground anchors', () => {
  const entries = fxManifest.entries as { id: string; anchor: string; kind: string; frames: { state?: string }[] }[];
  it('every manifest state has its own file, looked up by name', () => {
    for (const id of ['loot_sack_states', 'vault_door_states']) {
      const names = entries.find(e => e.id === id)!.frames.map(f => f.state!);
      expect(fxStates(id), id).toEqual(names);
      for (const state of names) expect(fxStateUrl(id, state), `${id}/${state}`).toMatch(new RegExp(`${id}-${state}`));
    }
    expect(LOOT_SACK_STATES.map(s => !!lootSackState(s))).toEqual([true, true, true, true]);
    expect(VAULT_DOOR_STATES.map(s => !!vaultDoorState(s))).toEqual([true, true, true, true]);
    expect(lootSackState('half')).toContain('loot_sack_states-half');
    expect(vaultDoorState('open_glowing')).toContain('vault_door_states-open_glowing');
    expect(fxStateUrl('loot_sack_states', 'full')).toContain('loot_sack_states-full');
  });
  it('keeps the manifest anchors and a ground baseline per state; the runtime lowers art onto its ground line', () => {
    for (const e of entries.filter(x => x.anchor === 'ground')) {
      expect(FX[e.id]!.anchor, e.id).toBe('ground');
      expect(FX[e.id]!.baseline!, e.id).toBeGreaterThan(0.5);
      expect(FX[e.id]!.baseline!, e.id).toBeLessThanOrEqual(1);
    }
    for (const e of entries.filter(x => x.anchor !== 'ground')) expect(FX[e.id]?.anchor, e.id).toBe(e.anchor);
    expect(FX.thief_dash!.kind).toBe('impact');
    const half = fxBaseline('loot_sack_states', 'half');
    expect(half).toBe(FX.loot_sack_states!.baselines!.half);
    expect(fxBaseline('hit_spark')).toBe(1); // centre-anchored: no shift
    const html = renderToStaticMarkup(<LootSack state="half" />);
    expect(html).toContain('data-anchor="ground"');
    expect(html).toContain(groundShift(half) || 'loot_sack_states-half');
    if (half < 0.999) expect(html).toMatch(/translateY\(\d+(\.\d)?%\)/);
    expect(renderToStaticMarkup(<FxSprite id="thief_dash" play="once" />)).toMatch(/data-fx="thief_dash"/);
  });
  it('a missing state renders a labelled fallback on the same ground line', () => {
    expect(fxStateUrl('loot_sack_states', 'overflowing')).toBeUndefined();
    const html = renderToStaticMarkup(<FxState id="loot_sack_states" state="overflowing" />);
    expect(html).toContain('v8-state-fallback');
    expect(html).toContain('aria-label="Loot Sack States: overflowing"');
    expect(renderToStaticMarkup(<VaultDoor state="closed" />)).toContain('vault_door_states-closed');
  });
  it('sack state follows the share of the pot bagged; the ceremony walks the vault door through its states', () => {
    expect(lootSackStateFor(0, 100)).toBe('empty');
    expect(lootSackStateFor(20, 80)).toBe('half');
    expect(lootSackStateFor(50, 50)).toBe('full');
    expect(lootSackStateFor(90, 10)).toBe('bursting');
    expect(doorSequence(true)).toEqual([...VAULT_DOOR_STATES]);
    expect(doorSequence(false)).toEqual(['closed', 'ajar']);
    expect(sackFor(false)).toBe('bursting');
    const won = renderToStaticMarkup(<LootCeremony won gold={10} souls={2} items={1} stolen={false} />);
    expect(won).toContain('vault_door_states-closed'); // first state; timers step it open in the browser
    expect(won).toContain('loot_sack_states-full');
    expect(won).toContain('data-fx="gear_pour"');
    const lost = renderToStaticMarkup(<LootCeremony won={false} gold={0} souls={0} items={0} stolen />);
    expect(lost).toContain('loot_sack_states-bursting');
    expect(lost).toContain('data-fx="thief_dash"');
  });
});

describe('art wire: gear-library icons through the legacy-id map', () => {
  const legacy = families.legacyItems as Record<string, string>;
  const entries = new Map(gearManifest.entries.map(e => [e.id, e]));
  it('maps every legacy id whose family has art to an icon of that slot and family, never two to one icon', () => {
    const artFamilies = new Set(gearManifest.entries.map(e => `${e.slot}/${e.family}`));
    const used = new Set<string>();
    for (const [id, family] of Object.entries(legacy)) {
      const def = CONTENT.gear.find(g => g.id === id)!;
      const art = gearArtId(id);
      if (!artFamilies.has(`${def.slot}/${family}`)) { expect(art, id).toBeNull(); continue; }
      const e = entries.get(art!)!;
      expect([e.slot, e.family], id).toEqual([def.slot, family]);
      expect(used.has(art!), `${id} shares ${art}`).toBe(false);
      used.add(art!);
      expect(gearIconUrl(id), id).toContain(`gear/${art}`);
    }
    expect(Object.keys(ART_LIBRARY.gear.legacy)).toHaveLength(56); // 60 legacy ids minus 4 families reserved for later art
    expect(Object.keys(ART_LIBRARY.gear.entries)).toHaveLength(144);
  });
  it('keeps the existing ids and fallbacks: library ids resolve to themselves, art-less ids keep the old icon', () => {
    expect(gearArtId('weapon_axe_03')).toBe('weapon_axe_03');
    expect(gearArtId('bone_paperweight')).toBeNull();
    expect(gearArtId('not_a_gear_id')).toBeNull();
    const mapped = renderToStaticMarkup(<GearIcon defId="discount_wooden_sword" rarity="common" />);
    expect(mapped).toContain(`data-art="${gearArtId('discount_wooden_sword')}"`);
    expect(mapped).toContain('/gear/');
    const old = renderToStaticMarkup(<GearIcon defId="bone_paperweight" rarity="rare" />);
    expect(old).not.toContain('data-art');
    expect(old).toContain('<img'); // the v0.4 sheet cell
    expect(renderToStaticMarkup(<GearIcon defId="not_a_gear_id" rarity="rare" />)).toContain('v4-gear-icon');
  });
});

describe('art wire: biome-library stages and tile atlases per kit', () => {
  it('every theme and division has a 16-cell tile atlas; BoardTileIcon draws the kit cell', () => {
    for (const kit of KITS) {
      for (const tile of [...TILE_IDS, ...BOSS_GATES]) expect(kitTileUrl(kit, tile), `${kit}/${tile}`).toContain(`tiles/${kit}-${tile}`);
      expect(ART_LIBRARY.biome.tiles[kit], kit).toHaveLength(16);
      const html = renderToStaticMarkup(<BoardTileIcon id="vault" kit={kit} />);
      expect(html, kit).toContain(`tiles/${kit}-vault`);
    }
    for (const tile of ['sorting', 'dead_letter'] as const) expect(renderToStaticMarkup(<BoardTileIcon id={tile} />)).toContain(`tiles/postal-${tile}`);
    for (const tile of ['walk_in', 'grill'] as const) expect(renderToStaticMarkup(<BoardTileIcon id={tile} kit="basement" />)).toContain(`tiles/kitchen-${tile}`);
    expect(DIVISION_TILE_IDS).toHaveLength(4);
    // No kit (or a kit without the cell): the generic HQ sheet, then emoji.
    expect(renderToStaticMarkup(<BoardTileIcon id="vault" />)).toContain('icons/board-3');
    expect(renderToStaticMarkup(<BoardTileIcon id="die" kit="crypt" />)).toContain('icons/board-13');
    expect(renderToStaticMarkup(<BoardTileIcon id="vault" kit="attic" />)).toContain('icons/board-3');
  });
  it('battle and boss stages resolve per kit, with the manifest floor band; legacy fallbacks remain', () => {
    for (const kit of KITS) for (const gate of BOSS_GATES) {
      expect(battleStageUrl(kit, gate), `${kit}/${gate}`).toContain(`stages/${kit}-boss_${gate}`);
      expect(bossRoomUrl(kit, gate)).toBe(battleStageUrl(kit, gate));
      const band = stageFloor(kit, `boss_${gate}`)!;
      expect(band.floorTop, kit).toBeGreaterThan(0.5);
      expect(band.floorTop + band.floorHeight, kit).toBeCloseTo(1, 2);
    }
    // Doc 56 (item 14): every kit now has a battle stage v1 (Basement's Boiler Annex replaces the v0.4 backdrop; Crypt and
    // Vault keep theirs, processed as their v1). legacyBattleTheme stays the fallback for a kit with none.
    for (const kit of KITS) expect(battleStageUrl(kit), kit).toContain(`stages/${kit}-battle`);
    expect(battleStageUrl('attic')).toBeUndefined();
    expect(legacyBattleTheme('kitchen')).toBe('vault');
    expect(bossRoomUrl('attic', 'mid')).toContain('boss_mid'); // neutral v0.5 boss stage
    expect(boardBackgroundUrl('basement', 'postal')).toContain('boards/postal');
    expect(boardBackgroundUrl('crypt', 'hq')).toContain('boards/crypt');
    expect(artKit('crypt', 'kitchen')).toBe('kitchen');
    expect(artKit('crypt', null)).toBe('crypt');
    const kits = (biomeManifest.themes as { themeId: string }[]).map(t => t.themeId).sort();
    expect(kits).toEqual([...KITS].sort());
  });
});

describe('art wire: traps by id and level', () => {
  it('picks the highest eligible look and composites the trigger overlay', () => {
    for (const trap of TRAP_IDS) {
      expect([1, 9, 10, 24, 25, 200].map(l => trapLook(trap, l))).toEqual(['lv1', 'lv1', 'lv10', 'lv10', 'lv25', 'lv25']);
      expect(trapLevelUrl(trap, 12), trap).toContain(`traps/${trap}-lv10`);
      expect(trapTriggeredUrl(trap), trap).toContain(`traps/${trap}-triggered`);
    }
    const html = renderToStaticMarkup(<TrapIcon trap="net" level={30} triggered />);
    expect(html).toContain('traps/net-lv25');
    expect(html).toContain('traps/net-triggered');
    expect(html).toContain('data-look="lv25"');
    expect(renderToStaticMarkup(<TrapIcon trap="spikes" />)).toContain('traps/spikes-lv1');
  });
});

describe('art wire: ui-kit', () => {
  it('UiIcon names resolve to ui-kit art keyed by kind and id', () => {
    const names: UiIconName[] = ['gold', 'soul', 'might', 'grit', 'hustle', 'luck', 'sorcery', 'crew', 'tavern', 'blacksmith', 'floor', 'card', 'chest', 'promotion', 'lock', 'speed',
      'company', 'settings', 'help', 'roll', 'autopilot', 'leave', 'alert', 'handbook', 'hp', 'attack', 'defence', 'magic', 'resistance', 'crit', 'dodge', 'bones', 'gems', 'bone_pile', 'gem_cluster'];
    for (const n of names) expect(uiIconUrl(n), n).toContain('/ui/');
    expect(uiIconUrl('speed')).toContain('ui-speed');
    expect(uiKitUrl('stat', 'speed')).toContain('stat-speed');
    expect(uiIconUrl('soul')).toContain('ui-souls');
    expect(renderToStaticMarkup(<UiIcon name="gold" />)).toContain('ui-gold');
  });
  it('rank pins 1–12, stamps by label, chests closed and open', () => {
    const pins = Array.from({ length: 12 }, (_, i) => rankPinUrl(i + 1)!);
    expect(new Set(pins).size).toBe(12);
    pins.forEach((p, i) => expect(p).toContain(`rank-rank_${i + 1}`));
    expect(rankPinUrl(40)).toContain('rank-rank_12');
    expect(renderToStaticMarkup(<RankBadge rank={3} />)).toContain('rank-rank_3');
    expect(stampArtUrl('Written off')).toContain('stamp-written_off');
    expect(stampArtUrl('audited')).toContain('stamp_audited');
    expect(stampArtUrl('Priority')).toBeUndefined();
    const art = renderToStaticMarkup(<Stamp text="Approved" tone="approved" />);
    expect(art).toContain('v8-stamp-art');
    expect(art).toContain('aria-label="Approved"');
    expect(renderToStaticMarkup(<Stamp text="Priority" tone="void" />)).toContain('>Priority</span>');
    for (const chest of ['supply', 'rare', 'legendary']) for (const open of [false, true]) expect(chestArtUrl(chest, open), chest).toContain(`chest-${chest}_${open ? 'open' : 'closed'}`);
    const chest = renderToStaticMarkup(<ChestArt id="rare" opening />);
    expect(chest).toContain('v8-chest-art');
    expect(chest).toContain('chest-rare_open');
  });
});

describe('art wire: portraits, Directors and company art', () => {
  it('champion busts show for the champion leader only', () => {
    for (const id of CHAMPION_IDS) expect(championPortraitUrl(id), id).toContain(`portraits/${id}`);
    const champ = CONTENT.adventurers.champions[1]!;
    const raid = { info: { champion: true } };
    expect(championIdOf(raid, { id: 'h:0', name: champ.name })).toBe(champ.id);
    // Item 16: by name and class, not slot (the party is sorted by role, so a mage champion can be h:1).
    expect(championIdOf(raid, { id: 'h:1', name: champ.name, classId: champ.classId })).toBe(champ.id);
    expect(championIdOf(raid, { id: 'h:1', name: champ.name, classId: champ.classId === 'knight' ? 'rogue' : 'knight' })).toBeNull();
    expect(championIdOf(raid, { id: 'h:0', name: 'Magister Amara', classId: 'mage' })).toBeNull();
    expect(championIdOf({ info: { champion: false } }, { id: 'h:0', name: champ.name })).toBeNull();
    const html = renderToStaticMarkup(<HeroFace raid={raid} hero={{ id: 'h:0', name: champ.name, look: 'mage_a_01', classId: 'mage' }} />);
    expect(html).toContain(`portraits/${champ.id}`);
    expect(renderToStaticMarkup(<HeroFace raid={raid} hero={{ id: 'h:2', name: 'Bob', look: 'mage_a_01', classId: 'mage' }} />)).toContain('data-look="mage_a_01"');
  });
  it('every Director has a strip and a portrait', () => {
    for (const id of THEME_IDS) { expect(directorStripUrl(id), id).toBeTruthy(); expect(directorPortraitUrl(id), id).toBeTruthy(); }
  });
  it('buyout, audit and Strategy Board art resolve by manifest id', () => {
    for (const id of INVESTOR_IDS) expect(investorStripUrl(id), id).toBeTruthy();
    expect(renderToStaticMarkup(<InvestorSprite id="investor_02" pose="action" />)).toContain('background-position:100% 0%');
    expect(renderToStaticMarkup(<InvestorSprite id="investor_99" />)).toContain('v8-investor-fallback');
    for (const id of ['boardroom', 'certificate', 'strategy_bg']) expect(companyArtUrl(id), id).toBeTruthy();
    expect(auditStampUrl()).toBeTruthy();
    for (const s of AUDIT_STAGE_IDS) expect(auditStageUrl(s), s).toBeTruthy();
    for (const b of BRANCHES) {
      expect(branchIconUrl(b.id), b.id).toBeTruthy();
      b.nodes.forEach((_, i) => expect(talentIconUrl(b.id, i + 1), `${b.id}/${i + 1}`).toBeTruthy());
    }
  });
  it('the delivered text loads through the existing loaders with no rejections', () => {
    for (const f of TEXT07_FILES) expect(TEXT07_SOURCE[f].problems, f).toEqual([]);
    for (const f of ['directors', 'talents', 'audit', 'buyout', 'divisions'] as const) expect(TEXT07_SOURCE[f].status, f).not.toBe('placeholder');
    expect(HANDBOOK_SOURCE.rejected).toEqual([]);
  });
});
