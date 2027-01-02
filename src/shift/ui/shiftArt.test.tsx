// @vitest-environment jsdom
// K1, M1 hosting (docs/101): the art the shift can show, and nothing else, goes into its build.
// This test renders every picture the shift can put on screen:
// - every crew or recruit kind and every raid or invasion hero, in every look of its pool and both poses;
// - the Expedition's travelers (RECRUITS) and every road's monsters and guardians (DESTINATIONS), likewise;
// - the board on every lap, with each raid skirmish; the Expedition road on every day; the Enterprise district; the Guild; the world map; the roster screens;
// - the battle stage's backdrop.
// It then lists the image files those renders name. The list is committed as shiftArt.json; vite.shift.config.ts
// narrows the production art globs to it, so dist-shift carries these files only (the live build is not touched).
// Refresh the list: UPDATE_SHIFT_ART=1 npx vitest run src/shift/ui/shiftArt.test.tsx
import { act as reactAct, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-expect-error: Node built-ins; this project does not install @types/node (vitest runs under Node).
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { APPEARANCES } from '../../v04/engine/appearances';
import { MONSTER_LOOKS } from '../../v04/engine/monsterLooks';
import type { ClassId, MonsterId } from '../../v04/engine/types';
import { CharacterSprite, MonsterSprite, battleStageUrl } from '../../v04/ui/art05';
import { BOARDS } from '../engine/boards';
import { newShift } from '../engine/shift';
import { Board } from './board/Board';
import { STARTERS } from './roster';
import { RAIDERS, TEMP_POOL } from '../engine/shift';
import { DESTINATIONS } from '../../expedition/engine/content';
import { RECRUITS } from './expedition/travelers';
import { TripRoad } from './road/TripRoad';
import { startTrip } from './expedition/store';
import { District, fromSim } from '../../enterprise/ui';
import { freshEnterprise } from '../../enterprise/sim/economy';
import { ENDLESS, ROUTES, STARTING_RECRUITS } from '../../guild/engine/content';
import { adventurersOf, destinationsOf, partyOf } from '../../guild/views';
import { DispatchCard } from '../../guild/ui/DispatchCard';
import { PartyFormation } from '../../guild/ui/PartyFormation';
import { openGuild, send, watchFloor } from './guild/store';
import { GuildBattle } from '../../guild/ui/battle';
import { WorldMap, worldArtUrls } from '../../world/ui/WorldMap';
import { stubPlaces } from '../../world/ui/places';
import { regionsArtUrls } from '../../regions/ui/Regions';
import { stubRegion } from '../../regions/ui/stub';
import { regionView } from '../../regions/engine/regions';
import { newEnterprise } from '../../enterprise/engine/enterprise';
import { newRoster } from '../../roster/engine/roster';
import { HERO_CLASSES, MONSTER_KINDS } from '../../roster/engine/content';
import { Blacksmith, EvolutionPicker, TrainingScreen, UnitCard, engineRosterActions } from '../../roster/ui';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const LIST = 'src/shift/ui/shiftArt.json'; // vitest runs from the repo root

const FILE = /\/src\/[^"'()\s?]+?\.(?:webp|png|jpe?g|avif|svg)/g;
function namedFiles(el: ReactElement): string[] {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  reactAct(() => { root.render(el); });
  const html = host.innerHTML.replace(/&quot;/g, '"');
  reactAct(() => root.unmount()); host.remove();
  return html.match(FILE) ?? [];
}

function shiftArt(): string[] {
  const out = new Set<string>();
  const add = (files: string[]) => files.forEach(f => out.add(f.replace(/\?.*$/, '').replace(/^\/src\//, 'src/')));
  // Defense: the crew and camp recruits. Expedition (M2): every road's monsters and guardians (S5's trip stage).
  const monsters = [...new Set([...STARTERS.map(s => s.kind), ...TEMP_POOL, ...Object.values(DESTINATIONS).flatMap(d => [...d.pools.flat(), ...d.bosses])])] as MonsterId[];
  // Defense: raiders and invasion heroes. Expedition: every recruit who can travel (the traveler's puppet).
  const heroes = [...new Set([...RAIDERS, ...Object.values(BOARDS).flatMap(b => b.invasions.flatMap(i => i.enemies.map(e => e.kind))), ...RECRUITS.map(r => r.classId)])] as ClassId[];
  for (const pose of ['idle', 'action'] as const) {
    for (const m of monsters) for (const look of [undefined, ...(MONSTER_LOOKS[m] ?? [])]) add(namedFiles(<MonsterSprite type={m} look={look} pose={pose} />));
    for (const c of heroes) for (const look of [undefined, ...(APPEARANCES[c] ?? [])]) add(namedFiles(<CharacterSprite classId={c} look={look} pose={pose} />));
  }
  const bg = battleStageUrl('basement'); if (bg) add([bg]);
  const crew = STARTERS.slice(0, 3).map((s, i) => ({ id: `c${i}`, kind: s.kind, level: 1, maxHp: 80 }));
  for (const boardId of Object.keys(BOARDS)) {
    const s0 = newShift({ boardId, crew, seed: 'art' });
    for (let lap = 0; lap < BOARDS[boardId]!.laps; lap++) {
      const s = { ...s0, lap };
      add(namedFiles(<Board state={s} />));
      for (const k of RAIDERS) add(namedFiles(<Board state={s} skirmish={{ crew: crew.map(c => ({ id: c.id, kind: c.kind, maxHp: 80, hp: 80 })), foes: [{ id: 'e0', kind: k, maxHp: 60, hp: 60 }], beats: [], winner: 'crew' } as never} />));
    }
  }
  // Expedition: S2's road on every day of every destination (its region kits, stops, posts and the traveler).
  for (const dest of Object.keys(DESTINATIONS)) {
    const t0 = { ...startTrip(RECRUITS[0]!, 'vanguard', 0, 'art'), destination: dest };
    for (let day = 0; day <= t0.days; day++) add(namedFiles(<TripRoad state={{ ...t0, day }} />));
  }
  // Enterprise (M3): S5's district with every business unopened (empty lots) and every one opened (the façades).
  const e0 = freshEnterprise(), e1 = { ...e0, ops: Object.fromEntries(Object.entries(e0.ops).map(([id, o]) => [id, { ...o, level: 1 }])) };
  for (const e of [e0, e1]) add(namedFiles(<District view={fromSim(e, 1)} act={{ buy() {}, run() {}, hire() {}, restart() {} }} mode={1} onMode={() => {}} />));
  // Guild (M4): every floor's foes (routes and three endless blocks), every recruit's hero looks, the formation, each
  // destination's dispatch card, and a watched floor (S5's GuildBattle).
  const guildFoes = [...new Set([...Object.values(ROUTES).flatMap(r => Array.from({ length: r.floors }, (_, i) => r.foes(i + 1))), ...Array.from({ length: 30 }, (_, i) => ENDLESS.foes(i + 1))].flat().map(f => f.kind))] as MonsterId[];
  const guildHeroes = [...new Set(STARTING_RECRUITS.map(r => r.classId))] as ClassId[];
  for (const pose of ['idle', 'action'] as const) {
    for (const m of guildFoes) for (const look of [undefined, ...(MONSTER_LOOKS[m] ?? [])]) add(namedFiles(<MonsterSprite type={m} look={look} pose={pose} />));
    for (const c of guildHeroes) for (const look of [undefined, ...(APPEARANCES[c] ?? [])]) add(namedFiles(<CharacterSprite classId={c} look={look} pose={pose} />));
  }
  const kvg = { getItem: () => null, setItem() {}, removeItem() {} };
  const g0 = openGuild(kvg, 0).state, roster = adventurersOf(g0), party = partyOf(g0);
  add(namedFiles(<PartyFormation roster={roster} party={party} onChange={() => {}} />));
  for (const d of destinationsOf(g0)) {
    add(namedFiles(<DispatchCard destination={d} party={party} roster={roster} odds={{ clearPct: 50, risk: 'medium', returnMin: 7 }} repeat="once" onRepeat={() => {}} onDispatch={() => {}} />));
    const w = watchFloor(send(g0, d, 'once', 0));
    if (w) add(namedFiles(<GuildBattle battle={w.battle} floor={1} route="route" onDone={() => {}} />));
  }
  // M6 world map (S7): every image it can show, and the map itself busy and idle.
  add(worldArtUrls());
  // M7: S7's Regions tab (facades and rival seals), on its stub (every district state) and on a real company.
  add(regionsArtUrls(stubRegion()));
  add(regionsArtUrls(regionView(newEnterprise(0), 0)));
  for (const k of ['busy', 'idle'] as const) add(namedFiles(<WorldMap places={stubPlaces(k)} open={{}} />));
  // M5 roster (S5's screens on a new roster): every unit's card, the Blacksmith, Training and each monster's evolutions.
  const ro = newRoster('art'), ra = engineRosterActions(() => ro, () => {});
  for (const u of [...ro.heroes, ...ro.monsters]) add(namedFiles(<UnitCard roster={ro} id={u.id} />));
  add(namedFiles(<Blacksmith roster={ro} actions={ra} />)); add(namedFiles(<TrainingScreen roster={ro} actions={ra} />));
  for (const m of ro.monsters) add(namedFiles(<EvolutionPicker roster={ro} id={m.id} actions={ra} />));
  // Anyone the hiring board can bring (H1's recruit pools), in every look and both poses.
  for (const pose of ['idle', 'action'] as const) {
    for (const m of MONSTER_KINDS as MonsterId[]) for (const look of [undefined, ...(MONSTER_LOOKS[m] ?? [])]) add(namedFiles(<MonsterSprite type={m} look={look} pose={pose} />));
    for (const c of HERO_CLASSES as ClassId[]) for (const look of [undefined, ...(APPEARANCES[c] ?? [])]) add(namedFiles(<CharacterSprite classId={c} look={look} pose={pose} />));
  }
  return [...out].sort();
}

describe('the shift build carries only the art the shift can show', () => {
  it('shiftArt.json lists exactly the files the shift renders', () => {
    const files = shiftArt();
    expect(files.length).toBeGreaterThan(20);
    if ((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.UPDATE_SHIFT_ART) writeFileSync(LIST, `${JSON.stringify(files, null, 1)}\n`);
    expect(JSON.parse(readFileSync(LIST, 'utf8'))).toEqual(files);
  });
});
