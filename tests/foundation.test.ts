import { describe, expect, it } from "vitest";
import { CONTENT, createRng, createRun, generateHero, validateContent } from "../src/engine/index";

// Independent P00-05 foundation fixtures. These test the agreed public interface.
// Full-run, combat, room placement, persistence and browser assertions remain gated.
const UINT32_LIMIT = 2 ** 32;
const CLASS_IDS = ["WARRIOR", "MAGE", "PALADIN"] as const;
const PERSONALITY_IDS = ["GREEDY", "RECKLESS", "CAUTIOUS", "LAZY"] as const;
const STARTER_ROOM_IDS = ["SPIKE_CORRIDOR", "GOBLIN_BARRACKS", "MIMIC_NEST"];
const BASE_HERO_STATS: Record<string, { hp: number; attack: number; defense: number }> = {
  WARRIOR: { hp: 18, attack: 4, defense: 2 },
  MAGE: { hp: 14, attack: 6, defense: 0 },
  PALADIN: { hp: 20, attack: 4, defense: 3 },
};

function sequence(seed: string, stream?: string, draws = 32): number[] {
  const rng = createRng(seed, stream);
  return Array.from({ length: draws }, () => rng.nextUint32());
}

describe("seeded RNG foundation", () => {
  it("replays an exact deterministic sequence and does not reset between draws", () => {
    const first = sequence("demo-001");
    const second = sequence("demo-001");
    expect(second).toEqual(first);
    expect(new Set(first).size).toBeGreaterThan(1);
  });

  it("uses different sequences for different seeds and named streams", () => {
    expect(sequence("demo-001", "mechanical")).not.toEqual(sequence("demo-002", "mechanical"));
    expect(sequence("demo-001", "mechanical")).not.toEqual(sequence("demo-001", "cosmetic"));
    expect(sequence("demo-001", "mechanical")).toEqual(sequence("demo-001", "mechanical"));
  });

  it("keeps stream advancement isolated when cosmetic draws are interleaved", () => {
    const mechanics = createRng("demo-001", "mechanical");
    const cosmetics = createRng("demo-001", "cosmetic");
    const baseline = sequence("demo-001", "mechanical", 20);
    const interleaved = baseline.map((_, position) => {
      for (let draw = 0; draw <= position; draw += 1) cosmetics.nextUint32();
      return mechanics.nextUint32();
    });
    expect(interleaved).toEqual(baseline);
  });

  it("produces unsigned 32-bit integers and floats in [0, 1)", () => {
    const ints = createRng("rng-bounds", "ints");
    const floats = createRng("rng-bounds", "floats");
    for (let draw = 0; draw < 512; draw += 1) {
      const uint = ints.nextUint32();
      const float = floats.nextFloat();
      expect(Number.isInteger(uint)).toBe(true);
      expect(uint).toBeGreaterThanOrEqual(0);
      expect(uint).toBeLessThan(UINT32_LIMIT);
      expect(Number.isFinite(float)).toBe(true);
      expect(float).toBeGreaterThanOrEqual(0);
      expect(float).toBeLessThan(1);
    }
  });

  it("replays mixed integer and floating draws on identical seeds", () => {
    const a = createRng("mixed-draws", "test");
    const b = createRng("mixed-draws", "test");
    expect(Array.from({ length: 12 }, () => [a.nextUint32(), a.nextFloat()]))
      .toEqual(Array.from({ length: 12 }, () => [b.nextUint32(), b.nextFloat()]));
  });
});

describe("content and initial run contract", () => {
  it("validates the shipped content and all four P00 room definitions", () => {
    expect(validateContent()).toEqual([]);
    const expected = {
      SPIKE_CORRIDOR: { kind: "path", cost: 12, capacity: 0, trapSlots: 1 },
      GOBLIN_BARRACKS: { kind: "path", cost: 16, capacity: 2, trapSlots: 1 },
      MIMIC_NEST: { kind: "path", cost: 16, capacity: 1, trapSlots: 1 },
      BLACKSMITH: { kind: "support", cost: 14, capacity: 0, trapSlots: 0 },
    };
    expect(CONTENT.rooms).toHaveLength(4);
    expect(CONTENT.rooms.map((room) => room.id).sort()).toEqual(Object.keys(expected).sort());
    for (const room of CONTENT.rooms) {
      expect(room).toMatchObject(expected[room.id as keyof typeof expected]);
      expect(room.name.trim().length).toBeGreaterThan(0);
      expect(room.description.trim().length).toBeGreaterThan(0);
    }
  });

  it("ships exactly the bounded prototype content budget and unique definition IDs", () => {
    expect(CONTENT.region.id).toBe("ABANDONED_BASEMENT");
    expect(CONTENT.lord).toMatchObject({ id: "GOBLIN_KING", hp: 40, attack: 5, defense: 2 });
    const budgets = [
      { entries: CONTENT.monsters, count: 3 },
      { entries: CONTENT.classes, count: 3 },
      { entries: CONTENT.personalities, count: 4 },
      { entries: CONTENT.traps, count: 3 },
      { entries: CONTENT.upgrades, count: 10 },
      { entries: CONTENT.events, count: 5 },
    ];
    for (const { entries, count } of budgets) {
      expect(entries).toHaveLength(count);
      expect(new Set(entries.map(({ id }) => id)).size).toBe(count);
    }
    expect(CONTENT.rules).toMatchObject({
      pathSlots: 3,
      supportSlots: 1,
      rosterCapacity: 4,
      incidentsPerShift: 5,
      incidentCount: 15,
      maxRoundsPerRoom: 50,
      rewards: { regular: 8, elite: 12, champion: 20 },
    });
  });

  it("defines all 15 authored slots and exact guaranteed milestones as data only", () => {
    expect(CONTENT.incidentSchedule.map(({ incident }) => incident))
      .toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
    expect(CONTENT.incidentSchedule.map(({ kind }) => kind)).toEqual([
      "starter-build", "combat", "random", "construction", "elite-review",
      "upgrade", "random", "random", "construction", "elite-review",
      "random", "upgrade", "random", "preparation", "champion",
    ]);
    expect(CONTENT.incidentSchedule.filter(({ unlockSupport }) => unlockSupport))
      .toMatchObject([{ incident: 5, kind: "elite-review" }]);
    expect(CONTENT.randomIncidentWeights).toEqual({
      combat: 45, event: 25, upgrade: 15, merchant: 10, recruit: 5,
    });
    expect(Object.values(CONTENT.randomIncidentWeights).reduce((sum, value) => sum + value, 0)).toBe(100);
  });

  it("creates the exact versioned starting state before any room is chosen", () => {
    const state = createRun("demo-001");
    expect(state).toMatchObject({
      seed: "demo-001",
      version: 1,
      incident: 1,
      shift: 1,
      gold: 25,
      core: { hp: 40, maxHp: 40 },
      rooms: [],
      roster: [],
    });
    expect(state.roomOffer).toHaveLength(3);
    expect([...state.roomOffer].sort()).toEqual([...STARTER_ROOM_IDS].sort());
    expect(state.roomOffer).not.toContain("BLACKSMITH");
    expect(createRun("demo-001")).toEqual(state);
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  });

  it("maintains legal initial room offers across a deterministic seed sample", () => {
    const valid = [...STARTER_ROOM_IDS].sort();
    for (let index = 0; index < 32; index += 1) {
      const seed = `starter-fixture-${index}`;
      const run = createRun(seed);
      expect(run.seed).toBe(seed);
      expect(run.gold).toBe(25);
      expect(run.core.hp).toBe(40);
      expect([...run.roomOffer].sort()).toEqual(valid);
    }
  });
});

describe("procedural adventurer foundation", () => {
  it("replays the same complete hero record and stable identity for a seed and incident", () => {
    const hero = generateHero("demo-001", 7);
    expect(generateHero("demo-001", 7)).toEqual(hero);
    expect(hero.id.trim().length).toBeGreaterThan(0);
    expect(hero.name.trim().length).toBeGreaterThan(0);
    expect(generateHero("demo-001", 8).id).not.toBe(hero.id);
  });

  it("generates each of the 12 independent class/personality combinations across fixed seeds", () => {
    const expected = CLASS_IDS.flatMap((classId) =>
      PERSONALITY_IDS.map((personalityId) => `${classId}/${personalityId}`),
    );
    const observed = new Set<string>();
    const ids = new Set<string>();
    const names = new Map<string, string>();
    const mechanics = new Set<string>();
    let repeatedNameCount = 0;
    for (let index = 0; index < 512; index += 1) {
      const hero = generateHero(`hero-fixture-${index}`, 2);
      const combination = `${hero.classId}/${hero.personalityId}`;
      expect(expected).toContain(combination);
      expect(hero.id.trim().length).toBeGreaterThan(0);
      expect(hero.name.trim().length).toBeGreaterThan(0);
      expect(ids.has(hero.id)).toBe(false);
      const earlierId = names.get(hero.name);
      if (earlierId !== undefined) {
        repeatedNameCount += 1;
        expect(hero.id).not.toBe(earlierId);
      }
      names.set(hero.name, hero.id);
      ids.add(hero.id);
      observed.add(combination);
      mechanics.add(`${hero.classId}/${hero.personalityId}/${hero.hp}/${hero.attack}/${hero.defense}`);
    }
    expect([...observed].sort()).toEqual([...expected].sort());
    expect(mechanics.size).toBeGreaterThan(1);
    expect(ids.size).toBe(512);
    expect(repeatedNameCount).toBeGreaterThan(0);
  });

  it("scales ordinary threat at shift boundaries independently of the selected class", () => {
    const cases = [
      { incident: 1, level: 1 },
      { incident: 5, level: 1 },
      { incident: 6, level: 2 },
      { incident: 10, level: 2 },
      { incident: 11, level: 3 },
      { incident: 14, level: 3 },
    ];
    for (const { incident, level } of cases) {
      const hero = generateHero("threat-fixture", incident, false);
      const base = BASE_HERO_STATS[hero.classId];
      if (!base) throw new Error(`Unexpected hero class ${hero.classId}`);
      expect(hero.level).toBe(level);
      expect(hero.maxHp).toBe(base.hp + 4 * (level - 1));
      expect(hero.hp).toBe(hero.maxHp);
      expect(hero.attack).toBe(base.attack + (level - 1));
      expect(hero.defense).toBe(base.defense);
    }
  });

  it("adds the specified elite bonuses without advancing the ordinary threat level", () => {
    for (const { incident, level } of [{ incident: 5, level: 1 }, { incident: 10, level: 2 }]) {
      const hero = generateHero("elite-fixture", incident, true);
      const base = BASE_HERO_STATS[hero.classId];
      if (!base) throw new Error(`Unexpected elite class ${hero.classId}`);
      expect(hero.level).toBe(level);
      expect(hero.maxHp).toBe(base.hp + 4 * (level - 1) + 4);
      expect(hero.hp).toBe(hero.maxHp);
      expect(hero.attack).toBe(base.attack + (level - 1) + 1);
      expect(hero.defense).toBe(base.defense);
    }
  });

  it("rejects incident values outside the authored prototype schedule", () => {
    for (const invalid of [0, -1, 16, 2.5, NaN, Infinity]) {
      expect(() => generateHero("invalid-fixture", invalid)).toThrow(RangeError);
    }
  });

  it("generates the incident-15 champion with the provisional fixed attributes", () => {
    for (const seed of ["demo-001", "demo-002"]) {
      const champion = generateHero(seed, 15);
      expect(champion).toMatchObject({
        classId: "PALADIN",
        personalityId: "RECKLESS",
        level: 4,
        hp: 38,
        maxHp: 38,
        attack: 9,
        defense: 3,
      });
      expect(champion.name.trim().length).toBeGreaterThan(0);
      expect(generateHero(seed, 15)).toEqual(champion);
    }
  });
});
