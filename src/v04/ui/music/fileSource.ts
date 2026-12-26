/**
 * A recorded loop as a music source (doc 77): fetch, decode, loop. Register one per state to replace the procedural
 * placeholder, e.g. `registerMusicSource('raid', () => new FileLoopSource('music/raid.ogg', { bpm: 100, beatsPerBar: 4 }))`.
 * Give the tempo so crossfades land on its bar lines; without it a bar is the whole loop.
 */
import type { MusicSource } from './types';

const decoded = new Map<string, Promise<AudioBuffer>>();

export class FileLoopSource implements MusicSource {
  readonly id: string;
  private buffer: AudioBuffer | null = null;
  private node: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  constructor(private readonly url: string, private readonly opts: { bpm?: number; beatsPerBar?: number; gain?: number; loopStart?: number; loopEnd?: number } = {}) {
    this.id = `file:${url}`;
  }
  get barSeconds(): number {
    const { bpm, beatsPerBar = 4 } = this.opts;
    if (bpm && bpm > 0) return beatsPerBar * 60 / bpm;
    return this.buffer?.duration ?? 2;
  }
  async prepare(ctx: BaseAudioContext): Promise<void> {
    let p = decoded.get(this.url);
    if (!p) {
      p = fetch(this.url).then(r => { if (!r.ok) throw new Error(`music ${this.url}: ${r.status}`); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b));
      decoded.set(this.url, p);
      p.catch(() => decoded.delete(this.url));
    }
    this.buffer = await p;
  }
  start(ctx: BaseAudioContext, out: AudioNode, at: number): void {
    if (!this.buffer) return;
    const g = ctx.createGain(); g.gain.value = this.opts.gain ?? 1; g.connect(out);
    const n = ctx.createBufferSource(); n.buffer = this.buffer; n.loop = true;
    if (this.opts.loopStart !== undefined) n.loopStart = this.opts.loopStart;
    if (this.opts.loopEnd !== undefined) n.loopEnd = this.opts.loopEnd;
    n.connect(g); n.start(at);
    this.node = n; this.gain = g;
  }
  schedule(): void { /* the buffer loops by itself */ }
  stop(at: number): void { try { this.node?.stop(at + 0.05); } catch { /* not started */ } this.gain?.gain.setTargetAtTime(0, at, 0.05); }
}
