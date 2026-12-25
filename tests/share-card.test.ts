import { describe, expect, it } from 'vitest';
import { newDungeon } from '../src/v04/engine/dungeon';
import { exportLayout } from '../src/v04/engine/franchise';
import { layoutShareCard, SHARE_CARD_SIZE, type DrawOp, type ShareCardInput, type ShareTile } from '../src/v04/share/shareCard';

type Rect = Extract<DrawOp, { op: 'rect' }>;
type Text = Extract<DrawOp, { op: 'text' }>;

const tones = ['trap', 'room', 'heal', 'loot', 'neutral', 'boss'] as const;
const tiles: ShareTile[] = [...'αβγδεζηθικλμνξοπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠ'].map((glyph, i) => ({
  glyph,
  label: `Tile ${i + 1}`,
  tone: tones[i % tones.length]!,
}));

const sample: ShareCardInput = {
  title: 'The Crypt Annex',
  subtitle: 'Night shift floor plan',
  code: 'DA8-aB_015tQ-R',
  tiles: tiles.slice(0, 6),
  stats: [
    { label: 'Traps', value: '12' },
    { label: 'Crew posts', value: '8' },
    { label: 'Fire code', value: 'Passed' },
    { label: 'Floors', value: '2' },
  ],
  footer: 'Dungeon Architect',
};

const maxBoard = newDungeon('share-card-fixture', 99);
const maxCard: ShareCardInput = {
  ...sample,
  title: 'W'.repeat(32),
  subtitle: 'W'.repeat(48),
  tiles,
  code: exportLayout(maxBoard),
};

const textOps = (ops: DrawOp[]): Text[] => ops.filter((op): op is Text => op.op === 'text');

function codeWords(ops: DrawOp[], code: string): string[] {
  const words: readonly string[] = code.match(/.{1,4}/g) ?? [];
  return textOps(ops)
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map(op => op.text.trim().split(/\s+/))
    .filter(line => line.every(word => words.includes(word)))
    .flat();
}

function expectBounds(left: number, top: number, right: number, bottom: number) {
  expect(left).toBeGreaterThanOrEqual(0);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(right).toBeLessThanOrEqual(SHARE_CARD_SIZE.w);
  expect(bottom).toBeLessThanOrEqual(SHARE_CARD_SIZE.h);
}

function glyphFace(rects: Rect[], glyph: Text): Rect | undefined {
  return rects.filter(rect => glyph.x > rect.x && glyph.x < rect.x + rect.w
    && glyph.y > rect.y && glyph.y < rect.y + rect.h).sort((a, b) => a.w * a.h - b.w * b.h)[0];
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

describe('layoutShareCard', () => {
  it('is deterministic for equal inputs', () => {
    const input = structuredClone(sample);
    const output = layoutShareCard(input);
    expect(input).toEqual(sample);
    expect(output).toEqual(layoutShareCard(structuredClone(sample)));
  });

  it('keeps every draw operation inside the 1080 × 1350 card', () => {
    expect(SHARE_CARD_SIZE).toEqual({ w: 1080, h: 1350 });
    const ops = layoutShareCard(maxCard);
    expect(ops.length).toBeGreaterThan(0);
    for (const op of ops) {
      switch (op.op) {
        case 'rect':
          expect(op.w).toBeGreaterThan(0);
          expect(op.h).toBeGreaterThan(0);
          expectBounds(op.x, op.y, op.x + op.w, op.y + op.h);
          break;
        case 'text': {
          expect(op.maxWidth).toBeGreaterThan(0);
          const left = op.x - (op.align === 'center' ? op.maxWidth / 2 : op.align === 'right' ? op.maxWidth : 0);
          const fontSize = Number(op.font.match(/\b(\d+(?:\.\d+)?)px\b/)?.[1]);
          expect(fontSize).toBeGreaterThan(0);
          expectBounds(left, op.y - fontSize / 2, left + op.maxWidth, op.y + fontSize / 2);
          break;
        }
        case 'line': {
          expect(op.points.length).toBeGreaterThanOrEqual(2);
          expect(op.width).toBeGreaterThan(0);
          const halfStroke = op.width / 2;
          for (const [x, y] of op.points) expectBounds(x - halfStroke, y - halfStroke, x + halfStroke, y + halfStroke);
          break;
        }
      }
    }
  });

  it('prints the layout code in groups of four and retains a short final group', () => {
    expect(codeWords(layoutShareCard(sample), sample.code)).toEqual(['DA8-', 'aB_0', '15tQ', '-R']);
  });

  it('preserves every group of a real 40-slot export in visual reading order', () => {
    expect(maxBoard.tiles).toHaveLength(40);
    const words = codeWords(layoutShareCard(maxCard), maxCard.code);
    expect(words).toEqual(maxCard.code.match(/.{1,4}/g));
  });

  it('gives all 40 glyphs distinct, nonoverlapping tile faces', () => {
    const ops = layoutShareCard(maxCard);
    const rects = ops.filter((op): op is Rect => op.op === 'rect');
    const text = textOps(ops);
    const faces = tiles.map(({ glyph }) => {
      const labels = text.filter(op => op.text === glyph);
      expect(labels, `glyph ${glyph}`).toHaveLength(1);
      const face = glyphFace(rects, labels[0]!);
      expect(face, `tile face for glyph ${glyph}`).toBeDefined();
      return face!;
    });
    expect(new Set(faces).size).toBe(40);
    for (const [i, face] of faces.entries()) {
      expect(faces.slice(i + 1).some(other => overlaps(face, other)), `tile face ${i + 1}`).toBe(false);
    }
  });

  it('truncates an overlong title with an ellipsis', () => {
    const title = 'Archive'.repeat(8);
    const text = textOps(layoutShareCard({ ...sample, title })).map(op => op.text);
    const clipped = text.find(value => value.startsWith('Archive') && /(?:…|\.{3})$/.test(value));
    expect(clipped).toBeDefined();
    expect(clipped!.length).toBeLessThanOrEqual(32);
    expect(text).not.toContain(title);
  });

  it('keeps complete graphemes when truncating a Unicode title', () => {
    const cluster = 'e\u0301';
    const atLimit = cluster.repeat(32);
    const full = textOps(layoutShareCard({ ...sample, title: atLimit })).map(op => op.text.normalize('NFC'));
    expect(full).toContain(atLimit.normalize('NFC'));
    const title = cluster.repeat(40);
    const text = textOps(layoutShareCard({ ...sample, title })).map(op => op.text);
    const clipped = text.find(value => /^(?:é)+(?:…|\.{3})$/u.test(value.normalize('NFC')));
    expect(clipped).toBeDefined();
    expect([...clipped!.normalize('NFC')].length).toBeLessThanOrEqual(32);
    expect(text).not.toContain(title);
  });

  it('lays out the title, tiles and code with zero stats', () => {
    const ops = layoutShareCard({ ...sample, stats: [] });
    const text = textOps(ops).map(op => op.text);
    expect(text).toContain(sample.title);
    expect(text).toContain(sample.tiles[0]!.glyph);
    expect(codeWords(ops, sample.code)).toEqual(['DA8-', 'aB_0', '15tQ', '-R']);
    for (const { label } of sample.stats) expect(text).not.toContain(label);
  });
});
