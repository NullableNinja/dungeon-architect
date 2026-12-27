// 20261225-claude-fixes-004: on a CA-1 walk panel (Undertow's sewer and postal, and Pandemonium's borrowed postal) the
// department sign hangs on the panel's own blank sign plate, not ~20 px above it. Rooms without a plate (the biome
// library's stages) keep the hanging sign at the top.
import { describe, expect, it } from 'vitest';
import { ROOM_W, roomUrl, signStyle } from '../src/v04/ui/siteVisit/visitArt';
import { STAND_INS } from '../src/v04/ui/siteVisit/standIns';

describe('the department sign on a CA-1 walk panel', () => {
  it('every walk panel room knows its plate; a stage room has none', () => {
    const undertow = Array.from({ length: 8 }, (_, i) => roomUrl(i, 2)).filter(r => /-walk_\d/.test(r.url ?? ''));
    expect(undertow.length).toBeGreaterThan(0);
    for (const r of undertow) expect(r.plate ?? r.portrait?.plate).toBeDefined(); // PS1: a portrait panel's plate is in its metadata
    // Since CA-5 every rival walks panels with plates (20261226-claude-h1-002); the CEO's Corner Office is a stage, with none.
    for (let ch = 1; ch <= 8; ch++) for (let i = 0; i < 16; i++) { const r = roomUrl(i, ch); if (/-walk_\d/.test(r.url ?? '')) expect(r.plate ?? r.portrait?.plate, `chapter ${ch} room ${i}`).toBeDefined(); }
    const corner = Array.from({ length: 16 }, (_, i) => roomUrl(i, 1)).find(r => r.sign === 'Corner Office');
    expect(corner).toBeDefined();
    // PS1's CEO office had no plate; from PS2 every CEO panel carries one (portrait.py), and since PS5 every premises has panels (A1).
    if (corner!.portrait?.plate) expect(corner!.plate).toBeDefined(); else expect(corner!.plate).toBeUndefined();
  });
  it('the sign is centred on the plate: the stage is drawn cover, bottom-centred, in a 585 px room, at any scene height', () => {
    const [x, y] = STAND_INS.plates.sewer![0]!;
    const s = signStyle({ x, y });
    const k = ROOM_W / 960, up = `max(${((640 - y) * k).toFixed(1)}px, ${(((640 - y) / 640) * 100).toFixed(2)}cqh)`;
    expect(s['--sv-sign-left']).toBe(`calc(50% + max(${((x - 480) * k).toFixed(1)}px, ${(((x - 480) / 640) * 100).toFixed(2)}cqh))`);
    expect(s['--sv-sign-top']).toBe(`max(30px, calc(100% - ${up}))`);
    expect(s['--sv-sign-shift']).toBe('-50%');
    // The panel draws its own chains; the sign's show only once the plate is cropped off a short scene.
    expect(s['--sv-chain']).toBe(`clamp(0px, calc(30px + ${up} - 100cqh), 14px)`);
    // On today's 608 px scene (390×844) the stage scales by the height (608 / 640), not the width: the plate's centre
    // sits (640 − y) × 0.95 px up, where the sign now hangs (before, it was placed for a 390 px scene and sat too low).
    const H = 608, scale = Math.max(k, H / 640);
    expect(H - (640 - y) * scale).toBeGreaterThan(45);
    expect(scale).toBeCloseTo(0.95, 2);
  });
  it('the plates sit where the CA-1 art draws them (centres measured on the 960×640 stages)', () => {
    for (const panels of [STAND_INS.plates.sewer!, STAND_INS.plates.postal!]) {
      expect(panels).toHaveLength(4);
      for (const [x, y] of panels) { expect(x).toBeGreaterThan(470); expect(x).toBeLessThan(495); expect(y).toBeGreaterThan(70); expect(y).toBeLessThan(110); }
    }
  });
});
