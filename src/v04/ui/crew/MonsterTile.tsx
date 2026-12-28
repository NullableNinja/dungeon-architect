// v1.0 S3 (Tommy's mock-up, docs/proposals/redesign-v2/reference/tommy-chatgpt-crew.png): one Crew card, drawn with
// K1's portrait-card classes (kit/Kit.tsx PortraitCard: .k-pcard, -art, -tag, -name, -meta, -pow, -foot). It keeps the
// Crew's own parts that PortraitCard does not take yet: the data hooks, the Merger/career stamp, the pin, the select
// check and the screen-reader text. Three facts per card (C12): who (name, Lv · role), Power, and status in the foot
// ("On duty" / "Break room"; the post is screen-reader text); the corner tag says where (D13 / Idle). The foot is also the slot for
// E8's "why capped" line (`Row.capNote`), which replaces the status when set. The accessible name is its own text.
import { memo, type CSSProperties } from 'react';
import fitCrop from '../../engine/fitCrop.json'; // A1's per-look art box
import { MonsterSprite } from '../art05';
import { ROLE_NAMES } from '../describe';
import { CrewIcon } from './Popover';
import { num, RARITY_LABEL, type Row } from './model';

/**
 * The idle frame of a monster strip cropped to head and shoulders for a box of height/width `aspect`. The lead's audit
 * (A13 / C-01): a fixed crop showed empty cell once A1's true-scale art painted small creatures low in their cell, so the
 * crop follows each look's art box (engine/fitCrop.json, [left, top, right, bottom] of the 256px idle cell): the top
 * ~3/4 of a tall figure, all of a short one (centred in the frame), never narrower than 90% of it. The mask vars match.
 */
type Box = readonly [number, number, number, number];
const CROPS = (fitCrop as unknown as { monsters: Record<string, Box> }).monsters;
const cache = new Map<string, CSSProperties>();
export function portraitCrop(look: string | null | undefined, aspect: number): CSSProperties {
  const key = `${look}:${aspect}`, hit = cache.get(key);
  if (hit) return hit;
  const [l, t, r, b] = (look && CROPS[look]) || [0.1, 0.06, 0.9, 0.94];
  let ch = (b - t) * 0.78, cw = ch / aspect;
  if (cw < (r - l) * 0.9) { cw = (r - l) * 0.9; ch = cw * aspect; }
  cw = Math.max(cw, 0.25); ch = cw * aspect; // at most 4x
  // A figure shorter than the frame (a wide slime in a square) is centred; a taller one keeps its head at the top.
  const cl = (l + r) / 2 - cw / 2, ct = ch >= b - t ? (t + b) / 2 - ch / 2 : t - 0.08 * ch;
  // Background units: the strip is two cells wide; the cell spans 1/cw of the box width.
  const sx = 200 / cw, sy = 100 / (cw * aspect);
  const pos = (offset: number, size: number) => `${(size === 100 ? 0 : (offset / (100 - size)) * 100).toFixed(2)}%`;
  const x = pos((-cl / cw) * 100, sx), y = pos((-ct / ch) * 100, sy);
  const size = `${sx.toFixed(2)}% ${sy.toFixed(2)}%`;
  const style = { backgroundSize: size, backgroundPosition: `${x} ${y}`, ['--strip-size' as string]: size, ['--strip-x' as string]: x, ['--strip-y' as string]: y };
  cache.set(key, style);
  return style;
}
/** The card's portrait well: .cr-face is the art's full width and 94% of its 1.2:1 height. */
export const CARD_ASPECT = 0.94 / 1.2;

/** Doc 70 §3.6.1: a number in its magnitude with the suffix drawn heavier than the digits ("30.0" + "K"). */
export function Num({ v }: { v: number }) {
  const t = num(v), m = /^(-?[\d.,]+)(\D*)$/.exec(t);
  return <b className="cr-num">{m ? <>{m[1]}{m[2] && <span className="cr-suf">{m[2]}</span>}</> : t}</b>;
}

export const MonsterTile = memo(function MonsterTile({ row, selecting = false, selected = false, onTap, as = 'button' }: {
  row: Row; selecting?: boolean; selected?: boolean; onTap?: (uid: string) => void; as?: 'button' | 'div';
}) {
  const { m, post } = row;
  const status = row.capNote ?? (post ? 'On duty' : 'Break room');
  const body = <>
    <span className="cr-art k-pcard-art">
      <MonsterSprite look={m.look} type={m.type} style={portraitCrop(m.look, CARD_ASPECT)} className="cr-face" />
      <span className={`cr-tag k-pcard-tag${post ? '' : ' is-idle'}`} aria-hidden="true">{post ? `D${post.n}` : 'Idle'}</span>
      {row.pinned && <span className="cr-lock"><CrewIcon name="lock" /><span className="ds-sr">pinned, </span></span>}
    </span>
    <span className="cr-name k-pcard-name">{row.name}</span>
    <span className="ds-sr">, {row.typeName}, {RARITY_LABEL[row.rarity]}, </span>
    <span className="cr-meta k-pcard-meta">Lv {m.level}<span className="ds-sr">{row.atCap ? ' (max)' : ''}</span> · {ROLE_NAMES[row.role]}</span>
    <span className="ds-sr">, </span>
    <span className="cr-pwr k-pcard-pow"><Num v={row.power} /> Power</span>
    <span className="ds-sr">, </span>
    <span className={`cr-where k-pcard-foot${row.capNote ? ' is-capped' : ''}`} data-cap-slot>
      {status}{!row.capNote && post && <span className="ds-sr"> · {post.place}, {post.dungeon} (Dungeon {post.n})</span>}
    </span>
    {row.todo && <><span className="cr-todo" aria-hidden="true">{row.todo === 'merge' ? '3' : '!'}</span><span className="ds-sr">{row.todo === 'merge' ? ', a Merger is ready' : ', can choose a career'}</span></>}
    <span className="cr-check" aria-hidden="true" />
  </>;
  const cls = `cr-tile k-pcard${post ? '' : ' is-idle'}`;
  if (as === 'div') return <span className={`${cls} is-static`} data-r={row.rarity}>{body}</span>;
  return <button type="button" className={`${cls} ds-press`} data-uid={row.uid} data-monster-tile data-r={row.rarity} data-todo={row.todo ?? undefined}
    aria-pressed={selecting ? selected : undefined} onClick={() => onTap?.(row.uid)}>{body}</button>;
});
