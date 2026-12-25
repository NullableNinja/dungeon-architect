"""Character art sets for the Creative Director style audit. Run with python3 -I from anywhere."""
import glob, os
from PIL import Image

ROOT = os.environ.get('DA_ROOT', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..')))
A = ROOT + '/src/v04/art/v05'
CORE = ['goblin_grunt', 'goblin_shaman', 'imp_marketing', 'mimic_accountant', 'ogre_bouncer', 'skeleton_clerk', 'slime_intern', 'spider_hr']


def files(pattern):
    return sorted(glob.glob(A + '/' + pattern))


def sets():
    mon = files('monsters/*.webp')
    core = [f for f in mon if any(os.path.basename(f).startswith(c + '_') for c in CORE)]
    staff = [f for f in mon if os.path.basename(f).startswith('office_staff')]
    v07 = [f for f in mon if f not in core and f not in staff]
    chars = files('characters/*.webp')
    heroes = [f for f in chars if not os.path.basename(f).startswith('special')]
    special = [f for f in chars if os.path.basename(f).startswith('special')]
    return {
        'MON-core (v0.5 8 types)': (core, 'strip'),
        'MON-v07 (24 types)': (v07, 'strip'),
        'STAFF (office_staff)': (staff, 'strip'),
        'HERO (characters, 8 classes)': (heroes, 'strip'),
        'HERO-special': (special, 'strip'),
        'HERO-2 (adventurers _2)': (files('adventurers/*.webp'), 'single'),
        'CHAMP portraits': (files('portraits/*.webp'), 'single'),
        'DIRECTOR strips': ([f for f in files('directors/*.webp') if 'portrait' not in f], 'strip'),
        'DIRECTOR portraits': (files('directors/portrait_*.webp'), 'single'),
        'INVESTORS': (files('company/investor_*.webp'), 'strip'),
    }


def idle(path, kind):
    im = Image.open(path).convert('RGBA')
    if kind == 'strip':
        w, h = im.size
        im = im.crop((0, 0, w // 2, h))
    return im


def norm(im, size=256):
    """Pose cell normalised to size x size (keeps the cell's own framing, so scale reads as in-game)."""
    return im.resize((size, size), Image.LANCZOS) if im.size != (size, size) else im
