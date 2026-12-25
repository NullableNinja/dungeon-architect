import sys, os, colorsys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import sets, idle, norm
from metrics import erode
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
OUT = os.environ.get('CD_OUT', '.') + '/'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
FAM = [('red', 345, 15), ('orange-brown', 15, 40), ('gold-yellow', 40, 65), ('green', 65, 160), ('teal-blue', 160, 250), ('purple-plum', 250, 345)]
S = sets()
order = list(S.keys())
rows = []
summary = {}
for key in order:
    paths, kind = S[key]
    pool = []; fine = []
    for p in paths:
        im = norm(idle(p, kind), 256); a = np.array(im); mask = a[..., 3] > 128
        inner = erode(mask, 9)
        px = a[..., :3][inner]
        pool.append(px[:: max(1, len(px) // 1500)])
        L = Image.fromarray(a[..., :3]).convert('L')
        b = np.array(L.filter(ImageFilter.GaussianBlur(1.5))).astype(float)
        fine.append(float(np.abs(np.array(L).astype(float) - b)[inner].mean()))
    pool = np.concatenate(pool)
    hsv = np.array([colorsys.rgb_to_hsv(*(c / 255.0)) for c in pool])
    h = hsv[:, 0] * 360; s = hsv[:, 1]; v = hsv[:, 2]
    ch = s > 0.25
    fam = {}
    for name, lo, hi in FAM:
        m = ((h >= lo) | (h < hi)) if lo > hi else ((h >= lo) & (h < hi))
        fam[name] = float((m & ch).sum() / max(1, ch.sum()))
    neutral = float((~ch).mean())
    # dominant colours via median cut on the pooled pixels
    side = int(np.ceil(np.sqrt(len(pool))))
    padn = side * side - len(pool)
    arr = np.concatenate([pool, np.repeat(pool[:1], padn, 0)]).reshape(side, side, 3).astype('uint8')
    q = Image.fromarray(arr).quantize(10, method=Image.MEDIANCUT)
    pal = q.getpalette()[:30]; counts = sorted(q.getcolors(), reverse=True)
    dom = [('#%02x%02x%02x' % tuple(pal[i * 3:i * 3 + 3]), c / (side * side)) for c, i in counts]
    summary[key] = dict(n=len(paths), fine=float(np.median(fine)), sat=float(s.mean()), val=float(v.mean()), neutral=neutral, fam=fam, dom=dom)
    print('%-28s n=%3d fine=%.2f sat=%.2f val=%.2f neutral=%.2f ' % (key[:28], len(paths), np.median(fine), s.mean(), v.mean(), neutral)
          + ' '.join('%s=%.0f%%' % (k[:6], 100 * x) for k, x in fam.items()))
json.dump(summary, open(OUT + 'palette.json', 'w'), indent=1)
# swatch sheet
W, rh = 1200, 64
out = Image.new('RGB', (W, rh * len(order) + 10), (248, 241, 227)); d = ImageDraw.Draw(out)
for i, key in enumerate(order):
    y = i * rh + 5
    d.text((6, y + 4), key[:30], fill=(35, 48, 75), font=F)
    d.text((6, y + 26), 'fine %.1f  sat %.2f  neutral %.0f%%' % (summary[key]['fine'], summary[key]['sat'], 100 * summary[key]['neutral']), fill=(80, 80, 80), font=f2)
    x = 300
    for hexc, share in summary[key]['dom']:
        w = int(880 * share)
        d.rectangle([x, y, x + w, y + rh - 14], fill=hexc)
        if w > 50: d.text((x + 3, y + rh - 28), hexc, fill=(255, 255, 255) if sum(int(hexc[j:j+2], 16) for j in (1, 3, 5)) < 380 else (0, 0, 0), font=f2)
        x += w
out.save(OUT + '03-palettes.png'); print('saved')
