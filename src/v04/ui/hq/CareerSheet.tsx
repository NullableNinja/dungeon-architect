// S5 (doc 78), the Career sheet (Lane 4 prototype `hq`, Career sheet): opened from the HQ rank card. One ladder of the
// twelve ranks, what the next rank gives (read from the rules), the five attributes with what each raises and a
// ×1 / ×10 / Max chip, "Upgrade toward promotion" (cheapest level first) with its total, and the promotion button
// always there: it files the promotion when the review is ready, else it is disabled with the reason (C8).
// Presentation only: every purchase is the engine's buyAttribute / trainToPromotion / promote.
import type { CompanyState } from '../../engine/company';
import { promote } from '../../engine/actions';
import { CONTENT, rankTitle } from '../../engine/content';
import { MAX_RANK } from '../../engine/data';
import { rankCap } from '../../engine/economy';
import { bulkPlan, runPlan } from '../../engine/empireBulk';
import { careerView, nextUnlock, promotionGains, trainToPromotion } from '../../engine/promotion';
import { introAllows } from '../../engine/intro';
import { CORES, type CoreId } from '../../engine/types';
import { promotionReason } from '../../engine/whyNot';
import type { Act } from '../act';
import { RankBadge, UiIcon } from '../art';
import { coreText } from '../describe';
import { coreStep } from '../empire/Career';
import { useBulkMode } from '../empire/BulkControl';
import { Chip, ChipRow, KitButton, LockChip, Num, SoftWallLine } from '../kit';
import { softWall } from '../../engine/progression'; // E1b: the price wall under a level button
import { rankCapInfo } from './caps';
import { etaText } from './eta';
import './hq.css';

/** What each attribute raises, in words (from CORE_EFFECTS; the exact numbers are in the row's title). */
export const CORE_WHAT: Record<CoreId, string> = {
  might: 'Attack and crit damage', grit: 'HP and defence', hustle: 'Speed and dodge', luck: 'Crit chance and gold found', sorcery: 'Magic and resistance',
};
const MODES = [['max', 'Max affordable'], ['x10', '×10'], ['x1', '×1']] as const;

export function CareerSheet({ company: c, act }: { company: CompanyState; act: Act }) {
  const [mode0, setMode] = useBulkMode('training', 'max'); // Tommy (2026-12-26): Max affordable by default
  const mode = mode0 === 'next' ? 'max' : mode0;
  const v = careerView(c), cap = rankCapInfo(c);
  const full = trainToPromotion(c, true), now = trainToPromotion(c);
  const next = Math.min(MAX_RANK, c.rank + 1);
  const gains = v.atTop ? [] : promotionGains(next, c).filter(g => g.id !== 'training') /* E8: this dungeon's caps */;
  const toGo = Math.max(0, v.needed - v.done);
  const raids = Math.min(v.raids, v.review);
  const reason = v.ready ? null : promotionReason(c);
  const blockedByCap = !v.atTop && cap.capped;
  const unlock = nextUnlock(c.rank);
  return <section className="hq-sheet" aria-label="Career" data-career-sheet>
    <p className="hq-sheet-why">{rankTitle(c.rank)} · rank {c.rank} of {MAX_RANK}. Promotion makes every monster stronger.</p>

    <ol className="hq-ladder" aria-label="The ranks" tabIndex={0}>{Array.from({ length: MAX_RANK }, (_, i) => i + 1).map(r =>
      <li key={r} className={r < c.rank ? 'is-past' : r === c.rank ? 'is-now' : r === c.rank + 1 ? 'is-next' : 'is-future'} aria-current={r === c.rank ? 'step' : undefined}
        title={rankTitle(r)}><RankBadge rank={r} /><span>{r}</span></li>)}</ol>

    {!v.atTop && <div className="hq-gives" data-next-rank={next}>
      <h3>Rank {next} gives</h3>
      <ul>{gains.map(g => <li key={g.id}>{g.text}</li>)}</ul>
      <span className="hq-gives-chips"><LockChip what={`Upgrade cap Lv ${rankCap(c.rank)} → ${rankCap(next)}`} />
        {cap.risesAt && <span data-rank-cap-chip><LockChip kind="rank" cap={cap.cap} dungeon={cap.risesAt} /></span>}</span>
      {blockedByCap && <p className="hq-cap-why" data-cap-why>{cap.why}</p>}
    </div>}

    <div className="hq-attr-head"><h3>Attributes</h3>
      <ChipRow label="How many levels a tap buys">{MODES.map(([m, l]) => <Chip key={m} pressed={mode === m} onClick={() => setMode(m)}>{l}</Chip>)}</ChipRow></div>
    <p className="hq-attr-sub">Every monster gets these. <LockChip what={`Upgrade cap Lv ${v.cap} · rises with promotion`} /></p>
    <ul className="hq-attrs" aria-label="Attributes">{CORES.filter(core => core === 'might' || introAllows(c, 'hq_other_attributes')).map(core => {
      const level = c.attributes[core], capped = level >= v.cap;
      // Max affordable buys what the wallet covers now; when that is nothing, the button shows one level's price and when
      // it will be affordable (never a price above the wallet as if it could be bought)
      const max = bulkPlan(c, coreStep(core), mode, v.cap - level);
      const plan = !capped && mode === 'max' && !max.count ? bulkPlan(c, coreStep(core), 'x1', 1) : max;
      const name = CONTENT.company.attributes.find(a => a.id === core)?.name ?? core;
      // H1 (Tommy's save at 390): two lines, the levels then the price, so "154K gold" never clips at the edge
      const label = capped ? `At Lv ${v.cap}` : plan.cost === 0 ? 'Free' : `${plan === max && mode === 'max' ? 'Max ' : ''}+${plan.count}`;
      const wait = !capped && !plan.affordable ? etaText(c, plan.cost) : null;
      const why = capped ? 'At this rank’s upgrade cap: promotion raises it' : !plan.affordable ? (wait ? `Affordable ${wait}` : 'Not enough gold') : undefined;
      return <li key={core} className="hq-attr" data-core={core} data-capped={capped || undefined}>
        <UiIcon name={core} />
        <span className="hq-attr-copy" title={coreText(core)}><b>{name} <i className="hq-lv">Lv {level}</i></b><small>{wait ? <span className="hq-wait" data-wait>{wait}</span> : CORE_WHAT[core]}</small></span>
        <KitButton className="hq-attr-buy" data-intro={core === 'might' ? 'hq-might' : undefined} reason={why} sub={capped ? 'rank cap' : plan.cost > 0 ? <><Num value={plan.cost} /> gold</> : `+${plan.count} Lv`}
          onClick={() => act(x => runPlan(x, coreStep(core), plan.count), 'coin')}>
          {label}</KitButton>
        {!capped && <SoftWallLine line={softWall(c, 'rank', core).line} />}
      </li>;
    })}</ul>

    {!v.atTop && !v.ready && toGo > 0 && full.levels > 0 && <KitButton wide className="hq-bulk" data-train-all reason={now.levels ? undefined : 'Not enough gold for the next level'}
      sub={now.levels && now.cost === 0 ? 'Free · cheapest first' : <>{now.levels ? <Num value={now.cost} /> : <Num value={full.cost} />} gold · cheapest first</>} onClick={() => act(x => trainToPromotion(x).after, 'coin')}>
      {now.levels >= full.levels ? `Upgrade toward promotion · +${full.levels} level${full.levels === 1 ? '' : 's'}` : now.levels ? `Upgrade toward promotion · +${now.levels} of ${full.levels}` : `Upgrade toward promotion · ${full.levels} levels`}</KitButton>}

    <div className="hq-meters hq-meters--sheet">
      <span className="hq-meter" data-meter="upgrades"><span>Upgrades this rank</span><span>{v.done} of {v.needed}{v.done >= v.needed ? ' ✓' : ''}</span>
        <i className="hq-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (v.done / v.needed) * 100)}%` }} /></i></span>
      {!v.atTop && <span className="hq-meter" data-meter="review"><span>Review: raids repelled</span><span>{raids} of {v.review}{raids >= v.review ? ' ✓' : ''}</span>
        <i className="hq-bar is-review" aria-hidden="true"><i style={{ width: `${Math.min(100, (raids / Math.max(1, v.review)) * 100)}%` }} /></i></span>}
    </div>

    {!v.atTop && <KitButton wide className="hq-promote" data-promote reason={v.ready ? undefined : blockedByCap ? cap.why : reason ?? 'Not ready yet'}
      sub={v.ready ? `Rank ${next} · ${rankTitle(next)}` : toGo > 0 ? `Upgrade ${toGo} more level${toGo === 1 ? '' : 's'} (every attribute to Lv ${v.cap})` : `Repel ${Math.max(0, v.review - v.raids)} more raid${v.review - v.raids === 1 ? '' : 's'}`}
      onClick={() => act(promote, 'rankup')}>File for promotion</KitButton>}
    {v.atTop && <p className="hq-sheet-why" data-top>The top of the ladder: there is no higher rank.</p>}
    {unlock && <p className="hq-note-line" data-next-unlock>Rank {unlock.rank} ({rankTitle(unlock.rank)}): {unlock.text}.</p>}
  </section>;
}
