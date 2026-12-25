import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  mergeAudit, mergeBuyout, mergeCareers, mergeCaseFiles, mergeDaily, mergeDirectors, mergeDivisions, mergeTalents, okLine, parseText07,
  PLACEHOLDER_DIVISIONS, TEXT07_FILES, divisionTileText,
} from '../src/v04/engine/content07';
import {
  PLACEHOLDER07, TEXT07_SOURCE, albumPageTitle, auditFloorName, auditLine, auditSeniorTitle, auditStageName, auditStageOf, branchName, careerPathName,
  directorAbilityName, directorBio, fill, gradeBadgeCell, gradeTitle, objectiveFlavor, pickLine, talentTitle,
} from '../src/v04/engine/text07';
import { CONTENT, PLACEHOLDER, monsterText, salvageMonsters, validateContent } from '../src/v04/engine/content';
import { tileText } from '../src/v04/engine/content05';
import { DIVISION_TEXT, DIVISION_TILE_TEXT } from '../src/v04/engine/divisionsText';
import { divisionTabs } from '../src/v04/engine/divisions';
import { DIRECTORS, assignDirector } from '../src/v04/engine/directors';
import { BRANCHES } from '../src/v04/engine/talents';
import { CAREER_GRADES, CAREER_PATHS, careerGrade } from '../src/v04/engine/careers';
import { specialCards } from '../src/v04/engine/album';
import { MONSTER_LOOKS, pickMonsterLook } from '../src/v04/engine/monsterLooks';
import { decodeSave, encodeSave, repairLook } from '../src/v04/engine/save';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, rollDie } from '../src/v04/engine/raid';
import { COMMON_MONSTER_IDS, THEME_IDS, V07_MONSTER_IDS } from '../src/v04/engine/types';
import {
  DirectorSprite, DirectorStandIn, auditStageUrl, companyArtUrl, directorPortraitUrl, directorStripUrl, gradeBadgeUrl, hasDirectorArt, renewalStarUrl,
} from '../src/v04/ui/art05';
import { BattleView } from '../src/v04/ui/BattleView';
import { DirectorPortrait } from '../src/v04/ui/Directors';
import { GradeBadge, RenewalStars } from '../src/v04/ui/CareerPanel';
import { FX } from '../src/v04/engine/fx';
import { CareerBurst, careerMomentBetween, careerSnapshot, hasCareerFx } from '../src/v04/ui/CareerFx';

const RAW = import.meta.glob('./fixtures/v07-content/*.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const raw = (name: string) => RAW[`./fixtures/v07-content/${name}`]!;
const fixture = (name: string): unknown => JSON.parse(raw(name));

describe('v0.7 text loaders: missing files', () => {
  it('delivered v0.7 text loads with no rejections; files not yet delivered stay on their placeholders', () => {
    for (const file of TEXT07_FILES) {
      const src = TEXT07_SOURCE[file];
      expect(src.problems, file).toEqual([]);
      expect(['placeholder', 'delivered'], file).toContain(src.status);
      if (src.status === 'placeholder') expect(src.delivered, file).toBe(0);
      else expect(src.delivered, file).toBeGreaterThan(0);
    }
    // Accessors always return text, delivered or placeholder.
    for (const id of THEME_IDS) expect(directorAbilityName(id).length).toBeGreaterThan(0);
    for (const b of BRANCHES) { expect(branchName(b.id).length).toBeGreaterThan(0); b.nodes.forEach((_, i) => expect(talentTitle(b.id, i + 1).length).toBeGreaterThan(0)); }
    expect(gradeTitle(careerGrade(3000).index)).toMatch(/3/);
    expect(albumPageTitle('knight').length).toBeGreaterThan(0);
  });
  it('an absent file (undefined) merges to the placeholders with no problems; text that is not JSON is one problem', () => {
    expect(parseText07(undefined)).toBeUndefined();
    expect(parseText07(raw('broken.json'))).toBeNull();
    const absent = mergeDirectors(undefined, PLACEHOLDER07.directors());
    expect(absent).toEqual({ value: PLACEHOLDER07.directors(), problems: [], delivered: [] });
    const broken = mergeDirectors(parseText07(raw('broken.json')), PLACEHOLDER07.directors());
    expect(broken.value).toEqual(PLACEHOLDER07.directors());
    expect(broken.problems).toEqual(['directors.json is not valid JSON']);
    expect(mergeTalents([1, 2], PLACEHOLDER07.talents()).problems).toEqual(['talents.json must be an object']);
  });
});

describe('v0.7 text loaders: good and bad entries', () => {
  it('directors.json: valid entries replace placeholders; the rest keep them', () => {
    const good = mergeDirectors(fixture('directors.good.json'), PLACEHOLDER07.directors());
    expect(good.problems).toEqual([]);
    expect(good.delivered).toEqual(['basement', 'crypt']);
    expect(good.value.find(d => d.id === 'basement')!.abilityName).toBe('Boilers Memo');
    expect(good.value.find(d => d.id === 'basement')!.lines.join).toHaveLength(2);
    expect(good.value.find(d => d.id === 'tower')).toEqual(PLACEHOLDER07.directors().find(d => d.id === 'tower'));

    const bad = mergeDirectors(fixture('directors.bad.json'), PLACEHOLDER07.directors());
    expect(bad.delivered).toEqual(['basement']);
    expect(bad.problems.join('\n')).toMatch(/directors\.crypt: invalid title/);
    expect(bad.problems.join('\n')).toMatch(/unknown id "attic"/);
    expect(bad.problems.join('\n')).toMatch(/repeats id "basement"/);
    expect(bad.problems.join('\n')).toMatch(/directors\.vault: invalid lines\.tenure/);
    expect(bad.problems.join('\n')).toMatch(/directors\.sewer: invalid abilityName/); // a stray {placeholder}
    for (const id of ['crypt', 'vault', 'sewer'] as const) expect(bad.value.find(d => d.id === id)!.abilityName).toBe(DIRECTORS[id].abilityName);
  });
  it('talents.json: branch headers and nodes merge one by one', () => {
    const m = mergeTalents(fixture('talents.mixed.json'), PLACEHOLDER07.talents());
    const ops = m.value.find(b => b.id === 'operations')!, hr = m.value.find(b => b.id === 'hr')!;
    expect(ops.name).toBe('Site Operations');
    expect(ops.nodes[0]).toEqual({ node: 1, title: 'Signed Waiver', flavor: 'Initial here, here and here.' });
    expect(ops.nodes[1]!.title).toBe(BRANCHES[0]!.nodes[1]!.title); // too long: placeholder kept
    expect(hr.name).toBe('Human Resources');
    expect(hr.nodes[2]!.title).toBe('Buddy System');
    expect(m.problems.join('\n')).toMatch(/unknown id "legal"/);
    expect(m.problems.join('\n')).toMatch(/unknown node 11/);
  });
  it('careers.json: grades, the 96 path names and the line lists', () => {
    const m = mergeCareers(fixture('careers.mixed.json'), PLACEHOLDER07.careers());
    expect(m.value.grades[0]!.title).toBe('New Hire');
    expect(m.value.grades[8]!.title).toBe('Hall of Fame');
    expect(m.value.paths.goblin_grunt!.enforcer!.name).toBe('Floor Enforcer');
    expect(m.value.paths.hellhound_courier!.express!.name).toBe('Express Delivery');
    expect(m.value.choose).toHaveLength(3);
    expect(m.value.promotion).toEqual([]);
    expect(m.value.renewal.offer).toHaveLength(3);
    const problems = m.problems.join('\n');
    for (const p of [/unknown index 9/, /unknown path "astronaut"/, /unknown monster type "dragon"/, /hellhound_courier\.express/, /lines\.promotion/]) expect(problems).toMatch(p);
  });
  it('caseFiles.json: page titles, the 15 Special Cases blurbs, lines', () => {
    const ids = specialCards().map(s => s.id);
    expect(ids).toHaveLength(15);
    const m = mergeCaseFiles(fixture('caseFiles.mixed.json'), PLACEHOLDER07.caseFiles(), ids);
    expect(m.value.pages.find(p => p.id === 'knight')!.title).toBe('Knights of Ill Repute');
    expect(m.value.pages.find(p => p.id === 'mage')!.title).toBe('Mage');
    expect(m.value.cards['champion:champion_bard']!.blurb).toBe('Played one encore too many.');
    expect(m.value.lines.filed).toHaveLength(3);
    expect(m.value.lines.shred).toEqual([]);
    expect(m.problems.join('\n')).toMatch(/unknown id "wizard"/);
    expect(m.problems.join('\n')).toMatch(/unknown card id "champion:nobody"/);
  });
  it('daily.json: objective subtitles with only their allowed placeholders', () => {
    const m = mergeDaily(fixture('daily.mixed.json'), PLACEHOLDER07.daily());
    expect(m.value.objectives.down).toHaveLength(1);
    expect(m.value.objectives.down_class).toHaveLength(1);
    expect(m.value.objectives.chest).toEqual([]); // {n} is not allowed for chest
    expect(m.value.objectives.win).toEqual([]); // {crew} is not a placeholder
    expect(m.value.briefing.streak).toEqual(['{days} days without an incident.']);
    expect(m.problems.join('\n')).toMatch(/objectives\.laundry is not a known line kind/);
    expect(okLine('Down {n} {class} heroes', 90, ['n', 'class'])).toBe(true);
    expect(okLine('A stray } brace', 90)).toBe(false);
  });
  it('audit.json: stages need exactly 10 floor names; lines keep their placeholders', () => {
    const m = mergeAudit(fixture('audit.mixed.json'), PLACEHOLDER07.audit());
    expect(m.value.stages.find(s => s.id === 'weapon')!.floorNames[9]).toBe('Edge 10');
    expect(m.value.stages.find(s => s.id === 'armor')!.name).toBe('');
    expect(m.value.seniorTitles).toEqual(['Senior Auditor', 'Chief Examiner']);
    expect(m.value.lines.start).toEqual(['Opening the books on {item}.']);
    expect(m.value.lines.fallen).toEqual([]); // {item} not allowed in fallen
    expect(m.problems.join('\n')).toMatch(/audit\.stages\.armor/);
  });
  it('buyout.json: investors by id; ceremony title and lines', () => {
    const m = mergeBuyout(fixture('buyout.mixed.json'), PLACEHOLDER07.buyout());
    expect(m.value.investors[0]!.name).toBe('Mammon Ventures');
    expect(m.value.investors[1]!.name).toBe('Investor 2');
    expect(m.value.ceremony.certificateTitle).toBe('Certificate of Ownership');
    expect(m.value.ceremony.signed).toEqual(['{shares} shares issued.']);
    expect(m.value.ceremony.terms).toEqual([]);
    expect(m.problems.join('\n')).toMatch(/unknown id "investor_07"/);
  });
  it('divisions.json: header, own tiles, who/why and valid memos', () => {
    const m = mergeDivisions(fixture('divisions.mixed.json'), PLACEHOLDER_DIVISIONS);
    const postal = m.value.find(d => d.id === 'postal')!, kitchen = m.value.find(d => d.id === 'kitchen')!;
    expect(postal.name).toBe('Purgatory Post');
    expect(postal.tiles.sorting!.name).toBe('Sorting Machine');
    expect(postal.tiles.dead_letter).toEqual({ name: DIVISION_TILE_TEXT.dead_letter.name, description: DIVISION_TILE_TEXT.dead_letter.description });
    expect(postal.memos.map(x => x.id)).toEqual(['lost_parcel']);
    expect(postal.who).toHaveLength(1);
    expect(kitchen.name).toBe(DIVISION_TEXT.kitchen.name);
    expect(kitchen.who).toEqual([]);
    expect(m.problems.join('\n')).toMatch(/unknown tile "grill"/); // a kitchen tile in the postal entry
    // The live accessor reads the delivered divisions.json (authored copy), not the fixture.
    expect(divisionTileText('walk_in').name.length).toBeGreaterThan(0);
  });
  it('monsters.json additions: a bad roster entry falls back alone instead of rejecting the file', () => {
    const common = PLACEHOLDER.monsters.filter(m => (COMMON_MONSTER_IDS as readonly string[]).includes(m.id));
    const data = [...common, ...(fixture('monsters.roster.json') as unknown[])];
    expect(validateContent('monsters', data).length).toBeGreaterThan(0);
    const s = salvageMonsters(data)!;
    expect(s.monsters.map(m => m.id)).toEqual([...COMMON_MONSTER_IDS, 'hellhound_courier']);
    expect(s.dropped).toEqual(['gargoyle_night_guard', 'not_a_monster']);
    expect(salvageMonsters(common.slice(1))).toBeNull(); // the common eight are still required
    expect(monsterText('hellhound_courier').name).toBe('Hellhound Courier'); // placeholder text for a type the file lacks
  });
  it('line helpers are deterministic and fill only known placeholders', () => {
    expect(pickLine(['a', 'b', 'c'], 'k')).toBe(pickLine(['a', 'b', 'c'], 'k'));
    expect(pickLine([], 'k')).toBeUndefined();
    expect(fill('Down {n} {class}, keep {other}', { n: 3, class: 'Knight' })).toBe('Down 3 Knight, keep {other}');
  });
});

describe('v0.7 look repair (save load)', () => {
  it('a bare type-id look becomes a deterministic real look once the type has art; otherwise it is kept', () => {
    expect(MONSTER_LOOKS.goblin_grunt.length).toBeGreaterThan(0);
    const fixed = repairLook('seed', { type: 'goblin_grunt', uid: 'm7', look: 'goblin_grunt' });
    expect(MONSTER_LOOKS.goblin_grunt).toContain(fixed);
    expect(fixed).toBe(pickMonsterLook('goblin_grunt', 'seed:m7'));
    expect(repairLook('seed', { type: 'goblin_grunt', uid: 'm7', look: 'goblin_grunt' })).toBe(fixed);
    expect(repairLook('seed', { type: 'goblin_grunt', uid: 'm7', look: MONSTER_LOOKS.goblin_grunt[3] })).toBe(MONSTER_LOOKS.goblin_grunt[3]);
    // Roster art arrives in batches: a type that has looks repairs to one; a type still without art keeps its placeholder.
    for (const type of Object.keys(MONSTER_LOOKS) as (keyof typeof MONSTER_LOOKS)[]) {
      const got = repairLook('seed', { type, uid: 'm8', look: type });
      if (MONSTER_LOOKS[type].length) expect(MONSTER_LOOKS[type]).toContain(got);
      else expect(got).toBe(type);
    }
  });
  it('decodeSave repairs it, and a second load changes nothing', () => {
    const c = newCompany('looks');
    const bare = { ...c, monsters: c.monsters.map((m, i) => (i === 0 ? { ...m, look: m.type } : m)) };
    const loaded = decodeSave(encodeSave(bare));
    const first = loaded.monsters[0]!;
    expect(first.look).not.toBe(first.type);
    expect(MONSTER_LOOKS[first.type]).toContain(first.look);
    expect(first.look).toBe(pickMonsterLook(first.type, `${c.seed}:${first.uid}`));
    expect(loaded.monsters.slice(1)).toEqual(decodeSave(encodeSave(c)).monsters.slice(1));
    expect(decodeSave(encodeSave(loaded))).toEqual(loaded);
  });
});

describe('v0.7 art: Director, company and career art delivered', () => {
  it('URL resolvers: Director, company, Title badge and Renewal star art resolve', () => {
    // Art wire (2026-12-23): director-library and company-library processed; Paper Material batch 3 adds the career art.
    for (const id of THEME_IDS) { expect(directorStripUrl(id)).toBeTruthy(); expect(directorPortraitUrl(id)).toBeTruthy(); expect(hasDirectorArt(id)).toBe(true); }
    expect(auditStageUrl('weapon')).toBeTruthy();
    expect(companyArtUrl('talent_hr_01')).toBeTruthy();
    for (let g = 0; g <= 8; g++) expect(gradeBadgeUrl(g)).toMatch(new RegExp(`company/grade_${g}\\.webp`));
    expect(gradeBadgeUrl(9)).toBe(gradeBadgeUrl(8)); // every Legendary Distinction shares the top badge
    expect(gradeBadgeUrl(40)).toBe(gradeBadgeUrl(8));
    expect(renewalStarUrl()).toMatch(/company\/renewal_star\.webp/);
    const stars = renderToStaticMarkup(<RenewalStars stars={2} />);
    expect(stars.match(/<img[^>]*renewal_star/g)).toHaveLength(2); // React may also emit one preload link
    expect(stars).toContain('aria-label="2 Career Renewal stars"');
  });
  it('DirectorSprite draws the strip once it exists; the crowned stand-in stays the fallback', () => {
    const sprite = renderToStaticMarkup(<DirectorSprite theme="vault" pose="action" />);
    expect(sprite).toContain('data-look="director_vault"');
    expect(sprite).toContain('background-position:100% 0%');
    expect(sprite).not.toContain('v7-crown'); // the art has its own crown
    const standIn = renderToStaticMarkup(<DirectorStandIn theme="vault" pose="action" />);
    expect(standIn).toContain('class="v7-crown"');
    expect(standIn).toContain('v5-mon-fallback');
    expect(standIn).toContain(`data-look="${DIRECTORS.vault.placeholder}"`);
    expect(renderToStaticMarkup(<DirectorStandIn theme="vault" crown={false} />)).not.toContain('v7-crown');
    const portrait = renderToStaticMarkup(<DirectorPortrait id="crypt" />);
    expect(portrait).toContain('data-art="true"');
    expect(portrait).toContain('portrait_crypt');
    expect(portrait).not.toContain('v7-crown');
  });
  it('BattleView draws the Director art with no CSS crown, and takes a stage override', () => {
    let c = assignDirector({ ...newCompany('bv7'), directors: [{ id: 'sewer', level: 1, tenure: 0 }] }, 1, 'sewer');
    c = startRaid(c, 1);
    c = rollDie({ ...c, raid: { ...c.raid!, gatesDone: 2, turn: 200 } });
    const battle = c.raid!.battle!;
    const html = renderToStaticMarkup(<BattleView battle={battle} speed={2} onDone={() => {}} />);
    const fighter = html.slice(html.indexOf('data-fighter="dir:sewer"'));
    expect(fighter.split('v4-hpbar')[0]!.match(/v7-crown/g)).toBeNull();
    expect(fighter).toContain('data-look="director_sewer"');
    expect(html).toContain('stages/basement-battle'); // doc 56: the Boiler Annex replaces the v0.4 battle_basement backdrop
    const staged = renderToStaticMarkup(<BattleView battle={battle} speed={2} onDone={() => {}} bossGate="final" stage="/stage/audit.webp" />);
    expect(staged).toContain('src="/stage/audit.webp"');
    expect(staged).not.toContain('battle_basement');
    expect(staged).not.toContain('boss_final');
    // Art wire: the kit's own boss stage, with the manifest floor band.
    const themed = renderToStaticMarkup(<BattleView battle={battle} speed={2} onDone={() => {}} theme="sewer" bossGate="final" />);
    expect(themed).toContain('stages/sewer-boss_final');
    expect(themed).toMatch(/data-floor-top="0\.\d+"/);
  });
  it('audit stages: slot, or absurd for Absurd items', () => {
    const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id, armor = CONTENT.gear.find(g => g.slot === 'armor')!.id;
    expect(auditStageOf({ defId: weapon, rarity: 'rare' })).toBe('weapon');
    expect(auditStageOf({ defId: armor, rarity: 'common' })).toBe('armor');
    expect(auditStageOf({ defId: armor, rarity: 'absurd' })).toBe('absurd');
  });
  it('grade badges cap the cell at 8; the Legendary Distinction badge renders with its runtime numeral', () => {
    expect([0, 3, 7, 8, 9, 40, -2].map(gradeBadgeCell)).toEqual([0, 3, 7, 8, 8, 8, 0]);
    const html = renderToStaticMarkup(<GradeBadge level={2500} />);
    expect(html).toContain('grade-8');
    expect(html).toContain('data-grade="9"');
    expect(html).toContain('data-art="true"');
    expect(html).toMatch(/<img[^>]*company\/grade_8\.webp/);
    expect(html).toContain('<b class="v7-grade-num" aria-hidden="true">2</b>');
    expect(html).toContain('Legendary Distinction 2');
    // Below Legendary Distinction the badge art carries the grade itself: no numeral.
    const low = renderToStaticMarkup(<GradeBadge level={1} />);
    expect(low).toMatch(/<img[^>]*company\/grade_0\.webp/);
    expect(low).not.toContain('v7-grade-num');
  });
  it('career moments: detection, and playback of all three career effects', () => {
    const m = { uid: 'm1', type: 'goblin_grunt' as const, level: 9 };
    const a = careerSnapshot(m);
    expect(careerMomentBetween(a, careerSnapshot({ ...m, level: 10 }))).toBe('grade_up');
    expect(careerMomentBetween(a, careerSnapshot({ ...m, rarity: 'uncommon' }))).toBe('rarity_promotion');
    expect(careerMomentBetween(a, careerSnapshot({ ...m, level: 1, renewals: 1 }))).toBe('career_renewal');
    expect(careerMomentBetween(a, careerSnapshot({ ...m, level: 9 }))).toBeNull();
    expect(careerMomentBetween(a, careerSnapshot({ ...m, uid: 'other', level: 50 }))).toBeNull();
    for (const kind of ['grade_up', 'rarity_promotion', 'career_renewal'] as const) {
      expect(hasCareerFx(kind)).toBe(true);
      const html = renderToStaticMarkup(<CareerBurst kind={kind} />);
      expect(html).toContain(`data-career-fx="${kind}"`);
      expect(html).toContain('data-art="true"');
      expect(html).not.toContain('v61-promo'); // the confetti fallback is retired once the effect exists
      expect(html).toContain(`data-fx="${kind}"`);
      expect(html).toContain('data-play="once"');
      expect(html).toMatch(new RegExp(`fx/${kind}\\.webp`));
      const frames = FX[kind]!.frames;
      expect(frames).toBeGreaterThan(1);
      expect(html).toContain(`steps(${frames}, jump-none)`); // every frame of the strip plays, once
      expect(html).toContain(`width:${frames * 100}%`); // v1.0 QA V1-04: the strip steps by transform
    }
  });
});
