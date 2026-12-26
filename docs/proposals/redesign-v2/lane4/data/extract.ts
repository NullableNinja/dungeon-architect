// Lane 4 prototypes: real numbers from the golden saves, through the v0.30.0 engine (no rule is changed).
// Run: npx vitest run --config docs/proposals/redesign-v2/lane4/data/vitest.config.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { decodeSave } from '../../../../../src/v04/engine/save';
import { careerView, nextUnlock, promotionGains, trainToPromotion } from '../../../../../src/v04/engine/promotion';
import { attributeCost, rankCap } from '../../../../../src/v04/engine/economy';
import { rankTitle } from '../../../../../src/v04/engine/content';
import { CORES, THEME_IDS } from '../../../../../src/v04/engine/types';
import { MAX_RANK } from '../../../../../src/v04/engine/data';
import { branchRows, levelAllPlan, totalTakings } from '../../../../../src/v04/engine/branches';
import { DIRECTORS, DIRECTOR_COUNTERS, directorName, auraPower, countersParty, directorMaxLevel, directorsOf, recommendDirector, seatOf, directorLevelCost } from '../../../../../src/v04/engine/directors';
import { directorTitle } from '../../../../../src/v04/engine/text07';
import { startRaid } from '../../../../../src/v04/engine/raid';
import { frontierOf } from '../../../../../src/v04/ui/defend';
import { BRANCHES, nextTalentCost, talentCost, talentsOwned } from '../../../../../src/v04/engine/talents';
import { partnersView } from '../../../../../src/v04/engine/partners';
import { PAGE_IDS, albumPage, pageProgress, claimablePages, duplicates } from '../../../../../src/v04/engine/album';
import { albumPageTitle } from '../../../../../src/v04/engine/text07';
import { dungeonName } from '../../../../../src/v04/engine/data05';
import { themeText } from '../../../../../src/v04/engine/content05';
import { dungeonOf } from '../../../../../src/v04/engine/dungeon';
import { dungeonPermits, permitsLeft, permitsSpent, synergiesOf, synergyIncomePct, SYNERGIES, FRANCHISE } from '../../../../../src/v04/engine/franchise';
import { soulCost } from '../../../../../src/v04/engine/economy';

const SAVES = ['fresh', '3h', '8h', '20h', 'v022-40h'];
const NOW = Date.UTC(2026, 11, 26, 18);
const safe = <T>(f: () => T, d: T): T => { try { return f(); } catch { return d; } };

test('extract', () => {
  for (const name of SAVES) {
    const raw = JSON.parse(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
    const c = decodeSave(JSON.stringify(raw));
    const cv = careerView(c);
    const front = safe(() => frontierOf(c).n, 1);
    const party = safe(() => startRaid({ ...c, raid: null }, front).raid!.heroes.map(h => h.classId), [] as string[]);
    const pick = safe(() => recommendDirector(c, front, party as never), null);
    const d = dungeonOf(c, front);
    const out = {
      save: name, gold: c.gold, souls: c.souls, gems: (c as never as { gems?: number }).gems ?? null, rank: c.rank, rankTitle: rankTitle(c.rank), maxRank: MAX_RANK,
      ranks: Array.from({ length: MAX_RANK }, (_, i) => ({ rank: i + 1, title: rankTitle(i + 1), gains: i ? promotionGains(i + 1).map(g => g.text) : [] })),
      career: cv, nextUnlock: nextUnlock(c.rank), trainToPromotion: safe(() => { const t = trainToPromotion(c); return { levels: t.levels, cost: t.cost, complete: t.complete }; }, null),
      attributes: CORES.map(k => ({ id: k, level: c.attributes[k], cap: rankCap(c.rank), next: c.attributes[k] < rankCap(c.rank) ? attributeCost(c.attributes[k] + 1, c.rank) : null })),
      branches: { total: totalTakings(c), rows: safe(() => branchRows(c, 'next' as never, NOW).map(r => ({ n: r.n, name: dungeonName(r.n, themeText(r.d.theme).name), theme: r.d.theme, state: r.state, level: r.level, rate: r.rate, cycle: r.cycle, perCycle: r.perCycle, milestone: r.milestone.at, hire: r.hire?.cost ?? null, buyCount: r.plan?.count ?? null, buyCost: r.plan?.cost ?? null, gain: r.gainPerHour ?? null })), []),
        levelAll: Object.fromEntries([0.25, 1, 8, Infinity].map(h => [String(h), safe(() => { const p = levelAllPlan(c, h as never, NOW); return { levels: p.levels, hires: p.hires, cost: p.cost, gain: p.gain, reason: p.reason }; }, null)])) },
      directors: { frontier: front, party, pick, list: THEME_IDS.map(id => { const dir = directorsOf(c).find(x => x.id === id); return { id, name: directorName(id), title: safe(() => directorTitle(id), ''), joined: !!dir, level: dir?.level ?? 0, max: directorMaxLevel(c.rank), tenure: dir?.tenure ?? 0, seat: dir ? seatOf(c, id) : null, aura: DIRECTORS[id].auraText, ability: DIRECTORS[id].abilityName, abilityText: DIRECTORS[id].abilityText, counters: DIRECTOR_COUNTERS[id], countersNext: countersParty(id, party as never), power: dir ? Math.round(auraPower(dir, party as never) * 100) / 100 : 0, levelCost: dir ? safe(() => directorLevelCost(dir.level), null) : null }; }) },
      strategy: { owned: talentsOwned(c), next: nextTalentCost(c), costs: Array.from({ length: 6 }, (_, i) => talentCost(talentsOwned(c) + i)), branches: BRANCHES.map(b => ({ id: b.id, name: b.name, blurb: b.blurb, have: c.talents?.[b.id] ?? 0, nodes: b.nodes })),
        tuning: Object.entries(c.soulLevels ?? {}).map(([k, v]) => ({ id: k, level: v, next: soulCost((v as number) + 1) })) },
      partners: safe(() => partnersView(c), null),
      caseFiles: safe(() => ({ claimable: claimablePages(c), duplicates: duplicates(c), pages: PAGE_IDS.map(id => ({ id, title: albumPageTitle(id), progress: pageProgress(c, id), size: albumPage(id).cards.length })) }), null),
      daily: c.daily ?? null,
      remodel: { n: front, name: dungeonName(front, themeText(d.theme).name), permits: dungeonPermits(d), left: permitsLeft(d), spent: permitsSpent(d), synergies: synergiesOf(d).map(s => ({ id: s.id, name: s.name, effect: s.effect, tiles: s.tiles })), incomePct: synergyIncomePct(d), rules: SYNERGIES, franchise: FRANCHISE, tiles: (d as never as { tiles?: unknown }).tiles ?? null },
      dungeons: c.dungeons.map(x => ({ n: x.n, theme: x.theme, cleared: !!x.cleared, director: x.director ?? null, manager: !!x.manager })),
    };
    writeFileSync(`docs/proposals/redesign-v2/lane4/data/${name}.json`, JSON.stringify(out, null, 1));
  }
});
