// v1 Competitor Analysis (docs/54): the screen's art lookups, all from the game's own libraries (doc 54 §9.1: no new
// art for the MVP). Rooms are the biome-library stages with a department sign; cards draw the run skills' effect art or
// a ui-kit stat icon; the rival's staff are the monster library; the Lord is the theme Director's art.
import type { CSSProperties } from 'react';
import { CharacterSprite, DirectorSprite, EffectSprite, MonsterSprite, stageUrl, themeArtUrl } from '../art05';
import { UiIcon, uiKitUrl, type UiIconName } from '../art';
import { pickMonsterLook } from '../../engine/monsterLooks';
import { visitCard } from '../../engine/siteVisitData';
import type { DayKind } from '../../engine/siteVisitData';
import type { FoeSpec } from '../../engine/siteVisit';
import type { ClassId } from '../../engine/types';
import type { StageKind } from '../../engine/artLibrary';

/** The rival's rooms: our stage art, each with a hanging department sign (doc 54 §5). */
export const ROOMS: readonly { kit: string; kind: StageKind; sign: string }[] = [
  { kit: 'basement', kind: 'boss_mini', sign: 'Reception' }, { kit: 'sewer', kind: 'battle', sign: 'Facilities' },
  { kit: 'postal', kind: 'battle', sign: 'Mailroom' }, { kit: 'foundry', kind: 'battle', sign: 'Accounts Payable' },
  { kit: 'kitchen', kind: 'battle', sign: 'Break Room' }, { kit: 'tower', kind: 'battle', sign: 'Compliance' },
  { kit: 'crypt', kind: 'boss_mid', sign: 'Records' }, { kit: 'basement', kind: 'boss_final', sign: 'Corner Office' },
];
export const roomUrl = (i: number, chapter: number) => { const r = ROOMS[(i + (chapter - 1) * 3) % ROOMS.length]!; return { url: stageUrl(r.kit, r.kind), sign: r.sign }; };
/** The room a day ends in: rooms are 585 px wide and the world walks 270 px a day. */
export const ROOM_W = 585, DAY_W = 270;

const PASSIVE_ICON: Record<string, UiIconName> = {
  atk: 'attack', mag: 'magic', hp: 'hp', def: 'defence', res: 'resistance', spd: 'speed', crit: 'crit', dodge: 'dodge', critdmg: 'crit',
  lifesteal: 'magic', thorns: 'defence', doubleStrike: 'might', shieldStart: 'grit', heal: 'luck', gold: 'gold', revive: 'promotion', skillPower: 'sorcery',
};
/** A card's art: the skill's effect art for an active, a ui-kit stat icon for a passive, the card icon for a signature. */
export function CardArt({ id }: { id: string }) {
  const card = visitCard(id);
  if (card?.active) return <EffectSprite skill={card.active} />;
  if (id === 'termination_notice') { const url = uiKitUrl('stamp', 'written_off'); if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} />; }
  if (card?.cls) return <UiIcon name="card" />;
  const p = card?.passive?.[0];
  const key = !p ? 'attack' : p.t === 'stat' ? p.stat[0]! : p.t === 'mod' ? p.key : p.t === 'pt' ? p.stat : p.t;
  return <UiIcon name={PASSIVE_ICON[key] ?? 'card'} />;
}

const CUP = <svg className="sv-cup" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" /><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4" /></svg>;
/** A day's icon on the track ("?" until the die lands; mysteries stay "?"). */
export function DayIcon({ kind }: { kind: DayKind | null }) {
  if (!kind || kind === 'mystery') return <span className="sv-q" aria-hidden="true">?</span>;
  if (kind === 'shrine' || kind === 'rest') return CUP;
  if (kind === 'elite' || kind === 'ambush') return <MonsterSprite className="sv-dt-face" look={pickMonsterLook('minotaur_middle_manager', 'sv-track')} type="minotaur_middle_manager" />;
  const url = kind === 'treasure' ? uiKitUrl('chest', 'rare_closed') : kind === 'boss' ? themeArtUrl('seal_horn_ember') : undefined;
  if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} />;
  return <UiIcon name={kind === 'merchant' ? 'gold' : kind === 'start' ? 'card' : 'attack'} />;
}

/** One of the rival's staff, facing left (the strips face right). The Lord draws as the theme Director. */
export function FoeSprite({ foe, index, pose = 'idle', style }: { foe: FoeSpec; index: number; pose?: 'idle' | 'action'; style?: CSSProperties }) {
  if (foe.lord) return <DirectorSprite theme={foe.lord} crown={false} pose={pose} style={style} />;
  return <MonsterSprite look={pickMonsterLook(foe.type, `sv:${foe.type}:${index}`)} type={foe.type} pose={pose} style={style} />;
}
/** The contractor (a Case Files hero), facing right. */
export const AgentSprite = ({ look, cls, pose = 'idle' }: { look: string; cls: ClassId; pose?: 'idle' | 'action' }) => <CharacterSprite look={look} classId={cls} pose={pose} />;
export const tapeUrl = () => themeArtUrl('tape_masking');
export const linedUrl = () => themeArtUrl('paper_lined');
