// Attribute main-thread time under Auto-continue at 4x CPU: CDP CPU profile, self time by function (top 25).
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node profile.cjs <save.json> <seconds>
const fs = require('fs'); const L = require('../rex-pw/lib.cjs');
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await L.seed(context, { [L.KEY]: fs.readFileSync(process.argv[2], 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  const p = await context.newPage(); const cdp = await context.newCDPSession(p);
  await p.goto(L.URL); await p.waitForTimeout(3000);
  const sheet = p.getByRole('dialog', { name: 'While you were away' });
  if (await sheet.isVisible().catch(() => false)) await sheet.getByRole('button', { name: /^collect( all| & defend)$/i }).first().click().catch(() => {});
  await p.waitForTimeout(3000);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Profiler.start');
  await p.waitForTimeout(Number(process.argv[3] || 60) * 1000);
  const { profile } = await cdp.send('Profiler.stop');
  const dt = new Map(); const byId = new Map(profile.nodes.map(n => [n.id, n]));
  for (let i = 0; i < profile.samples.length; i++) { const n = byId.get(profile.samples[i]); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}`; dt.set(k, (dt.get(k) || 0) + (profile.timeDeltas[i] || 0)); }
  const total = [...dt.values()].reduce((a, b) => a + b, 0);
  console.log('total ms', Math.round(total / 1000));
  for (const [k, v] of [...dt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(Math.round(v / 1000), k);
  await b.close();
})();
