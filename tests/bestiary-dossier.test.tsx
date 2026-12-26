// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { storyMomentFor } from '../src/v04/engine/bestiary/story';
import { FileBody, entryLayer } from '../src/v04/ui/bestiary/dossier/EntryFile';
import { layerOf } from '../src/v04/engine/bestiary/bestiary';
import { StoryMemo, momentLines } from '../src/v04/ui/bestiary/dossier/StoryBeat';
import { BESTIARY, parseEntry } from '../src/v04/ui/bestiary/dossier/content';
import { fieldNotesOpen, monsterStats } from '../src/v04/ui/bestiary/dossier/stats';
import { clampLayer, type Layer } from '../src/v04/ui/bestiary/dossier/parts';

const golden = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')) as CompanyState;
const SAVES = ['fresh', '3h', '20h'].map(n => [n, golden(n)] as const);
const LAYERS: Layer[] = [0, 1, 2, 3, 4];
const render = (c: CompanyState, entryId: string, layer: Layer) => {
  const ref = parseEntry(entryId)!;
  return renderToStaticMarkup(<FileBody company={c} entryId={entryId} kind={ref.kind} id={ref.id} layer={layer} next={{ label: 'Do the thing', onGo: () => {} }} />);
};
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

const ENTRIES = [
  ...BESTIARY.monsters.map(m => `monster:${m.id}`),
  ...BESTIARY.heroes.classes.map(c => `class:${c.id}`),
  ...BESTIARY.heroes.champions.map(c => `champion:${c.id}`),
  'nemesis',
  ...BESTIARY.heroes.parties.map(p => p.id),
  ...BESTIARY.lords.map(l => `lord:${l.id}`),
  ...BESTIARY.sites.map(s => `site:${s.id}`),
];

describe('Bestiary files (docs/75 §3)', () => {
  it('parses every entry id the pages use', () => {
    expect(parseEntry('monster:goblin_grunt@2')).toEqual({ kind: 'monster', id: 'goblin_grunt' });
    expect(parseEntry('heroClass:any@2')).toEqual({ kind: 'heroClass', id: 'any' });
    expect(parseEntry('lord:basement@3')).toEqual({ kind: 'lord', id: 'basement' });
    expect(parseEntry('nemesis')).toEqual({ kind: 'nemesis', id: 'nemesis' });
    expect(parseEntry('story:1:the-one-man-committee')?.kind).toBe('storyParty');
    expect(parseEntry('nonsense')).toBeNull();
    expect(clampLayer(9)).toBe(4); expect(clampLayer(-1)).toBe(0); expect(clampLayer(NaN)).toBe(0);
  });

  it('renders every entry at every layer on real saves without throwing', () => {
    for (const [, c] of SAVES) for (const id of ENTRIES) for (const layer of LAYERS) expect(render(c, id, layer).length, `${id}@${layer}`).toBeGreaterThan(20);
  });

  it('never puts a secret in the page before layer 4, and offers to lift it at layer 4', () => {
    const c = SAVES[2]![1];
    for (const m of BESTIARY.monsters) {
      for (const layer of [0, 1, 2, 3] as Layer[]) expect(text(render(c, `monster:${m.id}`, layer))).not.toContain(m.funFact);
      expect(text(render(c, `monster:${m.id}`, 4))).toContain('Lift the ink');
    }
    for (const l of BESTIARY.lords) for (const layer of [0, 1, 2, 3] as Layer[]) expect(text(render(c, `lord:${l.id}`, layer))).not.toContain(l.secret);
    for (const s of BESTIARY.sites) for (const layer of [0, 1, 2, 3] as Layer[]) expect(text(render(c, `site:${s.id}`, layer))).not.toContain(s.secret);
  });

  it('keeps the name behind the silhouette and the prose behind the full dossier', () => {
    const c = SAVES[0]![1];
    const m = BESTIARY.monsters.find(x => x.id === 'kobold_trap_technician') ?? BESTIARY.monsters[8]!;
    const l1 = text(render(c, `monster:${m.id}`, 1)), l2 = text(render(c, `monster:${m.id}`, 2)), l3 = text(render(c, `monster:${m.id}`, 3));
    expect(l1).toContain('Name withheld'); expect(l1).toContain(m.silhouetteHint);
    expect(l2).toContain(m.basics); expect(l2).toContain('Live statistics'); expect(l2).not.toContain('Backstory');
    expect(l3).toContain('Backstory'); expect(l3).toContain('Performance review'); expect(l3).toContain('Grades');
  });

  it('says what opens the next layer and offers that one step (C2, C8)', () => {
    const c = SAVES[1]![1];
    for (const layer of [0, 1, 2, 3] as Layer[]) {
      const t = text(render(c, 'monster:goblin_grunt', layer));
      expect(t).toContain('Do the thing');
      expect(t).toMatch(/Opens (Silhouette|Basics|Full dossier|Secret)/);
    }
    expect(text(render(c, 'monster:goblin_grunt', 4))).not.toContain('Do the thing');
  });

  it('shows live statistics from the save', () => {
    const c = SAVES[2]![1];
    const type = c.monsters[0]!.type;
    const onStaff = c.monsters.filter(m => m.type === type).length;
    const s = monsterStats(c, type);
    expect(s.find(x => x.key === 'onStaff')!.value).toBe(String(onStaff));
    expect(Number(s.find(x => x.key === 'hired')!.value)).toBeGreaterThanOrEqual(onStaff);
    expect(fieldNotesOpen(c, type, 'common').hired).toBe(true);
    // the new counters come from E4's slice when present
    const withSlice = { ...c, bestiary: { types: { [type]: { posted: 12, downs: 51, gold: 1234 } } } } as unknown as CompanyState;
    const notes = fieldNotesOpen(withSlice, type, 'common');
    expect(notes.posted10).toBe(true); expect(notes.downs50).toBe(true);
    expect(monsterStats(withSlice, type).find(x => x.key === 'downs')!.value).toBe('51');
  });
});

describe('layers come from E4\'s engine', () => {
  it('maps every file id to the engine\'s layer, and story parties to filed / seen', () => {
    for (const [, c] of SAVES) {
      expect(entryLayer(c, 'monster:goblin_grunt')).toBe(layerOf(c, 'monster:goblin_grunt'));
      expect(entryLayer(c, 'class:knight')).toBe(layerOf(c, 'class:knight'));
      expect(entryLayer(c, 'lord:basement')).toBe(layerOf(c, 'lord:basement'));
      expect(entryLayer(c, 'nemesis')).toBe(layerOf(c, 'nemesis'));
      expect([0, 1, 2]).toContain(entryLayer(c, BESTIARY.heroes.parties[0]!.id));
    }
    expect(entryLayer(SAVES[0]![1], 'nonsense')).toBe(0);
  });
});

describe('story beat sheet (docs/75 §6)', () => {
  it('shows the drafted memo for a cycle-one clear with its next step, and a draft minute later', () => {
    const d1 = momentLines(storyMomentFor(1));
    expect(d1.draft).toBe(false);
    expect(d1.lines).toEqual(BESTIARY.story.beats[0]!.memo);
    expect(d1.next).toBe(BESTIARY.story.beats[0]!.next);
    // cycle two: one written minute per floor, from that floor's Lord; the top floor gets a full beat again
    for (let n = 14; n <= 25; n++) {
      const m = momentLines(storyMomentFor(n));
      expect(m.draft, `D${n}`).toBe(false);
      expect(m.lines).toHaveLength(1);
      expect(m.lines[0]!.speaker).toBe(BESTIARY.lords.find(l => l.id === storyMomentFor(n).theme)!.name);
    }
    const lines14to25 = Array.from({ length: 12 }, (_, i) => momentLines(storyMomentFor(14 + i)).lines[0]!.line);
    expect(new Set(lines14to25).size).toBe(12);
    const d26 = momentLines(storyMomentFor(26));
    expect(d26.lines.length).toBeGreaterThanOrEqual(3); expect(d26.next).toBeTruthy();
    // a later building never shows a bare repeat
    expect(momentLines(storyMomentFor(28)).lines[0]!.line).toContain('Building III');
    expect(momentLines(storyMomentFor(28)).lines[0]!.line).not.toBe(momentLines(storyMomentFor(15)).lines[0]!.line);
    // house voice: no exclamation marks, no banned word
    for (const l of [...lines14to25, ...d26.lines.map(x => x.line), d26.next!]) { expect(l).not.toMatch(/!/); expect(l.toLowerCase()).not.toContain('bones'); }
  });

  it('renders the memo with Skip and the one primary, and a reread with Close only', () => {
    const first = text(renderToStaticMarkup(<StoryMemo moment={storyMomentFor(1)} onClose={() => {}} next={{ label: 'Go to Dungeon 2', onGo: () => {} }} onBestiary={() => {}} />));
    const reread = text(renderToStaticMarkup(<StoryMemo reread moment={storyMomentFor(1)} onClose={() => {}} next={{ label: 'Go to Dungeon 2', onGo: () => {} }} />));
    expect(first).toContain('Go to Dungeon 2'); expect(first).toContain('Skip'); expect(first).toContain('Reread later in the Bestiary');
    for (const l of BESTIARY.story.beats[0]!.memo) expect(first).toContain(l.line.slice(0, 24));
    expect(reread).not.toContain('Go to Dungeon 2'); expect(reread).toContain('Close'); expect(reread).not.toContain('Skip');
  });
});

describe('Bestiary sound hooks (E7 mix, doc 77 §6)', () => {
  it('plays the agreed sounds, the typewriter tick quietly, and nothing loud for the ceremony', async () => {
    const { cue, BESTIARY_CUES } = await import('../src/v04/ui/bestiary/dossier/cues');
    const { onSfx } = await import('../src/v04/ui/sound');
    const heard: [string, number | undefined][] = [];
    const off = onSfx((sfx, opts) => heard.push([sfx, opts?.volume]));
    cue('memo_line'); cue('file_open'); cue('claim');
    off();
    expect(heard).toEqual([['odometer_tick', 0.35], ['page_turn', undefined], ['coin_shower', undefined]]);
    expect(Object.values(BESTIARY_CUES)).not.toContain('takeover_hit');
  });
});

describe('page-complete ceremony (docs/75 §5)', () => {
  it('lists several pages, sums their gems and offers one Claim all', async () => {
    const { PageCompleteBody } = await import('../src/v04/ui/bestiary/dossier/PageComplete');
    const one = text(renderToStaticMarkup(<PageCompleteBody pageId="board-old" onClaim={() => {}} onClose={() => {}} />));
    expect(one).toContain('The Founding Board'); expect(one).toContain('Claim');
    const many = text(renderToStaticMarkup(<PageCompleteBody pageId="day-one" pageIds={['day-one', 'board-old', 'sites-old']} onClaim={() => {}} onClose={() => {}} />));
    expect(many).toContain('3 pages complete'); expect(many).toContain('Claim all');
    expect(many).toContain('Day One'); expect(many).toContain('The Old Building');
    expect(many).toMatch(/50 gems|\+50/); // 10 + 25 + 15
    const cases = text(renderToStaticMarkup(<PageCompleteBody pageId="visitors-special" pageIds={['visitors-special', 'visitors-knight']} onClaim={() => {}} onClose={() => {}} />));
    expect(cases).toContain('Legendary Chest'); expect(cases).toContain('Rare Chest'); expect(cases).toContain('+30');
    const { chestOf } = await import('../src/v04/ui/bestiary/dossier/PageComplete');
    expect(chestOf('visitors-special')).toBe('Legendary Chest'); expect(chestOf('visitors-mage')).toBe('Rare Chest'); expect(chestOf('board-old')).toBeNull();
  });
});

describe('Bestiary music stingers (E7, doc 77 §6): one caller per moment', () => {
  it('the ceremony and the ink lift each fire their stinger exactly once', async () => {
    const { cue } = await import('../src/v04/ui/bestiary/dossier/cues');
    const { onCue } = await import('../src/v04/ui/music/cues');
    const heard: string[] = [];
    const off = onCue(id => heard.push(id));
    cue('ceremony', 'board-old'); cue('ceremony', 'complete'); cue('ink_lift'); cue('file_open'); cue('claim');
    off();
    expect(heard).toEqual(['page_complete', 'records_complete', 'secret']);
  });
});
