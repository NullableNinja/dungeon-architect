/**
 * S5, M5 (the lead 2027-01-01): the shared roster's screens, placeholder-first over H1's src/roster engine (model.ts).
 * - UnitCard: a hero or monster: level, rarity, form, job and mastery, the three gear slots with tiers, training bonuses.
 * - Blacksmith: upgrade, merge and equip; each action states its exact stat change and its cost in adventure Gold.
 * - TrainingScreen: the faction's three tracks and cycle progress (ten upgrades a track; all three → a boost).
 * - EvolutionPicker: a monster's branches, with each one's unlock level.
 * K1 mounts these; a status line (role="status") says what each action did. Role titles, never names.
 */
import { useMemo, useState } from 'react';
import type { Faction, RosterState, Track } from '../engine/types';
import { CharacterSprite, MonsterSprite } from '../../v04/ui/art05';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../v04/engine/types';
import { SLOTS, SLOT_NAME, cardView, evolutionView, gearView, gold, rarityName, smithView, trainingView, unitName, outcome, type ActionOutcome, type RosterActions } from './model';
import './roster.css';

const ROMAN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** A tier as a Roman numeral (1 → I, 14 → XIV; the Blacksmith's top tier is 20 → XX). */
export const roman = (n: number): string => { let out = '', v = Math.max(1, Math.floor(n)); for (const [k, r] of ROMAN) while (v >= k) { out += r; v -= k; } return out; };
/** "Audit gloves III", with its grade when merged ("Audit gloves III · grade 2"). */
const pieceName = (g: { name: string; tier: number; grade: number }) => `${g.name} ${roman(g.tier)}${g.grade > 1 ? ` · grade ${g.grade}` : ''}`;
/** The faction's training bonuses that aren't 0 ("Attack +4% · HP +2%"), or '' when there are none (the line hides). */
const trainingText = (t: { atkPct: number; defPct: number; hpPct: number }) =>
  ([['Attack', t.atkPct], ['Defense', t.defPct], ['HP', t.hpPct]] as const).filter(([, p]) => p > 0).map(([n, p]) => `${n} +${p}%`).join(' · ');

function Portrait({ kind }: { kind: string }) {
  if ((MONSTER_IDS as readonly string[]).includes(kind)) return <MonsterSprite type={kind as MonsterId} pose="idle" />;
  if ((CLASS_IDS as readonly string[]).includes(kind)) return <CharacterSprite classId={kind as ClassId} pose="idle" />;
  return null;
}
const Wallet = ({ r }: { r: RosterState }) => <p className="ro-wallet" data-wallet>{gold(r.gold)}</p>;

/** A hero or monster card. Tapping a gear slot opens the Blacksmith on that piece; a monster with branches offers Evolve. */
export function UnitCard({ roster, id, onGear, onEvolve, headingLevel = 3 }: { roster: RosterState; id: string; onGear?: (uid: string) => void; onEvolve?: () => void; /** The card title's heading level in the host page. */ headingLevel?: 2 | 3 | 4 }) {
  const H = `h${headingLevel}` as 'h3';
  const c = cardView(roster, id);
  if (!c) return null;
  const pct = c.xp.span > 0 ? Math.min(100, (100 * c.xp.into) / c.xp.span) : 0;
  return <article className="ro-card" data-unit-card={c.id} data-faction={c.faction} aria-labelledby={`ro-card-${c.id}`}>
    <header className="ro-card-head">
      <div className="ro-portrait" aria-hidden="true"><Portrait kind={c.kind} /></div>
      <div>
        <H id={`ro-card-${c.id}`} className="ro-card-title">{c.form?.current ? c.form.name : c.name} <small>· {c.title}</small></H>
        <p className="ro-line"><b data-level>Level {c.level}</b> · <span data-rarity={c.rarity}>{rarityName(c.rarity)}</span>{c.rarityPct > 0 && <> (+{c.rarityPct}% stats)</>}</p>
        <div className="ro-xp" role="img" aria-label={`${c.xp.into} of ${c.xp.span} XP to level ${c.level + 1}`}><i style={{ width: `${pct}%` }} /></div>
      </div>
    </header>
    {c.form && <p className="ro-line" data-form>Form: <b>{c.form.name}</b>{c.form.stats && <> · {c.form.stats}</>}
      {c.canEvolve && onEvolve && <> · <button type="button" className="ro-link" data-evolve onClick={onEvolve}>Evolution</button></>}</p>}
    {c.job && <p className="ro-line" data-job>Job: <b>{c.job.name}</b> · mastery rank {c.job.rank}{c.job.toInherit > 0 ? ` · ${c.job.toInherit} XP to inherit its trait` : ' · trait ready to inherit'}</p>}
    {c.mastery.length > 1 && <p className="ro-line" data-mastery>Mastery: {c.mastery.map(m => `${m.name} rank ${m.rank}`).join(' · ')}</p>}
    {c.inherit && <p className="ro-line" data-inherit>Inherited trait: <b>{c.inherit.replace(/_/g, ' ')}</b></p>}
    {/* K1's walk (M8-7): one gear line a card, "Gear: Starter blade I · Starter vest I · Starter charm I"; a piece opens
        the Blacksmith when the host passes onGear; its slot and stats are in its title. */}
    <p className="ro-line ro-gear" data-gear>Gear: {c.gear.map(({ slot, item }, i) => <span key={slot} data-slot={slot}>{i > 0 && ' · '}
      {!item ? <span className="ro-empty">no {SLOT_NAME[slot].toLowerCase()}</span>
        : onGear ? <button type="button" className="ro-gear-link" title={`${SLOT_NAME[slot]}: ${item.statsText}`} onClick={() => onGear(item.uid)}>{pieceName(item)}</button>
        : <span title={`${SLOT_NAME[slot]}: ${item.statsText}`}>{pieceName(item)}</span>}</span>)}</p>
    {trainingText(c.training) && <p className="ro-line" data-training>Training ({c.faction === 'hero' ? 'all heroes' : 'all monsters'}): {trainingText(c.training)}</p>}
  </article>;
}

/** The Blacksmith: pick a piece, then upgrade it, merge a duplicate into it, or equip it. Every button states the exact
 *  stat change and its Gold cost; a refused action changes nothing. */
export function Blacksmith({ roster, actions, selected: selectedProp }: { roster: RosterState; actions: RosterActions; selected?: string }) {
  const [selected, setSelected] = useState<string | undefined>(selectedProp ?? roster.gear[0]?.uid);
  const [said, setSaid] = useState('');
  const items = useMemo(() => [...roster.gear].map(g => gearView(roster, g)).sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || a.name.localeCompare(b.name) || b.tier - a.tier), [roster]);
  const v = selected ? smithView(roster, selected) : null;
  const act = (o: ActionOutcome, text: string) => { const r = outcome(o); setSaid(r.ok ? text : r.reason); };
  return <section className="ro-screen" data-screen="blacksmith" aria-labelledby="ro-smith-title">
    <header className="ro-screen-head"><h2 id="ro-smith-title">Blacksmith</h2><Wallet r={roster} /></header>
    <label className="ro-pick">Piece
      <select value={selected} onChange={e => { setSelected(e.target.value); setSaid(''); }} data-piece>
        {SLOTS.map(slot => <optgroup key={slot} label={SLOT_NAME[slot]}>
          {items.filter(i => i.slot === slot).map(i => <option key={i.uid} value={i.uid}>{i.name} · tier {i.tier}{i.grade > 1 ? ` · grade ${i.grade}` : ''}{i.ownerName ? ` · on ${i.ownerName}` : ''}</option>)}
        </optgroup>)}
      </select>
    </label>
    {v && <>
      <div className="ro-item" data-item={v.item.uid}>
        <b>{v.item.name}</b> <span>{SLOT_NAME[v.item.slot]} · tier {v.item.tier} · grade {v.item.grade}</span>
        <em>{v.item.statsText}</em>{v.item.ownerName && <small>On {v.item.ownerName}</small>}
      </div>
      <h3 className="ro-sub">Upgrade</h3>
      {v.upgrade ? <button type="button" className="ro-action" data-upgrade disabled={!v.upgrade.affordable}
        onClick={() => act(actions.upgrade(v.item.uid), `${v.item.name} is tier ${v.upgrade!.to}: ${v.upgrade!.text} (−${gold(v.upgrade!.price)}).`)}>
        <b>To tier {v.upgrade.to} · {gold(v.upgrade.price)}</b> <span>{v.upgrade.text}</span>
        {!v.upgrade.affordable && <small>Needs {gold(v.upgrade.price - roster.gold)} more</small>}</button>
        : <p className="ro-note">Tier {v.item.tier} is the top tier.</p>}
      <h3 className="ro-sub">Merge</h3>
      {v.merges.length ? <ul className="ro-list">{v.merges.map(m => <li key={m.dup}>
        <button type="button" className="ro-action" data-merge={m.dup} onClick={() => act(actions.merge(v.item.uid, m.dup), `${v.item.name} is grade ${m.to}: ${m.text}. The duplicate is used up.`)}>
          <b>Merge a duplicate ({m.dupText}) → grade {m.to} · free</b> <span>{m.text}</span></button></li>)}</ul>
        : <p className="ro-note" data-merge-note>{v.mergeNote}</p>}
      <h3 className="ro-sub">Equip</h3>
      {(() => {
        const wearing = v.equip.filter(e => e.wearing), better = v.equip.filter(e => !e.wearing && e.gain === 'up'), rest = v.equip.filter(e => !e.wearing && e.gain !== 'up');
        const button = (e: typeof v.equip[number], quiet: boolean) => <button type="button" className={quiet ? 'ro-action ro-quiet' : 'ro-action'} data-equip={e.owner} data-gain={e.gain}
          onClick={() => act(actions.equip(v.item.uid, e.owner), `${e.name} wears ${v.item.name}: ${e.text}.`)}>
          <b>Equip on {e.name} · free</b> <span>{e.current ? `Replaces ${e.current.name}: ` : ''}{e.text}</span></button>;
        return <>
          {wearing.map(e => <p key={e.owner} className="ro-note" data-wearing={e.owner}>{e.name}: wearing it</p>)}
          {better.length > 0 ? <ul className="ro-list">{better.map(e => <li key={e.owner}>{button(e, false)}</li>)}</ul>
            : <p className="ro-note" data-no-upgrade>{rest.some(e => e.gain === 'trade') ? 'No clear upgrade: each swap trades one stat for another.' : "Nobody's stats would go up with this item."}</p>}
          {rest.length > 0 && <details className="ro-more" data-equip-more>
            <summary>{rest.every(e => e.faction === 'hero') ? 'Show other heroes' : rest.every(e => e.faction === 'monster') ? 'Show other monsters' : 'Show others'} ({rest.length})</summary>
            <ul className="ro-list">{rest.map(e => <li key={e.owner}>{button(e, true)}</li>)}</ul>
          </details>}
        </>;
      })()}
    </>}
    <p className="ro-status" role="status" data-said>{said}</p>
  </section>;
}

/** Faction training: ten upgrades a track a cycle; all three full → a boost; rank r needs r cycles, then promotion. */
export function TrainingScreen({ roster, actions, faction: factionProp = 'hero' }: { roster: RosterState; actions: RosterActions; faction?: Faction }) {
  const [faction, setFaction] = useState<Faction>(factionProp);
  const [said, setSaid] = useState('');
  const t = trainingView(roster, faction);
  const buy = (track: Track, name: string) => {
    const r = outcome(actions.train(faction, track));
    setSaid(r.ok ? `${name} +1% for every ${faction} (−${gold(t.price)}).` : r.reason);
  };
  return <section className="ro-screen" data-screen="training" aria-labelledby="ro-train-title">
    <header className="ro-screen-head"><h2 id="ro-train-title">Training</h2><Wallet r={roster} /></header>
    <div className="ro-tabs" role="group" aria-label="Faction">
      {(['hero', 'monster'] as Faction[]).map(f => <button key={f} type="button" className="ro-tab" aria-pressed={faction === f} onClick={() => { setFaction(f); setSaid(''); }}>{f === 'hero' ? 'Heroes' : 'Monsters'}</button>)}
    </div>
    <p className="ro-line" data-cycle>Rank {t.rank} · cycle {t.cycle + 1} of {t.cyclesToPromote} · {t.boosts} boost{t.boosts === 1 ? '' : 's'} earned</p>
    <p className="ro-note">{t.boostText}</p>
    <ul className="ro-list">{t.tracks.map(k => <li key={k.track} className="ro-track" data-track={k.track}>
      <div className="ro-track-head"><b>{k.name}</b> <span>+{k.pct}% now</span></div>
      <div className="ro-pips" role="img" aria-label={`${k.count} of ${k.of} this cycle`}>{Array.from({ length: k.of }, (_, i) => <i key={i} data-on={i < k.count || undefined} />)}</div>
      {k.full ? <p className="ro-note">Full this cycle: fill the other tracks for the boost.</p>
        : <button type="button" className="ro-action" data-train={k.track} disabled={!t.affordable} onClick={() => buy(k.track, k.name)}>
          <b>{k.name} +1% · {gold(t.price)}</b> <span>{k.name} {k.pct}% → {k.pct + 1}% for every {faction}</span>
          {!t.affordable && <small>Needs {gold(t.price - roster.gold)} more</small>}</button>}
    </li>)}</ul>
    <p className="ro-status" role="status" data-said>{said}</p>
  </section>;
}

/** A monster's evolution branches: the level each unlocks at, what it gives, and which form it wears now. */
export function EvolutionPicker({ roster, id, actions }: { roster: RosterState; id: string; actions: RosterActions }) {
  const [said, setSaid] = useState('');
  const v = evolutionView(roster, id);
  if (!v) return null;
  const who = unitName(roster, id);
  const say = (o: ActionOutcome, text: string) => { const r = outcome(o); setSaid(r.ok ? text : r.reason); };
  return <section className="ro-screen" data-screen="evolution" aria-labelledby="ro-evo-title">
    <header className="ro-screen-head"><h2 id="ro-evo-title">Evolution</h2><p className="ro-wallet">Level {v.level}</p></header>
    <p className="ro-line">{who}</p>
    {v.branches.length === 0 && <p className="ro-note">No branches for this kind yet.</p>}
    <ul className="ro-list">{v.branches.map(b => <li key={b.form} className="ro-branch" data-branch={b.form} data-state={b.state}>
      <div className="ro-track-head"><b>{b.name}</b> <span>Level {b.level}{b.material ? ` · ${b.material}` : ''}</span></div>
      <p className="ro-line">{b.stats}</p>
      {b.state === 'current' ? <p className="ro-note">Wearing this form. <button type="button" className="ro-link" data-base onClick={() => say(actions.switchForm(id, null), 'Back to the base form.')}>Back to base form</button></p>
        : b.state === 'unlocked' ? <button type="button" className="ro-action" data-switch={b.form} onClick={() => say(actions.switchForm(id, b.form), `Now ${b.name}: ${b.stats}.`)}><b>Switch to {b.name} · free</b> <span>{b.stats}</span></button>
        : b.state === 'ready' ? <button type="button" className="ro-action" data-evolve-to={b.form} onClick={() => say(actions.evolve(id, b.form), `Evolved to ${b.name}: ${b.stats}.`)}><b>Evolve to {b.name}{b.material ? ` · ${b.material}` : ' · free'}</b> <span>{b.stats}; the other forms stay open to switch</span></button>
        : <p className="ro-note" data-locked>{b.why}</p>}
    </li>)}</ul>
    <p className="ro-status" role="status" data-said>{said}</p>
  </section>;
}
