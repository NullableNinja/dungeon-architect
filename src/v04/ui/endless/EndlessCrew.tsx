/**
 * E2 · posting the Endless crew (doc 71 §3.5), with the rule on screen: "Monsters posted here work only here. Moving
 * one out takes an 8-hour notice." Pick a desk, then a monster: from the bench or a main post (it leaves that post,
 * and the sheet says so first). A posted monster can be given notice (it keeps working until the notice ends) or have
 * its notice withdrawn. The break room lists monsters held here without a desk.
 */
import { useMemo, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { monsterText } from '../../engine/content';
import { roomName } from '../../engine/content07';
import { capacity, postKey, postOf, type Post } from '../../engine/dungeon';
import {
  ENDLESS, endlessDungeon, endlessHolds, giveNotice, inFreeSetup, noticeHoursLeft, postBlock, postToEndless, shiftOn, withdrawNotice,
} from '../../engine/endless';
import { monsterPowerOf } from '../../engine/staffing';
import { BOSS_GATES, type MonsterInstance } from '../../engine/types';
import type { Act } from '../act';
import { KitButton, Panel } from '../kit';

const GATE_NAME = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Final boss room (the Heart)' } as const;
const nameOf = (m: MonsterInstance) => m.name ?? monsterText(m.type).name;

export const LOCK_RULE = 'Monsters posted here work only here. Moving one out takes an 8-hour notice.';

export function EndlessCrew({ company, act, now = Date.now() }: { company: CompanyState; act: Act; now?: number }) {
  const d = endlessDungeon(company);
  const [desk, setDesk] = useState<Post | null>(null);
  const byUid = useMemo(() => new Map(company.monsters.map(m => [m.uid, m])), [company.monsters]);
  const power = useMemo(() => new Map(company.monsters.map(m => [m.uid, monsterPowerOf(company, m)])), [company]);
  const candidates = useMemo(() => company.monsters.filter(m => !endlessHolds(company, m.uid)).sort((a, b) => (power.get(b.uid) ?? 0) - (power.get(a.uid) ?? 0) || a.uid.localeCompare(b.uid)), [company, power]);
  if (!d) return null;
  const e = company.endless!;
  const free = inFreeSetup(e, now);
  const locked = shiftOn(company);
  const posts: Post[] = [...BOSS_GATES.map(gate => ({ kind: 'boss', gate }) as Post), ...Object.keys(d.rooms).map(Number).sort((a, b) => a - b).map(tile => ({ kind: 'room', tile }) as Post)];
  const label = (p: Post) => (p.kind === 'boss' ? GATE_NAME[p.gate] : roomName(d, p.tile));
  const at = (p: Post) => (p.kind === 'boss' ? d.bosses[p.gate] : d.rooms[String(p.tile)] ?? []);
  const row = (uid: string) => {
    const m = byUid.get(uid);
    if (!m) return null;
    const hours = noticeHoursLeft(company, uid, now);
    const onNotice = e.notice[uid] !== undefined;
    return <li key={uid} className="ed-crew-row" data-crew={uid}>
      <span className="ed-crew-name"><b>{nameOf(m)}</b><small>Lv {m.level} · power {power.get(uid) ?? 0}{onNotice ? ` · leaves in ${Math.max(1, Math.ceil(hours))} h` : ''}</small></span>
      {onNotice
        ? <KitButton onClick={() => act(c => withdrawNotice(c, uid), 'tap')}>Keep</KitButton>
        : <KitButton variant="outline" onClick={() => act(c => giveNotice(c, uid, Date.now()), 'tap')}>{free && !locked ? 'Move out' : 'Give notice'}</KitButton>}
    </li>;
  };
  return <section className="ed-crew" aria-label="Endless crew" data-endless-crew>
    <Panel as="div" className="ed-rule" role="note"><b>{LOCK_RULE}</b>{free && <small> Free set-up: for the first day, moving out is instant.</small>}</Panel>
    {locked && <p className="v8-hint">Desks are locked during an Overtime shift. You can still give notice.</p>}
    <ul className="ed-posts">
      {posts.map(p => {
        const here = at(p), cap = capacity(d, p, company), key = postKey(p), open = desk && postKey(desk) === key;
        return <li key={key} className="ed-post" data-post={key}>
          <div className="ed-post-head"><b>{label(p)}</b><small>{here.length}/{cap} desks</small>
            {here.length < cap && !locked && <KitButton variant="outline" className="ed-post-add" aria-expanded={!!open} onClick={() => setDesk(open ? null : p)}>{open ? 'Cancel' : 'Post a monster'}</KitButton>}
          </div>
          {here.length > 0 && <ul className="ed-crew-list">{here.map(row)}</ul>}
          {open && <ul className="ed-pick" aria-label={`Post a monster at the ${label(p)}`}>
            {candidates.slice(0, 40).map(m => {
              const from = postOf(company, m.uid);
              const block = postBlock(company, m.uid, p);
              return <li key={m.uid}><button type="button" className="ed-pick-btn" disabled={!!block} title={block ?? undefined} data-pick={m.uid}
                onClick={() => { setDesk(null); act(c => postToEndless(c, m.uid, p), 'level'); }}>
                <b>{nameOf(m)}</b><small>Lv {m.level} · power {power.get(m.uid) ?? 0} · {from ? `leaves Dungeon ${from.n}` : 'from the bench'}</small>
              </button></li>;
            })}
            {!candidates.length && <li className="v8-hint">Every monster is posted here already.</li>}
          </ul>}
        </li>;
      })}
    </ul>
    {(e.spare?.length ?? 0) > 0 && <section className="ed-spare" aria-label="Break room">
      <h3 className="v8-h">Break room <small>held here, no desk: post them or give notice</small></h3>
      <ul className="ed-crew-list">{e.spare!.map(row)}</ul>
    </section>}
    <p className="v8-hint">Notice: {ENDLESS.noticeMs / 3_600_000} h. Gear, level and career go with the monster. Company upgrades always apply here too.</p>
  </section>;
}
