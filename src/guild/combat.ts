/**
 * Adventurer's Guild combat port over production `simulateBattle`, the one combat core (docs/99 Decide 4), as the
 * Expedition adapter does: the party is the production `crew` side, monsters the `enemy` side. Production code is
 * unchanged.
 * - Heroes: a production class's base stats × heroBase × heroGrowth^(level−1), HP × heroHpMult. Foes: production
 *   monsters (`buildCrew`) at levelStride production levels per Guild level, × foeMult (a boss × bossMult).
 * - The preset's stance is production's battle stance (the party's leader's plan).
 * - Tactics (DA register §7.5; the lead's ruling pending, H1's proposal b): production plays each hero's basic action.
 *   After each hero action the Guild's one evaluator (engine/tactics.ts) scans that hero's rules; when the first valid
 *   rule is an ability (not a basic attack or pass) the adapter stops the stream after that action, performs it
 *   (revive, heal, group heal, cleanse, guard, blessing, execute, ultimate; energy cost and cooldown), and runs the rest
 *   as a new production battle from everyone's HP (seed `${seed}:t${n}`). M8: the statuses each unit still has carry
 *   into the next stretch (src/combat/carry.ts; a cleanse clears them, and tactics read them); shields and skill
 *   cadences start afresh (guard and blessing become the next stretch's start shield). At most maxCuts a fight.
 * - Energy: +energyPerAction per hero action (the Guild's, not production's). Deterministic for a seed.
 */
import { simulateBattle, type BattleEvent, type BattleMods, type BattleResult, type Combatant } from '../v04/engine/battle';
import { newCompany, type CompanyState } from '../v04/engine/company';
import { CLASSES } from '../v04/engine/data';
import { heroResist } from '../v04/engine/heroes';
import { pickAppearance } from '../v04/engine/appearances';
import { pickMonsterLook } from '../v04/engine/monsterLooks';
import { buildCrew } from '../v04/engine/shift';
import type { StanceId } from '../v04/engine/battleControls';
import type { ClassId, MonsterId, MonsterInstance, Stats } from '../v04/engine/types';
import { ABILITIES } from './engine/content';
import { evaluate, explain, scan, type Decision, type TacticsContext } from './engine/tactics';
import { ACTION_ID, TARGET_ID } from './vocab';
import { StatusTracker } from '../combat/carry';
import { applyStatMods, type ModsOf, type StatMods } from '../roster/api';
import type { ActionId, Fighter, Foe, GuildCombatPort, GuildFightOutcome, Rule } from './engine/types';

export const GUILD_COMBAT = {
  heroBase: 1, heroGrowth: 1.08, heroHpMult: 1.5,
  foeMult: 0.45, bossMult: 1.6, levelStride: 2,
  energyPerAction: 10, maxCuts: 12, strikePower: 1.5,
  revivePct: 0.3, greaterHealPct: 0.35, groupHealPct: 0.18, executeBelowPct: 20, ultimatePower: 2.2,
  guardShieldPct: 10, blessingShieldPct: 15,
};

const SCALED: (keyof Stats)[] = ['hp', 'atk', 'def', 'mag', 'res'];
const cls = (c: string) => (c in CLASSES ? c : 'knight') as ClassId;
/** M8 performance: small caches for pure, repeated work (production copies the stats it is given, so sharing is safe). */
const memo = <T>(cap = 512) => { const m = new Map<string, T>(); return (key: string, make: () => T): T => { let v = m.get(key); if (v === undefined) { if (m.size >= cap) m.clear(); v = make(); m.set(key, v); } return v; }; };
const statsMemo = memo<Stats>(), foesMemo = memo<Combatant[]>(), lookMemo = memo<string | undefined>();
export function heroStats(classId: string, level: number): Stats {
  return { ...statsMemo(`${classId}:${level}`, () => heroStatsFresh(classId, level)) };
}
function heroStatsFresh(classId: string, level: number): Stats {
  const stats = { ...CLASSES[cls(classId)].base } as Stats;
  const g = GUILD_COMBAT.heroBase * GUILD_COMBAT.heroGrowth ** (Math.max(1, level) - 1);
  for (const k of SCALED) stats[k] = Math.round(stats[k] * g * (k === 'hp' ? GUILD_COMBAT.heroHpMult : 1) * 10) / 10;
  return stats;
}
/** A hero's max HP (pass as the engine's `maxHpOf`). */
export const heroMaxHp = (classId: string, level: number, mods?: StatMods): number => Math.max(1, Math.round(applyStatMods(heroStats(classId, level), mods).hp));

function heroCombatant(f: Fighter, slot: number, mods?: StatMods): Combatant {
  const c = cls(f.classId), spec = CLASSES[c], stats = applyStatMods(heroStats(c, f.level), mods); // M5: the roster's mods
  return { id: f.id, side: 'crew', name: c.charAt(0).toUpperCase() + c.slice(1), kind: c, slot, role: spec.role, attack: spec.attack, special: spec.special,
    taunt: spec.taunt, targetsBack: spec.targetsBack, stats, hp: Math.max(0, Math.min(Math.round(stats.hp), f.hp)), resist: heroResist(c), look: lookMemo(`${c}:${f.id}`, () => pickAppearance(c, f.id)) };
}
let base: CompanyState | null = null;
const company = (): CompanyState => (base ??= { ...newCompany('guild-combat'), monsters: [], inventory: [] });
function foeCombatants(foes: readonly Foe[]): Combatant[] {
  return foesMemo(JSON.stringify(foes), () => foeCombatantsFresh(foes));
}
function foeCombatantsFresh(foes: readonly Foe[]): Combatant[] {
  const monsters: MonsterInstance[] = foes.map((f, i) => ({ uid: `g:${i}`, type: f.kind as MonsterId, level: 1 + (Math.max(1, f.level) - 1) * GUILD_COMBAT.levelStride, xp: 0, gear: {}, look: pickMonsterLook(f.kind as MonsterId, `guild:${f.kind}:${i}`) }));
  return buildCrew({ ...company(), monsters }, monsters.map(m => m.uid), [], {}, 1).map((u, i) => {
    const mult = GUILD_COMBAT.foeMult * (foes[i]?.boss ? GUILD_COMBAT.bossMult : 1), stats = { ...u.stats };
    for (const k of SCALED) stats[k] *= mult;
    return { ...u, id: `foe-${i}`, side: 'enemy' as const, stats, hp: Math.round(stats.hp), boss: !!foes[i]?.boss };
  });
}

/** S5's stage contract: the rule behind an action, in S2's ids; `index` is 1-based, 0 when no rule applied (a basic attack). */
export interface TacticTag { index: number; action: string; target: string }
export interface GuildStageEvent extends BattleEvent { energy?: number[]; tactic?: TacticTag }
export interface GuildStage { units: BattleResult['units']; events: GuildStageEvent[]; winner: 'crew' | 'enemy' }
export interface GuildFight extends GuildFightOutcome { stage: GuildStage }

const BASIC: ActionId[] = ['attack', 'pass'];
/** The rule behind a hero's basic action: the first enabled basic rule that applies now (abilities are the adapter's own events). */
function basicTag(rules: readonly Rule[], x: TacticsContext): TacticTag {
  const s = scan(rules.map(r => (BASIC.includes(r.action) ? r : { ...r, off: true })), x);
  const r = s.rule >= 0 ? rules[s.rule]! : null;
  return r ? { index: s.rule + 1, action: ACTION_ID[r.action] ?? 'attack', target: TARGET_ID[r.target] ?? 'foe_any' } : { index: 0, action: 'attack', target: 'foe_any' };
}
/** S5's stage order: front0, back0, front1, back1 (the engine's party is front0, front1, back0, back1). */
const stageOrder = <T>(p: readonly T[]): T[] => (p.length === 4 ? [p[0]!, p[2]!, p[1]!, p[3]!] : [...p]);

export const guildCombat: { fight: (...a: Parameters<GuildCombatPort['fight']>) => GuildFight } = { fight: (...a) => guildFight(undefined, ...a) };
/** M5: the same port with the roster's stat mods for the party (`statModsOf`); without them it is `guildCombat`. A fighter
 *  whose snapshot carries its mods (DA-046) fights with those: a roster change while the party is away waits. */
export const guildCombatWith = (modsOf: ModsOf): { fight: (...a: Parameters<GuildCombatPort['fight']>) => GuildFight } => ({ fight: (...a) => guildFight(modsOf, ...a) });
function guildFight(modsOf: ModsOf | undefined, ...[inParty, foes, seed, opts]: Parameters<GuildCombatPort['fight']>): GuildFight {
  const quiet = !!opts?.quiet;
  {
    const party = stageOrder(inParty), crew = party.map((f, i) => heroCombatant(f, i, f.mods ?? modsOf?.(f.id))), enemies = foeCombatants(foes);
    const stance = (party[0]?.stance ?? 'balanced') as StanceId;
    const baseMods: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0, stance };
    let hp = [...crew.map(c => c.hp), ...enemies.map(e => e.hp)];
    let units: BattleResult['units'] = [];
    const events: GuildStageEvent[] = [];
    // M8: the statuses each unit has now, read from the events kept (carried across a cut into the next stretch).
    const live = new StatusTracker();
    const keep = (e: GuildStageEvent) => { events.push(e); live.push(e); };
    const energy = [...party.map(p => p.energy), ...enemies.map(() => 0)];
    const cooldowns: Partial<Record<ActionId, number>>[] = party.map(() => ({}));
    const blessed: string[] = [];
    let winner: 'crew' | 'enemy' = 'enemy', shieldNext = 0, note: string | undefined;
    const idx = (id: string) => units.findIndex(u => u.id === id);
    // M8 performance: the sides' unit indices, once (the units are fixed after the first stretch).
    let allyK: number[] = [], foeK: number[] = [];
    const context = (i: number, line: number[]): TacticsContext => ({
      self: party[i]!.id, energy: energy[i]!, cooldowns: cooldowns[i]!, partyStatuses: blessed,
      allies: allyK.map(k => { const u = units[k]!; return { id: u.id, hpPct: (100 * line[k]!) / u.maxHp, down: line[k]! <= 0, statuses: live.statusesOf(u.id) ?? [] }; }),
      enemies: foeK.map(k => { const u = units[k]!, role = foes[k - party.length]?.role; return { id: u.id, hpPct: (100 * line[k]!) / u.maxHp, down: line[k]! <= 0, statuses: live.statusesOf(u.id) ?? [], boss: !!u.boss, ...(role ? { role } : {}) }; }),
    });
    for (let n = 0; n <= GUILD_COMBAT.maxCuts; n++) {
      const mods: BattleMods = n === 0 ? baseMods : { ...baseMods, shieldStart: shieldNext };
      shieldNext = 0;
      const carried = (c: Combatant) => { const s = live.statusesOf(c.id); return s ? { statuses: s } : {}; };
      const battle = simulateBattle({ crew: crew.map((c, k) => ({ ...c, hp: hp[k]!, ...carried(c) })), enemies: enemies.map((e, k) => ({ ...e, hp: hp[k + crew.length]!, ...carried(e) })), seed: n === 0 ? seed : `${seed}:t${n}`, mods });
      if (n === 0) { units = battle.units; allyK = units.flatMap((u, k) => (u.side === 'crew' ? [k] : [])); foeK = units.flatMap((u, k) => (u.side === 'enemy' ? [k] : [])); }
      let pending: { i: number; d: Decision } | null = null, cut = false;
      for (const e of battle.events) {
        if (n > 0 && e.kind === 'start') continue;
        if (pending && e.kind === 'action') { cut = true; break; }
        const a = e.kind === 'action' ? party.findIndex(p => p.id === e.actor) : -1;
        if (a >= 0) {
          energy[a] = Math.min(100, energy[a]! + GUILD_COMBAT.energyPerAction);
          for (const k of Object.keys(cooldowns[a]!) as ActionId[]) cooldowns[a]![k] = Math.max(0, (cooldowns[a]![k] ?? 0) - 1);
        }
        // Quiet (settling): the outcome only, so no stage copies or basic-rule tags (they change nothing that happens).
        keep(quiet ? e : { ...e, energy: [...energy], ...(a >= 0 ? { tactic: basicTag(party[a]!.rules, context(a, events.at(-1)?.hp ?? e.hp)) } : {}) });
        if (a >= 0 && n < GUILD_COMBAT.maxCuts) {
          const d = evaluate(party[a]!.rules, context(a, e.hp));
          if (!BASIC.includes(d.action)) pending = { i: a, d };
        }
      }
      if (!cut) { winner = battle.winner; hp = units.map(u => battle.finalHp[u.id] ?? 0); break; }
      // The rule's ability, between two stretches.
      hp = [...events.at(-1)!.hp];
      const { i, d } = pending!, hero = party[i]!, ab = ABILITIES[d.action], text = explain(hero.rules, context(i, hp), d);
      energy[i] = Math.max(0, energy[i]! - ab.cost);
      cooldowns[i]![d.action] = ab.cooldown;
      note ??= `${hero.classId.charAt(0).toUpperCase() + hero.classId.slice(1)}: ${text}`;
      const rule = hero.rules[d.rule]!, tactic: TacticTag = { index: d.rule + 1, action: ACTION_ID[d.action] ?? d.action, target: TARGET_ID[rule.target] ?? rule.target };
      const push = (kind: BattleEvent['kind'], target: string | undefined, amount: number) => keep({ i: 0, kind, actor: hero.id, ...(target ? { target } : {}), amount, special: d.action, text, hp: [...hp], energy: [...energy], tactic });
      const t = d.target && d.target !== 'party' ? idx(d.target) : -1;
      const heal = (k: number, pct: number) => { const amt = Math.min(units[k]!.maxHp - hp[k]!, Math.round(units[k]!.maxHp * pct)); hp[k] = hp[k]! + amt; return amt; };
      const best = Math.max(heroStats(hero.classId, hero.level).atk, heroStats(hero.classId, hero.level).mag);
      switch (d.action) {
        case 'revive': if (t >= 0 && hp[t]! <= 0) { hp[t] = Math.round(units[t]!.maxHp * GUILD_COMBAT.revivePct); push('heal', units[t]!.id, hp[t]!); } break;
        case 'greater_heal': if (t >= 0 && hp[t]! > 0) push('heal', units[t]!.id, heal(t, GUILD_COMBAT.greaterHealPct)); break;
        case 'group_heal': units.forEach((u, k) => { if (u.side === 'crew' && hp[k]! > 0) push('heal', u.id, heal(k, GUILD_COMBAT.groupHealPct)); }); break;
        case 'cleanse': push('status', t >= 0 ? units[t]!.id : undefined, 0); break;
        case 'guard': shieldNext += GUILD_COMBAT.guardShieldPct; push('shield', hero.id, 0); break;
        case 'blessing': shieldNext += GUILD_COMBAT.blessingShieldPct; blessed.push('blessed'); push('shield', hero.id, 0); break;
        case 'execute': if (t >= 0 && hp[t]! > 0 && (100 * hp[t]!) / units[t]!.maxHp < GUILD_COMBAT.executeBelowPct) { const amt = hp[t]!; hp[t] = 0; push('damage', units[t]!.id, amt); push('ko', units[t]!.id, 0); } break;
        case 'strike': {
          const ks = d.target === 'foes' ? units.map((u, k) => k).filter(k => units[k]!.side === 'enemy' && hp[k]! > 0) : t >= 0 && hp[t]! > 0 ? [t] : [];
          for (const k of ks) { const amt = Math.min(hp[k]!, Math.round(best * GUILD_COMBAT.strikePower)); hp[k] = hp[k]! - amt; push('damage', units[k]!.id, amt); if (hp[k] === 0) push('ko', units[k]!.id, 0); }
          break;
        }
        case 'ultimate': if (t >= 0 && hp[t]! > 0) { const amt = Math.min(hp[t]!, Math.round(best * GUILD_COMBAT.ultimatePower)); hp[t] = hp[t]! - amt; push('damage', units[t]!.id, amt); if (hp[t] === 0) push('ko', units[t]!.id, 0); } break;
        default: break;
      }
      if (!units.some((u, k) => u.side === 'enemy' && hp[k]! > 0)) { keep({ i: 0, kind: 'end', text: 'The party cleared the floor.', hp: [...hp], energy: [...energy] }); winner = 'crew'; break; }
    }
    const won = winner === 'crew';
    const stageEvents = quiet ? [] : events.map((e, i) => ({ ...e, i }));
    // In the engine's order (the input's), by id: the stage order is the stage's business.
    const out = inParty.map(p => { const k = party.indexOf(p); return { id: p.id, hp: Math.max(0, Math.min(p.maxHp, Math.round(hp[k]!))), energy: energy[k]! }; });
    if (!won) note ??= `Fell to ${foes.map(f => f.kind.replace(/_/g, ' ')).join(', ')}.`;
    return { won, party: out, log: [won ? 'Floor cleared' : 'The party fell'], ...(note ? { note } : {}), stage: { units, events: stageEvents, winner } };
  }
}
/** The same function, typed as the engine's combat port. */
export const guildCombatPort: GuildCombatPort = guildCombat;
