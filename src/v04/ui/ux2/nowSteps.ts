// v1.0 UX pass 2 (readiness audit #7, #8): the "Now" cell and the to-do list, read through the engine's next-step
// ranking (engine/nextStep.ts, unchanged) and then made honest and batched for the screen:
// - #7: "Post someone in the Mini-boss room" when nobody is idle says to move a monster in (the drawer has that button);
// - #8: one tap does the whole job: post every idle monster, take every free training level, train a full round toward
//   promotion (the row says where promotion is), and do a paid room or trap upgrade in place instead of opening a drawer.
import type { CompanyState } from '../../engine/company';
import { dungeonOf, station, stationedIn, upgradeTile } from '../../engine/dungeon';
import { moveCandidate } from '../ManageDrawer';
import { dungeonName } from '../../engine/data05';
import { themeText } from '../../engine/content05';
import { hirePrice } from '../../engine/actions';
import { abbreviate } from '../../engine/format';
import { NEXT_STEPS_MAX, nextSteps, type NextStep } from '../../engine/nextStep';
import { idleMonsters, relocateSource, relocateTeam, staffAll } from '../../engine/staffing';
import { applyTrainBatch, promotionPath, trainBatch } from './batch';

const nameOf = (d: { n: number; theme: Parameters<typeof themeText>[0] }) => dungeonName(d.n, themeText(d.theme).name);
const GATE_NAME = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' } as const;
const safe = (fn: (c: CompanyState) => CompanyState) => (c: CompanyState): CompanyState => { try { return fn(c); } catch { return c; } };

/** One engine row, rewritten for one tap where the screen can do the whole job. */
export function batchStep(c: CompanyState, s: NextStep): NextStep {
  if (s.id === 'post-idle') {
    const k = idleMonsters(c).length;
    const plan = staffAll(c);
    if (!plan.moves.length) return s;
    return { ...s, text: k > 1 ? `Post all ${plan.moves.length} idle monsters` : s.text, go: { apply: true }, apply: safe(x => staffAll(x).company) };
  }
  if (s.id.startsWith('boss-desk:') && 'boss' in s.go && idleMonsters(c).length === 0) {
    // Q1-004 (S2/R2): nobody is idle, so the card does the move itself, from the fullest other post of this dungeon
    // (a boss room with two or more on duty first, then a minion room); with nobody to move, it offers a hire.
    const n = s.go.n, gate = s.go.boss;
    const donor = moveCandidate(c, n); // the same guard the room's drawer offers to move in
    if (donor) return { ...s, text: `Move ${donor.name} into the ${GATE_NAME[gate]}`, why: `Nobody is idle, so ${donor.name} leaves ${donor.from}. Parties have to fight there now.`,
      go: { apply: true }, apply: safe(x => { const d = dungeonOf(x, n); return station(x, n, { kind: 'boss', gate }, [...d.bosses[gate], donor.uid]); }) };
    return { ...s, id: 'free-hire', text: `Hire a monster for the ${GATE_NAME[gate]}`, why: 'Nobody is idle and every post has just one guard. A new hire takes the first open desk.', cost: hirePrice(c) ? `${abbreviate(hirePrice(c))} gold` : 'Free', free: !hirePrice(c), go: { tab: 'hire' } };
  }
  if (s.id.startsWith('train-free:')) {
    const t = trainBatch(c, { freeOnly: true });
    if (!t) return s;
    const path = promotionPath(t.company);
    return { ...s, id: 'train-free', text: t.levels > 1 ? `Train ${t.levels} free levels` : s.text, why: `The first level each rank is on the house. ${path?.line ?? ''}`.trim(),
      go: { apply: true }, apply: applyTrainBatch(true) };
  }
  if (s.id === 'advice:train' || s.id.startsWith('train:')) {
    const t = trainBatch(c);
    if (!t) return s;
    const path = promotionPath(t.company);
    return { ...s, id: 'train-round', text: t.levels > 1 ? `Train ${t.levels} levels: all five to Lv ${t.to}` : s.text, cost: `${abbreviate(t.gold)} gold`, free: false,
      why: `Company-wide: every monster gets the bonus. ${path?.line ?? ''}`.trim(), go: { apply: true }, apply: applyTrainBatch() };
  }
  // The cheapest upgrade (engine goal "upgrade:n:tile"): do it here, as Get Stronger does, rather than open a drawer.
  const up = /^upgrade:(\d+):(\d+)$/.exec(s.id);
  if (up && 'tile' in s.go) {
    const n = Number(up[1]), tile = Number(up[2]);
    return { ...s, go: { apply: true }, apply: safe(x => upgradeTile(x, n, tile)) };
  }
  return s;
}

/** The engine's next steps, batched (see the module comment). Same order and count as `nextSteps`. */
export function uxNextSteps(c: CompanyState, now: number, today: string, max = NEXT_STEPS_MAX): NextStep[] {
  const seen = new Set<string>();
  const out: NextStep[] = [];
  // Q1-006 (S2/R2): while a new dungeon stands empty and a team can move in, the job is Relocate. Now says exactly that
  // (the statement's red button and the Defend fix chip say the same), never a different first step.
  const fresh = [...c.dungeons].reverse().find(d => stationedIn(d).length === 0);
  const from = fresh && !c.raid ? relocateSource(c, fresh.n) : null;
  if (fresh && from !== null) {
    const name = nameOf(dungeonOf(c, from));
    out.push({ id: `relocate:${fresh.n}`, text: `Relocate the team from ${name}`, why: `${nameOf(fresh)} has nobody on duty. One tap moves the ${name} team in, strongest to the Heart first.`,
      cost: 'Free', free: true, go: { apply: true }, apply: safe(x => relocateTeam(x, from, fresh.n, Date.now())) });
    seen.add(out[0]!.id);
  }
  for (const s of nextSteps(c, now, today, max)) {
    const b = batchStep(c, s);
    if (seen.has(b.id) || out.length >= max) continue;
    seen.add(b.id); out.push(b);
  }
  return out;
}

