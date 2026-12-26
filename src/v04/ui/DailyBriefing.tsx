import { useEffect, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { DAILY_REWARD, claimObjective, claimableCount, ensureDaily, localDateKey, objectiveDone, objectiveProgress, type DailyObjective, type DailyState } from '../engine/daily';
import { Drawer } from './paper';
import { objectiveFlavor } from '../engine/text07'; // v0.7 art plumbing: daily.json flavour subtitles
import type { Act } from './act';
import { TodaysJobMemoEntry } from './liveEvents/TodaysJob'; // E3: the file itself, not the index (small entry bundle)
import { withReward } from './reward/store'; // v0.8 WP-06
import { claimMoment } from './reward/moments'; // v0.8 WP-06
import { ClassGlyph, classGlyphUrl, companyArtUrl } from './art05'; // Paper Material batch 4: Briefing clipboard and objective icons
import './v07.css';

const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);
/** Batch 4 art: a 40 px icon for an objective kind, the streak or the claimed seal (nothing when the art is absent). */
function BriefingIcon({ id, className = 'v7-objective-icon' }: { id: string; className?: string }) {
  const url = companyArtUrl(id);
  return url ? <img className={className} src={url} alt="" aria-hidden="true" draggable={false} width={40} height={40} /> : null;
}
const className = (id: string | undefined) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? 'adventurer';
/** Plain wording for one objective. */
export function objectiveText(o: DailyObjective): string {
  switch (o.kind) {
    case 'down': return `Down ${o.target} ${plural(o.target, 'hero', 'heroes')}`;
    case 'down_class': return `Down ${o.target} ${className(o.classId)} ${plural(o.target, 'hero', 'heroes')}`;
    case 'win': return `Win ${o.target} ${plural(o.target, 'raid')}`;
    case 'upgrade': return `Upgrade or build ${o.target} rooms or traps`;
    case 'hire': return `Hire ${o.target} ${plural(o.target, 'monster')}`;
    case 'merge': return `Merge ${o.target} ${plural(o.target, 'time')}: gear at the Forge or crew Mergers`; // v0.9.2 R-055
    case 'chest': return 'Buy and open a chest in the Treasury';
    case 'collect': return 'Collect supervisor income';
    case 'traps': return `Herd parties through ${o.target} of your traps`;
  }
}

/** Today's briefing as shown: the stored one, or (before it is stored) a preview rolled the same way. */
const briefingFor = (c: CompanyState, date: string): DailyState => (c.daily?.date === date ? c.daily : ensureDaily(c, date).daily!);
/** Roll and store today's briefing once the screen is up (a new local day re-rolls it). */
function useBriefing(company: CompanyState, act: Act, date: string) {
  const stored = company.daily?.date;
  useEffect(() => { if (stored !== date) act(c => ensureDaily(c, date)); }, [stored, date, act]);
}

/**
 * v0.7 Daily Shift Briefing (design §7): the list of today's three objectives with claim buttons, the all-three
 * Supply Crate and the 7-day streak. `today` is a yyyy-mm-dd key (defaults to the device's local date).
 */
export function DailyBriefingPanel({ company, act, today }: { company: CompanyState; act: Act; today?: string }) {
  const date = today ?? localDateKey(new Date());
  useBriefing(company, act, date);
  const daily = briefingFor(company, date);
  const view = { ...company, daily };
  const done = daily.claimed.filter(Boolean).length;
  const streakDay = daily.streak % DAILY_REWARD.streakDays;
  const header = companyArtUrl('clipboard_header');
  return <div className="v7-clipboard" data-date={date}>
    {header && <div className="v7-clipboard-head" data-art="true">
      <img src={header} alt="" aria-hidden="true" draggable={false} width={512} height={128} />
      <span><b>Today's Briefing</b><small>{date}</small></span>
    </div>}
    <ul className="v7-objectives">
      {daily.objectives.map((o, i) => {
        const progress = objectiveProgress(view, o), ready = !daily.claimed[i] && objectiveDone(view, o);
        const state = daily.claimed[i] ? 'claimed' : ready ? 'ready' : 'open';
        return <li key={o.id} className="v7-objective" data-state={state} data-kind={o.kind}>
          {o.kind === 'down_class' && o.classId && classGlyphUrl(o.classId) ? <ClassGlyph classId={o.classId} size={40} className="v7-objective-icon" /> : <BriefingIcon id={`objective_${o.kind}`} />}{/* doc 60: a class objective shows that class's glyph */}
          <b>{objectiveText(o)}</b>
          {objectiveFlavor(o) && <em className="v7-dim">{objectiveFlavor(o)}</em>}
          <div className={`v7-bar ${progress >= o.target ? 'done' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={o.target} aria-valuenow={progress}>
            <i style={{ width: `${(100 * progress) / o.target}%` }} /></div>
          <small>{progress}/{o.target} · reward {DAILY_REWARD.perObjective} gems</small>
          {daily.claimed[i] ? <span className="v7-badge quiet"><BriefingIcon id="briefing_claimed" className="v7-seal-icon" />Filed</span>
            : <button type="button" className="v7-btn" disabled={!ready} onClick={() => act(withReward(c => claimObjective(ensureDaily(c, date), i), (b, a) => claimMoment(b, a, { key: `daily:${b.seed}:${date}:${i}`, title: 'Objective filed', subtitle: objectiveText(o) })), 'coin')}>Claim</button>}{/* v0.8 WP-06 */}
        </li>;
      })}
    </ul>
    <TodaysJobMemoEntry company={company} act={act} />{/* E3 doc 72 §5.5: Today's Job while an event runs; nothing otherwise */}
    <div className="v7-briefing-foot">
      <span>{done}/{daily.objectives.length} filed today · all three: a free Supply Crate</span>
      <span><BriefingIcon id="briefing_streak" className="v7-seal-icon" />Streak: {daily.streak} {plural(daily.streak, 'day')} · every {DAILY_REWARD.streakDays}th complete day pays +{DAILY_REWARD.streakGems} gems</span>
      <span className="v7-streak" aria-label={`${streakDay} of ${DAILY_REWARD.streakDays} days toward the streak bonus`}>
        {Array.from({ length: DAILY_REWARD.streakDays }, (_, k) => <i key={k} data-on={k < streakDay || (streakDay === 0 && daily.streak > 0)} />)}
      </span>
      <span className="v7-dim">A new briefing arrives every day at midnight, local time. Anything finished and not claimed is filed for you.</span>
    </div>
  </div>;
}

/** Home-screen clipboard: "Today's Briefing · 1/3", opening the briefing in a drawer. */
export function DailyBriefingCard({ company, act, today }: { company: CompanyState; act: Act; today?: string }) {
  const date = today ?? localDateKey(new Date());
  useBriefing(company, act, date);
  const [open, setOpen] = useState(false);
  const daily = briefingFor(company, date);
  const ready = claimableCount({ ...company, daily });
  const done = daily.claimed.filter(Boolean).length;
  return <>
    <button type="button" className="v7-entry v7-clipboard" aria-haspopup="dialog" onClick={() => setOpen(true)} data-ready={ready}>
      <b>Today’s Briefing · {done}/{daily.objectives.length}</b>
      <small>{daily.objectives.map(objectiveText).join(' · ')}</small>
      {ready > 0 ? <span className="v7-badge">{ready} to claim</span> : <span className="v7-badge quiet">Streak {daily.streak}</span>}
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="Daily Shift Briefing">
      <DailyBriefingPanel company={company} act={act} today={date} />
    </Drawer>
  </>;
}
