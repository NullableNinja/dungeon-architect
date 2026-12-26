// v1.0 S3 (Tommy's mock-up, docs/proposals/redesign-v2/reference/tommy-chatgpt-crew.png): one Crew card, a big
// portrait on a soft rarity wash with the dungeon tag (D13 or Idle) in its corner, then the name, "Lv 26 · Tank",
// "30.0K Power" and a footer line with where they work. The footer is also the slot for the E8 "why capped" line
// (`Row.capNote`), which replaces the posting line when it is set. A "something to do" stamp, a pin and the select
// check sit over the portrait. Its accessible name is its own text, so the name always contains what is on screen.
import { memo, type CSSProperties } from 'react';
import { MonsterSprite } from '../art05';
import { ROLE_NAMES } from '../describe';
import { CrewIcon } from './Popover';
import { num, RARITY_LABEL, type Row } from './model';

/** The idle frame of a monster strip, cropped to a bust in a square box (the file's polaroid). */
export const BUST: CSSProperties = { backgroundSize: '300% 150%', backgroundPosition: '12.5% 16%' };
/** The same frame in the card's 6:5 portrait: head and shoulders, a little closer than the polaroid. */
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
  const tag = post ? `D${post.n}` : 'Idle';
  const body = <>
    <span className="cr-art">
      <MonsterSprite look={m.look} type={m.type} style={PORTRAIT} className="cr-face" />
      <span className={`cr-tag${post ? '' : ' is-idle'}`} aria-hidden="true">{tag}</span>
      {row.pinned && <span className="cr-lock"><CrewIcon name="lock" /><span className="ds-sr">pinned, </span></span>}
    </span>
    <span className="cr-name">{row.name}</span>
    <span className="ds-sr">, {row.typeName}, {RARITY_LABEL[row.rarity]}, </span>
    <span className="cr-meta">Lv {m.level}<span className="ds-sr">{row.atCap ? ' (max)' : ''}</span> · {ROLE_NAMES[row.role]}</span>
    <span className="ds-sr">, </span>
    <span className="cr-pwr"><Num v={row.power} /> Power</span>
    <span className="ds-sr">, </span>
    <span className={`cr-where${row.capNote ? ' is-capped' : post ? '' : ' is-idle'}`} data-cap-slot>
      {row.capNote ?? (post ? `D${post.n}` : 'Break room')}
      {!row.capNote && <span className="ds-sr">{post ? ` · ${post.place}, ${post.dungeon}` : ', not posted'}</span>}
    </span>
    {row.todo && <><span className="cr-todo" aria-hidden="true">{row.todo === 'merge' ? '3' : '!'}</span><span className="ds-sr">{row.todo === 'merge' ? ', a Merger is ready' : ', can choose a career'}</span></>}
    <span className="cr-check" aria-hidden="true" />
  </>;
  if (as === 'div') return <span className="cr-tile is-static" data-r={row.rarity}>{body}</span>;
  return <button type="button" className="cr-tile ds-press" data-uid={row.uid} data-monster-tile data-r={row.rarity} data-todo={row.todo ?? undefined}
    aria-pressed={selecting ? selected : undefined} onClick={() => onTap?.(row.uid)}>{body}</button>;
});
