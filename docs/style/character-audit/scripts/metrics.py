import sys, os, json, colorsys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import sets, idle, norm
from PIL import Image, ImageFilter
import numpy as np
OUT = os.environ.get('CD_OUT', '.') + '/'

def erode(mask, k):
    m = Image.fromarray((mask * 255).astype('uint8'))
    for _ in range(k):
        m = m.filter(ImageFilter.MinFilter(3))
    return np.array(m) > 127

def analyse(im):
    im = norm(im, 256)
    a = np.array(im).astype(float)
    rgb, al = a[..., :3], a[..., 3]
    mask = al > 128
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return None
    top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    H = bot - top + 1
    # outline: rings of paper-white from the edge inward
    mx = rgb.max(-1); mn = rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    white = (mx > 215) & (sat < 0.14)
    prev = mask; width = 0
    for k in range(1, 14):
        cur = erode(mask, k)
        ring = prev & ~cur
        if ring.sum() == 0: break
        if white[ring].mean() >= 0.5: width = k
        else: break
        prev = cur
    inner = erode(mask, width + 2)
    # detail density: Sobel on luminance inside the figure
    L = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    gx = np.zeros_like(L); gy = np.zeros_like(L)
    gx[1:-1, 1:-1] = (L[1:-1, 2:] - L[1:-1, :-2]) * 2 + (L[:-2, 2:] - L[:-2, :-2]) + (L[2:, 2:] - L[2:, :-2])
    gy[1:-1, 1:-1] = (L[2:, 1:-1] - L[:-2, 1:-1]) * 2 + (L[2:, :-2] - L[:-2, :-2]) + (L[2:, 2:] - L[:-2, 2:])
    g = np.hypot(gx, gy) / 4
    gi = g[inner]
    edge = float((gi > 24).mean()) if gi.size else 0
    # palette
    px = rgb[inner] / 255.0
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px[:: max(1, len(px) // 4000)]])
    h, s, v = hsv[:, 0], hsv[:, 1], hsv[:, 2]
    chroma = s > 0.25
    hist, _ = np.histogram(h[chroma] * 360, bins=12, range=(0, 360))
    hs = np.sort(hist)[::-1] / max(1, hist.sum())
    breadth = int(np.searchsorted(np.cumsum(hs), 0.8) + 1)
    gold = float(((h * 360 > 30) & (h * 360 < 56) & (s > 0.45) & (v > 0.6)).mean())
    # warm share: hue in reds/browns/golds 340-60
    hh = h * 360
    warm = float((((hh > 340) | (hh < 60)) & chroma).sum() / max(1, chroma.sum()))
    # head ratio heuristic: narrowest smoothed row in 22%-62% band
    widths = np.array([mask[y].sum() for y in range(top, bot + 1)], float)
    sm = np.convolve(widths, np.ones(5) / 5, mode='same')
    lo, hi = int(H * 0.22), int(H * 0.62)
    neck = lo + int(np.argmin(sm[lo:hi]))
    return dict(fill_h=H / 256, fill_w=(right - left + 1) / 256, area=float(mask.mean()), outline=width,
                edge=edge, grad=float(gi.mean()) if gi.size else 0, sat=float(s.mean()), val=float(v.mean()),
                lstd=float(L[inner].std()), breadth=breadth, gold=gold, warm=warm, head=neck / H, neck_y=int(top + neck), top=int(top), bot=int(bot))


def main():
    S = sets()
    res = {}
    for key, (paths, kind) in S.items():
        rows = []
        for p in paths:
            r = analyse(idle(p, kind))
            if r: r['file'] = os.path.basename(p); rows.append(r)
        res[key] = rows
    json.dump(res, open(OUT + 'metrics.json', 'w'), indent=1)
    keys = ['fill_h', 'area', 'outline', 'edge', 'grad', 'sat', 'val', 'lstd', 'breadth', 'gold', 'warm', 'head']
    print('%-30s %4s ' % ('set', 'n') + ' '.join('%7s' % k for k in keys))
    for key, rows in res.items():
        med = [np.median([r[k] for r in rows]) for k in keys]
        print('%-30s %4d ' % (key[:30], len(rows)) + ' '.join('%7.3f' % m for m in med))

if __name__ == "__main__":
    main()
