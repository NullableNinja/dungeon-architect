// Package B prototype 02: one Org Chart tile, a polaroid in a rarity frame. Level tab, posting chip (D5 or Idle), XP
// bar, power, copies toward a Merger (3/3 turns teal), a "something to do" stamp, a pin and the select check.
// Its accessible name is its own text (a visually hidden name and posting around the visible parts), so the name
// always contains what is on screen.
import { memo, type CSSProperties } from 'react';
import { MonsterSprite } from '../art05';
import { ROLE_NAMES } from '../describe';
import { CrewIcon } from './Popover';
import { num, RARITY_LABEL, type Row } from './model';

/** The idle frame of a monster strip, cropped to a bust (the prototype's 300% × 150% at 12.5% 16%). */
export const BUST: CSSProperties = { backgroundSize: '300% 150%', backgroundPosition: '12.5% 16%' };

export const MonsterTile = memo(function MonsterTile({ row, selecting = false, selected = false, onTap, as = 'button' }: {
  row: Row; selecting?: boolean; selected?: boolean; onTap?: (uid: string) => void; as?: 'button' | 'div';
}) {
  const { m, post } = row;
  const body = <>
    <span className="ds-sr">{row.name}, {row.typeName}, {ROLE_NAMES[row.role]}, {RARITY_LABEL[row.rarity]}, </span>
    <span className="cr-art">
      <MonsterSprite look={m.look} type={m.type} style={BUST} className="cr-face" />
      <span className="cr-lv">Lv {m.level}</span><span className="ds-sr">{row.atCap ? ' (max)' : ''}, </span>
      <span className={`cr-post${post ? '' : ' is-idle'}`}>{post ? `D${post.n}` : 'Idle'}</span>
      <span className="ds-sr">{post ? ` · ${post.place}, ${post.dungeon}, ` : ' in the break room, '}</span>
      {row.pinned && <span className="cr-lock"><CrewIcon name="lock" /><span className="ds-sr">pinned, </span></span>}
    </span>
    <span className="cr-xp" aria-hidden="true"><i style={{ ['--v' as string]: row.xp }} /></span>
    <span className="cr-foot"><span className="ds-sr">power </span><span className="cr-pwr">{num(row.power)}</span>
      {row.copies !== null && <><span className="ds-sr">, </span><span className={`cr-frac${row.copies >= 3 ? ' is-full' : ''}`}>{Math.min(row.copies, 3)}/3</span><span className="ds-sr"> copies toward a Merger</span></>}</span>
    {row.todo && <><span className="cr-todo" aria-hidden="true">{row.todo === 'merge' ? '3' : '!'}</span><span className="ds-sr">{row.todo === 'merge' ? ', a Merger is ready' : ', can choose a career'}</span></>}
    <span className="cr-check" aria-hidden="true" />
  </>;
  if (as === 'div') return <span className="cr-tile is-static" data-r={row.rarity}>{body}</span>;
  return <button type="button" className="cr-tile ds-press" data-uid={row.uid} data-monster-tile data-r={row.rarity} data-todo={row.todo ?? undefined}
    aria-pressed={selecting ? selected : undefined} onClick={() => onTap?.(row.uid)}>{body}</button>;
});
