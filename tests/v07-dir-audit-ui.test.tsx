import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { equip, grantItem } from '../src/v04/engine/actions';
import { CONTENT, gearDef } from '../src/v04/engine/content';
import { assignDirector, directorLevelCost, directorName, DIRECTORS } from '../src/v04/engine/directors';
import { THEME_IDS } from '../src/v04/engine/types'; // doc 57
import { cashOutAudit, fightAuditFloor, resolveAuditFloor, startAudit, auditEntryFee } from '../src/v04/engine/audit';
import { simulateBattle, type BattleMods } from '../src/v04/engine/battle';
import { startRaid, rollDie } from '../src/v04/engine/raid';
import { DirectorCard, DirectorChair, DirectorsScreen } from '../src/v04/ui/Directors';
import { AuditView } from '../src/v04/ui/AuditView';
import { BattleView } from '../src/v04/ui/BattleView';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id;
const EMOJI = /\p{Extended_Pictographic}/u;
const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 25 };

const board = (extra: Partial<CompanyState> = {}): CompanyState => ({ ...newCompany('ui'), souls: 500, ...extra, directors: [{ id: 'basement', level: 4, tenure: 1 }, { id: 'crypt', level: 1, tenure: 0 }] });
function auditCompany(): { c: CompanyState; item: string } {
  let c: CompanyState = { ...newCompany('ui-audit'), bones: 1000, monsters: newCompany('ui-audit').monsters.map(m => ({ ...m, level: 50 })), rank: 3 };
  c = grantItem(c, weapon, 'rare', 3);
  const item = c.inventory.at(-1)!.uid;
  return { c: equip(c, c.monsters[0]!.uid, item), item };
}
// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); the merged wording has its own tests.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });


describe('Directors roster', () => {
  // Package C step 3 (docs/proposals/pkg-C §10): the six cards became six polaroids (level, chair, the counter ring) and
  // a sheet per Director; the details each card listed are in that sheet (DirectorCard), every one still asserted.
  it('lists joined Directors with level, tenure, aura, ability, Level up price and Assign; the rest as vacant seats', () => {
    const c = assignDirector(board(), 1, 'basement');
    const html = renderToStaticMarkup(<DirectorsScreen company={c} act={act} />);
    expect(html).toContain(`2 / ${THEME_IDS.length} seated on the board`); // doc 57: 13 seats until Tommy picks the boardroom rule
    expect(html).toContain(directorName('basement'));
    expect(html).toContain('Lv 4 / 25');
    expect(html).toContain('Sits in D1');
    expect(html).toContain('No chair yet');
    expect(html.match(/<b>Vacant seat<\/b>/g)).toHaveLength(THEME_IDS.length - 2); // doc 57: 13 seats, 2 joined (Package C roster)
    expect(html).toContain('data-art="true"'); // art wire: director-library portraits
    expect(html).not.toMatch(EMOJI);
    const sheet = renderToStaticMarkup(<DirectorCard company={c} act={act} dir={c.directors![0]!} />);
    expect(sheet).toContain('Lv 4 / 25');
    expect(sheet).toContain('Tenure 1 (+10%)');
    expect(sheet).toContain('Sits in D1');
    expect(sheet).toContain(DIRECTORS.basement.auraText);
    expect(sheet).toContain(DIRECTORS.basement.abilityName);
    expect(sheet).toContain(`${directorLevelCost(4)} souls`);
    expect(sheet).toContain('Reassign');
    expect(renderToStaticMarkup(<DirectorCard company={c} act={act} dir={c.directors![1]!} />)).toContain('Unseated');
    expect(sheet).not.toMatch(EMOJI);
  });
  it('explains why Level up is disabled', () => {
    const c = board({ souls: 0 });
    const html = renderToStaticMarkup(<DirectorCard company={c} act={act} dir={c.directors![0]!} />);
    expect(html).toContain(`Need ${directorLevelCost(4)} more souls`);
  });
});

describe('Director’s Chair', () => {
  it('shows the seated Director with their aura, and an empty chair with a Seat button', () => {
    const c = assignDirector(board(), 1, 'crypt');
    const html = renderToStaticMarkup(<DirectorChair company={c} act={act} n={1} />);
    expect(html).toContain('Director’s Chair');
    expect(html).toContain(directorName('crypt'));
    expect(html).toContain(DIRECTORS.crypt.auraText);
    expect(html).toContain('Change');
    const empty = renderToStaticMarkup(<DirectorChair company={board()} act={act} n={1} />);
    expect(empty).toContain('data-empty="true"');
    expect(empty).toContain('>Seat<');
  });
  it('before any Director joins, it says how to recruit one', () => {
    const html = renderToStaticMarkup(<DirectorChair company={newCompany('none')} act={act} n={1} />);
    expect(html).toContain('Clear a dungeon to recruit its Lord as a Director.');
  });
});

describe('BattleView renders the Director', () => {
  it('draws the Director unit (its own crowned art) in the final-boss battle', () => {
    let c = assignDirector({ ...newCompany('bv'), directors: [{ id: 'tower', level: 1, tenure: 0 }] }, 1, 'tower');
    c = startRaid(c, 1);
    c = rollDie({ ...c, raid: { ...c.raid!, gatesDone: 2, turn: 200 } });
    const html = renderToStaticMarkup(<BattleView battle={c.raid!.battle!} speed={2} onDone={() => {}} />);
    expect(html).toContain('data-fighter="dir:tower"');
    expect(html).toContain('v7-director');
    expect(html).toContain('data-look="director_tower"'); // art wire: the strip carries the crown, no CSS crown
    expect(html).not.toContain('class="v7-crown"');
    expect(html).toContain(directorName('tower'));
  });
  it('leaves ordinary battles alone', () => {
    const crew = [{ id: 'm:1', side: 'crew' as const, name: 'Gob', kind: 'goblin_grunt' as const, slot: 0, role: 'bruiser' as const, attack: 'physical' as const, special: 'double_strike',
      stats: { hp: 300, atk: 30, def: 10, mag: 0, res: 8, spd: 100, crit: 0, critdmg: 0, dodge: 0 }, hp: 300 }];
    const enemies = [{ ...crew[0]!, id: 'h:0', side: 'enemy' as const, kind: 'knight' as const, name: 'Knight' }];
    const html = renderToStaticMarkup(<BattleView battle={simulateBattle({ crew, enemies, seed: 'x', mods: NO_MODS })} speed={2} onDone={() => {}} />);
    expect(html).not.toContain('v7-director');
    expect(html).not.toContain('v7-crown');
  });
});

describe('Audit view', () => {
  it('setup: the item, entry fee, default crew (the wearer first) and the start button', () => {
    const { c, item } = auditCompany();
    const html = renderToStaticMarkup(<AuditView company={c} act={act} itemUid={item} />);
    expect(html).toContain('Audit request');
    expect(html).toContain(gearDef(weapon).name);
    expect(html).toContain(`${auditEntryFee({ rarity: 'rare' })} bones`);
    expect(html).toContain('Never audited');
    expect(html).toContain('wears this item');
    expect(html).toContain('Open the audit');
    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toMatch(EMOJI);
  });
  it('setup refuses while a raid is in progress or bones are short', () => {
    const { c, item } = auditCompany();
    expect(renderToStaticMarkup(<AuditView company={startRaid(c, 1)} act={act} itemUid={item} />)).toContain('can’t start while a raid is in progress');
    expect(renderToStaticMarkup(<AuditView company={{ ...c, bones: 0 }} act={act} itemUid={item} />)).toMatch(/Need \d+ more bones/);
  });
  it('floor card: next floor, Continue and Cash out; after a clear it shows the gain', () => {
    const { c, item } = auditCompany();
    const started = startAudit(c, item, c.monsters.map(m => m.uid));
    const first = renderToStaticMarkup(<AuditView company={started} act={act} />);
    expect(first).toContain('Floor 1');
    expect(first).toContain('Begin');
    expect(first).toContain('Cash out');
    const after = resolveAuditFloor(fightAuditFloor(started));
    const html = renderToStaticMarkup(<AuditView company={after} act={act} />);
    expect(html).toContain('Floor 1 cleared: +1 mastery');
    expect(html).toContain('Floor 2');
    expect(html).toContain('Continue');
    expect(html).toContain('PASSED');
  });
  it('battle: plays the floor through the existing BattleView', () => {
    const { c, item } = auditCompany();
    const fighting = fightAuditFloor(startAudit(c, item, c.monsters.map(m => m.uid)));
    const html = renderToStaticMarkup(<AuditView company={fighting} act={act} />);
    expect(html).toContain('aria-label="Auto battle"');
    expect(html).toContain('Auditor ');
    expect(html).toContain('Skip to the result');
  });
  it('result sheet: floors, mastery, bones and the stamp', () => {
    const { c, item } = auditCompany();
    const done = cashOutAudit(resolveAuditFloor(fightAuditFloor(startAudit(c, item, c.monsters.map(m => m.uid)))));
    const html = renderToStaticMarkup(<AuditView company={done} act={act} />);
    expect(html).toContain('Audit Report');
    expect(html).toContain('CERTIFIED');
    expect(html).toContain('Mastery gained');
    expect(html).toContain('Floor 1');
    expect(html).toContain('File the report');
  });
});
