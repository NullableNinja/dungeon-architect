/**
 * Dungeon floor plan (Tommy, 2026-12-22): a top-down room whose route is a graph, not a ring of squares. The outer
 * corridor loops clockwise from START (bottom-left) and two shortcut corridors cut across the room; at a fork the
 * dungeon (the player) chooses which way to herd the party. Positions are in a portrait canvas 1 wide × `aspect`
 * tall. Everything is derived from the shape, the tile count and `chordLength`, so nothing about layout needs saving
 * except the shape id.
 *
 * v0.12 board redesign (docs/53 §4, Tommy's decisions §7.1): a library of SHAPES. The ring is one of them; the others
 * are generated here too. Every generator keeps the route ordered (slot i walks to slot i + 1 along the main road, with
 * branch slots after the road), so slot 1 and 2 stay the two slots after START and "slots in a row" still means a row.
 * Loop-family shapes keep the alarm-timed boss gates; run-family shapes end at the Heart's door (raid.ts).
 */
export const BOARD_ASPECT = 1.7;
export const CHORD_LENGTH = 3;
const PAD = 0.11;

/** v0.12: the board shapes (docs/53 §4.1). 'ring' is the original rectangle (Dungeon 1 keeps it). */
export const SHAPE_IDS = ['ring', 'loop', 'run', 'braids', 'switchbacks', 'lanes', 'twin', 'spokes'] as const;
export type ShapeId = typeof SHAPE_IDS[number];
/** Loop family renders as the tilted diorama (alarm-timed final boss); run family as the following-camera road (the Heart at the end). */
export type ShapeFamily = 'loop' | 'run';
export const SHAPE_FAMILY: Record<ShapeId, ShapeFamily> = { ring: 'loop', loop: 'loop', twin: 'loop', spokes: 'loop', run: 'run', braids: 'run', switchbacks: 'run', lanes: 'run' };
export const isShapeId = (v: unknown): v is ShapeId => typeof v === 'string' && (SHAPE_IDS as readonly string[]).includes(v);
export const shapeFamily = (shape: ShapeId | undefined): ShapeFamily => SHAPE_FAMILY[shape ?? 'ring'] ?? 'loop';
/** Shapes with the same route graph (the loop is the ring's links drawn as an organic loop): a layout code fits both. */
export const topologyOf = (shape: ShapeId | undefined): ShapeId => (shape === 'loop' || shape === undefined ? 'ring' : shape);
export const SHAPE_TEXT: Record<ShapeId, { name: string; blurb: string }> = {
  ring: { name: 'The original ring', blurb: 'The first office floor: a ring with two shortcuts. Bosses come when the alarm rings.' },
  loop: { name: 'Loop round a landmark', blurb: 'A winding loop round the centrepiece with two bridges across. Bosses come when the alarm rings.' },
  run: { name: 'Long run', blurb: 'One road from the lobby to the Heart, with a short cut and a long way round. The lift back down is the lap; the Heart waits at the end of the road.' },
  braids: { name: 'Long run with braids', blurb: 'A long road braided by three side passages. The Heart waits at the end of the road.' },
  switchbacks: { name: 'Switchbacks', blurb: 'The road zig-zags up the floor and ladders cut across the turns. The Heart waits at the end of the road.' },
  lanes: { name: 'Lanes', blurb: 'Parallel lanes with crossover switches every few slots. The Heart waits at the end of the road.' },
  twin: { name: 'Twin loops', blurb: 'Two loops meet at a hub: keep the party circling the far loop (no ticket gold, no lap power for them) or let it through. Bosses come when the alarm rings.' },
  spokes: { name: 'Spokes', blurb: 'A hub with looping spokes. Event boards only.' },
};

/** A side corridor: leaves the road at `fork`, rejoins it at `join`, through `nodes`. `label` is its fork button. */
export interface Branch { fork: number; join: number; nodes: number[]; label: string }
export interface BoardLayout {
  pos: { x: number; y: number }[]; links: number[][];
  /** Slots on the main road (or the ring), 0 … ring − 1; branch slots follow. */
  ring: number;
  /** The ring's two shortcut corridors (ring and loop shapes only; [] elsewhere). Kept for the original board's drawing. */
  chords: { fork: number; join: number; nodes: number[]; y: number }[];
  /** v0.12 */
  shape: ShapeId; aspect: number; branches: Branch[];
  /** Run family: the last slot of the road, at the Heart's door (it links back to START: the lift). null on loops. */
  end: number | null;
  /** Twin loops and spokes: the hub slot. */
  hub?: number;
  /** The fork button label of each corridor out of a fork, keyed `${fork}>${next}`. */
  labels: Record<string, string>;
  /** Where the landmark (loops) or the Heart's door (runs) stands, for the renderer. */
  landmark: { x: number; y: number };
}

/** Point at distance `t` along the clockwise rectangle perimeter, starting at the bottom-left corner going up. */
function perimeter(t: number): { x: number; y: number } {
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h);
  let d = ((t % total) + total) % total;
  if (d < h) return { x: PAD, y: BOARD_ASPECT - PAD - d };
  d -= h; if (d < w) return { x: PAD + d, y: PAD };
  d -= w; if (d < h) return { x: 1 - PAD, y: PAD + d };
  d -= h; return { x: 1 - PAD - d, y: BOARD_ASPECT - PAD };
}

/** The original ring (today's boards, unchanged): a rectangle perimeter plus two shortcut chords. */
function ringLayout(count: number, chordLength: number): BoardLayout {
  const chordsWanted = chordLength > 0 && count >= 12 + 2 * chordLength ? 2 : 0;
  const ring = count - chordsWanted * chordLength;
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h);
  const pos = Array.from({ length: ring }, (_, i) => perimeter((i / ring) * total));
  const links: number[][] = Array.from({ length: ring }, (_, i) => [(i + 1) % ring]);
  const chords: BoardLayout['chords'] = [];
  // Two shortcut corridors across the room, lower first (the party climbs the left wall and meets it first).
  for (const [c, frac] of [[0, 0.68], [1, 0.34]] as const) {
    if (c >= chordsWanted) break;
    const y = PAD + frac * h;
    const nearest = (side: 'left' | 'right') => pos
      .map((p, i) => ({ i, p }))
      .filter(({ i, p }) => i !== 0 && (side === 'left' ? p.x < PAD + 0.01 : p.x > 1 - PAD - 0.01))
      .sort((a, b) => Math.abs(a.p.y - y) - Math.abs(b.p.y - y))[0]!.i;
    const fork = nearest('left'), join = nearest('right');
    const fy = pos[fork]!.y, jy = pos[join]!.y;
    const nodes: number[] = [];
    for (let k = 0; k < chordLength; k++) {
      const f = (k + 1) / (chordLength + 1);
      nodes.push(pos.length);
      pos.push({ x: PAD + f * w, y: fy + (jy - fy) * f + Math.sin(f * Math.PI) * (c === 0 ? 0.07 : -0.07) });
      links.push([]);
    }
    links[fork] = [...links[fork]!, nodes[0]!];
    nodes.forEach((n, k) => { links[n] = [k + 1 < nodes.length ? nodes[k + 1]! : join]; });
    chords.push({ fork, join, nodes, y: (fy + jy) / 2 });
  }
  const labels: Record<string, string> = {};
  for (const ch of chords) { labels[`${ch.fork}>${ch.nodes[0]}`] = 'Shortcut'; labels[`${ch.fork}>${(ch.fork + 1) % ring}`] = 'Outer corridor'; }
  return { pos, links, ring, chords, shape: 'ring', aspect: BOARD_ASPECT, branches: chords.map(ch => ({ fork: ch.fork, join: ch.join, nodes: ch.nodes, label: 'Shortcut' })), end: null, labels, landmark: { x: 0.5, y: BOARD_ASPECT / 2 } };
}

type Pt = [number, number];
/** `n` points evenly spaced along a polyline (closed: back to the first point). */
function resample(pts: Pt[], n: number, closed: boolean): Pt[] {
  const m = closed ? pts.length : pts.length - 1;
  const seg = Array.from({ length: m }, (_, i) => { const p = pts[i]!, q = pts[(i + 1) % pts.length]!; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const total = seg.reduce((a, b) => a + b, 0);
  const out: Pt[] = [];
  for (let k = 0; k < n; k++) {
    let d = closed ? (k / n) * total : n === 1 ? 0 : (k / (n - 1)) * total, i = 0;
    while (i < m - 1 && d > seg[i]!) { d -= seg[i]!; i++; }
    const p = pts[i]!, q = pts[(i + 1) % pts.length]!, t = seg[i]! ? Math.min(1, d / seg[i]!) : 0;
    out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  }
  return out;
}
const P = (x: number, y: number) => ({ x: Math.round(x * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4 });
/** Points of a side corridor from a to b, bowed `bow` to its side. */
const bowed = (a: { x: number; y: number }, b: { x: number; y: number }, m: number, bow: number, clampX = true) => Array.from({ length: m }, (_, q) => {
  const t = (q + 1) / (m + 1);
  const x = a.x + (b.x - a.x) * t + bow * Math.sqrt(Math.sin(Math.PI * t)), y = a.y + (b.y - a.y) * t; // a full bow: the first slot is clear of the road
  return P(clampX ? Math.max(0.06, Math.min(0.94, x)) : x, y);
});

/** Loop round a landmark: the ring's links exactly (synergies, the fire code and layout codes carry over), drawn as an organic loop. */
const LOOP_ASPECT = 1.6;
const LOOP_TEMPLATE: Pt[] = [
  [0.15, 1.42], [0.10, 1.20], [0.16, 0.99], [0.10, 0.79], [0.14, 0.57], [0.10, 0.36], [0.18, 0.16],
  [0.36, 0.10], [0.50, 0.17], [0.66, 0.09], [0.84, 0.15],
  [0.90, 0.36], [0.85, 0.58], [0.91, 0.80], [0.86, 1.01], [0.91, 1.22], [0.84, 1.43],
  [0.66, 1.50], [0.49, 1.44], [0.31, 1.51],
];
function loopLayout(count: number, chordLength: number): BoardLayout {
  const base = ringLayout(count, chordLength);
  const ringPts = resample(LOOP_TEMPLATE, base.ring, true).map(([x, y]) => P(x, y));
  const pos = [...ringPts];
  // The bridges keep the ring's fork and join slots; they cross the loop with a slight bow.
  base.chords.forEach((ch, c) => bowed(ringPts[ch.fork]!, ringPts[ch.join]!, ch.nodes.length, 0, false).forEach((p, k) => { pos[ch.nodes[k]!] = P(p.x, p.y + Math.sin(((k + 1) / (ch.nodes.length + 1)) * Math.PI) * (c === 0 ? 0.06 : -0.06)); }));
  const chords = base.chords.map(ch => ({ ...ch, y: (pos[ch.fork]!.y + pos[ch.join]!.y) / 2 }));
  const labels: Record<string, string> = {};
  for (const ch of chords) { labels[`${ch.fork}>${ch.nodes[0]}`] = 'Bridge'; labels[`${ch.fork}>${(ch.fork + 1) % base.ring}`] = 'Round the loop'; }
  return { ...base, pos, chords, shape: 'loop', aspect: LOOP_ASPECT, branches: chords.map(ch => ({ fork: ch.fork, join: ch.join, nodes: ch.nodes, label: 'Bridge' })), labels, landmark: { x: 0.5, y: LOOP_ASPECT / 2 } };
}

/** A road of `spine` slots (0 … spine − 1, the last one at the Heart's door linking back to START: the lift) plus side corridors. */
function roadLayout(shape: ShapeId, spinePos: { x: number; y: number }[], aspect: number, branches: { fork: number; join: number; pts: { x: number; y: number }[]; label: string; main: string }[]): BoardLayout {
  const spine = spinePos.length;
  const pos = [...spinePos];
  const links: number[][] = Array.from({ length: spine }, (_, i) => [(i + 1) % spine]);
  const labels: Record<string, string> = {};
  const out: Branch[] = [];
  for (const b of branches) {
    const nodes = b.pts.map(p => { pos.push(p); links.push([]); return pos.length - 1; });
    links[b.fork] = [...links[b.fork]!, nodes[0]!];
    nodes.forEach((n, k) => { links[n] = [k + 1 < nodes.length ? nodes[k + 1]! : b.join]; });
    labels[`${b.fork}>${b.fork + 1}`] = b.main; labels[`${b.fork}>${nodes[0]}`] = b.label;
    out.push({ fork: b.fork, join: b.join, nodes, label: b.label });
  }
  const end = spine - 1;
  return { pos, links, ring: spine, chords: [], shape, aspect, branches: out, end, labels, landmark: { x: spinePos[end]!.x, y: Math.max(0.05, spinePos[end]!.y - 0.16) } };
}
const STEP = 0.17; // road spacing in board widths (61 px on a 360 px flat board; about 48 px under the road camera's tilt)
const sideLabel = (m: number, skipped: number) => (m < skipped ? 'Shortcut' : m > skipped ? 'Long way round' : 'Side passage');
/**
 * Side corridors scale with the board: [share of the slots on the branch, road slots it skips minus its own]. Sized so
 * a lap with coin-flip forks is about as long as the ring's (≈ 0.58 × slots; the v0.12 simulator pass, docs/53 §7.1):
 * a long road with no braids would lap a third slower, and the heroes' lap power and the ticket booth with it.
 */
const BRANCH_SPECS: Record<'run' | 'braids', [number, number][]> = { run: [[0.23, -2], [0.17, 3]], braids: [[0.13, 0], [0.17, -2], [0.1, 3]] };
/** Long run (+ braids): a winding road climbing from the lobby (bottom) to the Heart (top), braided by side corridors. */
function runLayout(count: number, shape: 'run' | 'braids'): BoardLayout {
  const specs = BRANCH_SPECS[shape].map(([share, delta]) => { const m = Math.max(1, Math.round(share * count)); return [m, Math.max(1, m + delta)] as [number, number]; });
  const extra = specs.reduce((t, [m]) => t + m, 0);
  const spine = count - extra;
  const top = 0.42, aspect = top + (spine - 1) * STEP + 0.16;
  const spinePos = Array.from({ length: spine }, (_, i) => P(0.5 + 0.15 * Math.sin(i * 0.55), aspect - 0.16 - i * STEP));
  const parts = specs.length, lo = 3, hi = spine - 3;
  let last = lo - 1;
  const branches = specs.map(([m, skip], k) => {
    let fork = Math.max(last + 1, Math.min(hi - skip - 1, lo + Math.floor(((hi - lo) * k) / parts)));
    if (fork + skip + 1 > hi) fork = Math.max(lo, hi - skip - 1);
    last = fork;
    const join = Math.min(hi, fork + skip + 1);
    const side = k % 2 === 0 ? 1 : -1;
    const a = spinePos[fork]!, b = spinePos[join]!;
    const pts = bowed(a, b, m, side * 0.34);
    return { fork, join, pts, label: sideLabel(m, join - fork - 1), main: 'Main corridor' };
  });
  return roadLayout(shape, spinePos, aspect, branches);
}
/**
 * Switchbacks + ladders: the road zig-zags up in rows of five; one-rung ladders run straight up from the first slot of
 * a row to the last slot of the row above (they skip eight road slots for two steps). About one ladder per 11 slots.
 */
function switchbackLayout(count: number): BoardLayout {
  const R = 5, want = Math.max(1, Math.round((0.42 * count) / 4.5));
  for (let ladders = want; ladders >= 0; ladders--) {
    const spine = count - ladders;
    const rows = Math.ceil(spine / R);
    // Row 0 would fork at slot 0; a ladder needs the row above it to be whole and to end before the Heart's door.
    const rowsOk = Array.from({ length: rows }, (_, r) => r).filter(r => r >= 1 && (r + 1) * R + (R - 1) <= spine - 2);
    if (rowsOk.length < ladders) continue;
    const pick = Array.from({ length: ladders }, (_, k) => rowsOk[Math.round((k * (rowsOk.length - 1)) / Math.max(1, ladders - 1))]!);
    if (new Set(pick).size < ladders) continue;
    const gap = 0.34, aspect = 0.42 + (rows - 1) * gap + 0.16;
    const col = (i: number) => { const r = Math.floor(i / R), c = i % R; return r % 2 === 0 ? c : R - 1 - c; };
    const spinePos = Array.from({ length: spine }, (_, i) => P(0.12 + col(i) * (0.76 / (R - 1)), aspect - 0.16 - Math.floor(i / R) * gap));
    const branches = pick.map(r => {
      const fork = r * R, join = (r + 1) * R + (R - 1);
      const a = spinePos[fork]!, b = spinePos[join]!;
      return { fork, join, pts: [P(a.x, (a.y + b.y) / 2)], label: 'Ladder', main: 'Switchback' };
    });
    return roadLayout('switchbacks', spinePos, aspect, branches);
  }
  return runLayout(count, 'run');
}
/**
 * Lanes: START, two lobby slots, then two parallel lanes with crossover switches every four slots,
 * merging before the Heart's door. Road order: lobby, the first lane, the merge and the tail; the other lanes follow.
 */
function lanesLayout(count: number): BoardLayout {
  // Two lanes (a third lane laps too fast for the ring's pacing: the v0.12 simulator pass).
  const lanes: number = 2;
  const L = Math.floor((count - 5) / lanes), tail = count - 3 - lanes * L; // tail ≥ 2: the merge slot … the Heart's door
  const xs = lanes === 2 ? [0.3, 0.7] : [0.17, 0.5, 0.83];
  const order = lanes === 2 ? [0, 1] : [1, 0, 2];
  const aspect = 0.3 + (2 + L + tail) * STEP + 0.14;
  const yOf = (step: number) => aspect - 0.14 - step * STEP; // step 0 = START at the bottom
  const pos: { x: number; y: number }[] = [P(0.5, yOf(0)), P(0.5, yOf(1)), P(0.5, yOf(2))];
  const laneNodes: number[][] = Array.from({ length: lanes }, () => []);
  const place = (lane: number) => { for (let k = 0; k < L; k++) { laneNodes[lane]!.push(pos.length); pos.push(P(xs[lane]!, yOf(3 + k))); } };
  place(order[0]!);
  const merge = pos.length;
  for (let k = 0; k < tail; k++) pos.push(P(0.5, yOf(3 + L + k)));
  const end = pos.length - 1;
  for (const lane of order.slice(1)) place(lane);
  const links: number[][] = pos.map((_, i) => (i === end ? [0] : i < 2 ? [i + 1] : i >= merge && i < end ? [i + 1] : []));
  links[2] = order.map(l => laneNodes[l]![0]!);
  const labels: Record<string, string> = {};
  const laneName = (l: number) => (lanes === 2 ? ['Left lane', 'Right lane'][l]! : ['Left lane', 'Middle lane', 'Right lane'][l]!);
  order.forEach(l => { labels[`2>${laneNodes[l]![0]}`] = laneName(l); });
  for (let l = 0; l < lanes; l++) laneNodes[l]!.forEach((n, k) => { links[n] = [k + 1 < L ? laneNodes[l]![k + 1]! : merge]; });
  // Crossovers every four slots (never in the last two of a lane): to the next slot of each neighbouring lane.
  const branches: Branch[] = [];
  for (let k = 1; k + 2 < L; k += 4) for (let l = 0; l < lanes; l++) {
    const here = laneNodes[l]![k]!;
    labels[`${here}>${laneNodes[l]![k + 1]}`] = 'Stay in lane';
    for (const o of [l - 1, l + 1]) if (o >= 0 && o < lanes) { const to = laneNodes[o]![k + 1]!; links[here] = [...links[here]!, to]; labels[`${here}>${to}`] = `Cross to the ${laneName(o).toLowerCase()}`; branches.push({ fork: here, join: to, nodes: [], label: 'Crossover' }); }
  }
  const laneBranches: Branch[] = order.slice(1).map(l => ({ fork: 2, join: merge, nodes: laneNodes[l]!, label: laneName(l) }));
  return { pos, links, ring: merge + tail, chords: [], shape: 'lanes', aspect, branches: [...laneBranches, ...branches], end, labels, landmark: { x: 0.5, y: Math.max(0.05, pos[end]!.y - 0.16) } };
}
/**
 * Twin loops (a figure eight): the lobby loop (with START at its foot) and the far loop meet at the hub. Road order:
 * the lobby loop's left side up to the hub, the far loop round and back to the hub, then the lobby loop's right side
 * down to START; a three-slot bridge across the lobby loop follows. At the hub the dungeon picks: the far loop (no lap)
 * or home through the lobby (a lap). The bridge skips the hub, so a lap with coin-flip forks stays near the ring's.
 */
function twinLayout(count: number): BoardLayout {
  const far = Math.max(5, Math.round(count * 0.25)), bridge = 3;
  const lobby = count - far - bridge; // slots on the lobby loop, the hub included
  // The loops grow with the board, so neighbouring slots stay a tap target apart (an ellipse taller than it is wide).
  const r = Math.max(0.36, Math.min(0.44, lobby * 0.017)), ry = r * Math.max(1, lobby * 0.052);
  const aspect = 0.12 + 2 * ry + 2 * r * 1.1 + 0.1;
  const lo = { x: 0.5, y: aspect - 0.12 - ry }, hi = { x: 0.5, y: lo.y - ry - r * 1.1 };
  const hub = Math.floor(lobby / 2);
  const onCircle = (c: { x: number; y: number }, a: number, rr = r, rv = rr) => P(c.x + rr * Math.cos(a), c.y + rv * Math.sin(a));
  const pos: { x: number; y: number }[] = [];
  // Lobby loop: START at the bottom (angle 90°), up the left side to the hub at the top (270°).
  for (let i = 0; i <= hub; i++) pos.push(onCircle(lo, Math.PI / 2 + (i / hub) * Math.PI, r, ry));
  // Far loop: from the hub (its bottom, 90°) round the right side, the top and back down the left.
  for (let k = 1; k <= far; k++) pos.push(onCircle(hi, Math.PI / 2 - (k / (far + 1)) * 2 * Math.PI, r * 1.1));
  const back = lobby - 1 - hub; // the lobby loop's right side, from just past the hub down to just before START
  const right: number[] = [];
  for (let k = 1; k <= back; k++) { right.push(pos.length); pos.push(onCircle(lo, -Math.PI / 2 + (k / (back + 1)) * Math.PI, r, ry)); }
  const lobbyEnd = pos.length; // the bridge's slots follow
  const links: number[][] = pos.map((_, i) => [(i + 1) % lobbyEnd]);
  const farLast = hub + far;
  links[farLast] = [hub];
  links[hub] = [hub + 1, farLast + 1 < lobbyEnd ? farLast + 1 : 0];
  // The bridge: from slot 3 on the left (never slot 1 or 2: the lobby rule) to the right-side slot at the same height.
  const a = 3, pa = pos[a]!;
  const b = right.reduce((best, i) => (Math.abs(pos[i]!.y - pa.y) < Math.abs(pos[best]!.y - pa.y) ? i : best), right[right.length - 1]!);
  const ids = bowed(pa, pos[b]!, bridge, 0, false).map((p, q) => { pos.push(P(p.x, p.y - Math.sin(((q + 1) / (bridge + 1)) * Math.PI) * 0.05)); links.push([]); return pos.length - 1; });
  links[a] = [a + 1, ids[0]!];
  ids.forEach((n, q) => { links[n] = [q + 1 < ids.length ? ids[q + 1]! : b]; });
  const farNodes = Array.from({ length: far }, (_, k) => hub + 1 + k);
  const labels = { [`${hub}>${hub + 1}`]: 'Far loop', [`${hub}>${links[hub]![1]}`]: 'Back to the lobby', [`${a}>${a + 1}`]: 'Up to the hub', [`${a}>${ids[0]}`]: 'Bridge' };
  return { pos, links, ring: lobbyEnd, chords: [], shape: 'twin', aspect, branches: [{ fork: hub, join: hub, nodes: farNodes, label: 'Far loop' }, { fork: a, join: b, nodes: ids, label: 'Bridge' }], end: null, hub, labels, landmark: hi };
}
/** Spokes: a lobby loop with a hub; two looping spokes leave the hub and come back to it (no dead ends). */
function spokesLayout(count: number): BoardLayout {
  const petal = Math.max(4, Math.floor(count * 0.25));
  const lobby = count - 2 * petal;
  const aspect = 1.6, c = { x: 0.5, y: 0.95 }, r = 0.4;
  const hubAt = Math.floor(lobby / 2);
  const pos: { x: number; y: number }[] = [];
  const circ = (a: number, rr = r, cc = c) => P(cc.x + rr * Math.cos(a), cc.y + rr * Math.sin(a));
  for (let i = 0; i < lobby; i++) pos.push(circ(Math.PI / 2 + (i / lobby) * 2 * Math.PI));
  const hub = hubAt, h = pos[hub]!;
  const petals: number[][] = [];
  for (const dir of [-1, 1]) {
    const pc = { x: h.x + dir * 0.2, y: h.y - 0.22 }, ids: number[] = [];
    for (let k = 0; k < petal; k++) { ids.push(pos.length); pos.push(circ(Math.PI / 2 + dir * ((k + 1) / (petal + 1)) * 2 * Math.PI, 0.17, pc)); }
    petals.push(ids);
  }
  const links: number[][] = pos.map((_, i) => (i < lobby ? [(i + 1) % lobby] : []));
  const labels: Record<string, string> = { [`${hub}>${(hub + 1) % lobby}`]: 'Back to the lobby' };
  const branches: Branch[] = petals.map((ids, k) => {
    links[hub] = [...links[hub]!, ids[0]!];
    ids.forEach((n, q) => { links[n] = [q + 1 < ids.length ? ids[q + 1]! : hub]; });
    const label = k === 0 ? 'West spoke' : 'East spoke';
    labels[`${hub}>${ids[0]}`] = label;
    return { fork: hub, join: hub, nodes: ids, label };
  });
  return { pos, links, ring: lobby, chords: [], shape: 'spokes', aspect, branches, end: null, hub, labels, landmark: { x: 0.5, y: c.y } };
}
/** The smallest board each shape can be drawn on (smaller boards fall back to the ring). */
export const SHAPE_MIN: Record<ShapeId, number> = { ring: 2, loop: 12, run: 16, braids: 20, switchbacks: 16, lanes: 16, twin: 14, spokes: 16 };

/** The floor plan of a shape. Positions are in a canvas 1 wide × `aspect` tall. */
export function boardLayout(count: number, chordLength = 0, shape: ShapeId = 'ring'): BoardLayout {
  if (shape !== 'ring' && count < SHAPE_MIN[shape]) shape = 'ring';
  switch (shape) {
    case 'loop': return loopLayout(count, chordLength);
    case 'run': case 'braids': return runLayout(count, shape);
    case 'switchbacks': return switchbackLayout(count);
    case 'lanes': return lanesLayout(count);
    case 'twin': return twinLayout(count);
    case 'spokes': return spokesLayout(count);
    default: return ringLayout(count, chordLength);
  }
}

/**
 * v0.12 renderer helper: where the three boss rooms stand on a shape, in board units. Loops: inside the loop (the
 * Heart at the top, the others below it). Runs: the Heart past the end of the road, the others beside the road a third
 * and two thirds of the way up. Each spot is the grid point in its band farthest from every slot and corridor.
 */
export type RoomSpots = Record<'mini' | 'mid' | 'final', { x: number; y: number }>;
const spotCache = new WeakMap<BoardLayout, RoomSpots>();
export function roomSpots(layout: BoardLayout): RoomSpots {
  const hit = spotCache.get(layout); if (hit) return hit;
  const segs: [{ x: number; y: number }, { x: number; y: number }][] = [];
  layout.links.forEach((next, i) => next.forEach(j => { if (!(layout.end === i && j === 0)) segs.push([layout.pos[i]!, layout.pos[j]!]); }));
  const segDist = (p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  // perf (20261225-claude-perf-001): the smallest distance, without building arrays per grid point, and it stops as soon as
  // the point can no longer beat `floor` (the caller only takes a strictly better score), so the spots are unchanged.
  const clearance = (p: { x: number; y: number }, taken: { x: number; y: number }[], floor = -Infinity) => {
    let m = Infinity;
    for (const [a, b] of segs) { const d = segDist(p, a, b); if (d < m) { m = d; if (m <= floor) return m; } }
    for (const q of taken) { const d = Math.hypot(p.x - q.x, p.y - q.y) * 0.6; if (d < m) { m = d; if (m <= floor) return m; } }
    return m;
  };
  const H = layout.aspect, run = layout.end !== null;
  const ys = layout.pos.map(p => p.y), top = Math.min(...ys), bottom = Math.max(...ys);
  const bands: Record<'mini' | 'mid' | 'final', [number, number]> = run
    ? { final: [Math.max(0.04, top - 0.3), top + 0.05], mid: [top + (bottom - top) * 0.25, top + (bottom - top) * 0.45], mini: [top + (bottom - top) * 0.6, top + (bottom - top) * 0.8] }
    : { final: [top + 0.12, top + (bottom - top) * 0.42], mid: [top + (bottom - top) * 0.4, top + (bottom - top) * 0.62], mini: [top + (bottom - top) * 0.58, bottom - 0.14] };
  const taken: { x: number; y: number }[] = [];
  const out = {} as RoomSpots;
  for (const gate of ['final', 'mid', 'mini'] as const) {
    const [y0, y1] = bands[gate];
    let best = { x: 0.5, y: (y0 + y1) / 2 }, score = -1;
    for (let y = y0; y <= y1 + 1e-9; y += 0.025) for (let x = 0.14; x <= 0.86 + 1e-9; x += 0.02) {
      const p = { x, y: Math.max(0.04, Math.min(H - 0.04, y)) };
      const pull = Math.abs(x - 0.5) * 0.02; // a slight pull to the middle
      const sc = clearance(p, taken, score + pull) - pull;
      if (sc > score) { score = sc; best = p; }
    }
    out[gate] = { x: Math.round(best.x * 1e3) / 1e3, y: Math.round(best.y * 1e3) / 1e3 };
    taken.push(best);
  }
  spotCache.set(layout, out);
  return out;
}

/** The fork button label for going from `at` to `option` ('Outer corridor' / 'Shortcut' on the original ring). */
export function branchLabel(layout: BoardLayout, option: number, at?: number): string {
  if (at !== undefined) { const hit = layout.labels[`${at}>${option}`]; if (hit) return hit; }
  const key = Object.keys(layout.labels).find(k => k.endsWith(`>${option}`));
  return key ? layout.labels[key]! : layout.shape === 'ring' ? 'Outer corridor' : 'Main corridor';
}
/** Is `option` the side corridor (not the main road) out of its fork? */
export const isBranchStart = (layout: BoardLayout, option: number) => layout.branches.some(b => b.nodes[0] === option) || (layout.shape === 'lanes' && layout.branches.some(b => b.label === 'Crossover' && b.join === option));

/**
 * v0.12 layout invariants (docs/53 §4.3), checked for every shape × tile count: exactly `count` slots, every slot walks
 * on (out-degree ≥ 1, at most 3 ways at a fork, no self-loops or duplicates), every slot can be reached from START and
 * can get back to it (so every room is reachable and the alarm and the lap keep working), branches are well-formed,
 * and on a run the road ends at the Heart's door, which leads back to START (the lift). Empty = fine.
 */
export function checkLayout(layout: BoardLayout, count: number): string[] {
  const out: string[] = [];
  const n = layout.pos.length;
  if (n !== count) out.push(`has ${n} slots, wants ${count}`);
  if (layout.links.length !== n) out.push('links and positions differ in length');
  layout.links.forEach((next, i) => {
    if (!next.length) out.push(`slot ${i} is a dead end`);
    if (next.length > 3) out.push(`slot ${i} forks ${next.length} ways`);
    if (next.some(j => !Number.isInteger(j) || j < 0 || j >= n)) out.push(`slot ${i} links off the board`);
    if (next.includes(i)) out.push(`slot ${i} links to itself`);
    if (new Set(next).size !== next.length) out.push(`slot ${i} has a duplicate link`);
    if (next.length > 1) for (const j of next) if (!layout.labels[`${i}>${j}`]) out.push(`fork ${i}>${j} has no label`);
  });
  const preds: number[][] = Array.from({ length: n }, () => []);
  layout.links.forEach((next, i) => next.forEach(j => preds[j]?.push(i)));
  const sweep = (step: (i: number) => number[]) => { const seen = new Set([0]); const q = [0]; while (q.length) for (const j of step(q.shift()!)) if (!seen.has(j)) { seen.add(j); q.push(j); } return seen; };
  const fwd = sweep(i => layout.links[i] ?? []), back = sweep(i => preds[i] ?? []);
  for (let i = 0; i < n; i++) { if (!fwd.has(i)) out.push(`slot ${i} cannot be reached from START`); else if (!back.has(i)) out.push(`slot ${i} cannot get back to START`); }
  for (const b of layout.branches) {
    if (!(layout.links[b.fork]?.length! > 1)) out.push(`branch at ${b.fork} does not fork`);
    if (b.nodes.length) {
      if (!layout.links[b.fork]!.includes(b.nodes[0]!)) out.push(`branch at ${b.fork} does not start at its fork`);
      b.nodes.forEach((m, k) => { const want = k + 1 < b.nodes.length ? b.nodes[k + 1]! : b.join; if (!layout.links[m]?.includes(want)) out.push(`branch slot ${m} does not lead on to ${want}`); });
    } else if (!layout.links[b.fork]!.includes(b.join)) out.push(`crossover at ${b.fork} is missing`);
  }
  if (layout.links[1] && (layout.links[0]!.length !== 1 || layout.links[0]![0] !== 1)) out.push('START must lead to slot 1');
  if (layout.links[1] && layout.links[1].length !== 1) out.push('slot 1 must lead straight on');
  if (shapeFamily(layout.shape) === 'run') {
    if (layout.end === null) out.push('a run has no Heart\'s door');
    else {
      if (layout.links[layout.end]?.join() !== '0') out.push('the Heart\'s door must lead back to START (the lift)');
      if (!fwd.has(layout.end)) out.push('the Heart\'s door cannot be reached');
      // Every way round passes the door: from START the party cannot reach START again without it.
      const avoid = new Set([0]); const q = [0]; let laps = false;
      while (q.length) for (const j of layout.links[q.shift()!] ?? []) { if (j === 0) laps = true; if (j !== layout.end && !avoid.has(j)) { avoid.add(j); q.push(j); } }
      if (laps) out.push('a lap can skip the Heart\'s door');
    }
  }
  for (const p of layout.pos) if (!(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= layout.aspect)) { out.push('a slot is drawn off the board'); break; }
  return out;
}

/**
 * The fire code on a route (v0.10 R-025, franchise.ts): every run of `max + 1` traps one after another along the
 * corridors (any route, forks included), as slot lists. Empty = the plan passes.
 */
export function trapRunsOn(layout: Pick<BoardLayout, 'links'>, isTrap: readonly boolean[], max = 2): number[][] {
  const out: number[][] = [];
  const extend = (path: number[]) => {
    if (path.length > max) { out.push(path); return; }
    for (const j of layout.links[path.at(-1)!] ?? []) if (isTrap[j] && !path.includes(j)) extend([...path, j]);
  };
  isTrap.forEach((t, i) => { if (t) extend([i]); });
  return out;
}

export interface Walk { path: number[]; stop: { at: number; options: number[]; steps: number } | null }
/**
 * Move `steps` tiles from `from`. At a fork the walk stops (returning the options) unless `choice` says which way to go
 * at the first fork it meets; later forks in the same move stop again.
 */
export function walk(layout: BoardLayout, from: number, steps: number, choice?: number): Walk {
  const path: number[] = [];
  let at = from, left = steps, chosen = choice;
  while (left > 0) {
    const next = layout.links[at] ?? [(at + 1) % layout.pos.length];
    let to = next[0]!;
    if (next.length > 1) {
      if (chosen === undefined || !next.includes(chosen)) return { path, stop: { at, options: next, steps: left } };
      to = chosen; chosen = undefined;
    }
    path.push(to); at = to; left -= 1;
  }
  return { path, stop: null };
}
/** Every tile a roll of 1–6 could reach from `from`, exploring both branches of any fork. */
export function reachableTiles(layout: BoardLayout, from: number, max = 6): Map<number, number> {
  const out = new Map<number, number>();
  let frontier = [from];
  for (let step = 1; step <= max; step++) {
    frontier = frontier.flatMap(n => layout.links[n] ?? []);
    for (const n of frontier) if (!out.has(n)) out.set(n, step);
  }
  return out;
}
