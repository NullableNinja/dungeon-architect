#!/usr/bin/env node
/*
 * Redesign v2: before / mock-up / after comparison sheets for the hand-back.
 *   node docs/proposals/redesign-v2/kit/tools/compare.cjs
 * Writes docs/proposals/redesign-v2/compare/<room>.webp: the live v0.30.0 screen (kit/before or a lane before), Tommy's
 * mock-up where one exists (reference/), and the v2 prototype rendered at 390x844, side by side with captions.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = path.resolve(__dirname, '../..');
const OUT = path.join(BASE, 'compare');
const ROOMS = [
  { id: 'town', title: 'Town', before: 'kit/before/town-3h.webp', mock: 'reference/tommy-chatgpt-town-street.png', after: 'lane1/town-d/index.html#3h' },
  { id: 'gear', title: 'Gear', before: 'kit/before/forge-20h.webp', mock: 'reference/tommy-chatgpt-gear.png', after: 'lane3/gear/index.html#20h' },
  { id: 'crew', title: 'Crew', before: 'kit/before/crew-20h.webp', mock: 'reference/tommy-chatgpt-crew.png', after: 'lane2/crew/index.html#20h' },
  { id: 'dungeons', title: 'Dungeons', before: 'kit/before/dungeons-20h.webp', after: 'lane1/dungeons/index.html#20h' },
  { id: 'hq', title: 'Company HQ', before: 'kit/before/hq-20h.webp', after: 'lane4/hq/index.html#20h' },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const r of ROOMS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 950 }, deviceScaleFactor: 2 });
    const [file, hash] = r.after.split('#');
    await page.goto('file://' + path.join(BASE, file) + '#' + hash);
    await page.waitForTimeout(1200);
    const afterPng = path.join(OUT, `${r.id}-after.png`);
    await page.locator('.kp-screen').screenshot({ path: afterPng });
    await page.close();
    const panels = [[path.join(BASE, r.before), 'Before · live v0.30.0']];
    if (r.mock) panels.push([path.join(BASE, r.mock), "Tommy's mock-up"]);
    panels.push([afterPng, 'After · Redesign v2']);
    const py = `
from PIL import Image, ImageDraw, ImageFont
import json, sys
panels = json.loads(sys.argv[1]); out = sys.argv[2]; title = sys.argv[3]
W, H, G, TOP = 390, 844, 24, 64
img = Image.new('RGB', (len(panels) * W + (len(panels) + 1) * G, H + TOP + G), (27, 21, 19))
d = ImageDraw.Draw(img)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except Exception:
    f = f2 = ImageFont.load_default()
d.text((G, 14), title, fill=(255, 247, 234), font=f)
for i, (p, cap) in enumerate(panels):
    im = Image.open(p).convert('RGB'); im = im.resize((W, int(im.height * W / im.width)))
    im = im.crop((0, 0, W, min(H, im.height)))
    x = G + i * (W + G); img.paste(im, (x, TOP))
    d.text((x, TOP - 22), cap, fill=(255, 179, 71), font=f2)
img.save(out, 'WEBP', quality=80)
`;
    execFileSync('python3', ['-c', py, JSON.stringify(panels), path.join(OUT, `${r.id}.webp`), `${r.title}: before, mock-up, after`]);
    fs.unlinkSync(afterPng);
    console.log('compare', r.id);
  }
  await browser.close();
})();
