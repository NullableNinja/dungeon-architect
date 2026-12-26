import { useCallback, useMemo, useState } from 'react';
import type { CompanyState } from '../engine/company';
import { gearDef, monsterText } from '../engine/content';
import { postOf } from '../engine/dungeon';
import { abbreviate } from '../engine/format';
import { effectiveLevel } from '../engine/forge';
import { monsterStats } from '../engine/stats';
import {
  AUDIT, auditCrewStanding, auditEntryFee, auditLabel, cashOutAudit, closeAudit, defaultAuditCrew, fightAuditFloor, floorMastery, isSeniorFloor,
  resolveAuditFloor, seniorBones, startAudit, type AuditRun,
} from '../engine/audit';
import type { ItemInstance, MonsterInstance } from '../engine/types';
import { GearIcon } from './art';
import { auditStageUrl } from './art05'; // v0.7 art plumbing: audit stages
import { auditFloorName, auditLine, auditSeniorTitle, auditStageName, auditStageOf } from '../engine/text07'; // art wire: audit.json copy
import { BattleView } from './BattleView';
import { bonesFolded, bonesHeldUi, bonesWord } from './CurrencySheet'; // v1.0 S4: one honest bones/gold check
import { Ledger, Sheet, Stamp } from './paper';
import type { Act } from './act';
import './v07.css';

/**
 * v0.7 Item Audits (design 2026-12-23 §4): choose an item and a crew of up to 4, then fight floor after floor of
 * Internal Auditors (Continue / Cash out), ending on an Audit Report. A reload mid-run resumes where it stopped.
 */
const monsterName = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;
const itemName = (i: ItemInstance) => gearDef(i.defId).name;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const postLabel = (c: CompanyState, uid: string) => {
  const at = postOf(c, uid);
  return at ? `D${at.n} ${at.post.kind === 'boss' ? `${at.post.gate} boss` : 'room'}` : 'Break room';
};
const power = (c: CompanyState, m: MonsterInstance) => { const s = monsterStats(c, m); return Math.round(s.hp / 4 + Math.max(s.atk, s.mag) + s.def + s.res); };

export function AuditView({ company, act, itemUid, speed = 2, onClose }: { company: CompanyState; act: Act; itemUid?: string; speed?: number; onClose?: () => void }) {
  const run = company.audit ?? null;
  if (run && run.stage === 'battle' && run.battle) return <AuditBattle company={company} act={act} run={run} speed={speed} />;
  if (run && run.stage === 'done') return <AuditReport company={company} act={act} run={run} onClose={onClose} />;
  if (run) return <AuditFloor company={company} act={act} run={run} />;
  return <AuditSetup company={company} act={act} itemUid={itemUid} />;
}

function ItemLine({ item }: { item: ItemInstance }) {
  return <div className="v7-audit-item"><GearIcon defId={item.defId} rarity={item.rarity} />
    <span><b>{itemName(item)}</b><small className="v7-note"> {cap(item.rarity)} · Lv {item.level}{item.mastery ? ` + ${item.mastery} mastery` : ''} · {auditLabel(item) ?? 'Never audited'}</small></span></div>;
}

function AuditSetup({ company, act, itemUid }: { company: CompanyState; act: Act; itemUid?: string }) {
  const items = useMemo(() => [...company.inventory].sort((a, b) => effectiveLevel(b) - effectiveLevel(a)).slice(0, 40), [company.inventory]);
  const [chosen, setChosen] = useState<string | undefined>(itemUid ?? items[0]?.uid);
  const item = company.inventory.find(i => i.uid === chosen);
  const [crew, setCrew] = useState<string[] | null>(null);
  const picked = crew ?? (item ? defaultAuditCrew(company, item.uid) : []);
  const fee = item ? auditEntryFee(item) : 0;
  const toggle = (uid: string) => setCrew(picked.includes(uid) ? picked.filter(x => x !== uid) : picked.length < AUDIT.crewMax ? [...picked, uid] : picked);
  const block = !item ? 'Pick an item to audit' : company.raid ? 'Audits can’t start while a raid is in progress' : !picked.length ? 'Pick at least one monster'
    : bonesHeldUi(company) < fee ? `Need ${abbreviate(fee - bonesHeldUi(company))} more ${bonesWord()}` : null; // v1.0 S4: bones fold into gold (E9)
  const roster = [...company.monsters].sort((a, b) => Number(picked.includes(b.uid)) - Number(picked.includes(a.uid)) || power(company, b) - power(company, a));
  return <section className="v7-audit" aria-label="Item Audit">
    <Sheet kind="order" title="Audit request" meta={[['Entry fee', item ? `${abbreviate(fee)} ${bonesWord()}` : '—'], [bonesFolded() ? 'Gold on hand' : 'Bones on hand', abbreviate(bonesHeldUi(company))]]}>
      <p className="v7-note">Internal Auditors inspect the item floor by floor. Each floor cleared adds +1 mastery (+3 on every 10th, a Senior Auditor, plus {bonesWord()}).
        Mastery raises the item’s stats past level 100. The crew keeps its wounds between floors and heals {AUDIT.healPct}% after each one. Cash out whenever you like: what you earned stays.</p>
      {item ? <ItemLine item={item} /> : <p className="v7-warn">No items in the stockroom yet.</p>}
    </Sheet>
    {!itemUid && items.length > 1 && <details className="v7-picker"><summary className="g6-btn v1-act">Choose another item</summary>
      {items.map(i => <button key={i.uid} type="button" className="v7-pick" aria-pressed={i.uid === chosen} onClick={() => { setChosen(i.uid); setCrew(null); }}>
        <GearIcon defId={i.defId} rarity={i.rarity} /><span><b>{itemName(i)}</b><small>{cap(i.rarity)} · Lv {effectiveLevel(i)}{auditLabel(i) ? ` · ${auditLabel(i)}` : ''}</small></span></button>)}
    </details>}
    <h3 className="v4-section-title">Audit crew <small>{picked.length} / {AUDIT.crewMax}</small></h3>
    <div className="v7-picker" role="group" aria-label="Audit crew">
      {roster.map(m => <button key={m.uid} type="button" className="v7-pick" aria-pressed={picked.includes(m.uid)}
        disabled={!picked.includes(m.uid) && picked.length >= AUDIT.crewMax} onClick={() => toggle(m.uid)}>
        <span><b>{monsterName(m)}</b><small>Lv {m.level} · power {abbreviate(power(company, m))} · {postLabel(company, m.uid)}{chosen && Object.values(m.gear).includes(chosen) ? ' · wears this item' : ''}</small></span>
      </button>)}
    </div>
    <button type="button" className="g6-btn primary v1-act" disabled={!!block} onClick={() => item && act(c => startAudit(c, item.uid, picked), 'tap')}>
      Open the audit<small>{block ?? `${abbreviate(fee)} ${bonesWord()}`}</small></button>
  </section>;
}

function CrewHp({ company, run }: { company: CompanyState; run: AuditRun }) {
  return <div className="v7-audit">{run.crew.map(uid => {
    const m = company.monsters.find(x => x.uid === uid);
    if (!m) return null;
    const max = Math.max(1, Math.round(monsterStats(company, m).hp));
    const hp = Math.min(max, run.hp[uid] ?? max);
    return <div key={uid} className="v7-hp" data-down={hp <= 0 ? 'true' : undefined}><span>{monsterName(m)}</span>
      <i aria-label={`${monsterName(m)} HP ${Math.round(hp)} of ${max}`}><b style={{ width: `${Math.max(0, hp / max * 100)}%` }} /></i></div>;
  })}</div>;
}

function AuditFloor({ company, act, run }: { company: CompanyState; act: Act; run: AuditRun }) {
  const [shownAt] = useState(() => Date.now()); // UI review: a double-tap on Skip must not cash out
  const item = company.inventory.find(i => i.uid === run.item);
  const senior = isSeniorFloor(run.floor);
  const standing = auditCrewStanding(run).length;
  // Art wire: audit.json lines (start of a run, after a cleared floor) and the stage's floor names.
  const stage = item ? auditStageOf(item) : null;
  const quote = !item ? undefined : run.last?.won
    ? auditLine(isSeniorFloor(run.last.floor) ? 'seniorCleared' : 'floorCleared', `${run.item}:${run.last.floor}`, { floor: run.last.floor, item: itemName(item) })
    : !run.gained.floors ? auditLine('start', run.item, { item: itemName(item) }) : undefined;
  const block = company.raid ? 'Audits pause while a raid is in progress' : !item ? 'The audited item is gone' : !standing ? 'The whole crew is down' : null;
  return <section className="v7-audit" aria-label="Item Audit">
    <Sheet kind="order" title={`Audit · ${item ? itemName(item) : 'missing item'}`} meta={[['Mastery this run', `+${run.gained.mastery}`], ['Floors cleared', String(run.gained.floors)]]}
      stamp={run.last?.won ? <Stamp text="PASSED" tone="approved" /> /* doc 48 A4: the PASSED stamp (was the AUDITED art under a PASSED label) */ : undefined}>
      {run.last?.won && <p className="v7-note">Floor {run.last.floor} cleared: +{run.last.mastery} mastery{run.last.bones ? `, +${abbreviate(run.last.bones)} ${bonesWord()}` : ''}. The crew heals {AUDIT.healPct}%.</p>}
      {quote && <blockquote>“{quote}”</blockquote>}
      <p className="v7-floor"><small>Next{stage && auditFloorName(stage, run.floor) ? ` · ${auditFloorName(stage, run.floor)}` : ''}</small>Floor {run.floor}</p>
      {senior ? <p className="v7-senior">{auditSeniorTitle(run.floor)} floor: +{floorMastery(run.floor)} mastery and {item ? abbreviate(seniorBones(item.rarity, run.floor)) : 0} {bonesWord()}</p>
        : <p className="v7-note">Clear it for +{floorMastery(run.floor)} mastery. Senior Auditor on floor {Math.ceil(run.floor / AUDIT.seniorEvery) * AUDIT.seniorEvery}.</p>}
      {item && <ItemLine item={item} />}
    </Sheet>
    <CrewHp company={company} run={run} />
    {block && <p className="v7-warn">{block}</p>}
    <div className="v7-row">
      <button type="button" className="g6-btn primary v1-act" disabled={!!block} onClick={() => act(fightAuditFloor, 'tap')}>{run.gained.floors ? 'Continue' : 'Begin'}<small>Floor {run.floor}</small></button>
      <button type="button" className="g6-btn v1-act" onClick={() => { if (Date.now() - shownAt < 450) return; act(cashOutAudit, 'tap'); }}>Cash out<small>Keep +{run.gained.mastery} mastery</small></button>
    </div>
  </section>;
}

function AuditBattle({ company, act, run, speed }: { company: CompanyState; act: Act; run: AuditRun; speed: number }) {
  const item = company.inventory.find(i => i.uid === run.item);
  const done = useCallback(() => act(resolveAuditFloor), [act]);
  return <section className="v7-audit" aria-label="Item Audit battle">
    <p className="v7-floor"><small>{item ? `${itemName(item)}${auditStageName(auditStageOf(item)) ? ` · ${auditStageName(auditStageOf(item))}` : ''}` : 'Audit'}{isSeniorFloor(run.floor) ? ` · ${auditSeniorTitle(run.floor)}` : ''}</small>Floor {run.floor}</p>
    <BattleView battle={run.battle!} speed={speed} onDone={done} theme="tower" stage={item ? auditStageUrl(auditStageOf(item)) : undefined} />
    <button type="button" className="g6-btn v1-act" onClick={done}>Skip to the result</button>
  </section>;
}

function AuditReport({ company, act, run, onClose }: { company: CompanyState; act: Act; run: AuditRun; onClose?: () => void }) {
  const item = company.inventory.find(i => i.uid === run.item);
  const fallen = run.result === 'fallen';
  return <section className="v7-audit" aria-label="Audit report">
    <Sheet kind="report" title="Audit Report" meta={[['Item', item ? itemName(item) : 'missing'], ['Outcome', fallen ? `Crew down on floor ${run.floor}` : 'Cashed out']]}
      stamp={<Stamp text={fallen ? 'CREW DOWN' : 'CERTIFIED'} tone={fallen ? 'void' : 'certified'} />}>
      <Ledger rows={[
        { label: 'Floors cleared', value: String(run.gained.floors) },
        { label: 'Mastery gained', value: `+${run.gained.mastery}`, tone: run.gained.mastery ? 'gain' : undefined },
        { label: `${bonesFolded() ? 'Gold' : 'Bones'} from Senior Auditors`, value: `+${abbreviate(run.gained.bones)}`, tone: run.gained.bones ? 'gain' : undefined },
        { label: 'Deepest floor (all audits)', value: item?.auditDepth ? `Floor ${item.auditDepth}` : '—', tone: 'total' },
      ]} />
      {item && <ItemLine item={item} />}
      <p className="v7-note">Mastery is already on the item{fallen ? ', whatever happened on the last floor' : ''}.</p>
      {(() => { const line = fallen ? auditLine('fallen', `${run.item}:${run.floor}`, { floor: run.floor }) : auditLine('cashOut', `${run.item}:${run.gained.mastery}`, { mastery: run.gained.mastery }); return line ? <blockquote>“{line}”</blockquote> : null; })()}
    </Sheet>
    <button type="button" className="g6-btn primary v1-act" onClick={() => { act(closeAudit, 'tap'); onClose?.(); }}>File the report</button>
  </section>;
}
