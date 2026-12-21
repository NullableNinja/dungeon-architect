import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Board } from '../src/Board';
import { CargoView, CompanyUpgrades } from '../src/CompanyUI';
import { createBoardQuarter, createExpeditionQuarter, dispatchQuarter } from '../src/engine/quarter';
import { decodeQuarter, encodeQuarter } from '../src/engine/save';
import { emptyCompany } from '../src/engine/treasure';

describe('Player-facing shift terminology', () => {
  it('labels board phases and checkpoint banking consistently on both board versions', () => {
    for (const quarter of [createBoardQuarter('quarter-old-seed'), createExpeditionQuarter('shift-new-seed')]) {
      const board = renderToStaticMarkup(<Board quarter={quarter} moving={false} setMoving={() => {}}/>);
      expect(board).toMatch(/PHASE <!-- -->1|PHASE 1/);
      const cargo = renderToStaticMarkup(<CargoView quarter={quarter} company={emptyCompany()}/>);
      expect(cargo).toContain('Shift cargo');
      expect(cargo).toContain('unfinished shift');
      expect(cargo).not.toMatch(/quarter/i);
      const upgrades = renderToStaticMarkup(<CompanyUpgrades company={emptyCompany()} onBuy={() => {}} onWarehouse={() => {}}/>);
      expect(upgrades).toContain('Next shift bonuses');
      expect(upgrades).not.toMatch(/quarter/i);
    }
  });
  it('preserves existing save keys, seeds and command replay', () => {
    const initial = createBoardQuarter('quarter-old-seed');
    const started = dispatchQuarter(initial, {type:'choose', incident:1, offerId:initial.pending!.id, optionId:'starter:GOBLIN_BARRACKS'});
    const saved = encodeQuarter(started);
    const restored = decodeQuarter(saved);
    expect(restored.run.seed).toBe('quarter-old-seed');
    expect(restored.board).toEqual(started.board);
    expect(encodeQuarter(restored)).toBe(saved);
  });
});
