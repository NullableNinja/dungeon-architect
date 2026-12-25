// Competitor Analysis v2, phase P10 (docs/58 §13.6, Priya's PRIYA-17): the Site Visit share card. A kraft card (CA-1's
// report kit) with a polaroid of the agent in the rival's room, the rival's name and logo, the day reached, the level,
// the elites beaten and the build's icons with the Merger first; 1080 × 1350 PNG, painted on a canvas. It carries the
// company name the player chose and nothing else: no tracking, no link. `layoutVisitCard` is pure (testable without a
// canvas); `renderVisitCard` loads the art and paints it. Sharing is the player's choice (navigator.share, else a download).
export const VISIT_CARD_SIZE = { w: 1080, h: 1350 } as const;

export interface VisitCardInput {
  company: string; agent: string; rival: string; rivalShort: string; chapter: number;
  day: number; level: number; elites: number; ceo: boolean; home: boolean;
  /** Build cards, Merger first, at most six shown. */
  cards: string[];
  /** One line: the best moment ("Burnout hit the Night Courier for 157"). */
  moment?: string;
  /** The Industry Report's week, if this was one (two friends compare the same seed). */
  industry?: number;
}
/** The art the card draws, as URLs (any may be missing: the card still renders, with paper shapes in their place). */
export interface VisitCardArt { frame?: string; room?: string; agent?: string; logo?: string; stamp?: string; cards?: (string | undefined)[];
  /** The agent's art is one pose (a fallback look), not the two-cell strip. */ agentWhole?: boolean }

type Img = 'frame' | 'room' | 'agent' | 'logo' | 'stamp' | `card${number}`;
export type VisitDrawOp =
  | { op: 'rect'; x: number; y: number; w: number; h: number; fill: string; radius?: number }
  | { op: 'text'; x: number; y: number; text: string; font: string; fill: string; align: 'left' | 'center' | 'right'; maxWidth: number }
  /** The source box is a fraction (0–1) of the image's own size, so art processed at any size draws the same. */
  | { op: 'image'; img: Img; sx: number; sy: number; sw: number; sh: number; x: number; y: number; w: number; h: number; rotate?: number };

const BASALT = '#3A2F2C', CREAM = '#F8F1E3', INK = '#23304B', INK_SOFT = '#4E586F', TOMATO = '#D8401C', TEAL = '#23968B', KRAFT = '#C89B6A', MANILA = '#E9CF8F', SKY = '#5FB8E8';
const DISPLAY = 'Anton, Impact, "Arial Narrow", sans-serif', BODY = 'Nunito, system-ui, sans-serif';
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}\u2026` : s);
/** Report kit geometry (CA-1, 1024 × 512): the share-card frame in the left half; its polaroid window is transparent. */
const KIT = { w: 1024, h: 512 } as const;
const FRAME_PX = { sx: 24, sy: 24, sw: 464, sh: 470 } as const;
const FRAME = { sx: FRAME_PX.sx / KIT.w, sy: FRAME_PX.sy / KIT.h, sw: FRAME_PX.sw / KIT.w, sh: FRAME_PX.sh / KIT.h } as const;
const CARD = { x: 72, y: 92, w: 936, h: 948 } as const;
const k = CARD.w / FRAME_PX.sw;
const at = (sx: number, sy: number) => ({ x: Math.round(CARD.x + (sx - FRAME_PX.sx) * k), y: Math.round(CARD.y + (sy - FRAME_PX.sy) * k) });
const WHOLE = { sx: 0, sy: 0, sw: 1, sh: 1 } as const;
const WIN = { a: at(76, 90), b: at(440, 322) };

/** The card as drawing operations (pure). */
export function layoutVisitCard(input: VisitCardInput, art: VisitCardArt = {}): VisitDrawOp[] {
  const ops: VisitDrawOp[] = [];
  const W = VISIT_CARD_SIZE.w;
  ops.push({ op: 'rect', x: 0, y: 0, w: W, h: VISIT_CARD_SIZE.h, fill: BASALT });
  // The polaroid: the rival's room behind the frame's transparent window, the agent standing in it.
  const win = { x: WIN.a.x, y: WIN.a.y, w: WIN.b.x - WIN.a.x, h: WIN.b.y - WIN.a.y };
  if (!art.frame) {
    ops.push({ op: 'rect', ...CARD, fill: KRAFT, radius: 36 });
    ops.push({ op: 'rect', x: CARD.x + 40, y: WIN.b.y + 40, w: CARD.w - 80, h: CARD.y + CARD.h - WIN.b.y - 80, fill: CREAM, radius: 24 });
  }
  if (art.room) ops.push({ op: 'image', img: 'room', ...WHOLE, ...win });
  else ops.push({ op: 'rect', ...win, fill: '#6b5a54' });
  if (art.agent) ops.push({ op: 'image', img: 'agent', sx: 0, sy: 0, sw: art.agentWhole ? 1 : 0.5, sh: 1, x: win.x + 40, y: win.y + win.h - 400, w: 400, h: 400 }); // the strip's idle cell
  // The kraft frame on top (or a paper stand-in with a window).
  if (art.frame) ops.push({ op: 'image', img: 'frame', ...FRAME, ...CARD });
  // The stamp on top of the frame, slapped across the polaroid's lower corner.
  if (art.stamp) ops.push({ op: 'image', img: 'stamp', ...WHOLE, x: win.x + win.w - 340, y: win.y + win.h - 170, w: 320, h: 160, rotate: -0.18 });
  if (art.logo) ops.push({ op: 'image', img: 'logo', ...WHOLE, x: win.x + win.w - 190, y: win.y + 24, w: 160, h: 160 });

  // The caption panel: the rival, the result, the numbers.
  const px = CARD.x + 84, pw = CARD.w - 168, py = WIN.b.y + 64;
  ops.push({ op: 'text', x: px, y: py, text: clip(input.rival.toUpperCase(), 30), font: `400 56px ${DISPLAY}`, fill: INK, align: 'left', maxWidth: pw });
  const result = input.home ? `Sent home on day ${input.day}` : input.ceo ? `Beat the CEO, reached day ${input.day}` : `Reached day ${input.day}`;
  ops.push({ op: 'text', x: px, y: py + 56, text: `${clip(input.agent, 28)} \u00b7 ${result}`, font: `800 32px ${BODY}`, fill: INK_SOFT, align: 'left', maxWidth: pw });
  const stats: [string, string][] = [['DAY', String(input.day)], ['LEVEL', String(input.level)], ['ELITES', String(input.elites)], ['CHAPTER', String(input.chapter)]];
  stats.forEach(([label, value], i) => {
    const x = px + i * (pw / 4);
    ops.push({ op: 'text', x, y: py + 124, text: value, font: `400 60px ${DISPLAY}`, fill: i === 0 ? TOMATO : INK, align: 'left', maxWidth: pw / 4 - 10 });
    ops.push({ op: 'text', x, y: py + 170, text: label, font: `900 24px ${BODY}`, fill: INK_SOFT, align: 'left', maxWidth: pw / 4 - 10 });
  });
  // The build, Merger first (docs/58 §13.6).
  const shown = input.cards.slice(0, 6);
  const by = CARD.y + CARD.h + 40;
  ops.push({ op: 'text', x: 90, y: by + 50, text: 'THE BUILD', font: `400 34px ${DISPLAY}`, fill: MANILA, align: 'left', maxWidth: 220 });
  shown.forEach((_, i) => {
    const x = 300 + i * 118;
    ops.push({ op: 'rect', x, y: by, w: 100, h: 100, fill: i === 0 && input.cards.length ? TEAL : CREAM, radius: 18 });
    if (art.cards?.[i]) ops.push({ op: 'image', img: `card${i}`, ...WHOLE, x: x + 10, y: by + 10, w: 80, h: 80 });
  });
  const foot = input.industry !== undefined ? `Industry Report, week ${input.industry}: the same seed for everyone` : input.moment ? `Best moment: ${input.moment}` : 'Competitor Analysis';
  ops.push({ op: 'text', x: W / 2, y: by + 150, text: clip(foot, 70), font: `800 30px ${BODY}`, fill: CREAM, align: 'center', maxWidth: W - 120 });
  ops.push({ op: 'text', x: W / 2, y: VISIT_CARD_SIZE.h - 40, text: clip(`${input.company ? `${input.company} \u00b7 ` : ""}Dungeon Architect \u00b7 Competitor Analysis`, 60), font: `800 28px ${BODY}`, fill: SKY, align: 'center', maxWidth: W - 120 });
  return ops;
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
function load(url: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    if (typeof Image === 'undefined') { resolve(null); return; }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
function paint(ctx: Ctx, ops: VisitDrawOp[], imgs: Partial<Record<Img, HTMLImageElement | null>>) {
  ctx.textBaseline = 'middle';
  for (const o of ops) {
    if (o.op === 'rect') {
      ctx.fillStyle = o.fill;
      if (o.radius && typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, o.radius); ctx.fill(); } else ctx.fillRect(o.x, o.y, o.w, o.h);
    } else if (o.op === 'text') {
      ctx.fillStyle = o.fill; ctx.font = o.font; ctx.textAlign = o.align; ctx.fillText(o.text, o.x, o.y, o.maxWidth);
    } else {
      const img = imgs[o.img];
      if (!img) continue;
      const W = img.naturalWidth || 1, H = img.naturalHeight || 1;
      const [sx, sy, sw, sh] = [o.sx * W, o.sy * H, o.sw * W, o.sh * H];
      if (o.rotate) { ctx.save(); ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.rotate(o.rotate); ctx.drawImage(img, sx, sy, sw, sh, -o.w / 2, -o.h / 2, o.w, o.h); ctx.restore(); }
      else ctx.drawImage(img, sx, sy, sw, sh, o.x, o.y, o.w, o.h);
    }
  }
}
/** Paint the card on a canvas and encode it as a PNG (null where the browser has no canvas). */
export async function renderVisitCard(input: VisitCardInput, art: VisitCardArt, canvas?: HTMLCanvasElement): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  await document.fonts?.ready;
  const entries: [Img, string | undefined][] = [['frame', art.frame], ['room', art.room], ['agent', art.agent], ['logo', art.logo], ['stamp', art.stamp], ...(art.cards ?? []).map((u, i): [Img, string | undefined] => [`card${i}`, u])];
  const imgs: Partial<Record<Img, HTMLImageElement | null>> = {};
  await Promise.all(entries.map(async ([key, url]) => { if (url) imgs[key] = await load(url); }));
  const target = canvas ?? document.createElement('canvas');
  target.width = VISIT_CARD_SIZE.w; target.height = VISIT_CARD_SIZE.h;
  let ctx: Ctx | null = null;
  try { ctx = target.getContext('2d'); } catch { ctx = null; }
  if (!ctx) return null;
  paint(ctx, layoutVisitCard(input, art), imgs); // an image that failed to load is skipped, the paper shape under it stays
  return new Promise(resolve => target.toBlob(b => resolve(b), 'image/png'));
}
/** Share the PNG (navigator.share with a file), else download it. Returns how it went. */
export async function shareVisitCard(file: File): Promise<'shared' | 'downloaded' | 'failed'> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    if (nav.canShare?.({ files: [file] }) && nav.share) { await nav.share({ files: [file] }); return 'shared'; }
  } catch { return 'failed'; }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
