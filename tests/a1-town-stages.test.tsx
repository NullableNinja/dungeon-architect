// @vitest-environment jsdom
// A1 (BL1, Codex #171/#172, 2026-12-27): each building's facade has three stages (Lv 1–2 the master, Lv 3–4 `-l3`,
// Lv 5 `-l5`) on the master's canvas, ground line, door and sign; the Town draws the stage for the card's level, which
// only `buildingLevels` sets (town/levels.ts), so with the switch off every building draws its master.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import save20h from './fixtures/saves/20h.json';
import { describe, expect, it } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { newBuildings } from '../src/v04/engine/buildings';
import { setFeature } from '../src/v04/engine/features';
import { resetTownMemory, TownScreen } from '../src/v04/ui/town/TownScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { stageArtId, townArtUrl, townPiece } from '../src/v04/ui/town/buildings';

const ARTS = ['elevator', 'mixer', 'tavern', 'forge', 'headoffice', 'memo'] as const;

describe('Town facade stages (BL1)', () => {
  it('ships an -l3 and an -l5 stage for each of the six buildings, on the master canvas, door and sign', () => {
    for (const a of ARTS) {
      const m = townPiece(a)!;
      for (const s of ['l3', 'l5']) {
        const p = townPiece(`${a}-${s}`);
        expect(p, `${a}-${s}`).toBeTruthy();
        expect(townArtUrl(`${a}-${s}`), `${a}-${s}`).toBeTruthy();
        expect([p!.w, p!.h, p!.top], `${a}-${s}`).toEqual([m.w, m.h, m.top]);
        expect(p!.door, `${a}-${s} door`).toEqual(m.door);
        expect(p!.emblem, `${a}-${s} sign`).toEqual(m.emblem);
        expect(Object.keys(p!.parts ?? {}).sort(), `${a}-${s} parts`).toEqual(Object.keys(m.parts ?? {}).sort());
      }
    }
  });
  it('picks the stage for the level: master at Lv 1–2 or with no level, -l3 at Lv 3–4, -l5 at Lv 5', () => {
    for (const a of ARTS) {
      expect(stageArtId(a)).toBe(a);
      expect(stageArtId(a, 1)).toBe(a);
      expect(stageArtId(a, 2)).toBe(a);
      expect(stageArtId(a, 3)).toBe(`${a}-l3`);
      expect(stageArtId(a, 4)).toBe(`${a}-l3`);
      expect(stageArtId(a, 5)).toBe(`${a}-l5`);
    }
  });
  it('falls back to the master when a place has no stages, and never stages the lot', () => {
    expect(stageArtId('events', 5)).toBe('events');
    expect(stageArtId('lot', 5)).toBe('lot');
  });
});

describe('the Town draws the stage for each building\'s level', () => {
  const faces = (c: CompanyState) => {
    overlays.reset(); resetTownMemory();
    // the six cards' thumbnails (townCompact off) read the same `artOf` as the compact line's tabs and the street (S7)
    setFeature('townCompact', false);
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    reactAct(() => root.render(<TownScreen company={c} now={Date.now()} today="2026-12-25" onGo={() => {}} />));
    const thumb = (id: string) => document.querySelector<HTMLImageElement>(`.tw-card[data-hub="${id}"] .tw-thumb img`)?.getAttribute('src') ?? '';
    const out = { tavern: thumb('tavern'), blacksmith: thumb('blacksmith'), mixer: thumb('mixer') };
    reactAct(() => root.unmount()); host.remove();
    setFeature('townCompact', null);
    return out;
  };
  const base = decodeSave(JSON.stringify(save20h));
  const levelled = { ...base, buildings: { ...newBuildings(), tavern: { level: 5 }, blacksmith: { level: 3 }, mixer: { level: 2 } } } as CompanyState;
  it('with buildingLevels on: Tavern Lv 5 draws tavern-l5, Blacksmith Lv 3 forge-l3, Mixer Lv 2 its master', () => {
    setFeature('buildingLevels', true);
    try {
      const f = faces(levelled);
      expect(f.tavern).toBe(townArtUrl('tavern-l5'));
      expect(f.blacksmith).toBe(townArtUrl('forge-l3'));
      expect(f.mixer).toBe(townArtUrl('mixer'));
    } finally { setFeature('buildingLevels', null); }
  });
  it('with buildingLevels off: every building draws its master, whatever the save holds', () => {
    setFeature('buildingLevels', false);
    try {
      const f = faces(levelled);
      expect(f.tavern).toBe(townArtUrl('tavern'));
      expect(f.blacksmith).toBe(townArtUrl('forge'));
    } finally { setFeature('buildingLevels', null); }
  });
});
