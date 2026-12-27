// v1 Competitor Analysis (docs/54): the screen's art lookups, all from the game's own libraries (doc 54 §9.1: no new
// art for the MVP). Rooms are the biome-library stages with a department sign; cards draw the run skills' effect art or
// a ui-kit stat icon; the rival's staff are the monster library; the Lord is the theme Director's art.
import type { CSSProperties } from 'react';
import { CharacterSprite, DirectorSprite, EffectSprite, MonsterSprite, effectUrl, stageUrl, themeArtUrl } from '../art05';
import { UiIcon, uiIconUrl, uiKitUrl, type UiIconName } from '../art';
import { pickMonsterLook } from '../../engine/monsterLooks';
import { visitCard } from '../../engine/siteVisitData';
import type { DayKind } from '../../engine/siteVisitData';
import type { FoeSpec } from '../../engine/siteVisit';
import type { ClassId, MonsterId, SkillId } from '../../engine/types';
import { VISIT } from '../../engine/siteVisitData';
import { premisesHalf, rivalOf, type Rival } from '../../engine/siteVisitRivals';
import { STAND_INS } from './standIns';
import { eventById } from '../../engine/siteVisitEvents';
import { v05File } from '../artFiles';
import { TrueScaleCharacter, TrueScaleMonster } from '../trueScaleSprite'; // A1's trueScale (switch `trueScale`): scene actors only
import { portraitStage, type PortraitPanel, type PortraitStage } from '../../engine/artLibrary';

/**
 * v2 (docs/58 §3.2): the rival's premises by day half, drawn from the biome library's stages (standIns.ts). Room `i`
 * of the walk covers the days whose step lands in it; the day-30 room is the CEO's (the biome's final stage). Each room
 * hangs one of the rival's department signs.
 */
/** A room's stage: its URL, sign and biome; `plate` is the sign plate's centre in the stage's own pixels (`stage`, 960 × 640
 * for a landscape stage); `portrait` is set when a portrait panel (PS1+) draws the room. */
export interface RoomArt { url: string | undefined; sign: string; biome: string; plate?: { x: number; y: number }; stage?: { w: number; h: number }; portrait?: PortraitStage }
export function roomUrl(i: number, chapter: number, rival?: Rival): RoomArt {
  const r = rival ?? rivalOf(chapter); // a ladder trip passes its C2 firm (premises and signs)
  // The days whose walk ends inside room i (day d stands at (d − 1) × DAY_W).
  const first = Math.ceil((i * ROOM_W) / DAY_W) + 1, last = Math.ceil(((i + 1) * ROOM_W) / DAY_W);
  const day = first;
  const half = premisesHalf(day);
  const want = r.premises[half];
  const biome = STAND_INS.rooms[want] ? want : STAND_INS.rooms[r.premises[0]] ? r.premises[0] : STAND_INS.borrow[want] ?? 'basement';
  const kinds = STAND_INS.rooms[biome] ?? ['boss_mini'];
  let ceo = false;
  for (let d = first; d <= last; d++) if (d % VISIT.bossDay === 0) ceo = true;
  const kind = ceo ? STAND_INS.ceoRoom : kinds[i % kinds.length]!;
  const signs = r.signs.slice(half * 4, half * 4 + 4);
  const sign = ceo ? 'Corner Office' : signs[i % signs.length] ?? 'Reception';
  // PS1+ (portrait stages): a premises with portrait panels draws them (walk_n, the CEO's office); the 960×640 stages stand
  // in until its batch lands. The sign hangs on the panel's plate centre (signStyle with the panel's size); the CEO's
  // office has no plate. The actors stand on the panel's floor row (floorStyle).
  const panel: PortraitPanel | undefined = ceo ? 'ceo' : /^walk_[1-4]$/.test(String(kind)) ? kind as PortraitPanel : undefined;
  const portrait = panel ? portraitPanel(biome, panel) : undefined;
  if (portrait) {
    const pl = portrait.meta.plate;
    return { url: portrait.url, sign, biome, stage: { w: portrait.meta.w, h: portrait.meta.h }, portrait: portrait.meta, ...(pl ? { plate: { x: pl.x + pl.w / 2, y: pl.y + pl.h / 2 } } : {}) };
  }
  const url = stageUrl(biome, kind) ?? stageUrl(biome, kinds[0]!);
  // A CA-1 walk panel draws a blank sign plate: the sign hangs on it (fixes-004).
  const n = /^walk_(\d)$/.exec(String(kind))?.[1], at = n && url ? STAND_INS.plates[biome]?.[Number(n) - 1] : undefined;
  return { url, sign, biome, ...(at ? { plate: { x: at[0], y: at[1] } } : {}) };
}
/**
 * A length on a stage drawn `cover`, bottom-centred, in a 585 px room: the stage scales by the larger of the room's width
 * over the stage's width (k) and the room's height over the stage's height. `d` is in stage pixels; the result is CSS
 * that is right at any scene height: d × k px while the width governs, d / h of the height (`unit`: cqh inside the room,
 * % for an actor in the scene) once a tall scene makes the height govern. Negative lengths take the min.
 */
export function coverLen(d: number, stage: { w: number; h: number }, unit: 'cqh' | '%'): string {
  const px = `${(d * ROOM_W / stage.w).toFixed(1)}px`, rel = `${((d / stage.h) * 100).toFixed(2)}${unit}`;
  return d >= 0 ? `max(${px}, ${rel})` : `min(${px}, ${rel})`;
}
/**
 * The sign's place on a walk panel's plate (CSS variables read by siteVisit.css's .sv-sign): the plate's centre measured
 * from the room's centre and from its bottom, scaled as the stage is (coverLen). The room is a size container, so 100cqh
 * is its height. On a scene too short to show the plate the sign hangs at the top. A landscape stage is 960 × 640; a
 * portrait panel (PS batches) passes its own size (1170 × 1560).
 */
export function signStyle(plate: { x: number; y: number }, stage: { w: number; h: number } = { w: 960, h: 640 }): Record<string, string> {
  const up = coverLen(stage.h - plate.y, stage, 'cqh');
  // The sign's centre never rises above 30 px (where the plain sign hangs); its own chains show only once the plate is
  // cropped off a short scene.
  return { '--sv-sign-left': `calc(50% + ${coverLen(plate.x - stage.w / 2, stage, 'cqh')})`, '--sv-sign-top': `max(30px, calc(100% - ${up}))`, '--sv-sign-shift': '-50%', '--sv-sign-tilt': '0deg',
    '--sv-chain': `clamp(0px, calc(30px + ${up} - 100cqh), 14px)` };
}
/**
 * Where the actors stand on a portrait room (CSS variable `--sv-floor`, read by .sv-actor and .sv-back): on the manifest's
 * floor row (`floor_y`, the spec's "where characters stand"; Tommy approved feet on the baseboard line in the PS1 captures),
 * (h − floorY) scaled as the panel is drawn (coverLen, in % of the scene), less the sprite's 6 px foot margin. A landscape
 * room returns nothing (the stylesheet's 44 px).
 */
export function floorStyle(r: Pick<RoomArt, 'portrait'> | null | undefined): Record<string, string> | undefined {
  if (!r?.portrait) return undefined;
  const p = r.portrait;
  return { '--sv-floor': `calc(${coverLen(p.h - p.floorY, p, '%')} - 6px)` };
}
/** A portrait panel's runtime file and metadata (stages/portrait/<biome>-<panel>.webp), or undefined until it lands. */
// The portrait panels' URLs, in this lazy chunk only (artFiles.ts leaves them out of the entry's art table).
const PORTRAIT_FILES = import.meta.glob('../../art/v05/stages/portrait/*.webp', { eager: true, query: '?url&no-inline', import: 'default' }) as Record<string, string>;
export const portraitFile = (biome: string, panel: PortraitPanel): string | undefined => PORTRAIT_FILES[`../../art/v05/stages/portrait/${biome}-${panel}.webp`];
export function portraitPanel(biome: string, panel: PortraitPanel): { url: string; meta: PortraitStage } | undefined {
  const meta = portraitStage(biome, panel), url = portraitFile(biome, panel);
  return meta && url ? { url, meta } : undefined;
}
/** The secret room's art (a Bullseye door): the premises' own secret panel (CA-1 to CA-5), else the sewer's (standIns.ts). */
export const secretRoomUrl = (biome?: string) => (biome ? stageUrl(biome, STAND_INS.secretRoom.kind) : undefined) ?? stageUrl(STAND_INS.secretRoom.kit, STAND_INS.secretRoom.kind);
/** The secret room as a room: the premises' portrait secret panel (PS1+), else the 960×640 secret stage. */
export function secretRoom(biome?: string): { url: string | undefined; portrait?: PortraitStage } {
  const p = biome ? portraitPanel(biome, 'secret') : undefined;
  return p ? { url: p.url, portrait: p.meta } : { url: secretRoomUrl(biome) };
}
/** The room a day ends in: rooms are 585 px wide and the world walks 270 px a day. */
export const ROOM_W = 585, DAY_W = 270;

const PASSIVE_ICON: Record<string, UiIconName> = {
  atk: 'attack', mag: 'magic', hp: 'hp', def: 'defence', res: 'resistance', spd: 'speed', crit: 'crit', dodge: 'dodge', critdmg: 'crit',
  lifesteal: 'magic', thorns: 'defence', doubleStrike: 'might', shieldStart: 'grit', heal: 'luck', gold: 'gold', revive: 'promotion', skillPower: 'sorcery',
};
const kitFile = (kind: string, id: string) => v05File('ui', `${kind}-${id}`);
/** An event's vignette (standIns.ts), or the leave icon on a walk-past choice. */
export function EventArt({ id, walk = false }: { id: string; walk?: boolean }) {
  const e = eventById(id);
  const pair = walk ? ['ui', 'leave'] : (e?.art && STAND_INS.events[e.art]) || STAND_INS.eventKind[e?.kind ?? 'mystery'] || ['stat', 'card'];
  const url = kitFile(pair[0]!, pair[1]!);
  return url ? <img src={url} alt="" aria-hidden="true" draggable={false} /> : <span className="sv-qmark" aria-hidden="true">?</span>;
}
/** An event's header vignette (CA-3 to CA-5, manifest id `event_<id>`, processed to stages/event-<id>.webp), or undefined. */
export const eventVignetteUrl = (id: string) => v05File('stages', `event-${id}`);
export const redTapeUrl = () => kitFile(STAND_INS.redTape.kind, STAND_INS.redTape.id);
/** The Keycard (AV-7c stand-in): a CSS-free inline card. */
export const KeycardIcon = () => <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" fill="#5FB8E8" stroke="#23304B" strokeWidth="1.6" /><rect x="6" y="9" width="6" height="4" fill="#EAAA25" stroke="#23304B" strokeWidth="1" /><path d="M14 10h4M14 13h3" stroke="#23304B" strokeWidth="1.4" /></svg>;
/** A card's art: the skill's effect art for an active, a ui-kit stat icon for a passive, the card icon for a signature, gear for a Field Kit item. */
export function CardArt({ id }: { id: string }) {
  const card = visitCard(id);
  if (card?.kit) { const url = v05File('gear', STAND_INS.kit[id] ?? ''); if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} />; }
  // v2 P7: the four new actives and the Mergers draw their stand-in (standIns.ts `cards`, keyed by manifest id).
  const stand = STAND_INS.cards[`card_${id}`];
  const ca1 = STAND_INS.art[`card_${id}`], ca1Url = ca1 && v05File(ca1[0], ca1[1]); // CA-1: the Merger sheet's icon
  if (ca1Url) return <span className="sv-card-art" data-merger={card?.merger ? '' : undefined}><img src={ca1Url} alt="" aria-hidden="true" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></span>;
  if (stand) return <span className="sv-card-art" data-merger={card?.merger ? '' : undefined}><EffectSprite skill={stand.effect} />{stand.badge && <span className="sv-card-badge"><UiIcon name={stand.badge} /></span>}</span>;
  if (card?.active) return <EffectSprite skill={card.active as SkillId} />;
  if (id === 'termination_notice') { const url = uiKitUrl('stamp', 'written_off'); if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} />; }
  if (card?.cls) return <UiIcon name="card" />;
  const p = card?.passive?.[0];
  const key = !p ? 'attack' : p.t === 'stat' ? p.stat[0]! : p.t === 'mod' ? p.key : p.t === 'pt' ? p.stat : p.t;
  return <UiIcon name={PASSIVE_ICON[key] ?? 'card'} />;
}

const CUP = <svg className="sv-cup" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" /><path d="M16 10h2a2 2 0 0 1 0 4h-2M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4" /></svg>;
/** A day's icon on the track ("?" until the die lands; a mystery draws CA-1's Mystery icon, else "?"). */
export function DayIcon({ kind }: { kind: DayKind | null }) {
  if (!kind) return <span className="sv-q" aria-hidden="true">?</span>;
  const day = STAND_INS.art[STAND_INS.days[kind] ?? ''], dayUrl = day && v05File(day[0], day[1]); // CA-1: the day track set (AV-7e)
  if (dayUrl) return <img src={dayUrl} alt="" aria-hidden="true" draggable={false} />;
  if (kind === 'mystery') return <span className="sv-q" aria-hidden="true">?</span>;
  if (kind === 'shrine' || kind === 'rest') return CUP;
  if (kind === 'elite' || kind === 'ambush') return <MonsterSprite className="sv-dt-face" look={pickMonsterLook('minotaur_middle_manager', 'sv-track')} type="minotaur_middle_manager" />;
  const url = kind === 'treasure' ? uiKitUrl('chest', 'rare_closed') : kind === 'boss' ? themeArtUrl('seal_horn_ember') : undefined;
  if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} />;
  return <UiIcon name={kind === 'merchant' ? 'gold' : kind === 'start' ? 'card' : 'attack'} />;
}

/**
 * One of the rival's staff, facing left (the strips face right). A v1 save's Lord draws as the theme Director; a CEO as
 * its roster stand-in (`art`); a Nemesis member as its hero look.
 */
export function FoeSprite({ foe, index, pose = 'idle', style }: { foe: FoeSpec; index: number; pose?: 'idle' | 'action'; style?: CSSProperties }) {
  if (foe.lord) return <DirectorSprite theme={foe.lord} crown={false} pose={pose} style={style} />;
  if (foe.cls) return <span style={{ display: 'block', width: '100%', height: '100%', transform: 'scaleX(-1)', ...style }}><CharacterSprite look={foe.look ?? null} classId={foe.cls} pose={pose} /></span>;
  const type = foe.art ?? foe.type;
  return <MonsterSprite look={pickMonsterLook(type, `sv:${type}:${index}`)} type={type} pose={pose} style={style} />;
}
/**
 * A foe standing in the scene (SideScrollBattle): at true relative height while `trueScale` is on (A1's drop-ins, which
 * fall back to fit-to-box when it is off). The Lord (a Director) has no strip and stays fit-to-box. Cards, portraits and
 * sheets keep FoeSprite.
 */
export function SceneFoe({ foe, index, pose = 'idle' }: { foe: FoeSpec; index: number; pose?: 'idle' | 'action' }) {
  if (foe.lord) return <DirectorSprite theme={foe.lord} crown={false} pose={pose} />;
  if (foe.cls) return <span style={{ display: 'block', width: '100%', height: '100%', transform: 'scaleX(-1)' }}><TrueScaleCharacter look={foe.look ?? null} classId={foe.cls} pose={pose} /></span>;
  const type = foe.art ?? foe.type;
  return <TrueScaleMonster look={pickMonsterLook(type, `sv:${type}:${index}`)} type={type} pose={pose} />;
}
/** The contractor standing in the scene (the walk and the fight), at true scale while `trueScale` is on. */
export const SceneAgent = ({ look, cls, pose = 'idle' }: { look: string; cls: ClassId; pose?: 'idle' | 'action' }) => <TrueScaleCharacter look={look} classId={cls} pose={pose} />;
/** A monster standing in the scene (the Chaperone), at true scale while `trueScale` is on. */
export const SceneMonster = TrueScaleMonster;
/** A CEO's or elite's portrait for the map, the dossier and the intro cards (its roster stand-in, facing the card). */
export function Portrait({ type }: { type: MonsterId }) {
  return <MonsterSprite look={pickMonsterLook(type, 'sv-portrait')} type={type} />;
}
/** The contractor (a Case Files hero), facing right. */
export const AgentSprite = ({ look, cls, pose = 'idle' }: { look: string; cls: ClassId; pose?: 'idle' | 'action' }) => <CharacterSprite look={look} classId={cls} pose={pose} />;
export const tapeUrl = () => themeArtUrl('tape_masking');
export const linedUrl = () => themeArtUrl('paper_lined');

// ---------------------------------------------------------------- v2 P11: CA-1's processed pieces in the new screens
/** A CA batch's processed file by doc 58 manifest id (standIns.ts `art`), or undefined until that batch lands. */
export const caUrl = (id: string): string | undefined => { const a = STAND_INS.art[id]; return a ? v05File(a[0], a[1]) : undefined; };
/** The rival's logo (AV-7a): its die-cut sticker; the stand-in is the CSS dot. */
export const logoUrl = (rival: string) => caUrl(`logo_${rival}`);
/** An Intelligence Division node's emblem (AV-7d, `node_<branch>_<tier>`). */
export const nodeUrl = (node: string) => caUrl(`node_${node}`);
/** The Intel folder, Keycard, Shred and Merger seal (AV-7c). */
export const intelIconUrl = (which: 'folder' | 'keycard' | 'shred' | 'merger_seal') => caUrl(`intel_${which}`);
/** The report kit (AV-7f): the share card's kraft frame (left half) and the Field Report header plate (right half). */
export const reportKitUrl = () => caUrl('report_kit');
/** A map pin piece (AV-7b). */
export const pinUrl = (which: 'card' | 'pushpin' | 'padlock_tag' | 'red_string_end') => caUrl(`map_pin_${which}`);
/** A CEO's bust (AV-6b) where its batch has landed (CA-1: Undertow), else undefined (the roster stand-in draws). */
export const ceoBustUrl = (rival: string) => caUrl(`ceo_${rival}_bust`);
/** A biome's doorway arch (AV-1b, CA-1: sewer and postal). */
export const doorUrl = (biome: string) => caUrl(`${biome}_door`);
/** The Intel folder icon: CA-1's art, or the inline SVG stand-in. */
export function IntelArt({ size = 22 }: { size?: number }) {
  const url = intelIconUrl('folder');
  if (url) return <img src={url} alt="" aria-hidden="true" draggable={false} width={size} height={size} style={{ objectFit: 'contain' }} />;
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d="M3 6h7l2 2h9v11H3z" fill="#5FB8E8" stroke="#23304B" strokeWidth="1.6" /><path d="M7 13h10M7 16h6" stroke="#23304B" strokeWidth="1.6" /></svg>;
}
/** A rival's logo: CA-1's sticker, else the stand-in dot in its accent with its initial. */
export function RivalLogo({ rival, size = 28 }: { rival: { id: string; accent: string; short: string }; size?: number }) {
  const url = logoUrl(rival.id);
  if (url) return <img className="sv-logo-img" src={url} alt="" aria-hidden="true" draggable={false} width={size} height={size} />;
  return <span className="sv-logo" style={{ background: rival.accent, width: size, height: size }} aria-hidden="true">{rival.short.charAt(0)}</span>;
}
/** A card's icon as a URL, for the share card's canvas: CA art, Field Kit gear, an active's effect, else a stat icon. */
export function cardIconUrl(id: string): string | undefined {
  const card = visitCard(id);
  if (card?.kit) return v05File('gear', STAND_INS.kit[id] ?? '');
  const ca1 = caUrl(`card_${id}`); if (ca1) return ca1;
  const stand = STAND_INS.cards[`card_${id}`]; if (stand) return effectUrl(stand.effect);
  if (card?.active) return effectUrl(card.active as SkillId);
  const p = card?.passive?.[0];
  const key = !p ? 'attack' : p.t === 'stat' ? p.stat[0]! : p.t === 'mod' ? p.key : p.t === 'pt' ? p.stat : p.t;
  return uiIconUrl(PASSIVE_ICON[key] ?? 'card');
}
