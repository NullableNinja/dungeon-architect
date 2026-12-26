// v1.0 S3 (Tommy's mock-up, docs/proposals/redesign-v2/reference/tommy-chatgpt-crew.png): one Crew card, drawn with
// K1's portrait-card classes (kit/Kit.tsx PortraitCard: .k-pcard, -art, -tag, -name, -meta, -pow, -foot). It keeps the
// Crew's own parts that PortraitCard does not take yet: the data hooks, the Merger/career stamp, the pin, the select
// check and the screen-reader text. Three facts per card (C12): who (name, Lv · role), Power, and status in the foot
// ("On duty" / "Break room"; the post is screen-reader text); the corner tag says where (D13 / Idle). The foot is also the slot for
// E8's "why capped" line (`Row.capNote`), which replaces the status when set. The accessible name is its own text.
import { memo, type CSSProperties } from 'react';
import { MonsterSprite } from '../art05';
import { ROLE_NAMES } from '../describe';
import { CrewIcon } from './Popover';
import { num, RARITY_LABEL, type Row } from './model';

/** The idle frame of a monster strip, cropped to a bust in a square box (the file's polaroid). */
export const BUST: CSSProperties = { backgroundSize: '300% 150%', backgroundPosition: '12.5% 16%' };
/** The same frame in the card's 6:5 portrait: head and shoulders. */
export const PORTRAIT: CSSProperties = { backgroundSize: '300% 180%', backgroundPosition: '12.5% 6%' };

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
      <MonsterSprite look={m.look} type={m.type} style={PORTRAIT} className="cr-face" />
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
