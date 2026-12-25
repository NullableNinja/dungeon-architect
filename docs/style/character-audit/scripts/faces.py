import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import A, idle, norm
from PIL import Image, ImageDraw, ImageFont
import numpy as np
OUT = os.environ.get('CD_OUT', '.') + '/'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
rows = [
 ('core monsters', 'monsters', ['goblin_grunt_a_01','imp_marketing_a_05','skeleton_clerk_a_07','spider_hr_a_09','ogre_bouncer_a_01','goblin_shaman_a_01']),
 ('v0.7 monsters', 'monsters', ['succubus_sales_rep_01','minotaur_middle_manager_01','orc_union_rep_01','djinn_concierge_04','archdemon_vp_01','kobold_trap_technician_01']),
 ('heroes', 'characters', ['knight_a_01','cleric_b_06','ranger_a_07','bard_a_03','mage_b_02','rogue_a_01']),
]
cw, ch = 330, 260
out = Image.new('RGB', (6 * cw, 3 * (ch + 20)), (248, 241, 227)); d = ImageDraw.Draw(out)
for r, (lab, folder, ids) in enumerate(rows):
    d.text((6, r * (ch + 20) + 2), lab, fill=(35, 48, 75), font=F)
    for i, idd in enumerate(ids):
        im = norm(idle(f'{A}/{folder}/{idd}.webp', 'strip'), 256)
        m = np.array(im)[..., 3] > 128; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
        top, bot = ys.min(), ys.max(); H = bot - top
        crop = im.crop((xs.min(), top, xs.max(), int(top + H * 0.5)))
        s = min(cw / crop.width, ch / crop.height); crop = crop.resize((int(crop.width * s), int(crop.height * s)), Image.LANCZOS)
        out.paste(crop, (i * cw, r * (ch + 20) + 20), crop)
out.save(OUT + '05-faces-3x.png'); print(out.size)
