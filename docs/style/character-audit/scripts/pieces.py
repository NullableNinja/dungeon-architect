import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import sets, idle, norm
from metrics import erode
from PIL import Image
import numpy as np
from collections import deque
OUT = os.environ.get('CD_OUT', '.') + '/'

def label(mask):
    H, W = mask.shape; lab = np.zeros((H, W), int); n = 0; sizes = []
    m = mask.tolist(); L = lab.tolist()
    for y in range(H):
        for x in range(W):
            if m[y][x] and not L[y][x]:
                n += 1; q = deque([(y, x)]); L[y][x] = n; s = 0
                while q:
                    cy, cx = q.popleft(); s += 1
                    for ny, nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                        if 0 <= ny < H and 0 <= nx < W and m[ny][nx] and not L[ny][nx]:
                            L[ny][nx] = n; q.append((ny, nx))
                sizes.append(s)
    return sizes

def analyse(im):
    im = norm(im, 256); a = np.array(im); mask = a[..., 3] > 128; inner = erode(mask, 9)
    rgb = a[..., :3]
    q = np.array(Image.fromarray(rgb).quantize(12, method=Image.MEDIANCUT))
    pieces = 0
    for c in np.unique(q[inner]):
        pieces += sum(1 for s in label(inner & (q == c)) if s >= 10)
    f = rgb.astype(float) / 255; mx = f.max(-1); mn = f.min(-1); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # hue
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = np.zeros_like(mx); d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    gold = inner & (h > 30) & (h < 56) & (s > 0.45) & (mx > 0.6)
    gs = [x for x in label(gold) if x >= 4]
    return pieces, len(gs), (np.median(gs) if gs else 0)

S = sets(); res = {}
for key, (paths, kind) in S.items():
    sample = paths[:: max(1, len(paths) // 40)]
    rows = [analyse(idle(p, kind)) for p in sample]
    res[key] = rows
    print('%-30s n=%3d pieces=%5.0f gold_pieces=%5.1f gold_piece_median_px=%5.1f' % (key[:30], len(rows), np.median([r[0] for r in rows]), np.median([r[1] for r in rows]), np.median([r[2] for r in rows])), flush=True)
json.dump({k: [list(map(float, r)) for r in v] for k, v in res.items()}, open(OUT + 'pieces.json', 'w'))
