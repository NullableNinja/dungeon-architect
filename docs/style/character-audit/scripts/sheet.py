import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import sets, idle, norm
from PIL import Image, ImageDraw, ImageFont
OUT = os.environ.get('CD_OUT', '.') + '/'
CREAM = (248, 241, 227, 255)
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception:
    F = f2 = ImageFont.load_default()

def sheet(name, rows, cell=200, cols=8, bg=CREAM):
    """rows: list of (label, [(path, kind)])"""
    H = sum(28 + cell * ((len(items) + cols - 1) // cols) for _, items in rows)
    W = cols * cell
    out = Image.new('RGBA', (W, H), bg)
    d = ImageDraw.Draw(out)
    y = 0
    for label, items in rows:
        d.text((8, y + 4), label, fill=(35, 48, 75, 255), font=F)
        y += 28
        for i, (p, k) in enumerate(items):
            im = norm(idle(p, k), cell)
            x = (i % cols) * cell
            yy = y + (i // cols) * cell
            out.alpha_composite(im, (x, yy))
            d.text((x + 4, yy + cell - 14), os.path.basename(p)[:-5][:28], fill=(90, 90, 90, 255), font=f2)
        y += cell * ((len(items) + cols - 1) // cols)
    out.convert('RGB').save(OUT + name)
    print(name, out.size)

S = sets()
pick = lambda key, step=1, n=8: [(p, S[key][1]) for p in S[key][0][::step][:n]]
# 1. Overview: one row per set, 8 samples each, at 200 px
core = S['MON-core (v0.5 8 types)'][0]
core_first = [(p, 'strip') for p in core if p.endswith('_a_01.webp')]
rows = [
    ('MONSTERS v0.5 core: the 8 starter types, look a_01', core_first),
    ('MONSTERS v0.7: 24 new types, look 01 (first 8)', [(p, 'strip') for p in S['MON-v07 (24 types)'][0] if p.endswith('_01.webp')][:8]),
    ('MONSTERS v0.7: 24 new types, look 01 (next 8)', [(p, 'strip') for p in S['MON-v07 (24 types)'][0] if p.endswith('_01.webp')][8:16]),
    ('MONSTERS v0.7: 24 new types, look 01 (last 8)', [(p, 'strip') for p in S['MON-v07 (24 types)'][0] if p.endswith('_01.webp')][16:24]),
    ('STAFF cameos: office_staff', pick('STAFF (office_staff)', 3)),
    ('HEROES: characters, one per class (a_01)', [(p, 'strip') for p in S['HERO (characters, 8 classes)'][0] if p.endswith('_a_01.webp')]),
    ('HEROES: characters, b_06 of each class', [(p, 'strip') for p in S['HERO (characters, 8 classes)'][0] if p.endswith('_b_06.webp')]),
    ('HEROES special_a / special_b', pick('HERO-special', 3)),
    ('HEROES adventurers _2 (standalone)', pick('HERO-2 (adventurers _2)')),
    ('CHAMPION portraits + DIRECTOR portraits', [(p, 'single') for p in S['CHAMP portraits'][0]] + [(p, 'single') for p in S['DIRECTOR portraits'][0]][:5]),
    ('DIRECTOR strips (Lords, idle) + INVESTORS', [(p, 'strip') for p in S['DIRECTOR strips'][0]][:4] + [(p, 'strip') for p in S['INVESTORS'][0]][:4]),
]
sheet('01-overview.png', rows, cell=180)
