import type { CompanyState } from './company';

/**
 * v0.7 Strategy Board (design §8): four branches of ten nodes bought with souls. Each node needs the one before it in
 * its branch, so a branch's progress is just a count (0–10). The price grows with every node owned on the whole board,
 * so the order you climb the branches in matters. The flat soul tuning track is unchanged.
 */
export const BRANCH_IDS = ['operations', 'hr', 'finance', 'rnd'] as const;
export type BranchId = typeof BRANCH_IDS[number];
export const NODES_PER_BRANCH = 10;
export type Talents = Record<BranchId, number>;

export interface TalentNode { title: string; text: string; milestone?: boolean }
export interface Branch { id: BranchId; name: string; blurb: string; nodes: TalentNode[] }

/** Per-node bonuses (design §8). */
export const TALENT_STEP = {
  trapDamagePct: 8, roomLevelBonusPct: 1, buildCostPct: 4,
  hireCostPct: 5, xpPct: 6,
  goldPct: 5, supervisorPct: 8, theftPct: 5,
  skillDamagePct: 6,
};
/** Milestone nodes (1-based node numbers). */
export const MILESTONES = {
  buildOption: 5, trapDoubleStatus: 10,
  roomSlot: 5, bossSlot: 10,
  noItemTheft: 10,
  shrineCards: 3, startSkill: 6, earlyEvolution: 10,
};

const steps = (titles: string[], text: (k: number) => string, milestones: Record<number, string>): TalentNode[] =>
  titles.map((title, i) => (milestones[i + 1] ? { title, text: `${text(i + 1)} · ${milestones[i + 1]}`, milestone: true } : { title, text: text(i + 1) }));

export const BRANCHES: Branch[] = [
  { id: 'operations', name: 'Operations', blurb: 'Traps, rooms and building.',
    nodes: steps(['Safety Waiver', 'Sharper Spikes', 'Load-Bearing Walls', 'Bulk Concrete', 'Fourth Quote', 'Hazard Pay', 'Spec Sheet', 'Value Engineering', 'Site Survey', 'Double Dose'],
      k => `Traps +${TALENT_STEP.trapDamagePct * k}% damage, rooms +${TALENT_STEP.roomLevelBonusPct * k}% per level, building −${TALENT_STEP.buildCostPct * k}%`,
      { [MILESTONES.buildOption]: 'build tiles offer a 4th option', [MILESTONES.trapDoubleStatus]: 'trap statuses hit twice as hard' }) },
  { id: 'hr', name: 'Human Resources', blurb: 'Hiring, training and headcount.',
    nodes: steps(['Referral Bonus', 'Onboarding Deck', 'Mentorship', 'Team Building', 'Open Plan', 'Career Ladder', 'Lunch and Learn', 'Talent Pipeline', 'Succession Plan', 'Executive Suite'],
      k => `Hiring −${TALENT_STEP.hireCostPct * k}%, monster XP +${TALENT_STEP.xpPct * k}%`,
      { [MILESTONES.roomSlot]: '+1 slot in every minion room', [MILESTONES.bossSlot]: '+1 slot in every boss room' }) },
  { id: 'finance', name: 'Finance', blurb: 'Gold, supervisors and loss prevention.',
    nodes: steps(['Petty Cash', 'Cost Centre', 'Accruals', 'Overhead Audit', 'Quarterly Close', 'Compound Ledger', 'Shrinkage Report', 'Hedge Fund', 'Offshore Account', 'Iron Vault'],
      k => `Raid gold +${TALENT_STEP.goldPct * k}%, supervisor income +${TALENT_STEP.supervisorPct * k}%, theft −${TALENT_STEP.theftPct * k}%`,
      { [MILESTONES.noItemTheft]: 'thieves never take items' }) },
  { id: 'rnd', name: 'R&D', blurb: 'Skills, cards and evolutions.',
    nodes: steps(['Whiteboard', 'Prototype', 'Card Index', 'Lab Budget', 'Peer Review', 'Field Kit', 'Patent Office', 'Skunkworks', 'Moonshot', 'Early Adopter'],
      k => `Skill damage +${TALENT_STEP.skillDamagePct * k}%`,
      { [MILESTONES.shrineCards]: 'card shrines offer 4 cards', [MILESTONES.startSkill]: 'raids start with a random level-1 skill', [MILESTONES.earlyEvolution]: 'skills evolve at level 4' }) },
];

export const newTalents = (): Talents => ({ operations: 0, hr: 0, finance: 0, rnd: 0 });
const owned = (c: Pick<CompanyState, 'talents'>, b: BranchId) => Math.max(0, Math.min(NODES_PER_BRANCH, Math.floor(c.talents?.[b] ?? 0)));
/** Nodes owned on the whole board. */
export const talentsOwned = (c: Pick<CompanyState, 'talents'>) => BRANCH_IDS.reduce((t, b) => t + owned(c, b), 0);
/** Souls for the next node: round(15 × 1.35^nodesOwned). */
export const talentCost = (nodesOwned: number) => Math.round(15 * 1.35 ** nodesOwned);
export const nextTalentCost = (c: Pick<CompanyState, 'talents'>) => talentCost(talentsOwned(c));

const fail = (message: string): never => { throw new Error(message); };
/** Buy the next node of a branch with souls. */
export function buyTalent(c: CompanyState, branch: BranchId): CompanyState {
  if (!(BRANCH_IDS as readonly string[]).includes(branch)) fail('Unknown branch.');
  const have = owned(c, branch);
  if (have >= NODES_PER_BRANCH) fail('That branch is complete.');
  const cost = nextTalentCost(c);
  if (c.souls < cost) fail(`Not enough souls (${cost} needed).`);
  return { ...c, souls: c.souls - cost, talents: { ...newTalents(), ...c.talents, [branch]: have + 1 } };
}

/** Everything the Strategy Board changes, as multipliers and flags the formulas read. All neutral with no nodes. */
export interface TalentEffects {
  trapDamageMult: number; roomLevelBonusPct: number; buildCostMult: number; buildOptions: number; trapStatusPower: number;
  hireCostMult: number; xpMult: number; roomSlots: number; bossSlots: number;
  goldMult: number; supervisorMult: number; theftMult: number; noItemTheft: boolean;
  skillDamageMult: number; shrineCards: number; startSkill: boolean; evolveAt: number;
}
export function talentBonus(c: Pick<CompanyState, 'talents'>): TalentEffects {
  const ops = owned(c, 'operations'), hr = owned(c, 'hr'), fin = owned(c, 'finance'), rnd = owned(c, 'rnd');
  return {
    trapDamageMult: 1 + TALENT_STEP.trapDamagePct * ops / 100,
    roomLevelBonusPct: TALENT_STEP.roomLevelBonusPct * ops,
    buildCostMult: 1 - TALENT_STEP.buildCostPct * ops / 100,
    buildOptions: ops >= MILESTONES.buildOption ? 4 : 3,
    trapStatusPower: ops >= MILESTONES.trapDoubleStatus ? 2 : 1,
    hireCostMult: 1 - TALENT_STEP.hireCostPct * hr / 100,
    xpMult: 1 + TALENT_STEP.xpPct * hr / 100,
    roomSlots: hr >= MILESTONES.roomSlot ? 1 : 0,
    bossSlots: hr >= MILESTONES.bossSlot ? 1 : 0,
    goldMult: 1 + TALENT_STEP.goldPct * fin / 100,
    supervisorMult: 1 + TALENT_STEP.supervisorPct * fin / 100,
    theftMult: 1 - TALENT_STEP.theftPct * fin / 100,
    noItemTheft: fin >= MILESTONES.noItemTheft,
    skillDamageMult: 1 + TALENT_STEP.skillDamagePct * rnd / 100,
    shrineCards: rnd >= MILESTONES.shrineCards ? 4 : 3,
    startSkill: rnd >= MILESTONES.startSkill,
    evolveAt: rnd >= MILESTONES.earlyEvolution ? 4 : 5,
  };
}

/** Save repair: whole numbers 0–10 per branch. */
export function repairTalents(raw: unknown): Talents {
  const t = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out = newTalents();
  for (const b of BRANCH_IDS) { const v = t[b]; out[b] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(NODES_PER_BRANCH, Math.floor(v))) : 0; }
  return out;
}
