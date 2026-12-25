import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import A, idle, norm
from PIL import Image, ImageDraw, ImageFont
import numpy as np
OUT = os.environ.get('CD_OUT', '.') + '/'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
groups = {
 'core': ['goblin_grunt_a_03','goblin_shaman_b_02','imp_marketing_a_05','mimic_accountant_a_02','ogre_bouncer_b_04','skeleton_clerk_a_07','slime_intern_b_03','spider_hr_a_09'],
 'v07': ['archdemon_vp_03','succubus_sales_rep_02','minotaur_middle_manager_04','orc_union_rep_02','lich_accountant_05','hellhound_courier_03','gremlin_it_02','djinn_concierge_04'],
 'hero': ['knight_a_05','mage_b_02','cleric_a_09','rogue_b_04','ranger_a_07','barbarian_b_10','bard_a_03','paladin_b_08'],
}
cell = 256
out = Image.new('RGB', (8 * cell, 3 * (cell + 18)), (248, 241, 227)); d = ImageDraw.Draw(out)
for r, (g, ids) in enumerate(groups.items()):
    for i, idd in enumerate(ids):
        folder = 'characters' if g == 'hero' else 'monsters'
        im = norm(idle(f'{A}/{folder}/{idd}.webp', 'strip'), cell)
        x, y = i * cell, r * (cell + 18) + 18
        out.paste(im, (x, y), im)
        m = np.array(im)[..., 3] > 128; ys = np.where(m.any(1))[0]; top, bot = ys.min(), ys.max()
        for k in range(11):
            yy = y + top + (bot - top) * k / 10
            d.line([(x, yy), (x + 20, yy)], fill=(216, 64, 28), width=1); d.text((x + 1, yy - 12), str(k), fill=(216, 64, 28), font=F)
        d.text((x + 24, r * (cell + 18) + 2), idd, fill=(35, 48, 75), font=F)
out.save(OUT + '04-proportion-grid.png'); print(out.size)
