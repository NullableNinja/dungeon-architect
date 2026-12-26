// E3c · the season room (doc 72 §8–§9, doc 73 §11): the pass (Payroll Track free, Executive Track locked until the app),
// the season album in the Swag Binder with Swap, the 7-week calendar, and The Year in Review finale. Engine:
// src/v04/engine/liveEvents/season. The host (E3's Events hub) mounts it behind featureOn('liveEvents').
import { useEffect, useState } from 'react';
import type { CompanyState } from '../../../engine/company';
import {
  ALBUM, PASS, albumOf, behindPace, claimAllTiers, claimTier, daysLeft, duplicatePoints, executiveReward, finaleDay,
  getSeason, pageDone, payrollReward, seasonOfDay, seasonPlanForDay, seasonStartDay, seasonWeeks, starOf, stickersHeld, swapFor, swapPrice,
  themeOf, tierOf, tradeInDuplicates, unclaimedTiers, openSwagBag, ackFinale, type FiledPrize, type SeasonId,
} from '../../../engine/liveEvents/season';
import { EVENT_TEXT } from '../../../engine/liveEvents/names';
import { FootBar, KitButton, LockChip, PaperTabs, RoomHead, Section } from '../../kit';
import { paidLabel, rewardLabel, shortDate, stars } from './text';
import { playSeasonFinaleCue } from './cue';
import './season.css';
import { useCue, useMusicRoute } from '../../music';

export interface SeasonProps {
  company: CompanyState;
  /** The player's local day number (`dayNumber(localDateKey(new Date()))`). */
  localDay: number;
  /** Epoch ms, for Expedites. */
  now: number;
  onChange: (c: CompanyState) => void;
  /** "Defend": back to the frontier raid (where Swag Bags and Merit come from). */
  onDefend?: () => void;
}
type Tab = 'pass' | 'album' | 'calendar';

/** The one-line season card for the Events hub and the Memo (plain ink: "Season 1 runs until 14 Feb"). */
export function SeasonStrip({ company, localDay, onOpen }: { company: CompanyState; localDay: number; onOpen?: () => void }) {
  const season = seasonOfDay(localDay);
  if (season < 1) return <div className="sz-room sz-card" data-season-strip="pre"><h3>Season 1 · {themeOf(1).name}</h3><small>Starts Monday {shortDate(seasonStartDay(1))}</small></div>;
  const plan = seasonPlanForDay(localDay); const s = getSeason(company); const tier = s ? tierOf(s.merit) : 0;
  return <div className="sz-room sz-card sz-strip" data-season-strip={season}>
    <span><h3>Season {season} · {plan.seasonName}</h3><small>Week {plan.seasonWeek} of 7 · runs until {shortDate(finaleDay(season))}</small></span>
    {onOpen ? <button type="button" className="sz-btn sz-btn--outline" onClick={onOpen}>Tier {tier} of {PASS.tiers}</button> : <b>Tier {tier} of {PASS.tiers}</b>}
    <div className="sz-meter" aria-hidden="true"><i style={{ width: `${(100 * tier) / PASS.tiers}%` }} /></div>
  </div>;
}

export function SeasonScreen(p: SeasonProps) {
  const [tab, setTab] = useState<Tab>('pass');
  const [note, setNote] = useState<string | null>(null);
  const s = getSeason(p.company);
  const season = seasonOfDay(p.localDay);
  const finale = s?.pendingFinale;
  useMusicRoute('events'); // E7: the season room plays the events music
  const act = (f: () => { company: CompanyState; msg?: string }) => {
    try { const r = f(); p.onChange(r.company); setNote(r.msg ?? null); } catch (e) { setNote((e as Error).message); }
  };
  if (season < 1 || !s) return <section className="sz-room" data-season-room="pre">
    <div className="sz-card"><h2>Season 1 · {themeOf(1).name}</h2>
      <p>Seasons run for 7 weeks: four headline events, two encores, then The All-Hands and the season finale.</p>
      <small>{season < 1 ? `Season 1 starts Monday ${shortDate(seasonStartDay(1))}.` : 'Your first season starts with your first event.'}</small></div>
  </section>;
  const plan = seasonPlanForDay(p.localDay); const tier = tierOf(s.merit);
  return <section className="sz-room" data-season-room={season}>
    <RoomHead title={`Season ${season}`} sub={<>{plan.seasonName} · week {plan.seasonWeek} of 7 · runs until {shortDate(finaleDay(season))}</>}
      actions={<span className="sz-tierpill" data-season-tier={tier}>Tier {tier} of {PASS.tiers}</span>} />
    <div className="sz-meter sz-meter--head" aria-hidden="true"><i style={{ width: `${(100 * tier) / PASS.tiers}%` }} /></div>
    <PaperTabs label="Season" value={tab} onChange={t => { setTab(t); setNote(null); }}
      items={[{ id: 'pass', label: 'Pass', badge: unclaimedTiers(s).length > 0 }, { id: 'album', label: 'Album', badge: (p.company.liveEvents?.swag ?? 0) > 0 }, { id: 'calendar', label: 'Calendar' }] as const} />
    {note && <p className="sz-card" role="status" data-season-note>{note}</p>}
    {tab === 'pass' && <PassTab {...p} act={act} />}
    {tab === 'album' && <AlbumTab {...p} act={act} />}
    {tab === 'calendar' && <CalendarTab localDay={p.localDay} />}
    {finale && <YearInReview company={p.company} onClose={() => p.onChange(ackFinale(p.company))} />}
  </section>;
}

type Act = (f: () => { company: CompanyState; msg?: string }) => void;

function PassTab({ company, localDay, now, act }: SeasonProps & { act: Act }) {
  const s = getSeason(company)!;
  const tier = tierOf(s.merit); const open = unclaimedTiers(s);
  const into = s.merit - tier * PASS.meritPerTier;
  return <>
    <div className="sz-card" data-pass-merit={s.merit}>
      <div className="sz-page-head"><h3>Merit {s.merit} · tier {tier} of {PASS.tiers}</h3><small>{tier < PASS.tiers ? `${into} / ${PASS.meritPerTier} to tier ${tier + 1}` : 'Every tier reached'}</small></div>
      <div className="sz-meter" aria-hidden="true"><i style={{ width: `${tier < PASS.tiers ? into : 100}%` }} /></div>
      <small>{PASS.meritPerStep} Merit for every step you claim on the weekly event track.{behindPace(s, localDay) ? ' Catching up: double Merit until you reach the season pace.' : ''}</small>
    </div>
    <div className="sz-tier sz-tier--head" aria-hidden="true"><span className="sz-lv">Tier</span><b>Payroll Track · free</b><span className="sz-exec-head">Executive Track<LockChip what="Comes with the app" /></span></div>
    <div className="sz-list" role="list">
      {Array.from({ length: PASS.tiers }, (_, i) => i + 1).map(t => {
        const free = payrollReward(t), paid = executiveReward(t);
        const reached = t <= tier, got = s.claimed.includes(t);
        return <div key={t} role="listitem" className={`sz-tier${reached ? ' is-reached' : ''}${t === tier + 1 ? ' is-next' : ''}`} data-tier={t}>
          <span className="sz-lv">{t}</span>
          <span className="sz-cell"><span>{rewardLabel(free)}</span>
            {got ? <small>Claimed</small> : reached ? <KitButton className="sz-claim" onClick={() => act(() => { const r = claimTier(company, t, now); return { company: r.company, msg: `Tier ${t}: ${paidLabel(r.paid)}` }; })}>Claim</KitButton> : <small>Payroll Track</small>}
          </span>
          <span className="sz-cell is-exec" aria-label={`Executive Track: ${rewardLabel(paid)}. Comes with the app`}><span><span className="sz-lock" aria-hidden="true">🔒 </span>{rewardLabel(paid)}</span></span>
        </div>;
      })}
    </div>
    <FootBar count={open.length} label={open.length === 1 ? 'tier to claim' : 'tiers to claim'}>
      <KitButton variant="primary" reason={open.length ? undefined : 'Nothing to claim yet. Unclaimed tiers also arrive by themselves at the finale.'}
        onClick={() => act(() => { const r = claimAllTiers(company, now); return { company: r.company, msg: `Claimed ${r.paid.length} tier${r.paid.length > 1 ? 's' : ''}` }; })}>Claim all</KitButton>
    </FootBar>
  </>;
}

function Sticker({ album, index, onTap }: { album: { have: number[] }; index: number; onTap?: () => void }) {
  const n = album.have[index] ?? 0; const st = starOf(index); const pageName = (i: number) => i % ALBUM.perPage + 1;
  return <button type="button" className={`sz-sticker${n ? '' : ' is-missing'}`} onClick={onTap} data-sticker={index}
    aria-label={`Sticker ${pageName(index)} of ${ALBUM.perPage}, ${st} star${st > 1 ? 's' : ''}, ${n ? (n > 1 ? `have it, ${n - 1} spare` : 'have it') : 'missing'}`}>
    {n ? pageName(index) : '?'}<span className="sz-star">{stars(st)}</span>{n > 1 && <span className="sz-dup">+{n - 1}</span>}
  </button>;
}

function prizeLine(prizes: FiledPrize[], pages: readonly string[]): string {
  return prizes.map(x => (x.album ? 'Album done: Legendary Chest and the season frame' : `${pages[x.page!]} page filed: +${x.gems} gems and a Supply Crate`)).join(' · ');
}

function AlbumTab({ company, localDay, act, onDefend }: SeasonProps & { act: Act }) {
  const [swapping, setSwapping] = useState(false);
  const [reveal, setReveal] = useState<{ stickers: { index: number; fresh: boolean }[]; prizes: FiledPrize[] } | null>(null);
  const s = getSeason(company)!;
  const plan = seasonPlanForDay(localDay); const theme = themeOf(plan.season);
  const id: SeasonId = theme.id; const album = albumOf(s, id);
  const bags = company.liveEvents?.swag ?? 0; const spare = duplicatePoints(album);
  const open = () => act(() => { const r = openSwagBag(company, localDay); setReveal({ stickers: r.stickers, prizes: r.prizes }); return { company: r.company }; });
  return <>
    <div className="sz-card sz-strip">
      <span><h3>{theme.name} album · {stickersHeld(album)} of {ALBUM.pages * ALBUM.perPage}</h3><small>{s.swapPoints} Swap Points{spare ? ` · spares worth ${spare}` : ''}</small></span>
      <KitButton variant="outline" onClick={() => setSwapping(true)}>Swap</KitButton>
    </div>
    {theme.pages.map((name, page) => {
      const have = album.have.slice(page * 9, page * 9 + 9).filter(n => n > 0).length;
      return <div key={name} className="sz-card" data-page={page}>
        <Section title={<>{name}{plan.featuredPages.includes(page) && <span className="sz-feat"> · featured ×2 this week</span>}</>}
          aside={`${pageDone(album, page) ? 'Page filed' : `${have} of 9`} · +${ALBUM.pageGems} gems · Supply Crate`}>
          <div className="sz-grid">{Array.from({ length: 9 }, (_, i) => <Sticker key={i} album={album} index={page * 9 + i} />)}</div>
        </Section>
      </div>;
    })}
    <p className="sz-muted">Album prize: Legendary Chest and {theme.frame.name}. Nothing expires: unfinished pages wait for the season to come back.</p>
    <FootBar count={bags} label={`Swag Bag${bags === 1 ? '' : 's'}`}>
      {bags ? <KitButton variant="primary" sub="3 stickers" onClick={open}>Open {bags > 1 ? 'a' : 'the'} Swag Bag</KitButton>
        : <KitButton variant="primary" sub="Swag Bags come from the event track" reason={onDefend ? undefined : 'Swag Bags come from the event track'} onClick={onDefend}>Defend</KitButton>}
    </FootBar>
    {swapping && <div className="sz-ceremony" role="dialog" aria-label="Swag Swap">
      <button type="button" className="sz-btn sz-skip" onClick={() => setSwapping(false)}>Close</button>
      <div className="sz-ceremony-body sz-sheet">
        <h2>Swag Swap · {s.swapPoints} points</h2>
        <div className="sz-row"><span>Trade in spares (a spare N★ = N points)</span>
          <button type="button" className="sz-btn sz-btn--outline" disabled={!spare} onClick={() => act(() => { const r = tradeInDuplicates(company, id); return { company: r.company, msg: `+${r.points} Swap Points` }; })}>+{spare}</button></div>
        <div className="sz-grid">
          {album.have.map((n, i) => (n ? null : <button key={i} type="button" className="sz-sticker is-missing" data-swap={i} aria-label={`${theme.pages[Math.floor(i / 9)]} ${i % 9 + 1}, ${starOf(i)} star, ${swapPrice(i)} points`}
            disabled={s.swapPoints < swapPrice(i)} onClick={() => act(() => { const r = swapFor(company, id, i); return { company: r.company, msg: r.prizes.length ? prizeLine(r.prizes, theme.pages) : `${theme.pages[Math.floor(i / 9)]} ${i % 9 + 1} is in your album` }; })}>
            {swapPrice(i)}<span className="sz-star">{stars(starOf(i))}</span></button>))}
        </div>
        <small className="sz-on-dark">Pick any missing sticker: 10 / 15 / 22 / 32 / 45 points for 1★–5★. The last sticker never depends on luck.</small>
      </div>
    </div>}
    {reveal && <div className="sz-ceremony" role="dialog" aria-label="Swag Bag opened">
      <button type="button" className="sz-btn sz-skip" onClick={() => setReveal(null)}>Skip</button>
      <div className="sz-ceremony-body">
        <h2>Swag Bag</h2>
        <div className="sz-reveal">{reveal.stickers.map((x, k) => <div key={k} className={`sz-sticker${x.fresh ? ' is-new' : ''}`} data-reveal={x.index}>
          {x.index % 9 + 1}<span className="sz-star">{stars(starOf(x.index))}</span></div>)}</div>
        <p>{reveal.stickers.map(x => `${theme.pages[Math.floor(x.index / 9)]}: ${x.fresh ? 'new' : `spare (+${starOf(x.index)} point${starOf(x.index) > 1 ? 's' : ''} to trade in)`}`).join(' · ')}</p>
        {reveal.prizes.length > 0 && <p><b>{prizeLine(reveal.prizes, theme.pages)}</b></p>}
        {bags > 0 ? <button type="button" className="sz-btn" onClick={open}>Open the next bag · {bags} left</button> : <button type="button" className="sz-btn" onClick={() => setReveal(null)}>Done</button>}
      </div>
    </div>}
  </>;
}

function CalendarTab({ localDay }: { localDay: number }) {
  const season = seasonOfDay(localDay); const now = seasonPlanForDay(localDay);
  const weeks = seasonWeeks(season); const theme = themeOf(season);
  return <>
    <div className="sz-card"><h3>Season {season} · {theme.name}</h3><small>{shortDate(seasonStartDay(season))} – {shortDate(finaleDay(season))} · {daysLeft(season, localDay) ? `${daysLeft(season, localDay)} days to the finale` : 'The finale is today'}</small></div>
    <div className="sz-list" role="list">{weeks.map(w => {
      const start = seasonStartDay(season) + (w.seasonWeek - 1) * 7;
      const cls = w.week === now.week ? ' is-now' : w.week < now.week ? ' is-past' : '';
      return <div key={w.week} role="listitem" className={`sz-week${cls}`} data-week={w.seasonWeek}>
        <span><b>Week {w.seasonWeek}</b><br /><small>{shortDate(start)}</small></span>
        <span><b>{EVENT_TEXT[w.headline].name}{w.encore ? ' (encore)' : ''}{w.finale ? ' + season finale' : ''}</b><br />
          <small>Featured: {w.featuredPages.map(i => theme.pages[i]).join(' + ')}{w.flashes.some(f => f.id === 'casual_friday') ? ' · Casual Friday' : ''}</small></span>
      </div>;
    })}</div>
    <small className="sz-muted">Next season: {themeOf(season + 1).name}, from {shortDate(seasonStartDay(season + 1))}.</small>
  </>;
}

/** The Year in Review (doc 72 §8.4): skippable, the button live at once, settling into what / why / next. */
export function YearInReview({ company, onClose }: { company: CompanyState; onClose: () => void }) {
  const f = getSeason(company)?.pendingFinale;
  useCue(f ? `season-finale:${company.seed}:${f.season}` : null, 'season_finale'); // E7: the finale's sound and stinger
  if (!f) return null;
  const theme = themeOf(f.season), next = themeOf(f.season + 1);
  return <div className="sz-ceremony" role="dialog" aria-label="The Year in Review" data-finale={f.season}>
    <button type="button" className="sz-btn sz-skip" onClick={onClose}>Skip</button>
    <div className="sz-ceremony-body">
      <small className="sz-on-dark">The All-Hands · Season {f.season} finale</small>
      <h2>The Year in Review</h2>
      <div className="sz-summary">
        <span>{theme.name} pass</span><b>Tier {f.tier} of {PASS.tiers}</b>
        <span>Merit earned</span><b>{f.merit}</b>
        <span>Album</span><b>{f.stickers} of 36 · {f.pagesFiled} page{f.pagesFiled === 1 ? '' : 's'} filed</b>
        <span>Paid by itself</span><b>{f.autoClaimed.length ? `${f.autoClaimed.length} unclaimed tier${f.autoClaimed.length > 1 ? 's' : ''}` : 'Nothing was waiting'}</b>
        {f.frame && <><span>Album done</span><b>{theme.frame.name}</b></>}
      </div>
      <p>Nothing is lost: unfinished pages wait for {theme.name} to return, and Swap Points carry over.</p>
      <p><b>Next: {next.name}</b> starts Monday.</p>
      <button type="button" className="sz-btn" onClick={onClose}>On to {next.name}</button>
    </div>
  </div>;
}
