import type { CSSProperties } from 'react';
import type React from 'react';
import { AtlasArt, actorPoseArt, type ArtRef } from '../../V03Art';
import { gearDef } from '../engine/content';
import { gearArtId } from '../engine/artLibrary'; // art wire: gear-library icons by legacy id
import { v05File } from './artFiles';
import type { Rarity } from '../engine/types';
import { bakedAttr } from './paperBaked';

/**
 * Art resolver. ChatGPT's processed art lives in src/v04/art/<group>/<id>.webp (see the work-split doc);
 * until a file exists, the matching v0.3 atlas cell is used as a placeholder.
 */
// Art wire: v0.5+ files (src/v04/art/v05/**) come from the shared table in artFiles.ts, so each URL is bundled once
// (perf audit, docs/32: globbing v05 here too had doubled its URL map in the bundle).
const files = import.meta.glob(['../art/**/*.webp', '!../art/v05/**'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const fileUrl = (group: string, id: string) => (group.startsWith('v05/') ? v05File(group.slice(4), id) : files[`../art/${group}/${id}.webp`]);

const MONSTER_PLACEHOLDER: Record<string, ArtRef | undefined> = {
  goblin_grunt: actorPoseArt('GOBLIN_GUARD', 'recover'), slime_intern: actorPoseArt('SLIME_ARCHIVIST', 'recover'),
  goblin_shaman: actorPoseArt('GOBLIN_KING', 'anticipate'), skeleton_clerk: actorPoseArt('SKELETON_CLERK', 'recover'),
  mimic_accountant: actorPoseArt('MIMIC', 'recover'), imp_marketing: actorPoseArt('GARGOYLE', 'recover'),
  ogre_bouncer: actorPoseArt('WARDEN', 'recover'), spider_hr: actorPoseArt('SPIDER', 'recover'),
  // v0.7 roster: nearest legacy figure until the monster library has looks for the new types (resource list D9).
  ...Object.fromEntries(([
    ['hellhound_courier', 'GOBLIN_GUARD'], ['gargoyle_night_guard', 'GARGOYLE'], ['kobold_trap_technician', 'GOBLIN_GUARD'], ['orc_union_rep', 'GOBLIN_KING'],
    ['mummy_records_clerk', 'SKELETON_CLERK'], ['gremlin_it', 'GOBLIN_GUARD'], ['cultist_compliance_officer', 'SKELETON_CLERK'], ['wisp_consultant', 'GHOST'],
    ['succubus_sales_rep', 'GHOST'], ['lich_accountant', 'SKELETON_CLERK'], ['minotaur_middle_manager', 'WARDEN'], ['werewolf_night_lead', 'WARDEN'],
    ['banshee_receptionist', 'GHOST'], ['plague_doctor', 'SKELETON_CLERK'], ['brimstone_golem_doorman', 'WARDEN'], ['wraith_auditor', 'GHOST'],
    ['fallen_angel_chaplain', 'GHOST'], ['beholder_auditor', 'SLIME_ARCHIVIST'], ['djinn_concierge', 'GHOST'], ['chimera_liaison', 'GARGOYLE'],
    ['hydra_board_member', 'SPIDER'], ['dragon_cfo', 'GARGOYLE'], ['kraken_logistics_chief', 'SPIDER'], ['archdemon_vp', 'GOBLIN_KING'],
  ] as const).map(([type, actor]) => [type, actorPoseArt(actor, 'anticipate')])),
};
const ADVENTURER_PLACEHOLDER: Record<string, ArtRef | undefined> = {
  knight: actorPoseArt('WARRIOR', 'recover'), mage: actorPoseArt('MAGE', 'recover'), cleric: actorPoseArt('CLERIC', 'recover'),
  rogue: actorPoseArt('ROGUE', 'recover'), ranger: actorPoseArt('RANGER', 'recover'), barbarian: { sheet: 'adventurers', index: 3 },
  bard: { sheet: 'adventurers', index: 10 }, paladin: actorPoseArt('PALADIN', 'recover'),
  champion_paladin: actorPoseArt('PALADIN', 'anticipate'), champion_archmage: actorPoseArt('MAGE', 'anticipate'), champion_bard: { sheet: 'adventurers', index: 11 },
};

export function Sprite({ kind, id, className = '', style }: { kind: 'monster' | 'adventurer'; id: string; className?: string; style?: CSSProperties }) {
  const url = fileUrl(kind === 'monster' ? 'monsters' : 'adventurers', id);
  if (url) return <img src={url} alt="" aria-hidden="true" className={`v4-sprite ${className}`} style={style} draggable={false} {...bakedAttr(kind === 'monster' ? 'monsters' : 'adventurers', id)} />;
  const ref = (kind === 'monster' ? MONSTER_PLACEHOLDER : ADVENTURER_PLACEHOLDER)[id] ?? { sheet: 'employees', index: 0 };
  return <AtlasArt {...ref} className={`v4-sprite v4-sprite-atlas ${className}`} style={style} />;
}

/**
 * Gear icon: the gear-library illustration (art wire; legacy ids map through families.json, ids unchanged), then the
 * v0.4 sliced sheet cell, then the v0.3 gear atlas as the last placeholder.
 */
export const gearIconUrl = (defId: string): string | undefined => {
  const art = gearArtId(defId);
  return art ? fileUrl('v05/gear', art) : undefined;
};
export function GearIcon({ defId, rarity, className = '' }: { defId: string; rarity: Rarity; className?: string }) {
  const def = gearDef(defId);
  const url = gearIconUrl(defId) ?? fileUrl('icons', `${def.icon.sheet}-${def.icon.cell}`);
  const hash = [...defId].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 36;
  return <span className={`v4-gear-icon rarity-${rarity} ${className}`} data-art={gearArtId(defId) ?? undefined}>
    {url ? <img src={url} alt="" aria-hidden="true" draggable={false} loading="lazy" /> : <AtlasArt sheet="gear" index={hash} />}
  </span>;
}

/** Building scene banner (tavern/blacksmith/company); renders nothing until ChatGPT's background exists. */
export function SceneBanner({ id, children }: { id: string; children?: React.ReactNode }) {
  const url = fileUrl('backgrounds', id);
  if (!url) return null;
  return <div className="v4-scene-banner"><img src={url} alt="" aria-hidden="true" draggable={false} />{children}</div>;
}

export function Background({ id }: { id: string }) {
  const url = fileUrl('backgrounds', id);
  return url ? <img className="v4-bg-img" src={url} alt="" aria-hidden="true" draggable={false} /> : <div className={`v4-bg-fallback v4-bg-${id}`} aria-hidden="true" />;
}

const UI_CELLS = ['gold', 'soul', 'might', 'grit', 'hustle', 'luck', 'sorcery', 'crew', 'tavern', 'blacksmith', 'floor', 'card', 'chest', 'promotion', 'lock', 'speed'] as const;
const UI_FALLBACK = {
  gold: '🪙', soul: '👻', might: '💪', grit: '🛡️', hustle: '👟', luck: '🍀', sorcery: '📖', crew: '👺', tavern: '🍺', blacksmith: '⚒️', floor: '🪜', card: '🃏', chest: '🧰', promotion: '💼', lock: '🔒', speed: '⏩',
  company: '🏢', settings: '⚙️', help: '❔', roll: '🎲', autopilot: '🔁', leave: '🚪', alert: '❗', handbook: '📘',
  hp: '❤️', attack: '⚔️', defence: '🛡️', magic: '✨', resistance: '🔰', crit: '💥', dodge: '💨', bones: '🦴', gems: '💎', bone_pile: '🦴', gem_cluster: '💎',
} as const satisfies Record<string, string>;
/**
 * Art wire: UiIcon name -> ui-kit entry (kind, id). Key by kind AND id: `speed` is both a ui and a stat icon in the kit.
 * The original sixteen names keep their meaning; the rest are additive.
 */
const UI_KIT: Record<UiIconName, [kind: 'ui' | 'stat', id: string]> = {
  gold: ['ui', 'gold'], soul: ['ui', 'souls'], crew: ['ui', 'crew'], tavern: ['ui', 'tavern'], blacksmith: ['ui', 'blacksmith'], floor: ['ui', 'dungeons'],
  lock: ['ui', 'lock'], speed: ['ui', 'speed'], company: ['ui', 'company'], settings: ['ui', 'settings'], help: ['ui', 'help'], roll: ['ui', 'roll'],
  autopilot: ['ui', 'autopilot'], leave: ['ui', 'leave'], alert: ['ui', 'alert'], handbook: ['ui', 'handbook'],
  might: ['stat', 'might'], grit: ['stat', 'grit'], hustle: ['stat', 'hustle'], luck: ['stat', 'luck'], sorcery: ['stat', 'sorcery'],
  card: ['stat', 'card'], chest: ['stat', 'chest'], promotion: ['stat', 'promotion'], hp: ['stat', 'hp'], attack: ['stat', 'attack'], defence: ['stat', 'defence'],
  magic: ['stat', 'magic'], resistance: ['stat', 'resistance'], crit: ['stat', 'crit'], dodge: ['stat', 'dodge'],
  bones: ['stat', 'bones'], gems: ['stat', 'gems'], bone_pile: ['stat', 'bone_pile'], gem_cluster: ['stat', 'gem_cluster'],
};
export type UiIconName = keyof typeof UI_FALLBACK;
/** URL of a ui-kit entry by (kind, id): ui, stat, rank, stamp, texture or chest. */
export const uiKitUrl = (kind: 'ui' | 'stat' | 'rank' | 'stamp' | 'texture' | 'chest', id: string): string | undefined => fileUrl('v05/ui', `${kind}-${id}`);
/** UiIcon art: the ui-kit icon, then the v0.4 ui sheet cell (original sixteen names only); undefined -> emoji. */
export function uiIconUrl(name: string): string | undefined {
  const kit = (UI_KIT as Record<string, [kind: 'ui' | 'stat', id: string] | undefined>)[name];
  const cell = (UI_CELLS as readonly string[]).indexOf(name);
  return (kit ? uiKitUrl(kit[0], kit[1]) : undefined) ?? (cell >= 0 ? fileUrl('icons', `ui-${cell}`) : undefined);
}
export function UiIcon({ name, className = '' }: { name: UiIconName; className?: string }) {
  const url = uiIconUrl(name);
  return url ? <img className={`v4-ui-icon ${className}`} src={url} alt="" aria-hidden="true" draggable={false} />
    : <span className={`v4-ui-icon v4-ui-emoji ${className}`} aria-hidden="true">{UI_FALLBACK[name]}</span>;
}
/** Company rank pin 1-12 (ui-kit `rank_<n>`), then the v0.4 rank sheet cell, then a numbered fallback. */
export const rankPinUrl = (rank: number): string | undefined => {
  const r = Math.max(1, Math.min(12, Math.round(rank) || 1));
  return uiKitUrl('rank', `rank_${r}`) ?? fileUrl('icons', `ranks-${r - 1}`);
};
export function RankBadge({ rank }: { rank: number }) {
  const url = rankPinUrl(rank);
  return url ? <img className="v4-rank-badge" src={url} alt="" aria-hidden="true" data-rank={rank} /> : <span className="v4-rank-badge v4-rank-fallback" aria-hidden="true">{rank}</span>;
}

/** Stamp art key for a label: lower case, spaces to underscores ("Written off" -> written_off). */
export const stampKey = (text: string) => text.trim().toLowerCase().replace(/[\s-]+/g, '_');
/** Doc 48 A4 and doc 52 B8 stamps (v1/stamp_<key>.webp): OFFER, PASSED, CASE CLOSED, SEATED, VACANT, UNSEATED, NEMESIS DEFEATED. */
const V1_STAMPS = new Set(['offer', 'passed', 'case_closed', 'seated', 'vacant', 'unseated', 'nemesis_defeated']);
/** ui-kit stamp (approved, written_off, certified, filed, confidential, past_due, promoted, void), a doc 48 stamp (offer,
 * passed, case_closed, seated, vacant, unseated, nemesis_defeated) or the company-library `stamp_audited` for `audited`;
 * undefined for any other label (the CSS text stamp stays). */
export const stampArtUrl = (labelOrId: string): string | undefined => {
  const key = stampKey(labelOrId);
  if (key === 'audited') return fileUrl('v05/company', 'stamp_audited');
  return (V1_STAMPS.has(key) ? fileUrl('v05/v1', `stamp_${key}`) : undefined) ?? uiKitUrl('stamp', key);
};
/** Treasury chest art (ui-kit `<chest>_closed` / `<chest>_open`). */
export const chestArtUrl = (chest: string, open: boolean): string | undefined => uiKitUrl('chest', `${chest}_${open ? 'open' : 'closed'}`);
/** Forge header vignette (ui-kit extras). */
export const forgeBannerUrl = (): string | undefined => fileUrl('v05/backgrounds', 'forge');
