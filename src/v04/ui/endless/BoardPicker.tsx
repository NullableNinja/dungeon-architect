/**
 * E2 · the board and layout picker (doc 71 §3.1–3.2): 50 boards, 10 layouts each. Boards still to earn show how to earn
 * them; sizes still closed say so. Choosing resets the floor plan to the board's standard kit, and the picker says
 * what that gives back before you confirm. The thumbnails are schematic plans (the doc's catalogue exception to the
 * live-diorama rule); the board itself is shown on the live diorama on the Endless home.
 */
import { useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { SHAPE_TEXT } from '../../engine/board';
import { themeText } from '../../engine/content05';
import { abbreviate } from '../../engine/format';
import {
  BOARDS, LAYOUTS, catalogueLayout, chooseBlock, chooseBoard, choosePreview, earnedBoards, layoutOpen, tierOf, unlockLine,
  type BoardDef, type BoardId, type LayoutId,
} from '../../engine/endless';
import type { Act } from '../act';
import { KitButton, Section } from '../kit';

const GROUPS: { id: BoardDef['group']; name: string }[] = [
  { id: 'basement', name: 'Basement' }, { id: 'hq', name: 'Headquarters biomes' }, { id: 'postal', name: 'Postal Service' },
  { id: 'kitchen', name: 'Kitchen' }, { id: 'spokes', name: 'Spokes showcases' },
];
export const kitName = (kit: BoardDef['kit']) => (kit === 'postal' ? 'Postal Service' : kit === 'kitchen' ? 'Kitchen' : themeText(kit).name);
export const boardName = (b: BoardDef) => `${kitName(b.kit)} · ${SHAPE_TEXT[b.shape].name}`;
export const layoutName = (id: LayoutId) => `${id.replace('m', '')} tiles${id.endsWith('m') ? ', mirrored' : ''}`;

/** A small schematic of a floor plan: its stops and corridors. */
export function PlanSketch({ board, layout, size = 72 }: { board: BoardId; layout: LayoutId; size?: number }) {
  const l = catalogueLayout(board, layout);
  const h = size * l.aspect;
  return <svg className="ed-sketch" width={size} height={h} viewBox={`0 0 1 ${l.aspect}`} aria-hidden="true">
    {l.links.flatMap((to, i) => to.map(j => <line key={`${i}-${j}`} x1={l.pos[i]!.x} y1={l.pos[i]!.y} x2={l.pos[j]!.x} y2={l.pos[j]!.y} />))}
    {l.pos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 0.045 : 0.025} className={i === 0 ? 'start' : undefined} />)}
  </svg>;
}

export function BoardPicker({ company, act, onDone }: { company: CompanyState; act: Act; onDone: () => void }) {
  const e = company.endless!;
  const earned = useMemo(() => new Set(earnedBoards(company)), [company]);
  const [board, setBoard] = useState<BoardId>(e.board);
  const [layout, setLayout] = useState<LayoutId>(e.layout);
  const chooseRef = useRef<HTMLDivElement>(null);
  // After picking a board, bring the layout row and the confirm panel into view (the list is long on a phone).
  const pick = (id: BoardId) => { setBoard(id); chooseRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); };
  const tier = tierOf(company);
  const block = chooseBlock(company, board, layout);
  const preview = !block ? choosePreview(company, board, layout) : null;
  return <section className="ed-picker" aria-label="Boards and layouts" data-endless-boards>
    <p className="v8-hint">{earned.size} of {BOARDS.length} boards yours · {LAYOUTS.length} layouts each. Clear dungeons and hold Overtime floors to earn more.</p>
    {GROUPS.map(g => <Section key={g.id} className="ed-group" title={g.name} aside={`${BOARDS.filter(b => b.group === g.id && earned.has(b.id)).length} of ${BOARDS.filter(b => b.group === g.id).length} yours`}>
      <ul className="ed-boards">
        {BOARDS.filter(b => b.group === g.id).map(b => {
          const mine = earned.has(b.id);
          return <li key={b.id}><button type="button" className="ed-board" data-board={b.id} aria-pressed={board === b.id} disabled={!mine}
            onClick={() => pick(b.id)}>
            <PlanSketch board={b.id} layout="24" size={44} />
            <span><b>{boardName(b)}</b><small>{mine ? (e.board === b.id ? 'Your board now' : 'Yours') : unlockLine(b)}</small></span>
          </button></li>;
        })}
      </ul>
    </Section>)}
    <Section className="ed-group" title="Layout" aside="size and mirror">
      <div className="ed-layouts" role="group" aria-label="Layouts">
        {LAYOUTS.map(l => <button key={l.id} type="button" className="ed-layout" data-layout={l.id} aria-pressed={layout === l.id} disabled={!layoutOpen(l, tier)}
          onClick={() => setLayout(l.id)}>{layoutName(l.id)}</button>)}
      </div>
      <p className="v8-hint">Bigger boards fit more traps and rooms, but parties find more campfires and shrines and take longer to walk.</p>
    </Section>
    <div className="ed-choose" role="status" ref={chooseRef}>
      <PlanSketch board={board} layout={layout} size={96} />
      <div>
        <b>{boardName(BOARDS.find(b => b.id === board)!)} · {layoutName(layout)}</b>
        {block ? <small>{block}</small> : <small>Your floor plan resets to this board’s standard kit.
          {preview && preview.refundGold > 0 ? ` You get ${abbreviate(preview.refundGold)} gold back.` : ''}
          {preview && preview.stocked.length ? ` ${preview.stocked.length} room and trap levels go to the stockroom.` : ''}
          {preview && preview.toBreakRoom.length ? ` ${preview.toBreakRoom.length} monsters go to the break room.` : ''}</small>}
        <KitButton variant="primary" reason={block ?? undefined} data-choose onClick={() => { act(c => chooseBoard(c, board, layout), 'level'); onDone(); }}>Use this board</KitButton>
      </div>
    </div>
  </section>;
}
