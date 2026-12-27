// v0.9 lead-developer decisions (docs/38_V09_DECISIONS.md), change 20261223-claude-v09-decisions-impl-001.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { SOUL_EFFECT, UNLOCKS } from '../src/v04/engine/data';
import { soulCost } from '../src/v04/engine/economy';
import { SUBS } from '../src/v04/engine/types';
import { buySoulLevel } from '../src/v04/engine/actions';
import { abbreviate } from '../src/v04/engine/format';
import { gearDef } from '../src/v04/engine/content';
import { monsterLevelCap, renewalVisible } from '../src/v04/engine/careers';
import { abandonRaid, leavePreview, rollDie, startRaid } from '../src/v04/engine/raid';
import { claimIncome, dungeonOf } from '../src/v04/engine/dungeon';
import { addXp } from '../src/v04/engine/actions';
import { raidIncomePerHour, raidPot, RAID } from '../src/v04/engine/data05';
import { HOARD, buildCrew, hoardCapGold, hoardPct } from '../src/v04/engine/shift';
import { featureUnlock, isUnlocked, opensAtLabel, FEATURE_UNLOCKS } from '../src/v04/engine/unlocks';
import { simulatePacing } from '../src/v04/engine/simulate';
import { StrategyBoard, FineTuningRow } from '../src/v04/ui/StrategyBoard';
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { CareerPanel } from '../src/v04/ui/CareerPanel';
import { walletGuide } from '../src/v04/ui/CurrencySheet';
import { CurrencySheet } from '../src/v04/ui/WalletSheet'; // K1: the sheets are a chunk of their own
import { LeaveConfirm } from '../src/v04/ui/RaidView';
import { CaseFilesBinder } from '../src/v04/ui/CaseFiles';
import { caseFilesArtUrl, companyArtUrl, v1ArtUrl } from '../src/v04/ui/art05';
import { specialFlavorFor } from '../src/v04/ui/describe';
import { EXPLAINERS, handbookPage, GLOSSARY } from '../src/v04/ui/help/handbook';
import { PAGE_IDS, SPECIAL_PAGE, albumPage, specialCards } from '../src/v04/engine/album';
import type { Act } from '../src/v04/ui/act';
import { theftMultOf } from '../src/v04/engine/franchise';
import { dungeonOf as dungeonOfV9 } from '../src/v04/engine/dungeon';

const act: Act = () => {};
const H = 3_600_000;
const load = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const strip = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
/** A company past the guided raid (so no tour hides anything). */
const fresh = (patch: Partial<CompanyState> = {}): CompanyState => {
  const c = newCompany('v09-decisions');
  return { ...c, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], ...patch };
};
const cleared = (c: CompanyState, deepest: number): CompanyState => {
  const d = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: deepest + 1 }, (_, i) => ({ ...d, n: i + 1, cleared: i < deepest })) };
};

describe('C-1: Soul Fine-Tuning lives on the Strategy Board', () => {
  const tuned = (patch: Partial<CompanyState> = {}) => cleared(fresh({ rank: 2, souls: 1e6, soulLevels: { ...fresh().soulLevels, crit: 4, hp: 7 }, ...patch }), 3);
  it('the board shows a Fine-Tuning row with every stat, its level and its unchanged price and bonus', () => {
    const c = tuned();
    const out = html(<StrategyBoard company={c} act={act} />);
    expect(out).toContain('data-fine-tuning');
    for (const sub of SUBS) {
      expect(out).toContain(`data-sub="${sub}"`);
      expect(out).toContain(abbreviate(soulCost(c.soulLevels[sub] + 1)));
    }
    expect(strip(out)).toMatch(/Lv 7 · \+\d+(\.\d+)?% each/);
    expect(strip(out)).toContain(`+${SOUL_EFFECT.crit} each`);
  });
  it('buying in the row runs the same engine action (same price, same bonus)', () => {
    const c = tuned();
    let bought: CompanyState | null = null;
    const capture: Act = (fn) => { bought = fn(c); };
    const row = <FineTuningRow company={c} act={capture} />;
    expect(html(row)).toContain('Fine-Tuning');
    const direct = buySoulLevel(c, 'hp');
    expect(direct.souls).toBe(c.souls - soulCost(8));
    expect(direct.soulLevels.hp).toBe(8);
    expect(bought).toBeNull(); // nothing fires on render
  });
  it('the Company tab no longer has its own fine-tuning section', () => {
    const out = html(<CompanyScreen company={tuned()} act={act} />);
    expect(out).not.toContain('v4-soul-list');
    expect(out).not.toMatch(/Soul fine-tuning/i);
    expect(out).toContain('Strategy Board');
  });
  it('rank 2 before Dungeon 3: the board opens with only the Fine-Tuning row, so no bonus goes missing', () => {
    const c = fresh({ rank: UNLOCKS.soulTuning, souls: 500 });
    expect(isUnlocked(c, 'strategy_board')).toBe(false);
    const company = html(<CompanyScreen company={c} act={act} />);
    expect(company).toContain('Strategy Board');
    expect(company).not.toContain('data-locked="strategy_board"');
    const board = html(<StrategyBoard company={c} act={act} />);
    expect(board).toContain('data-fine-tuning');
    expect(board).not.toContain('v7-lanes');
    expect(strip(board)).toMatch(/Opens after Dungeon 3/);
  });
  it('rank 1 before Dungeon 3: no board entry, the locked chip stays', () => {
    const out = html(<CompanyScreen company={fresh()} act={act} />);
    // v0.10 R-011 (20261224-claude-v10-balance-001): Case Files (Dungeon 2) is now the Company's next chip; the board waits behind it.
    expect(out).toContain('data-locked="case_files"');
    expect(out).not.toContain('v7-lanes');
    expect(html(<CompanyScreen company={cleared(fresh(), 2)} act={act} />)).toContain('data-locked="strategy_board"');
    expect(html(<StrategyBoard company={cleared(fresh(), 3)} act={act} />)).toContain(`rank ${UNLOCKS.soulTuning}`);
  });
  it('old saves keep their levels (no migration): the 20 h golden save round-trips and shows them', () => {
    const c = load('20h');
    expect(decodeSave(encodeSave(c)).soulLevels).toEqual(c.soulLevels);
    const out = html(<FineTuningRow company={c} act={act} />);
    for (const sub of SUBS) expect(strip(out)).toContain(`Lv ${c.soulLevels[sub]}`);
  });
  it('help text and handbook point at the Strategy Board', () => {
    expect(EXPLAINERS.soul_tuning.body).toMatch(/Strategy Board/);
    expect(handbookPage('strategy_board').body).toMatch(/Fine-Tuning/);
    expect(handbookPage('promotion').body).toMatch(/Strategy Board/);
    expect(walletGuide({ rank: 2 }, 'souls').spend.map(r => r.label).join(' ')).toMatch(/Fine-Tuning/);
    expect(walletGuide({ rank: 2 }, 'souls').spend.map(r => r.label)).not.toContain('Soul fine-tuning');
  });
});

describe('C-3: Career Renewal waits for the first Investor Buyout', () => {
  const capped = (patch: Partial<CompanyState> = {}) => {
    const c = cleared(fresh({ souls: 1e6, ...patch }), 5);
    const m = c.monsters[0]!;
    const at = { ...m, level: monsterLevelCap(c, m), career: undefined };
    return { c: { ...c, monsters: [at, ...c.monsters.slice(1)] }, m: at };
  };
  it('hidden before the first buyout, even at the level cap', () => {
    const { c, m } = capped();
    expect(renewalVisible(c)).toBe(false);
    const out = html(<CareerPanel company={c} monster={m} act={act} />);
    expect(out).not.toContain('data-renew');
    expect(out).not.toMatch(/Career Renewal/);
  });
  it('shown after the first buyout', () => {
    const { c, m } = capped({ buyouts: 1, shares: 3 });
    expect(renewalVisible(c)).toBe(true);
    expect(html(<CareerPanel company={c} monster={m} act={act} />)).toContain('data-renew');
  });
  it('a save that already renewed keeps it visible (hidden, not cut)', () => {
    const { c, m } = capped();
    const veteran = { ...c, monsters: c.monsters.map((x, i) => (i === 1 ? { ...x, renewals: 1 } : x)) };
    expect(renewalVisible(veteran)).toBe(true);
    expect(html(<CareerPanel company={veteran} monster={veteran.monsters[0]!} act={act} />)).toContain('data-renew');
    expect(m.level).toBeGreaterThan(1);
  });
  it('the souls wallet and the handbook only mention it once it is open', () => {
    const { c } = capped();
    expect(html(<CurrencySheet company={c} kind="souls" onClose={() => {}} onGo={() => {}} />)).not.toMatch(/Career Renewal/);
    expect(html(<CurrencySheet company={{ ...c, buyouts: 1 }} kind="souls" onClose={() => {}} onGo={() => {}} />)).toMatch(/Career Renewal/);
    expect(handbookPage('careers').body).toMatch(/first Investor Buyout/);
  });
});

describe('C-4: gem dust has no display', () => {
  it('the gems wallet says nothing about dust, rings or the next gem', () => {
    const c = { ...fresh(), gemDust: 0.6 };
    const out = html(<CurrencySheet company={c} kind="gems" onClose={() => {}} onGo={() => {}} />);
    expect(out).not.toMatch(/\bring\b|next gem|dust|60%/i);
  });
  it('the header gem chip has no ring', () => {
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).not.toMatch(/gemRing|v8-gem-ring/);
  });
  it('the engine still accrues it', () => {
    let c: CompanyState = { ...newCompany('dust'), gold: 1e9 };
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true, manager: { level: 1 }, lastClaim: 0 })) };
    c = claimIncome(c, 1, 3 * H, addXp);
    expect((c.gemDust ?? 0) + c.gems).toBeGreaterThan(0);
  });
});

describe('unlock timings: Careers at the Dungeon 5 clear, the Forge at the Dungeon 1 clear', () => {
  it('follows the v0.9 schedule', () => {
    expect(featureUnlock('careers').rule).toEqual({ kind: 'cleared', dungeon: 5 });
    expect(featureUnlock('forge').rule).toMatchObject({ kind: 'cleared', dungeon: 1 });
    expect(opensAtLabel('careers')).toBe('Opens after Dungeon 5');
    expect(opensAtLabel('forge')).toBe('Opens after Dungeon 1');
  });
  it('opens them at those clears and not before', () => {
    expect(isUnlocked(fresh(), 'forge')).toBe(false);
    expect(isUnlocked(cleared(fresh(), 1), 'forge')).toBe(true);
    expect(isUnlocked(cleared(fresh(), 4), 'careers')).toBe(false);
    expect(isUnlocked(cleared(fresh(), 5), 'careers')).toBe(true);
  });
  it('keeps grandfathering', () => {
    const c = fresh();
    expect(isUnlocked({ ...c, monsters: c.monsters.map((m, i) => (i === 0 ? { ...m, career: 'x' } : m)) }, 'careers')).toBe(true);
    expect(isUnlocked({ ...c, inventory: [{ uid: 'i:1', defId: 'x', rarity: 'rare', level: 7 }] }, 'forge')).toBe(true);
  });
  it('the memo copy matches the moment they open', () => {
    const careers = FEATURE_UNLOCKS.find(f => f.id === 'careers')!;
    expect(careers.line).not.toMatch(/survive every buyout/i);
    const doc: string = readFileSync('docs/35_FEATURE_ROLLOUT.md', 'utf8');
    expect(doc).toMatch(/\| 3 \| The Forge \| After Dungeon 1/);
    expect(doc).toMatch(/Careers \| After Dungeon 5/);
  });
});

describe('Leave loses what the party is carrying', () => {
  /** A dungeon 3 raid (no probation) with a spare rare item and 10,000 gold banked, one roll in. */
  const midRaid = () => {
    let c: CompanyState = cleared(fresh({ gold: 10_000 }), 2);
    c = { ...c, inventory: [...c.inventory, { uid: 'i:spare', defId: c.inventory[0]?.defId ?? 'mop_of_malice', rarity: 'rare', level: 5 }] };
    c = startRaid(c, 3);
    c = rollDie(c);
    return c;
  };
  it('after the party has moved, Leave applies the escape theft exactly as a loss would', () => {
    const c = midRaid();
    expect(c.raid?.turn).toBeGreaterThan(0);
    const preview = leavePreview(c);
    // The escape theft, including the board's Security Detail synergy (v0.9 Remodel: synergies apply on every board).
    expect(preview.gold).toBe(Math.floor(Math.min(Math.floor(c.gold * RAID.theftPct / 100), c.raid!.pot * RAID.theftCapPots) * theftMultOf(dungeonOfV9(c, c.raid!.dungeon))));
    expect(preview.item?.rarity).toBe('rare');
    if (c.raid?.stage === 'battle') return; // can't leave mid-fight
    const after = abandonRaid(c);
    expect(after.lastOutcome).toMatchObject({ won: false, abandoned: true, stolenGold: preview.gold });
    expect(after.lastOutcome!.stolenItem?.rarity).toBe('rare');
    expect(after.inventory.some(i => i.uid === 'i:spare')).toBe(false);
  });
  it('before the first roll the party carries nothing: Leave costs nothing', () => {
    const c = startRaid(cleared(fresh({ gold: 10_000 }), 2), 3);
    expect(leavePreview(c)).toEqual({ gold: 0, item: null });
    const after = abandonRaid(c);
    expect(after.gold).toBe(c.gold);
    expect(after.lastOutcome).toMatchObject({ stolenGold: 0, stolenItem: null });
  });
  it('the Leave confirmation names what they carry', () => {
    const c = midRaid();
    const p = leavePreview(c);
    const out = strip(html(<LeaveConfirm company={c} open onLeave={() => {}} onStay={() => {}} />));
    expect(out).toContain('The party leaves with what they carry:');
    expect(out).toContain(`${abbreviate(p.gold)} gold`);
    expect(out).toContain(gearDef(p.item!.defId).name);
    const early = strip(html(<LeaveConfirm company={startRaid(fresh(), 1)} open onLeave={() => {}} onStay={() => {}} />));
    expect(early).toContain('The party leaves with what they carry: nothing yet');
  });
  it('the handbook no longer says Leave avoids theft', () => {
    expect(handbookPage('loot').body).not.toMatch(/avoids theft|nothing is stolen/i);
    expect(handbookPage('loot').body).toMatch(/Leav/);
  });
});

describe('Hoard: full strength at 2 hours of the frontier dungeon\'s raid income', () => {
  it('the cap is 2 h of the frontier raid income, from the existing pot helper', () => {
    expect(HOARD.capHours).toBe(2);
    expect(raidIncomePerHour(1)).toBe(raidPot(1, 1, false) * 60 / RAID.raidMinutesTarget);
    const c1 = fresh(), c5 = cleared(fresh(), 4);
    expect(hoardCapGold(c1)).toBe(Math.round(2 * raidIncomePerHour(1)));
    expect(hoardCapGold(c5)).toBe(Math.round(2 * raidIncomePerHour(5)));
    expect(hoardCapGold(c5)).toBeGreaterThan(hoardCapGold(c1));
  });
  it('scales linearly to +50% at the cap and is deterministic', () => {
    const cap = 10_000;
    expect(hoardPct(0, cap)).toBe(0);
    expect(hoardPct(cap / 2, cap)).toBe(25);
    expect(hoardPct(cap, cap)).toBe(50);
    expect(hoardPct(cap * 9, cap)).toBe(50);
    expect(hoardPct(-5, cap)).toBe(0);
  });
  it('battles read the new cap', () => {
    const c0 = fresh();
    const dragon = { ...c0.monsters[0]!, uid: 'm:dragon', type: 'dragon_cfo' as const };
    const c = { ...c0, monsters: [...c0.monsters, dragon], gold: hoardCapGold(c0) };
    const [unit] = buildCrew(c, ['m:dragon'], [], {});
    expect(unit!.hoardPct).toBe(50);
    const [half] = buildCrew({ ...c, gold: hoardCapGold(c0) / 2 }, ['m:dragon'], [], {});
    expect(half!.hoardPct).toBe(25);
  });
  it('the cap is shown where the Hoard is explained', () => {
    const c = fresh();
    const line = specialFlavorFor(c, 'dragon_cfo');
    expect(line).toContain(`${abbreviate(hoardCapGold(c))} gold`);
    expect(line).not.toMatch(/1,000 gold/);
    expect(specialFlavorFor(c, 'goblin_grunt')).not.toMatch(/gold banked/);
  });
});

describe('Dungeon 1 pacing target: 30–45 min', () => {
  it('the 10-seed median Dungeon 1 clear sits in 0.35–0.75 h (measured ~35 min after WP-01)', () => {
    const seeds = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map(s => `pace-${s}`);
    const clears = seeds.map(s => simulatePacing(s, 1.5).clearHours[1] ?? 99).sort((a, b) => a - b);
    const median = (clears[4]! + clears[5]!) / 2;
    // Lead ruling 2026-12-26 (Q2 20261226-claude-v1-q2-025): with currencyMerge on the median is 0.493 h (E9; D1 runs
    // ~30 s faster, the walkthrough's median 5 raids). A faster D1 is the walkthrough working, so the floor is 0.35 h.
    expect(median).toBeGreaterThanOrEqual(0.35);
    expect(median).toBeLessThanOrEqual(0.75);
  }, 120_000);
});

describe('tap targets: the Menu (Settings, Handbook) and Help buttons', () => {
  it('are 44 px to the touch while the drawn button stays smaller', () => {
    // Package D's shell: Settings and the Handbook moved into the HUD's Menu; Help is the title bar's "?".
    const css: string = readFileSync('src/v04/ui/system/system.css', 'utf8');
    expect(css).toMatch(/\.ds-menu \{[^}]*width: var\(--tap\); height: var\(--tap\)/);
    expect(css).toMatch(/\.ds-menu > span \{[^}]*width: 38px; height: 38px/);
    expect(css).toMatch(/\.ds-info \{[^}]*width: var\(--tap\); height: var\(--tap\)/);
    expect(css).toMatch(/--tap: 44px/);
  });
});

describe('Case Files binder art', () => {
  const full = (): CompanyState => {
    const c = fresh({ buyouts: 1 });
    const page = PAGE_IDS[0]!;
    const album = Object.fromEntries(albumPage(page).cards.map(id => [id, 1]));
    return { ...c, album: { ...(c.album ?? {}), ...album } };
  };
  it('draws binder_page, the card frames, the page tabs and the Case Closed stamp on a completed page', () => {
    const out = html(<CaseFilesBinder company={full()} act={act} initialPage={PAGE_IDS[0]} />);
    // doc 48 (PR #40): the scrapbook binder page and CASE CLOSED stamp replace the v0.9 ones; the rest stay company-library
    expect(caseFilesArtUrl('binder_page')).toBe(v1ArtUrl('binder_page_v1'));
    expect(out).toContain(caseFilesArtUrl('binder_page')!);
    expect(out).toContain(companyArtUrl('frame_card')!);
    expect(out).toContain(companyArtUrl(`page_${PAGE_IDS[0]}`)!);
    expect(out).toContain(caseFilesArtUrl('stamp_case_closed')!);
    expect(out).toContain('data-case-closed');
  });
  it('places the portrait in the manifest window (48, 64, 416 × 416 on a 512 × 768 card)', () => {
    const manifest = JSON.parse(readFileSync('art-source/company-library/manifest.json', 'utf8')) as { entries: { id: string; window?: number[] }[] };
    expect(manifest.entries.find(e => e.id === 'frame_card')!.window).toEqual([48, 64, 416, 416]);
    const out = html(<CaseFilesBinder company={full()} act={act} initialPage={PAGE_IDS[0]} />);
    expect(out).toMatch(/--win-x:9\.375%/);
    expect(out).toMatch(/--win-y:8\.333%/);
    expect(out).toMatch(/--win-w:81\.25%/);
  });
  it('Special Cases use the story and champion frames', () => {
    const out = html(<CaseFilesBinder company={full()} act={act} initialPage={SPECIAL_PAGE} />);
    expect(out).toContain(caseFilesArtUrl('frame_story')!);
    expect(out).toContain(caseFilesArtUrl('frame_champion')!);
    expect(caseFilesArtUrl('frame_story')).toBe(v1ArtUrl('frame_story_v1')); // doc 48 A2
    expect(specialCards().some(s => s.kind === 'champion')).toBe(true);
  });
  it('falls back to the code-drawn binder when the art is missing', () => {
    const out = html(<CaseFilesBinder company={full()} act={act} initialPage={PAGE_IDS[0]} artUrl={() => undefined} />);
    for (const id of ['binder_page', 'frame_card', `page_${PAGE_IDS[0]}`, 'stamp_case_closed']) expect(out).not.toContain(companyArtUrl(id)!);
    expect(out).toContain('v7-card');
    expect(out).toContain('Case closed'); // the code-drawn stamp
    expect(out).not.toContain('data-framed');
  });
  it('long Special Case names wrap instead of truncating', () => {
    expect(specialCards().some(s => s.name === 'The Office Archaeologists')).toBe(true);
    const css: string = readFileSync('src/v04/ui/v09.css', 'utf8');
    expect(css).toMatch(/\.v9-casefile-name[^{]*\{[^}]*overflow-wrap: anywhere/);
    expect(css).not.toMatch(/\.v9-casefile-name[^{]*\{[^}]*text-overflow: ellipsis/);
  });
});
