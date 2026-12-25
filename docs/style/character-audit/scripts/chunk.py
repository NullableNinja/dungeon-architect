import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import sets, idle, norm
from PIL import Image, ImageFilter
import numpy as np
S = sets()
def depth(im):
    m = Image.fromarray(((np.array(norm(im, 256))[..., 3] > 128) * 255).astype('uint8'))
    acc = np.zeros((256, 256)); cur = m
    for k in range(60):
        a = np.array(cur) > 127
        if not a.any(): break
        acc += a; cur = cur.filter(ImageFilter.MinFilter(3))
    mask = np.array(m) > 127
    # thin-part share: pixels within 6 px of the edge whose local depth max is < 8 (limbs, staffs, hair strands)
    return acc[mask].mean(), np.percentile(acc[mask], 90), (acc[mask] <= 4).mean()
for key, (paths, kind) in S.items():
    rows = [depth(idle(p, kind)) for p in paths[:: max(1, len(paths) // 40)]]
    r = np.median(np.array(rows), 0)
    print('%-30s mean_depth=%.1f p90=%.1f thin_share=%.2f' % (key[:30], *r))
