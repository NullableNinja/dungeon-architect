// v1.0 UX pass 2 (readiness audit #7, #8): the "Now" cell and the to-do list, read through the engine's next-step
// ranking (engine/nextStep.ts, unchanged) and then made honest and batched for the screen:
// - #7: "Post someone in the Mini-boss room" when nobody is idle says to move a monster in (the drawer has that button);
// - #8: one tap does the whole job: post every idle monster, take every free training level, train a full round toward
//   promotion (the row says where promotion is), and do a paid room or trap upgrade in place instead of opening a drawer.
import type { CompanyState } from '../../engine/company';
import { upgradeTile } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { NEXT_STEPS_MAX, nextSteps, type NextStep } from '../../engine/nextStep';
import { nextTask, relocateStep, type Task } from '../../engine/nextTask';
import { bossMoveCandidate, idleMonsters, staffAll } from '../../engine/staffing';
import { hire, tavernRarities } from '../../engine/actions';
import { hireCostFor } from '../../engine/roster';
import { lostDungeon } from '../../engine/lostDungeon';
import { applyTrainBatch, promotionPath, trainBatch } from './batch';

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
    // H1, Q1-004 (20261226-claude-h1-006): with a free hire waiting, one tap hires, and a new hire guards an empty boss
    // room first (staffing's COVER_ORDER), so the card does the whole job instead of pointing at an empty break room.
    const free = c.raid ? -1 : c.tavern.candidates.findIndex((type, i) => hireCostFor(c, type, tavernRarities(c)[i]) === 0);
    if (free >= 0) return { ...s, text: `Hire a monster for the ${GATE_NAME[s.go.boss]}`, why: 'A free hire is waiting. New hires guard an empty boss room first, so parties have to fight there.', cost: 'Free', go: { apply: true }, apply: safe(x => hire(x, free)) };
    // H1 h1-046 (the lead's ruling): a move is suggested only from somewhere that may give one (never a supervised
    // branch's crew: bossMoveCandidate); otherwise the row is a hire, at the Tavern.
    if (bossMoveCandidate(c, s.go.n) !== null) return { ...s, text: `Move a monster into the ${GATE_NAME[s.go.boss]}`, why: 'Nobody is idle. Tap the room: one tap moves a room guard in, so parties have to fight there.' };
    return { ...s, text: `Hire a monster for the ${GATE_NAME[s.go.boss]}`, why: 'Nobody is idle, and your other dungeons keep their crews with their supervisors. A new hire guards an empty boss room first.', go: { tab: 'hire' } };
  }
  if (s.id.startsWith('train-free:')) {
    const t = trainBatch(c, { freeOnly: true });
    if (!t) return s;
    const path = promotionPath(t.company);
    return { ...s, id: 'train-free', text: t.levels > 1 ? `Train ${t.levels} free levels` : s.text, why: `The first level each rank is on the house. ${path?.line ?? ''}`.trim(),
      go: { apply: true }, apply: applyTrainBatch(true) };
  }
  // H1 h1-018 (the lead's ruling): after a loss the training row is the statement's own fix, word for word; no round.
  if (s.id === 'advice:train' && lostDungeon(c) !== null) return s;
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
  const reloc = relocateStep(c); // H1 h1-022: the engine's row (nextTask uses the same)
  if (reloc) { out.push(reloc); seen.add(reloc.id); }
  for (const s of nextSteps(c, now, today, max)) {
    const b = batchStep(c, s);
    if (seen.has(b.id) || out.length >= max) continue;
    seen.add(b.id); out.push(b);
  }
  return out;
}


/**
 * H1 (h1-022): `nextTask` (the one next-task engine behind GO, the Now card, What-next, the in-tray and the fix dock),
 * with the Now card's one-tap batching ("Post all 9 idle monsters", "Train 4 levels…"). Same order and count.
 */
export function uxNextTask(c: CompanyState, now: number, today: string, max = 3): Task[] {
  return nextTask(c, now, today, max).map(t => {
    const b = batchStep(c, t);
    return b === t ? t : { ...t, ...b, title: b.text, sub: b.cost && b.cost !== t.cost ? b.cost : t.sub, tier: t.tier };
  });
}
