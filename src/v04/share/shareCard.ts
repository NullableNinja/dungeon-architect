export interface ShareTile {
  glyph: string;
  label: string;
  tone: 'trap' | 'room' | 'heal' | 'loot' | 'neutral' | 'boss';
}

export interface ShareCardInput {
  title: string;
  subtitle?: string;
  code: string;
  tiles: ShareTile[];
  stats: { label: string; value: string }[];
  footer?: string;
}

type Point = [number, number];

export type DrawOp =
  | { op: 'rect'; x: number; y: number; w: number; h: number; fill: string; radius?: number }
  | { op: 'text'; x: number; y: number; text: string; font: string; fill: string; align: 'left' | 'center' | 'right'; maxWidth: number }
  | { op: 'line'; points: Point[]; stroke: string; width: number };

export const SHARE_CARD_SIZE = { w: 1080, h: 1350 } as const;

const BASALT = '#3A2F2C';
const CREAM = '#F8F1E3';
const PAPER_EDGE = '#FFFAF0';
const INK = '#23304B';
const INK_SOFT = '#4E586F';
const TOMATO = '#D8401C';
const TEAL = '#23968B';
const MUSTARD = '#EAAA25';
const PLUM = '#7B4799';
const BLUEPRINT = '#22548E';
const BLUEPRINT_EDGE = '#173D6B';
const BLUEPRINT_GRID = '#315F96';
const RULE = '#C7B796';
const BODY_FONT = '"Nunito", ui-rounded, system-ui, -apple-system, "Segoe UI", sans-serif';
const DISPLAY_FONT = '"Caveat Brush", "Patrick Hand", "Segoe Print", system-ui, sans-serif';
const CODE_FONT = '"Caveat Brush", ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace';

const TILE_TONES: Record<ShareTile['tone'], { edge: string; face: string }> = {
  trap: { edge: TOMATO, face: '#F5DDCC' },
  room: { edge: '#C89B6A', face: '#F3E2CE' },
  heal: { edge: TEAL, face: '#D9EDE3' },
  loot: { edge: MUSTARD, face: '#F8E8B8' },
  neutral: { edge: '#8D7869', face: CREAM },
  boss: { edge: PLUM, face: '#EEE0F1' },
};

const graphemeSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('en', { granularity: 'grapheme' })
  : undefined;
const graphemes = (text: string): string[] => graphemeSegmenter
  ? Array.from(graphemeSegmenter.segment(text), part => part.segment)
  : Array.from(text);
const oneLine = (text: string) => text.trim().replace(/\s+/g, ' ');

function ellipsize(text: string, limit: number): string {
  const letters = graphemes(oneLine(text));
  return letters.length <= limit ? letters.join('') : letters.slice(0, limit - 1).join('') + '…';
}

function routeCenters(count: number): Point[] {
  const columns = Math.max(1, Math.min(8, count));
  const rows = Math.ceil(count / columns);
  const firstX = 540 - (columns - 1) * 54;
  const firstY = 586 - (rows - 1) * 52;
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    const x = row % 2 === 0 ? column : columns - 1 - column;
    return [firstX + x * 108, firstY + row * 104];
  });
}

function codeLines(code: string): string[] {
  // Spacing is visual only. The hyphens, case and checksum are all part of the original code.
  const symbols = Array.from(code.trim());
  const lines: string[] = [];
  for (let start = 0; start < symbols.length; start += 40) {
    const groups: string[] = [];
    for (let offset = start; offset < Math.min(start + 40, symbols.length); offset += 4) {
      groups.push(symbols.slice(offset, offset + 4).join(''));
    }
    lines.push(groups.join('  '));
  }
  return lines;
}

/** Lay out a printable paper trail in route order, without measuring text or accessing a canvas. */
export function layoutShareCard(input: ShareCardInput): DrawOp[] {
  const ops: DrawOp[] = [];
  const rect = (x: number, y: number, w: number, h: number, fill: string, radius?: number) =>
    ops.push({ op: 'rect', x, y, w, h, fill, ...(radius ? { radius } : {}) });
  const text = (value: string, x: number, y: number, font: string, fill: string, align: 'left' | 'center' | 'right', maxWidth: number) =>
    ops.push({ op: 'text', x, y, text: value, font, fill, align, maxWidth });
  const line = (points: Point[], stroke: string, width: number) => ops.push({ op: 'line', points, stroke, width });

  rect(0, 0, SHARE_CARD_SIZE.w, SHARE_CARD_SIZE.h, BASALT);
  rect(43, 49, 994, 1270, '#685447', 26);
  rect(43, 38, 994, 1270, CREAM, 26);
  rect(63, 58, 954, 8, TOMATO, 4);

  line([[97, 108], [307, 108]], RULE, 2);
  line([[773, 108], [983, 108]], RULE, 2);
  text('DUNGEON ARCHITECT', 540, 108, `800 23px ${BODY_FONT}`, INK, 'center', 430);
  const subtitle = ellipsize(input.subtitle ?? '', 48);
  text(ellipsize(input.title, 32), 540, subtitle ? 178 : 196,
    `400 92px ${DISPLAY_FONT}`, INK, 'center', 890);
  if (subtitle) text(subtitle, 540, 245, `700 28px ${BODY_FONT}`, INK_SOFT, 'center', 870);

  const tiles = input.tiles.slice(0, 40);
  rect(90, 290, 900, 598, RULE, 18);
  rect(90, 283, 900, 598, BLUEPRINT_EDGE, 18);
  rect(96, 289, 888, 586, BLUEPRINT, 14);
  for (let x = 108; x <= 972; x += 36) line([[x, 338], [x, 863]], BLUEPRINT_GRID, 1);
  for (let y = 359; y <= 863; y += 36) line([[108, y], [972, y]], BLUEPRINT_GRID, 1);
  line([[108, 335], [972, 335]], '#6890BA', 2);
  text('ROUTE ORDER', 129, 316, `800 19px ${BODY_FONT}`, CREAM, 'left', 250);
  text(`${tiles.length} ${tiles.length === 1 ? 'TILE' : 'TILES'}`, 951, 316, `800 19px ${BODY_FONT}`, CREAM, 'right', 200);

  const centers = routeCenters(tiles.length);
  if (centers.length > 1) {
    const trail: Point[] = [centers[0]!];
    const arrowheads: Point[][] = [];
    for (let index = 1; index < centers.length; index++) {
      const [fromX, fromY] = centers[index - 1]!;
      const [toX, toY] = centers[index]!;
      const dx = Math.sign(toX - fromX);
      const dy = Math.sign(toY - fromY);
      let x = (toX + fromX) / 2;
      const y = (toY + fromY) / 2;
      if (dy) {
        x += Math.sign(fromX - 540) * 56;
        trail.push([x, fromY], [x, toY]);
      }
      trail.push([toX, toY]);
      arrowheads.push([[x - 4 * dx + 5 * dy, y - 4 * dy - 5 * dx], [x + 4 * dx, y + 4 * dy],
        [x - 4 * dx - 5 * dy, y - 4 * dy + 5 * dx]]);
    }
    line(trail, BLUEPRINT_EDGE, 12);
    line(trail, '#BFD7E9', 8);
    arrowheads.forEach(points => line(points, BLUEPRINT_EDGE, 3));
  }

  for (const [index, tile] of tiles.entries()) {
    const [x, y] = centers[index]!;
    const tone = TILE_TONES[tile.tone];
    rect(x - 36, y - 31, 72, 72, BLUEPRINT_EDGE, 36);
    rect(x - 36, y - 36, 72, 72, PAPER_EDGE, 36);
    rect(x - 31, y - 31, 62, 62, tone.edge, 31);
    rect(x - 26, y - 28, 52, 52, tone.face, 26);
    text(tile.glyph, x, y, `800 36px ${BODY_FONT}`, INK, 'center', 48);
    const label = ellipsize(tile.label, 11);
    if (label) text(label, x, y + 50, `800 19px ${BODY_FONT}`, PAPER_EDGE, 'center', 100);
  }

  rect(90, 908, 900, 222, '#B07A0D', 18);
  rect(90, 900, 900, 222, MUSTARD, 18);
  text('LAYOUT CODE', 540, 936, `800 20px ${BODY_FONT}`, INK, 'center', 350);
  line([[126, 954], [954, 954]], '#A97416', 2);
  const rows = codeLines(input.code);
  const step = Math.min(38, 153 / Math.max(1, rows.length));
  const codeFont = `400 ${Math.max(1, Math.min(36, Math.floor(step * 0.94)))}px ${CODE_FONT}`;
  const firstY = 1032 - (rows.length - 1) * step / 2;
  rows.forEach((row, index) => text(row, 540, firstY + step * index, codeFont, INK, 'center', 828));

  const stats = input.stats.slice(0, 4);
  stats.forEach((stat, index) => {
    const column = 900 / stats.length;
    const x = 90 + (index + 0.5) * column;
    if (index > 0) line([[x - column / 2, 1161], [x - column / 2, 1230]], RULE, 2);
    text(oneLine(stat.label), x, 1176, `800 20px ${BODY_FONT}`, INK_SOFT, 'center', column - 20);
    text(oneLine(stat.value), x, 1214, `800 32px ${BODY_FONT}`, INK, 'center', column - 20);
  });

  if (input.footer?.trim()) text(oneLine(input.footer), 540, 1264, `700 20px ${BODY_FONT}`, INK_SOFT, 'center', 872);
  // Registration marks on the print make the stock look like a prepared company form.
  line([[90, 1273], [117, 1273]], TOMATO, 3);
  line([[963, 1273], [990, 1273]], TOMATO, 3);
  return ops;
}

type ShareContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function paint(context: ShareContext, ops: DrawOp[]): void {
  context.textBaseline = 'middle';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const op of ops) {
    switch (op.op) {
      case 'rect':
        context.fillStyle = op.fill;
        if (op.radius && typeof context.roundRect === 'function') {
          context.beginPath();
          context.roundRect(op.x, op.y, op.w, op.h, op.radius);
          context.fill();
        } else {
          context.fillRect(op.x, op.y, op.w, op.h);
        }
        break;
      case 'text':
        context.fillStyle = op.fill;
        context.font = op.font;
        context.textAlign = op.align;
        context.fillText(op.text, op.x, op.y, op.maxWidth);
        break;
      case 'line': {
        const [first, ...rest] = op.points;
        if (!first) break;
        context.strokeStyle = op.stroke;
        context.lineWidth = op.width;
        context.beginPath();
        context.moveTo(...first);
        rest.forEach(point => context.lineTo(...point));
        context.stroke();
        break;
      }
    }
  }
}

function createCanvas(): HTMLCanvasElement | OffscreenCanvas {
  if (typeof document !== 'undefined') return document.createElement('canvas');
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(SHARE_CARD_SIZE.w, SHARE_CARD_SIZE.h);
  throw new Error('A browser canvas is required to render a share card.');
}

/** Paint the share card into a 1080 × 1350 canvas and encode it as PNG. */
export async function renderShareCard(input: ShareCardInput, canvas?: HTMLCanvasElement | OffscreenCanvas): Promise<Blob> {
  // Use the app's registered fonts without starting any font requests.
  if (typeof document !== 'undefined') await document.fonts?.ready;
  const target = canvas ?? createCanvas();
  target.width = SHARE_CARD_SIZE.w;
  target.height = SHARE_CARD_SIZE.h;
  const offscreen = 'convertToBlob' in target;
  const context = offscreen ? target.getContext('2d') : target.getContext('2d');
  if (!context) throw new Error('Could not get a 2D context for the share card.');
  paint(context, layoutShareCard(input));
  if (offscreen) return target.convertToBlob({ type: 'image/png' });
  return new Promise<Blob>((resolve, reject) => {
    target.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode the share card as PNG.'));
    }, 'image/png');
  });
}
