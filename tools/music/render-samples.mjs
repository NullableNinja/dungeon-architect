// Doc 77: render a short WAV of each music state, the raid at high intensity, a dungeons -> raid -> boss crossfade
// and the four stingers, with an OfflineAudioContext in headless Chromium (Node has no Web Audio).
//   NODE_PATH=/opt/node-tools/node_modules node tools/music/render-samples.mjs [outDir=docs/audio-samples/music] [volume=0.35]
// Prints each file's peak and RMS (dBFS) at that Settings volume.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { createRequire } from 'node:module';

// Playwright: the project's, or the pre-installed one (NODE_PATH=/opt/node-tools/node_modules).
const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const root = fileURLToPath(new URL('../..', import.meta.url));
const outDir = process.argv[2] ?? `${root}docs/audio-samples/music`;
const volume = Number(process.argv[3] ?? 0.35);
const gain = 1.2 * volume ** 1.6; // musicGain() in src/v04/ui/music/index.ts

const res = await build({
  root, logLevel: 'warn', configFile: false,
  build: { write: false, lib: { entry: fileURLToPath(new URL('./renderEntry.ts', import.meta.url)), formats: ['iife'], name: 'MusicRender' }, minify: false },
});
const code = (Array.isArray(res) ? res[0] : res).output[0].code;
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ content: code });
const outs = await page.evaluate(g => window.renderMusic(g), gain);
await browser.close();

mkdirSync(outDir, { recursive: true });
const db = x => (x > 0 ? (20 * Math.log10(x)).toFixed(1) : '-inf');
for (const o of outs) {
  const n = o.samples.length, data = Buffer.alloc(44 + n * 2);
  data.write('RIFF', 0); data.writeUInt32LE(36 + n * 2, 4); data.write('WAVE', 8); data.write('fmt ', 12);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(o.rate, 24);
  data.writeUInt32LE(o.rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(n * 2, 40);
  // Rendered at the Settings volume, then normalised to -3 dBFS peak so they can be heard; the printed levels are the
  // in-game ones (mono, 22.05 kHz).
  const norm = o.peak > 0 ? 0.707 / o.peak : 1;
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, o.samples[i] * norm)) * 32767), 44 + i * 2);
  writeFileSync(`${outDir}/${o.name}.wav`, data);
  console.log(`${o.name}.wav  ${(n / o.rate).toFixed(1)} s  in-game peak ${db(o.peak)} dBFS  rms ${db(o.rms)} dBFS`);
}
