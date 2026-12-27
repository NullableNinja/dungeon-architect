// Competitor Analysis v2 P8 (docs/58 §5, §13.1): the Field Agents page. The agent's personnel file with the paper doll
// (the agent large in the middle; Weapon, Armour, Trinket and Commute around them; the Chaperone below; one Field
// rating), the perk, Seniority and Training Records; today's applicants to recruit; the roster grid of 16; the Agent
// Album; and the one primary action, "Send <name> to <rival>". Sheets take their turn in the one overlay queue
// (BuildSheets.tsx QueuedSurface). The look is the v2 prototype's (docs/proposals/adventurer-mode-v2, the Agents tab).
import { useBack } from '../nav';
import { rosterCap } from '../../engine/siteVisitAgents';
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { classText, monsterText } from '../../engine/content';
import { VOUCHERS, nextVoucherIn, type Applicant, type FieldAgent, type KitItem, type SiteVisitDept } from '../../engine/siteVisit';
import { abbreviate } from '../../engine/format';
import {
  CHAP_TEXT, TRAINING_IDS, agentOnRoster, albumCopies, albumPct, chaperoneFor, fieldRating, itemSlot, pageClosed, personalityName, perkCard, referralsHeld,
  rosterOf, seniorityOf, slotKey, startCards, trainingPoints, type TrainingId,
  copyPays,
} from '../../engine/siteVisitAgents';
import { FIELD, KIT_GRADES, KIT_SLOTS, visitCard, type KitSlot } from '../../engine/siteVisitData';
import { nextSeniorityAt, pinSlots } from '../../engine/siteVisitCore';
import { RIVALS, rivalOf } from '../../engine/siteVisitRivals';
import { DEPT_NAME, SOLO_KIT, cardEffect, cardName } from '../../engine/siteVisitText';
import { CLASS_IDS, type ClassId } from '../../engine/types';
import { pickMonsterLook } from '../../engine/monsterLooks';
import { MonsterSprite } from '../art05';
import { v05File } from '../artFiles';
import { play } from '../sound';
import { AgentSprite, CardArt } from './visitArt';
import { PinsRow, PinsSheet, QueuedSurface } from './BuildSheets';
import { Sheet, waitLabel } from './VisitSheets';
import { STAND_INS } from './standIns';

const SLOT_NAME: Record<KitSlot, string> = { weapon: 'Weapon', armour: 'Armour', trinket: 'Trinket', commute: 'Commute' };
const TRAINING_NAME: Record<TrainingId, [string, string]> = {
  start: ['Starting card', 'Begin every visit with a chosen common at Lv 1.'],
  kit: ['Field Kit slot upgrade', 'One slot\u2019s item counts one grade higher.'],
  redTape: ['Red Tape', '+1 Red Tape at the start of every visit.'],
  secondWind: ['Second wind', 'Once a visit, the first fight that leaves you under 20% HP heals 10%.'],
  specialism: ['Specialism', 'One department counts one higher for this agent.'],
};
/** The Field Kit item's icon (the gear library stand-in, standIns.ts `kit`). */
function ItemIcon({ def }: { def: string }) {
  const url = v05File('gear', STAND_INS.kit[def] ?? '');
  return url ? <img src={url} alt="" aria-hidden="true" draggable={false} /> : <CardArt id={def} />;
}
export const gradeName = (g: number) => KIT_GRADES[Math.max(0, Math.min(3, g - 1))]!;
const perkLine = (a: FieldAgent) => cardEffect(perkCard(a.personality));

export interface FieldActions {
  recruit: (index: number) => void; recruitReferral: (index: number) => void;
  equip: (card: string, uid: string | null, slot: KitSlot) => void; autoEquip: (card: string) => void; mergeAll: () => void;
  chaperone: (card: string, uid: string | null) => void; train: (card: string, record: TrainingId, choice?: string) => void;
  pins: (card: string, pins: string[]) => void;
}
/**
 * The Field Agents page (docs/58 §13.1): one agent's file and paper doll, the applicants, the roster, the Album, and
 * Send. `onSend` sends the selected roster agent; an applicant not yet on the roster is sent (and recruited) by index.
 */
export function AgentsSheet({ company, dept, chapter, list, block, onSend, onSendApplicant, onClose, act }: {
  company: CompanyState; dept: SiteVisitDept | null; chapter: number; list: Applicant[]; block: string | null;
  onSend: (card: string) => void; onSendApplicant: (index: number) => void; onClose: () => void; act: FieldActions;
}) {
  const cap = rosterCap(company); // 16, plus the Tavern's slots while building levels are on (docs/92)
  const roster = rosterOf(dept);
  const [sel, setSel] = useState<{ kind: 'agent'; card: string } | { kind: 'applicant'; i: number }>(() => (roster[0] ? { kind: 'agent', card: roster[0].card } : { kind: 'applicant', i: 0 }));
  const [sheet, setSheet] = useState<null | { kind: 'kit'; slot: KitSlot } | { kind: 'chap' } | { kind: 'train' } | { kind: 'album' } | { kind: 'pins' }>(null);
  const agent = sel.kind === 'agent' ? agentOnRoster(dept, sel.card) : undefined;
  const app = sel.kind === 'applicant' ? list[sel.i] : undefined;
  const r = rivalOf(chapter);
  const first = (agent ?? app)?.name.split(' ').slice(-1)[0] ?? 'an agent';
  const held = dept?.vouchers ?? 0, wait = nextVoucherIn(company, Date.now());
  useBack(true, onClose); // K1 Phase 3.1: a step in the mode, on the back stack (phone Back, Escape, the GO bar's Back)
  return <Sheet label="Field Agents" data="applicants">
    <div className="sv-kick"><span>Chapter {r.chapter} &middot; {r.name}</span></div>
    <h2>Field Agents</h2>
    <div className="sv-sheet-sub">Recruited from your Case Files and Exit Interviews. Pick who goes to {r.name}.</div>
    {agent && dept ? <AgentFile company={company} dept={dept} a={agent} onSlot={slot => setSheet({ kind: 'kit', slot })} onChap={() => setSheet({ kind: 'chap' })} onTrain={() => setSheet({ kind: 'train' })} onPins={() => setSheet({ kind: 'pins' })} />
      : app ? <ApplicantFile cap={cap} a={app} dept={dept} onPins={() => setSheet({ kind: 'pins' })} /> : null}
    <h3 className="sv-fa-h">Today&rsquo;s applicants{referralsHeld(dept) ? <small> &middot; {referralsHeld(dept)} referral{referralsHeld(dept) === 1 ? '' : 's'}: recruit at Seniority 1</small> : null}</h3>
    <div className="sv-applicants" role="group" aria-label="Applicants from your Case Files">
      {list.map((x, i) => {
        const on = !!agentOnRoster(dept, x.card), slotHeld = !on && roster.some(a => slotKey(a.card) === slotKey(x.card));
        // v0.22 QA VQ-02: a second copy pays its Training point once, and only for a Case Files hero.
        const pays = slotHeld && copyPays(company, roster.find(a => slotKey(a.card) === slotKey(x.card)), x.card);
        return <button key={x.card} type="button" className="sv-app-card" aria-pressed={sel.kind === 'applicant' && sel.i === i} data-applicant={x.cls}
          aria-label={`${x.name}, ${classText(x.cls).name}: ${SOLO_KIT[x.cls]}${on ? ', on the roster' : pays ? ', a second copy (a Training point)' : slotHeld ? ', a second copy (no Training point)' : ''}`}
          onClick={() => { if (on) setSel({ kind: 'agent', card: x.card }); else setSel({ kind: 'applicant', i }); play('tap'); }}>
          <span className="sv-app-spr"><AgentSprite look={x.look} cls={x.cls} /></span>
          <span className="sv-nm">{x.name}</span>
          <span className="sv-cl">{classText(x.cls).name}<br />{on ? 'On the roster' : pays ? 'Copy: +1 Training' : slotHeld ? 'Copy: no point' : SOLO_KIT[x.cls]}</span>
          {x.seniority > 0 && <span className="sv-sen">Seniority {x.seniority}</span>}
        </button>;
      })}
    </div>
    {app && !agentOnRoster(dept, app.card) && <div className="sv-row">
      <button type="button" className="sv-btn" data-recruit disabled={roster.some(a => slotKey(a.card) === slotKey(app.card)) ? !copyPays(company, roster.find(a => slotKey(a.card) === slotKey(app.card)), app.card) : roster.length >= cap} onClick={() => { act.recruit(sel.kind === 'applicant' ? sel.i : 0); setSel({ kind: 'agent', card: app.card }); play('stamp'); }}>Recruit {app.name.split(' ').slice(-1)[0]}</button>
      {referralsHeld(dept) > 0 && !roster.some(a => slotKey(a.card) === slotKey(app.card)) && <button type="button" className="sv-btn" data-recruit-referral onClick={() => { act.recruitReferral(sel.kind === 'applicant' ? sel.i : 0); setSel({ kind: 'agent', card: app.card }); play('stamp'); }}>Recruit at Seniority 1</button>}
    </div>}
    <h3 className="sv-fa-h">The roster <small>{roster.length} of {cap}</small></h3>
    <div className="sv-roster" role="group" aria-label="The roster">
      {CLASS_IDS.flatMap(cls => (['a', 'b'] as const).map(f => {
        const a = roster.find(x => slotKey(x.card) === `${cls}_${f}`);
        if (!a) return <div key={`${cls}_${f}`} className="sv-ag" data-locked data-roster-slot={`${cls}_${f}`} role="img" aria-label={`${classText(cls).name} (look ${f.toUpperCase()}): recruit from Case Files`}>
          <span className="sv-ag-spr" aria-hidden="true"><AgentSprite look={`${cls}_${f}_01`} cls={cls} /></span><span className="sv-nm">Recruit</span><span className="sv-nm sv-dim">{classText(cls).name}</span></div>;
        const sen = seniorityOf(dept, a.card);
        return <button key={a.card} type="button" className="sv-ag" data-roster-slot={`${cls}_${f}`} aria-pressed={sel.kind === 'agent' && sel.card === a.card}
          aria-label={`${a.name}, ${classText(cls).name}, Seniority ${sen}`} onClick={() => { setSel({ kind: 'agent', card: a.card }); play('tap'); }}>
          <span className="sv-ag-lv" aria-hidden="true">{sen}</span>
          <span className="sv-ag-spr" aria-hidden="true"><AgentSprite look={a.look} cls={a.cls} /></span>
          <span className="sv-nm">{a.name.split(' ').slice(-1)[0]}</span><span className="sv-nm sv-dim">{classText(cls).name}</span>
        </button>;
      }))}
    </div>
    <div className="sv-tray" aria-label={`Travel Vouchers: ${held} of ${VOUCHERS.hold}`} role="img">
      {Array.from({ length: VOUCHERS.hold }, (_, i) => <i key={i} data-held={i < held || undefined} />)}
      <span>{held} Travel Voucher{held === 1 ? '' : 's'}{wait !== null ? ` · next in ${waitLabel(wait)}` : ' · tray full'}</span>
    </div>
    <p className="sv-fine">Visits are free and unlimited. A voucher adds a Supply Crate and Nemesis intel from day 20, and a crate and an Exit Interview referral for the CEO. It is spent only when a visit earns them, and never expires.</p>
    {dept?.last && <p className="sv-fine" data-last-report>Last report: {dept.last.agent.name} reached day {dept.last.day} and filed {abbreviate(dept.last.gold)} gold.</p>}
    {block && <p className="sv-fine" role="status">{block}</p>}
    <div className="sv-row">
      <button type="button" className="sv-btn" data-album onClick={() => setSheet({ kind: 'album' })}>Agent Album {roster.length}/{cap}</button>
      <button type="button" className="sv-btn" data-applicants-back onClick={onClose}>Back to the dossier</button>{/* the lead's ruling (docs/43): the Site Visit is a takeover with its own exits; this back is also a useBack step (Escape, the phone's Back) */}
    </div>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-start-visit disabled={!!block || (!agent && !app)}
      onClick={() => { if (agent) onSend(agent.card); else if (sel.kind === 'applicant') onSendApplicant(sel.i); }}>Send {first} to {r.short}</button></div>
    {sheet?.kind === 'kit' && agent && dept && <KitSheet company={company} dept={dept} a={agent} slot={sheet.slot} act={act} onClose={() => setSheet(null)} />}
    {sheet?.kind === 'chap' && agent && dept && <ChaperoneSheet company={company} dept={dept} a={agent} onPick={uid => { act.chaperone(agent.card, uid); setSheet(null); }} onClose={() => setSheet(null)} />}
    {sheet?.kind === 'train' && agent && dept && <TrainingSheet dept={dept} a={agent} onTrain={(rec, choice) => act.train(agent.card, rec, choice)} onClose={() => setSheet(null)} />}
    {sheet?.kind === 'pins' && (agent ?? app) && pinSlots(seniorityOf(dept, (agent ?? app)!.card)) > 0 && <PinsSheet cls={(agent ?? app)!.cls} seniority={seniorityOf(dept, (agent ?? app)!.card)} pins={dept?.agents[(agent ?? app)!.card]?.pins ?? []}
      onClose={() => setSheet(null)} onSave={p => { act.pins((agent ?? app)!.card, p); setSheet(null); }} />}
    {sheet?.kind === 'album' && <AlbumSheet dept={dept} onClose={() => setSheet(null)} />}
  </Sheet>;
}

/** The personnel file with the paper doll (docs/58 §5.4). */
function AgentFile({ company, dept, a, onSlot, onChap, onTrain, onPins }: { company: CompanyState; dept: SiteVisitDept; a: FieldAgent; onSlot: (s: KitSlot) => void; onChap: () => void; onTrain: () => void; onPins: () => void }) {
  const sen = seniorityOf(dept, a.card), days = dept.agents[a.card]?.days ?? 0, next = nextSeniorityAt(sen);
  const chap = chaperoneFor(company, dept, a);
  const items = dept.items ?? [];
  const pts = trainingPoints(dept, a);
  return <section className="sv-file" data-agent-file={a.card} aria-label={`${a.name}'s personnel file`}>
    <div className="sv-file-head"><h3>{a.name}</h3><span className="sv-tag">{classText(a.cls).name} &middot; Seniority {sen}</span></div>
    <div className="sv-doll" data-paper-doll>
      <div className="sv-doll-big" role="img" aria-label={a.name}><AgentSprite look={a.look} cls={a.cls} /></div>
      {KIT_SLOTS.map(slot => {
        const item = items.find(i => i.u === a.kit?.[slot]);
        const g = item ? Math.min(4, item.g + (a.training?.kit === slot ? 1 : 0)) : 0;
        return <button key={slot} type="button" className="sv-slot" data-slot={slot} data-grade={g || undefined} aria-label={`${SLOT_NAME[slot]}: ${item ? `${cardName(item.d)}, ${gradeName(g)}` : 'empty'}. Change it.`} onClick={() => onSlot(slot)}>
          {item ? <ItemIcon def={item.d} /> : <span className="sv-slot-empty" aria-hidden="true">Empty</span>}
          {item && <span className="sv-slot-lv" aria-hidden="true">{g}</span>}
          <span className="sv-slot-lb" aria-hidden="true">{SLOT_NAME[slot]}</span>
        </button>;
      })}
      <button type="button" className="sv-slot sv-slot-chap" data-slot="chaperone" aria-label={`Chaperone: ${chap.name}, level ${chap.level}, ${CHAP_TEXT[chap.skill].line}. Change it.`} onClick={onChap}>
        <span className="sv-chap-spr" aria-hidden="true"><MonsterSprite look={pickMonsterLook(chap.type, `sv-chap:${chap.key}`)} type={chap.type} /><i className="sv-moustache" /></span>
        <span className="sv-slot-lv" aria-hidden="true">{chap.level}</span>
        <span className="sv-slot-lb" aria-hidden="true">Chaperone</span>
      </button>
      <div className="sv-power" data-field-rating><b>{fieldRating(company, dept, a).toLocaleString('en-US')}</b><span>Field rating</span></div>
    </div>
    <p className="sv-perk" data-perk={a.personality}><b>{personalityName(a.personality)}:</b> {perkLine(a)}</p>
    <div className="sv-senbar" role="img" aria-label={`Seniority ${sen}${next !== null ? `: ${days} of ${next} days to the next level` : ', the top'}`}>
      <span>Seniority {sen}</span><span className="sv-meter"><i style={{ width: `${next ? Math.min(100, 100 * days / next) : 100}%` }} /></span><span>{next !== null ? `${days}/${next} days` : 'Top'}</span>
    </div>
    <p className="sv-fine">Seniority 3 pins a card, 5 opens the senior signature, 6 a third reroll, 8 a second pin, 10 the gold frame. Chaperone: {chap.name} {CHAP_TEXT[chap.skill].verb}.</p>
    <div className="sv-row">
      <button type="button" className="sv-btn" data-training onClick={onTrain}>Training{pts > 0 ? ` (${pts} point${pts === 1 ? '' : 's'})` : ''}</button>
      <button type="button" className="sv-btn" data-pin-open disabled={!pinSlots(sen)} onClick={onPins}>{pinSlots(sen) ? `Pins ${(dept.agents[a.card]?.pins ?? []).length}/${pinSlots(sen)}` : 'Pins at Seniority 3'}</button>
    </div>
  </section>;
}
function ApplicantFile({ a, dept, onPins, cap }: { a: Applicant; dept: SiteVisitDept | null; onPins: () => void; /** the roster's size (rosterCap) */ cap: number }) {
  return <section className="sv-file" data-applicant-file={a.card} aria-label={`${a.name}, an applicant`}>
    <div className="sv-file-head"><h3>{a.name}</h3><span className="sv-tag">{classText(a.cls).name} &middot; applicant</span></div>
    <div className="sv-doll sv-doll-short"><div className="sv-doll-big" role="img" aria-label={a.name}><AgentSprite look={a.look} cls={a.cls} /></div></div>
    <div className="sv-sheet-sub" data-applicant-line>{a.copies > 0 ? `Downed by your crew ${a.copies === 1 ? 'once' : `${a.copies} times`}. No hard feelings. Mostly.` : 'A walk-in from the Exit Interview pile.'}
      {a.best > 0 ? ` Best day: ${a.best}.` : ''} {rosterOf(dept).length < cap ? 'Sending them recruits them onto the roster.' : ''}</div>
    <PinsRow cls={a.cls} seniority={a.seniority} pins={dept?.agents[a.card]?.pins ?? []} onOpen={onPins} />
  </section>;
}

// ---------------------------------------------------------------- sheets
function KitSheet({ dept, a, slot, act, onClose }: { company: CompanyState; dept: SiteVisitDept; a: FieldAgent; slot: KitSlot; act: FieldActions; onClose: () => void }) {
  const items = (dept.items ?? []).filter(i => itemSlot(i) === slot).sort((x, y) => y.g - x.g || x.d.localeCompare(y.d));
  const worn = (i: KitItem) => rosterOf(dept).find(r => Object.values(r.kit ?? {}).includes(i.u));
  return <QueuedSurface id="kit" kind="sheet" open label={`Field Kit: ${SLOT_NAME[slot]}`} onClose={onClose} data="kit">
    <h2>{SLOT_NAME[slot]}</h2>
    <div className="sv-sheet-sub">Items from Lost Property, elites, CEOs and secret rooms. Three of one item and grade merge into the next grade. A whole kit adds at most +{FIELD.kitCapPct}% to a stat.</div>
    <div className="sv-cards">{items.length ? items.map(i => {
      const w = worn(i), mine = w?.card === a.card;
      return <button key={i.u} type="button" className="sv-card-btn" data-item={i.d} data-grade={i.g} aria-pressed={mine} disabled={!!w && !mine}
        aria-label={`${cardName(i.d)}, ${gradeName(i.g)}: ${cardEffect(i.d)}${mine ? ' Worn: tap to take off.' : w ? ` Worn by ${w.name}.` : ''}`} onClick={() => { act.equip(a.card, mine ? null : i.u, slot); play('stamp'); }}>
        <span className="sv-art"><ItemIcon def={i.d} /></span>
        <span className="sv-tx"><span className="sv-nm">{cardName(i.d)} <span className="sv-rar" data-rarity={i.g >= 3 ? 'epic' : i.g === 2 ? 'rare' : 'common'}>{gradeName(i.g)}</span>{mine && <span className="sv-tag">Worn</span>}{w && !mine && <span className="sv-tag">{w.name.split(' ').slice(-1)[0]}</span>}</span>
          <span className="sv-ef">{cardEffect(i.d)}{i.g > 1 ? ` (\u00d7${i.g - (visitCard(i.d)!.rarity === 'rare' ? 1 : 0)})` : ''}</span></span>
      </button>;
    }) : <p className="sv-fine" data-kit-empty>No {SLOT_NAME[slot].toLowerCase()} items yet. Lost Property and the Supply Bunker are where they turn up.</p>}</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-auto-equip onClick={() => { act.autoEquip(a.card); play('stamp'); }}>Auto-equip best</button>
      <button type="button" className="sv-btn" data-merge-all onClick={() => { act.mergeAll(); play('stamp'); }}>Merge all</button></div>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Done</button></div>
  </QueuedSurface>;
}
function ChaperoneSheet({ company, dept, a, onPick, onClose }: { company: CompanyState; dept: SiteVisitDept; a: FieldAgent; onPick: (uid: string | null) => void; onClose: () => void }) {
  const crew = [...company.monsters].sort((x, y) => x.type.localeCompare(y.type) || x.uid.localeCompare(y.uid)).slice(0, 24);
  const cur = chaperoneFor(company, dept, a);
  const row = (key: string, type: Parameters<typeof chaperoneFor>[0]['monsters'][number]['type'], name: string, uid: string | null) => {
    const lv = Math.min(FIELD.chapMaxLevel, 1 + (dept.chaps?.[key] ?? 0));
    const skill = chaperoneFor({ ...company, monsters: uid ? company.monsters : [] }, dept, { ...a, ...(uid ? { chap: uid } : { chap: undefined }) }).skill;
    return <button key={key} type="button" className="sv-card-btn" data-chap={key} aria-pressed={cur.key === key} aria-label={`${name}, level ${lv}: ${CHAP_TEXT[skill].line}`} onClick={() => onPick(uid)}>
      <span className="sv-art"><MonsterSprite look={pickMonsterLook(type, `sv-chap:${key}`)} type={type} /></span>
      <span className="sv-tx"><span className="sv-nm">{name}<span className="sv-tag">Lv {lv}</span></span><span className="sv-ef">{CHAP_TEXT[skill].line}.</span></span>
    </button>;
  };
  return <QueuedSurface id="chap" kind="sheet" open label="Choose a Chaperone" onClose={onClose} data="chaperone">
    <h2>Choose a Chaperone</h2>
    <div className="sv-sheet-sub">One of your crew, in a fake moustache and a visitor badge. It stays behind the agent; the mode sets its skill by its level (visits it joins), never by its crew level or gear.</div>
    <div className="sv-cards">{row('intern', 'slime_intern', 'The Slime Intern (on work experience)', null)}{crew.map(m => row(m.uid, m.type, m.name ?? monsterText(m.type).name, m.uid))}</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Done</button></div>
  </QueuedSurface>;
}
function TrainingSheet({ dept, a, onTrain, onClose }: { dept: SiteVisitDept; a: FieldAgent; onTrain: (r: TrainingId, choice?: string) => void; onClose: () => void }) {
  const pts = trainingPoints(dept, a);
  const [ask, setAsk] = useState<TrainingId | null>(null);
  const choices: Record<'start' | 'kit' | 'specialism', { id: string; name: string }[]> = {
    start: startCards().map(k => ({ id: k.id, name: cardName(k.id) })),
    kit: KIT_SLOTS.map(s => ({ id: s, name: SLOT_NAME[s] })),
    specialism: (['paperwork', 'facilities', 'compliance'] as const).map(d => ({ id: d, name: DEPT_NAME[d] })),
  };
  return <QueuedSurface id="train" kind="sheet" open label="Training Records" onClose={onClose} data="training">
    <h2>Training Records</h2>
    <div className="sv-sheet-sub">{pts} point{pts === 1 ? '' : 's'} to spend. A point every two Seniority levels, and one for each second copy recruited.</div>
    <div className="sv-cards">{TRAINING_IDS.map(t => {
      const have = a.training?.[t];
      const label = have === undefined ? '' : typeof have === 'string' ? ` (${t === 'start' ? cardName(have) : t === 'kit' ? SLOT_NAME[have as KitSlot] : DEPT_NAME[have as 'paperwork']})` : '';
      return <button key={t} type="button" className="sv-card-btn" data-train={t} aria-pressed={have !== undefined} disabled={have !== undefined || pts < 1}
        aria-label={`${TRAINING_NAME[t][0]}: ${TRAINING_NAME[t][1]}${have !== undefined ? ' Filed.' : ''}`} onClick={() => { if (t === 'start' || t === 'kit' || t === 'specialism') setAsk(t); else { onTrain(t); play('stamp'); } }}>
        <span className="sv-tx"><span className="sv-nm">{TRAINING_NAME[t][0]}{label}{have !== undefined && <span className="sv-tag">Filed</span>}</span><span className="sv-ef">{TRAINING_NAME[t][1]}</span></span>
      </button>;
    })}</div>
    {ask && (ask === 'start' || ask === 'kit' || ask === 'specialism') && <div className="sv-pin-grid" role="group" aria-label={TRAINING_NAME[ask][0]}>
      {choices[ask].map(ch => <button key={ch.id} type="button" className="sv-pin-card" data-train-choice={ch.id} onClick={() => { onTrain(ask, ch.id); setAsk(null); play('stamp'); }}>
        {ask === 'start' && <span className="sv-art"><CardArt id={ch.id} /></span>}<span className="sv-nm">{ch.name}</span></button>)}
    </div>}
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Done</button></div>
  </QueuedSurface>;
}
/** The Agent Album (docs/58 §5.6): a polaroid per agent, a page per class, the owned-agents bonus. */
export function AlbumSheet({ dept, onClose }: { dept: SiteVisitDept | null; onClose: () => void }) {
  const roster = rosterOf(dept);
  return <QueuedSurface id="album" kind="sheet" open label="Agent Album" onClose={onClose} data="album">
    <h2>Agent Album</h2>
    <div className="sv-album-bar" role="img" aria-label={`${roster.length} of ${FIELD.rosterMax} agents filed: +${albumPct(dept)}% to every agent's stats, at most +${FIELD.albumMax * FIELD.albumPct}%`}>
      <span className="sv-meter"><i style={{ width: `${100 * albumCopies(dept) / FIELD.albumMax}%` }} /></span><span><b>+{albumPct(dept)}%</b> to every stat &middot; {roster.length}/{FIELD.rosterMax} filed</span>
    </div>
    <ul className="sv-album" aria-label="Pages, one a class">{CLASS_IDS.map((cls: ClassId) => <li key={cls} className="sv-album-page" data-page={cls} aria-label={`${classText(cls).name}${pageClosed(dept, cls) ? ', case closed' : ''}`}>
      <h3>{classText(cls).name}{pageClosed(dept, cls) && <span className="sv-closed" data-case-closed>CASE CLOSED</span>}</h3>
      <div className="sv-polaroids">{(['a', 'b'] as const).map(f => {
        const a = roster.find(x => slotKey(x.card) === `${cls}_${f}`);
        if (!a) return <div key={f} className="sv-polaroid" data-empty role="img" aria-label="Not recruited yet"><span className="sv-pol-spr" aria-hidden="true"><AgentSprite look={`${cls}_${f}_01`} cls={cls} /></span><span className="sv-nm">Not filed</span></div>;
        const sen = seniorityOf(dept, a.card), best = dept?.agents[a.card]?.byRival ?? {};
        const top = Object.entries(best).sort((x, y) => y[1] - x[1])[0];
        return <div key={f} className="sv-polaroid" data-frame={sen >= FIELD.goldFrameAt ? 'gold' : sen >= 5 ? 'silver' : 'paper'} role="img"
          aria-label={`${a.name}, Seniority ${sen}${top ? `, best day ${top[1]} at ${RIVALS.find(r => String(r.chapter) === top[0])?.short ?? 'a rival'}` : ''}`}>
          <span className="sv-pol-spr" aria-hidden="true"><AgentSprite look={a.look} cls={a.cls} /></span>
          <span className="sv-nm">{a.name.split(' ').slice(-1)[0]} &middot; S{sen}</span>
          <span className="sv-dim">{top ? `Day ${top[1]} · ${RIVALS.find(r => String(r.chapter) === top[0])?.short ?? ''}` : 'No visit yet'}</span>
        </div>;
      })}</div>
    </li>)}</ul>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Close</button></div>
  </QueuedSurface>;
}
