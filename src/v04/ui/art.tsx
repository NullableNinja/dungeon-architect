import type { CSSProperties } from 'react';
import type React from 'react';
import { AtlasArt, actorPoseArt, type ArtRef } from '../../V03Art';
import { gearDef } from '../engine/content';
import type { Rarity } from '../engine/types';
import { bakedAttr } from './paperBaked';

/**
 * Art resolver. ChatGPT's processed art lives in src/v04/art/<group>/<id>.webp (see the work-split doc);
 * until a file exists, the matching v0.3 atlas cell is used as a placeholder.
 */
// Perf audit (docs/32): the v0.5 library (515 files) is resolved by art05.tsx; globbing it here too doubled its URL map in the bundle.
const files = import.meta.glob(['../art/**/*.webp', '!../art/v05/**'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const fileUrl = (group: string, id: string) => files[`../art/${group}/${id}.webp`];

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

/** Icon sheets from ChatGPT are sliced into src/v04/art/icons/<sheet>-<cell>.webp; v0.3 gear atlas as placeholder. */
export function GearIcon({ defId, rarity, className = '' }: { defId: string; rarity: Rarity; className?: string }) {
  const def = gearDef(defId);
  const url = fileUrl('icons', `${def.icon.sheet}-${def.icon.cell}`);
  const hash = [...defId].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 36;
  return <span className={`v4-gear-icon rarity-${rarity} ${className}`}>
    {url ? <img src={url} alt="" aria-hidden="true" draggable={false} /> : <AtlasArt sheet="gear" index={hash} />}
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
const UI_FALLBACK: Record<string, string> = { gold: '🪙', soul: '👻', might: '💪', grit: '🛡️', hustle: '👟', luck: '🍀', sorcery: '📖', crew: '👺', tavern: '🍺', blacksmith: '⚒️', floor: '🪜', card: '🃏', chest: '🧰', promotion: '💼', lock: '🔒', speed: '⏩' };
export function UiIcon({ name, className = '' }: { name: typeof UI_CELLS[number]; className?: string }) {
  const url = fileUrl('icons', `ui-${UI_CELLS.indexOf(name)}`);
  return url ? <img className={`v4-ui-icon ${className}`} src={url} alt="" aria-hidden="true" draggable={false} />
    : <span className={`v4-ui-icon v4-ui-emoji ${className}`} aria-hidden="true">{UI_FALLBACK[name]}</span>;
}
export function RankBadge({ rank }: { rank: number }) {
  const url = fileUrl('icons', `ranks-${rank - 1}`);
  return url ? <img className="v4-rank-badge" src={url} alt="" aria-hidden="true" /> : <span className="v4-rank-badge v4-rank-fallback" aria-hidden="true">{rank}</span>;
}
