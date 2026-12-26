/** Doc 77: a recording mock of the Web Audio graph for the music tests (no audio). */
export type Op = { node: number; field: string; op: string; value: number; at: number };
export class Param {
  value = 1;
  constructor(private readonly ctx: MockCtx, private readonly node: number, private readonly field: string) {}
  private log(op: string, value: number, at: number) { this.ctx.ops.push({ node: this.node, field: this.field, op, value, at }); }
  setValueAtTime(v: number, t: number) { this.log('set', v, t); }
  linearRampToValueAtTime(v: number, t: number) { this.log('linear', v, t); }
  exponentialRampToValueAtTime(v: number, t: number) { this.log('exp', v, t); }
  setTargetAtTime(v: number, t: number) { this.log('target', v, t); }
  cancelScheduledValues(t: number) { this.log('cancel', 0, t); }
  cancelAndHoldAtTime(t: number) { this.log('hold', 0, t); }
}
export class MockNode {
  readonly gain: Param; readonly frequency: Param; readonly detune: Param; readonly Q: Param; readonly delayTime: Param; readonly playbackRate: Param;
  type = 'sine'; buffer: unknown = null; loop = false; begin?: number; end?: number; outs: MockNode[] = []; connected = true;
  constructor(readonly ctx: MockCtx, readonly kind: string, readonly id: number) {
    this.gain = new Param(ctx, id, 'gain'); this.frequency = new Param(ctx, id, 'frequency'); this.detune = new Param(ctx, id, 'detune');
    this.Q = new Param(ctx, id, 'Q'); this.delayTime = new Param(ctx, id, 'delayTime'); this.playbackRate = new Param(ctx, id, 'playbackRate');
  }
  connect(to: MockNode) { this.outs.push(to); return to; }
  disconnect() { this.connected = false; this.outs = []; }
  start(t: number) { this.begin = t; }
  stop(t: number) { this.end = t; }
}
export class MockCtx {
  ops: Op[] = []; nodes: MockNode[] = []; currentTime = 0; sampleRate = 8000;
  readonly destination = this.make('destination');
  make(kind: string) { const n = new MockNode(this, kind, this.nodes.length); this.nodes.push(n); return n; }
  createGain() { return this.make('gain'); }
  createOscillator() { return this.make('oscillator'); }
  createBiquadFilter() { return this.make('filter'); }
  createBufferSource() { return this.make('buffer'); }
  createDelay() { return this.make('delay'); }
  buffers: Float32Array[] = [];
  createBuffer(_c: number, length: number) { const data = new Float32Array(length); this.buffers.push(data); return { getChannelData: () => data, sampleRate: this.sampleRate }; }
  opsOn(node: MockNode, field = 'gain') { return this.ops.filter(o => o.node === node.id && o.field === field); }
}
export const asCtx = (c: MockCtx) => c as unknown as BaseAudioContext;
export const flush = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };
