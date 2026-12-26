// Lane 2 prototype data: real numbers from the golden saves, computed with the v0.30.0 engine (no src/ change).
// Run from the repo root: npx vitest run --config docs/proposals/redesign-v2/lane2/tools/vitest.config.ts
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { it } from 'vitest';
import { decodeSave } from '../../../../../src/v04/engine/save';
import type { CompanyState } from '../../../../../src/v04/engine/company';
import { rosterRows, mergeFor, postingOf } from '../../../../../src/v04/ui/crew/model';
import { monsterStats } from '../../../../../src/v04/engine/stats';
import { monsterLevelCap } from '../../../../../src/v04/engine/careers';
import { monsterText } from '../../../../../src/v04/engine/content';
import { themeText } from '../../../../../src/v04/engine/content05';
import { dungeonName, tempSalary, TEMPS } from '../../../../../src/v04/engine/data05';
import { MONSTERS } from '../../../../../src/v04/engine/data';
import { deskCount, mergeLedger, monsterPower, idleMonsters, bossDesks } from '../../../../../src/v04/engine/staffing';
import { postsOf, capacity, emptyDesks, tempCount, dungeonOf } from '../../../../../src/v04/engine/dungeon';
import { roomName } from '../../../../../src/v04/engine/content07';
import { tavernOffers, tavernRarities, exitVouchers, xpToNext } from '../../../../../src/v04/engine/actions';
import { hireCostFor, frontierDesks, frontierDungeon } from '../../../../../src/v04/engine/roster';
import { planHires, planStaffEveryDesk, staffEveryDesk, quoteHires, gearOptionsFor } from '../../../../../src/v04/engine/bulk';
import { gearArtId } from '../../../../../src/v04/engine/artLibrary';
import gear from '../../../../../src/v04/content/gear.json';

const SAVES = 'tests/fixtures/saves/';
const OUT = 'docs/proposals/redesign-v2/lane2/shared/';
const GEAR = new Map((gear as { id: string; name: string; slot: string }[]).map(g => [g.id, g]));
const looks = new Set<string>(), gearArt = new Set<string>();
const GATE: Record<string, string> = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' };
const r0 = (v: number) => Math.round(v);

function extract(c: CompanyState, label: string, source: string, withGear = true) {
  const rows = rosterRows(c);
  const items = new Map(((c as unknown as { inventory: { uid: string; defId: string; rarity: string; level: number }[] }).inventory ?? []).map(i => [i.uid, i]));
  const monsters = rows.map(r => {
    const m = r.m, s = monsterStats(c, m);
    if (m.look) looks.add(m.look);
    const g: Record<string, unknown> = {};
    for (const [slot, iu] of Object.entries(m.gear)) {
      const it = iu ? items.get(iu) : undefined; if (!it) continue;
      const art = gearArtId(it.defId); if (art) gearArt.add(art);
      g[slot] = { name: GEAR.get(it.defId)?.name ?? it.defId, rarity: it.rarity, level: it.level, art };
    }
    // the stockroom's best free item per slot, applied together (the file's "Equip best"), and the top 3 options
    let best: unknown = null;
    if (withGear) {
      const opts = gearOptionsFor(c, m.uid).filter(o => !o.holder && o.delta > 0);
      const pick: Record<string, string> = {}; for (const o of opts) if (!pick[o.slot]) pick[o.slot] = o.item.uid;
      const after = monsterPower(c, { ...m, gear: { ...m.gear, ...pick } });
      const top = opts.slice(0, 3).map(o => { const art = gearArtId(o.item.defId); if (art) gearArt.add(art); return { slot: o.slot, name: GEAR.get(o.item.defId)?.name ?? o.item.defId, rarity: o.item.rarity, level: o.item.level, delta: o.delta, art }; });
      best = { swaps: Object.keys(pick).length, delta: after - r.power, top };
    }
    const mv = mergeFor(c, m.uid);
    const merge = 'plan' in mv ? { keep: mv.plan.keep.uid, donors: mv.plan.donors.map(d => d.uid), fee: mv.plan.preview.fee, to: mv.plan.preview.to, level: mv.plan.preview.level,
      keepBefore: mv.plan.keepBefore, keepAfter: mv.plan.keepAfter, threeBefore: mv.plan.threeBefore, emptied: mv.plan.emptied, vouchers: mv.plan.vouchers, gearBack: mv.plan.gearBack } : { reason: mv.reason };
    return {
      uid: m.uid, name: r.name, type: m.type, typeName: r.typeName, role: r.role, rarity: r.rarity, level: m.level, cap: monsterLevelCap(c, m),
      xp: Math.round(r.xp * 100), xpNow: r0(m.xp), xpNext: r0(xpToNext(m.level)), power: r.power, look: m.look ?? null, career: m.career ?? null, personality: m.personality ?? null,
      post: r.post ? { n: r.post.n, place: r.post.place } : null, pinned: r.pinned, copies: r.copies, todo: r.todo,
      stats: { hp: r0(s.hp), atk: r0(s.atk), mag: r0(s.mag), def: r0(s.def), res: r0(s.res), spd: r0(s.spd) }, gear: g, merge, best,
    };
  });
  const dungeons = c.dungeons.map(d => {
    const posts = postsOf(d).map(p => {
      const occ = p.kind === 'boss' ? d.bosses[p.gate] ?? [] : d.rooms[String(p.tile)] ?? [];
      return { kind: p.kind, name: p.kind === 'boss' ? GATE[p.gate] : roomName(d, p.tile), cap: capacity(d, p, c), who: occ.filter(u => c.monsters.some(m => m.uid === u)) };
    });
    return { n: d.n, name: dungeonName(d.n, themeText(d.theme).name), theme: d.theme, desks: deskCount(d, c), bossDesks: bossDesks(d, c),
      staffed: posts.reduce((t, p) => t + p.who.length, 0), empty: emptyDesks(d, c), temps: tempCount(d, c), tempSalary: tempSalary(d.n),
      cleared: !!d.cleared, supervised: !!d.manager, interim: !!(d.manager as { interim?: boolean } | undefined)?.interim, raidsWon: d.raidsWon, posts };
  });
  const offers = tavernOffers(c), rars = tavernRarities(c);
  const candidates = c.tavern.candidates.map((t, i) => { const look = offers[i]?.look as string | undefined; if (look) looks.add(look);
    return { type: t, typeName: monsterText(t).name, role: MONSTERS[t].role, name: offers[i]?.name, look: look ?? null, personality: offers[i]?.personality, rarity: rars[i], price: hireCostFor(c, t, rars[i]) }; });
  const fd = frontierDungeon(c);
  const plan = planStaffEveryDesk(c);
  const ledger = mergeLedger(c);
  return {
    label, source, gold: r0(c.gold), souls: r0(c.souls), gems: r0(c.gems ?? 0), bones: r0(c.bones ?? 0), rank: c.rank, vouchers: exitVouchers(c),
    staff: c.monsters.length, idle: idleMonsters(c).length, frontier: fd?.n ?? 1, frontierDesks: frontierDesks(c),
    hire: { common: hireCostFor(c, 'goblin_grunt', 'common'), flat: hireCostFor(c, 'goblin_grunt', 'common', Math.max(c.monsters.length, frontierDesks(c)) + 1),
      x1: planHires(c, '1'), x10: planHires(c, '10'), max: planHires(c, 'max') },
    fillTo6: (() => { // P-L2-1: the frontier's open desks plus up to 6 a cleared dungeon, after posting the idle
      const gap = c.dungeons.reduce((t, d) => { const have = postsOf(d).reduce((u, p) => u + (p.kind === 'boss' ? d.bosses[p.gate] ?? [] : d.rooms[String(p.tile)] ?? []).filter(x => c.monsters.some(m => m.uid === x)).length, 0);
        return t + Math.max(0, (d.cleared ? Math.min(6, deskCount(d, c)) : d.n === (fd?.n ?? 0) ? deskCount(d, c) : 0) - have); }, 0);
      const idle = idleMonsters(c).length; return { gap, posted: Math.min(idle, gap), ...quoteHires(c, Math.max(0, gap - idle)) }; })(),
    staffAll: { posted: plan.posted, hires: plan.hires.n, gold: plan.hires.gold, vouchers: plan.hires.vouchers, target: plan.hires.target },
    autoMerge: { merges: ledger.merges.length, staffBefore: ledger.staffBefore, staffAfter: ledger.staffAfter, filledBefore: ledger.filledBefore, filledAfter: ledger.filledAfter,
      powerBefore: ledger.powerBefore, powerAfter: ledger.powerAfter, fees: ledger.fees, vouchersAfter: ledger.vouchersAfter, nextHireBefore: ledger.nextHireBefore, nextHireAfter: ledger.nextHireAfter },
    temps: { strength: TEMPS.strength },
    candidates, dungeons, monsters,
  };
}

it('writes lane 2 data', () => {
  mkdirSync(OUT, { recursive: true });
  const load = (n: string) => decodeSave(readFileSync(SAVES + n + '.json', 'utf8'));
  // Gold as the game shows it after the away sheet's Collect all (read from the v0.30.0 screens, AUDIT.md).
  const shown: Record<string, number> = { fresh: 0, '3h': 7834, '20h': 911_900 };
  const shownSouls: Record<string, number> = { fresh: 0, '3h': 26, '20h': 211 };
  const all: Record<string, unknown> = {};
  for (const n of ['fresh', '3h', '20h', 'state-temps']) {
    const c = load(n); if (shown[n] !== undefined) c.gold = shown[n]!; if (shownSouls[n] !== undefined) c.souls = shownSouls[n]!;
    all[n] = extract(c, n, `tests/fixtures/saves/${n}.json`);
  }
  const c20 = load('20h'); c20.gold = shown['20h']!; c20.souls = shownSouls['20h']!;
  const after = staffEveryDesk(c20).company;
  all['20h-306'] = extract(after, '20h-306', '20h.json after the game\'s own Staff every desk (staffEveryDesk)', false);
  writeFileSync(OUT + 'lane2-data.js', '/* Generated by tools/lane2.data.ts from the golden saves with the v0.30.0 engine. Do not edit by hand. */\nwindow.L2 = ' + JSON.stringify(all) + ';\n');
  writeFileSync(OUT + 'art-needed.json', JSON.stringify({ looks: [...looks].sort(), gear: [...gearArt].sort() }));
  console.log('looks', looks.size, 'gear', gearArt.size, 'bytes', JSON.stringify(all).length);
});
