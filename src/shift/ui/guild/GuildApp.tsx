/**
 * K1, M4 Guild shell (the lead): the Adventurer's Guild in the isolated shift app, over H1's engine through its view
 * bridge (src/guild/views.ts), with S2's views and S5's battle.
 * - Home (the party is at the Guild): S2's PartyFormation (a draft until all four places are filled), TacticsRules for
 *   one member at a time, the destinations and S2's DispatchCard with the odds and the repeat policy.
 * - Away: where the party is, the next floor and when it is fought, the expected return (a regional `once`), Recall,
 *   and "Watch a floor" (S5's GuildBattle playing the fight the engine will play; watching changes nothing).
 * - Return: S2's ReturnBeat, once per sortie that came home (also after time away), then home again.
 * The clock settles every second (floors are fought as their time comes, the same rule away); saves on every action,
 * every two seconds and when the page hides; a save that can't be read opens a fresh Guild with a note; one live line.
 */
import { ModeIntroOnce } from '../../../intro';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GuildState } from '../../../guild/engine/types';
import { adventurersOf, destinationsOf, fromRule, guildReturn, oddsOf, partyOf, presetView, rulesOf, withFormation } from '../../../guild/views';
import { DispatchCard, destinationLabel } from '../../../guild/ui/DispatchCard';
import { PartyFormation, Puppet } from '../../../guild/ui/PartyFormation';
import { ReturnBeat } from '../../../guild/ui/ReturnBeat';
import { TacticsRules } from '../../../guild/ui/TacticsRules';
import { GuildBattle } from '../../../guild/ui/battle';

/** The watched floor re-renders only when its fight changes: GuildBattle rebuilds its battle (withRuleTags) on every
 *  render, and the stage restarts on a new battle, so the Guild's one-second clock must not reach it. */
const WatchedFloor = memo(GuildBattle);
import { CLASS_NAME } from '../../../guild/ui/stub';
import type { Party, RepeatPolicy } from '../../../guild/ui/types';
import type { PresetId, Role } from '../../../guild/engine/types';
import { PRESETS, ROUTES } from '../../../guild/engine/content';

/** The engine's presets under their labels, for the editor; a label maps back to its id (QA 2 Jan: the label was saved as the id). */
const presetsFor = (role: Role) => Object.fromEntries((Object.keys(PRESETS) as PresetId[]).map(id => [PRESETS[id].name, () => presetView(id, role)]));
const presetIdOf = (label: string | undefined, fallback: PresetId): PresetId => (Object.keys(PRESETS) as PresetId[]).find(id => PRESETS[id].name === label) ?? fallback;
import type { KV } from '../store';
import { GUILD_SAVE_MS, GUILD_TICK_MS, stepGuild, beatDue, beatSeen, expectedBack, nextFloor, openGuild, playWith, recallParty, saveGuild, send, tickGuild, watchFloor, withPlan, withRoster } from './store';
import { bankRoster, sharedRoster } from '../wallet';
import { busyOf, guildDispatchBlock } from '../../../world/engine/busy';
import './guild-shell.css';

const kv: KV = typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const now = () => Date.now();
const clock = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); const m = Math.floor(s / 60); return m ? `${m} min ${s % 60} s` : `${s} s`; };
const full = (p: Party) => [...p.front, ...p.back].every(Boolean);

export function GuildApp({ onHome }: { onHome: () => void }) {
  // M5: the party is the shared roster's heroes and every return pays the roster's one wallet (banked once per return).
  const [opened] = useState(() => {
    const r0 = sharedRoster(kv).state; playWith(r0);
    const o = openGuild(kv, now(), r0), r = bankRoster(kv, { guild: o.state }); playWith(r);
    return { ...o, state: withRoster(o.state, r), gold: r.gold };
  });
  const [wallet, setWallet] = useState(opened.gold);
  const banked = useRef(opened.state.sorties);
  const [g, setG] = useState<GuildState>(opened.state);
  const [note, setNote] = useState(!!opened.failed);
  const [said, setSaid] = useState('');
  const [draft, setDraft] = useState<Party>(() => partyOf(opened.state));
  const [who, setWho] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<RepeatPolicy>('once');
  const [watching, setWatching] = useState(false);
  const [beat, setBeat] = useState(() => beatDue(kv, opened.state));
  const latest = useRef(g); latest.current = g;
  const lastSave = useRef(0);
  const save = useCallback((s: GuildState) => { saveGuild(kv, s); lastSave.current = now(); }, []);
  useEffect(() => { save(opened.state); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = useCallback((given: GuildState, line?: string) => {
    const wasAway = !!latest.current.sortie;
    let next = given;
    if (next.sorties > banked.current && next.lastReport) { // a return: bank it, and read the levels it paid
      banked.current = next.sorties;
      const r = bankRoster(kv, { guild: next }); playWith(r); setWallet(r.gold); next = withRoster(next, r);
    }
    latest.current = next; setG(next); save(next);
    if (line) setSaid(line);
    if (wasAway && !next.sortie && next.lastReport) { setBeat(true); setWatching(false); setSaid(next.lastReport.text || 'The party is back.'); }
  }, [save]);

  // M8: a long absence is fought a slice per frame (H1's settleSome), each slice committed (returns bank, the beat
  // shows) until the Guild has reached now; the screen says so meanwhile.
  const [catching, setCatching] = useState(!!opened.catchingUp);
  useEffect(() => {
    if (!catching) return;
    let id = 0;
    const slice = () => {
      const r = stepGuild(latest.current, now());
      if (r.state !== latest.current) commit(r.state);
      if (r.done) { setCatching(false); return; }
      id = window.requestAnimationFrame(slice);
    };
    id = window.requestAnimationFrame(slice);
    return () => window.cancelAnimationFrame(id);
  }, [catching, commit]);

  // The clock: settle every second (floors fought as their time comes); save every two seconds and when hidden.
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = tickGuild(latest.current, now());
      if (next !== latest.current) commit(next);
      else if (now() - lastSave.current >= GUILD_SAVE_MS) save(latest.current);
    }, GUILD_TICK_MS);
    const hide = () => { if (document.visibilityState === 'hidden') save(tickGuild(latest.current, now())); else commit(tickGuild(latest.current, now())); };
    const leave = () => save(tickGuild(latest.current, now()));
    document.addEventListener('visibilitychange', hide); window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', leave); };
  }, [commit, save]);

  const roster = useMemo(() => adventurersOf(g), [g]);
  const dests = useMemo(() => destinationsOf(g), [g]);
  const dest = dests.find(d => d.id === destId) ?? dests[0]!;
  const odds = useMemo(() => (full(draft) ? oddsOf(g, draft, dest) : { clearPct: 0, risk: 'high' as const, returnMin: 0 }), [g, draft, dest]);
  const nameOf = (id: string) => { const a = roster.find(r => r.id === id); return a ? `${CLASS_NAME[a.classId] ?? a.classId} · ${a.title}` : id; };
  const member = who ? g.roster.find(a => a.id === who) : null;

  const onFormation = (p: Party) => { setDraft(p); if (full(p)) commit(withFormation(latest.current, p)); };
  // L-18 (H1's busyOf): heroes away on an Expedition are greyed in the formation and can't be sent.
  const awayElsewhere = useCallback(() => Object.fromEntries(Object.entries(busyOf(kv, now())).filter(([, b]) => b.where !== 'guild')), []);
  const elsewhere = useMemo(() => awayElsewhere(), [awayElsewhere, g.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  const dispatchNow = () => {
    if (!full(draft)) { setSaid('Fill all four places in the formation first.'); return; }
    const staged = withFormation(latest.current, draft), away = awayElsewhere();
    const block = guildDispatchBlock(staged, away); // L-18: one place per hero
    if (block) { setSaid(block); return; }
    const next = send(staged, dest, repeat, now(), id => !!away[id]);
    if (next.sortie) { setNote(false); commit(next, `The party set out for ${destinationLabel(dest)}.`); } else setSaid('The party could not set out.');
  };
  const back = () => { beatSeen(kv, latest.current); setBeat(false); setDraft(partyOf(latest.current)); };
  const fight = useMemo(() => (watching ? watchFloor(g) : null), [watching, g.sortie?.floor, g.sortie?.runs]); // eslint-disable-line react-hooks/exhaustive-deps
  // Stable across the clock's re-renders (every second), so the watched stage is never reset mid-fight.
  const stopWatching = useCallback(() => setWatching(false), []);
  const routeFloors = g.sortie?.route.kind === 'regional' ? ROUTES[g.sortie.route.id]?.floors ?? 0 : 0; // M8: the floor strip
  const next = nextFloor(g), eta = expectedBack(g), r0 = guildReturn(g);
  // S2's beat reads a recalled party as "done" (H1's bridge now says `recalled`).
  const report = r0; // S2's ReturnBeat says 'recalled' itself ("Called home")

  return <main className="sh-app gs-app" data-mode="guild" data-guild={g.sortie ? 'away' : beat ? 'back' : 'home'} data-seq={g.seq}>
    <header className="sh-top"><b>Adventurer's Guild</b><span data-wallet>{wallet} Gold</span>
      <button type="button" className="sh-link" data-modes onClick={() => { save(tickGuild(latest.current, now())); onHome(); }}>Town</button></header>
    <ModeIntroOnce mode="guild" storage={kv} />{/* S5: a short card on the mode's first entry only */}
    {note && <p className="sh-line sh-note" role="status" data-resume-note>Couldn't read your last Guild, so this one starts fresh.</p>}
    {catching && <p className="sh-line" data-catching-up>Catching up on the floors fought while you were away…</p>}

    {beat && report && <ReturnBeat report={report} destination={dests.find(d => d.id === report.destination)} roster={roster}
      onAgain={() => { back(); const d = dests.find(x => x.id === report.destination); if (d) setDestId(d.id); }} onDone={back} />}

    {!beat && g.sortie && next && <section className="gs-away" aria-labelledby="gs-away-h" data-away>
      <h2 id="gs-away-h">The party is away</h2>
      <p className="sh-line">{next.route === 'endless' ? 'Endless descent' : destinationLabel(dests.find(d => d.id === next.route) ?? dest)} · floor {next.floor}{next.boss ? ' (boss)' : ''} · deepest {g.sortie.deepest}</p>
      <p className="sh-line" data-next-floor>Next floor in {clock(next.at - now())}{eta ? ` · back in about ${clock(eta - now())}` : ' · back when the run ends'}</p>
      {/* M8: who is out there, how they are holding up, and how far along the route they are. */}
      <ul className="gs-party" aria-label="The party">{g.sortie.snapshot.map((m, i) => { const a = roster.find(r => r.id === m.id), hp = Math.max(0, g.sortie!.hp[i] ?? 0);
        return <li key={m.id} className={hp <= 0 ? 'is-down' : ''} data-away-member={m.id}>
          {a && <Puppet a={a} />}<b>{CLASS_NAME[m.classId] ?? m.classId}</b>
          <span className="sh-hp" role="meter" aria-label={`${nameOf(m.id)} HP`} aria-valuemin={0} aria-valuemax={m.maxHp} aria-valuenow={hp}><i style={{ width: `${Math.round(100 * hp / Math.max(1, m.maxHp))}%` }} /></span>
          <small>{hp <= 0 ? 'Down' : `${hp}/${m.maxHp} HP`}</small></li>; })}</ul>
      {routeFloors > 0 && <ol className="gs-floors" aria-label={`Floor ${next.floor} of ${routeFloors}`} data-floors>
        {Array.from({ length: routeFloors }, (_, k) => k + 1).map(f =>
          <li key={f} className={f < next.floor ? 'is-done' : f === next.floor ? 'is-now' : ''} data-boss={f === routeFloors || undefined} aria-hidden="true">{f}</li>)}</ol>}
      <div className="gs-away-actions">
        <button type="button" className="sh-primary" data-watch onClick={() => setWatching(true)} disabled={watching}>Watch a floor</button>
        <button type="button" className="sh-toggle" data-recall onClick={() => commit(recallParty(latest.current, now()))}>Recall the party</button>
      </div>
      {watching && fight && <div className="gs-watch" data-watching>
        <WatchedFloor battle={fight.battle} floor={next.floor} route={next.route === 'endless' ? 'Endless descent' : 'Regional route'} boss={next.boss} onDone={stopWatching} />
      </div>}
    </section>}

    {!beat && !g.sortie && <>
      <section className="gs-block" aria-labelledby="gd-party-h"><h2 id="gd-party-h">Party</h2>
        <PartyFormation roster={roster} party={draft} onChange={onFormation} busy={elsewhere} />
        {/* L-18: a member placed in the party who is away elsewhere (S2 greys them on the bench; here they are in a place). */}
        {[...draft.front, ...draft.back].filter((id): id is string => !!id && !!elsewhere[id]).map(id =>
          <p key={id} className="sh-line sh-note" data-away-elsewhere={id}>{nameOf(id)} is {elsewhere[id]!.what.replace(/^On /, 'on ')}: the party can't go until the trip ends or someone takes their place.</p>)}
        <div className="gs-who" role="group" aria-label="Tactics for">{[...draft.front, ...draft.back].filter((x): x is string => !!x).map(id =>
          <button key={id} type="button" className={`sh-toggle${who === id ? ' is-on' : ''}`} aria-pressed={who === id} data-tactics-for={id} onClick={() => setWho(w => (w === id ? null : id))}>{nameOf(id)}</button>)}</div>
        {member && <TacticsRules who={nameOf(member.id)} preset={PRESETS[member.plan.preset]?.name} presets={presetsFor(member.role)}
          rules={member.plan.rules ? member.plan.rules.map((r, i) => fromRule(r, `${member.id}-${i}`)) : presetView(member.plan.preset, member.role)}
          onChange={(rules, preset) => {
            const id = presetIdOf(preset, member.plan.preset);
            // a preset tap starts from that preset's own rules (no edited copy); a rule edit keeps the edited copy
            commit(preset !== undefined ? withPlan(latest.current, member.id, id) : withPlan(latest.current, member.id, id, rulesOf(rules)), 'Tactics saved.');
          }} />}
      </section>
      <section className="gs-block" aria-labelledby="gd-dest-h"><h2 id="gd-dest-h">Where to</h2>
        <div className="gs-dests" role="group" aria-label="Destination">{dests.map(d => <button key={d.id} type="button" className={`sh-toggle${d.id === dest.id ? ' is-on' : ''}`} aria-pressed={d.id === dest.id} data-dest={d.id} onClick={() => setDestId(d.id)}>{destinationLabel(d)}</button>)}</div>
        <DispatchCard destination={dest} party={draft} roster={roster} odds={odds} repeat={repeat} onRepeat={setRepeat} onDispatch={dispatchNow} />
      </section>
    </>}
    <p className="sh-sr" role="status" aria-live="polite" data-announce>{said}</p>
  </main>;
}
