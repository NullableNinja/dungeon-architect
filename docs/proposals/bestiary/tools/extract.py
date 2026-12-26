#!/usr/bin/env python3
"""Read the golden saves and the bestiary proposal; print window.BDATA for the prototype. Rules = docs/75 §3 backfill."""
import json, re, sys, collections
REPO = sys.argv[1]
B = json.load(open(f'{REPO}/docs/proposals/bestiary/bestiary.json'))
TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']
UNLOCK_RANK = {'goblin_grunt': 1, 'slime_intern': 1, 'goblin_shaman': 1, 'skeleton_clerk': 1, 'mimic_accountant': 2, 'imp_marketing': 3, 'ogre_bouncer': 4, 'spider_hr': 5}
TIER_RANK = {'uncommon': 2, 'rare': 4, 'epic': 6}
CLASSES = [c['id'] for c in B['heroes']['classes']]

def company(name):
    return json.load(open(f'{REPO}/tests/fixtures/saves/{name}.json'))['company']

def contracts_open(c):
    d3 = next((d for d in c['dungeons'] if d['n'] == 3), None)
    return bool(d3 and (d3['raidsWon'] >= 4 or d3['cleared']))

def monster_layer(c, m):
    mine = [x for x in c['monsters'] if x['type'] == m['id']]
    tier = m['tier']
    if mine:
        best = max(TIERS.index(x.get('rarity') or tier) for x in mine)
        if (tier == 'legendary' and best >= TIERS.index('mythic')) or (tier != 'legendary' and best > TIERS.index(tier)): return 4
        if max(x['level'] for x in mine) >= 15: return 3
        return 2
    open_ = contracts_open(c) if tier == 'legendary' else c['rank'] >= (UNLOCK_RANK.get(m['id']) or TIER_RANK[tier])
    offered = m['id'] in (c['tavern'].get('candidates') or [])
    return 1 if open_ or offered else 0

def mstats(c, mid):
    mine = [x for x in c['monsters'] if x['type'] == mid]
    if not mine: return None
    best = max(mine, key=lambda x: (TIERS.index(x.get('rarity') or 'common'), x['level']))
    crew = len(c['monsters']) or 1
    share = len(mine) / crew
    return {'onStaff': len(mine), 'bestLevel': max(x['level'] for x in mine), 'bestGrade': best.get('rarity') or 'common',
            'names': [x['name'] for x in mine][:4], 'look': best.get('look'),
            # estimates for the counters that do not exist yet (marked † in the prototype)
            'estDowns': round(c['stats']['heroesDowned'] * share), 'estPosted': round(c['counters']['raidsWon'] * min(1, len(mine) * 4 / crew))}

def album_count(c, cls):
    return sum(1 for k in (c.get('album') or {}) if re.match(rf'{cls}_[ab]_\d+$', k))

def state(name):
    c = company(name)
    cleared = {d['theme'] for d in c['dungeons'] if d['cleared']}
    entered = {d['theme'] for d in c['dungeons'] if d['raidsWon'] + d['raidsLost'] > 0}
    unlocked = {d['theme'] for d in c['dungeons']}
    second = collections.Counter(d['theme'] for d in c['dungeons'] if d['cleared'])
    seated = {d['id'] for d in (c.get('directors') or [])}
    ml = {m['id']: monster_layer(c, m) for m in B['monsters']}
    lord_l = {l['id']: (3 if l['id'] in seated else 2 if l['id'] in entered else 1 if l['id'] in unlocked else 0) for l in B['lords']}
    site_l = {s['id']: (4 if second[s['id']] >= 2 else 3 if s['id'] in cleared else 2 if s['id'] in entered else 1 if s['id'] in unlocked else 0) for s in B['sites']}
    downed = c['stats']['heroesDownedByClass']
    cls_l = {k: (3 if downed.get(k, 0) >= 25 else 2 if downed.get(k, 0) else 0) for k in CLASSES}
    album = c.get('album') or {}
    champs = {ch['id']: (2 if f'champion:{ch["id"]}' in album else 0) for ch in B['heroes']['champions']}
    graded = {g: sum(1 for m in B['monsters'] if any(TIERS.index(x.get('rarity') or 'common') >= TIERS.index(g) for x in c['monsters'] if x['type'] == m['id'])) for g in TIERS[1:]}
    pages = {}
    def pg(pid, have, need): pages[pid] = [have, need]
    day = sum(ml[t] >= 2 for t in ('goblin_grunt', 'slime_intern', 'goblin_shaman')) + (lord_l['basement'] >= 3) + (site_l['basement'] >= 3) + (any(v >= 2 for v in cls_l.values()))
    pg('day-one', day, 6)
    for pid in ('crew-ground', 'crew-mezzanine', 'crew-middle', 'crew-senior', 'crew-top'):
        ids = [m['id'] for m in B['monsters'] if m['page'] == pid]; pg(pid, sum(ml[i] >= 3 for i in ids), len(ids))
    for g, n in (('uncommon', 8), ('rare', 8), ('epic', 4), ('legendary', 2), ('mythic', 1)): pg('grade-' + g, min(n, graded[g]), n)
    for k in CLASSES: pg('visitors-' + k, album_count(c, k), 27)
    stories = sum(1 for p in B['heroes']['parties'] if p['id'] in album) + sum(1 for ch in B['heroes']['champions'] if f'champion:{ch["id"]}' in album)
    pg('visitors-special', stories, len(B['heroes']['parties']) + 3)
    pg('visitors-repeat', 0, 4)  # needs 3 defeats each; the saves predate the per-champion counter
    pg('board-old', sum(lord_l[i] >= 3 for i in list(lord_l)[:6]), 6); pg('board-tower', sum(lord_l[i] >= 3 for i in list(lord_l)[6:]), 7)
    pg('sites-old', sum(site_l[i] >= 3 for i in list(site_l)[:6]), 6); pg('sites-tower', sum(site_l[i] >= 3 for i in list(site_l)[6:]), 7)
    others = [k for k in pages]
    pg('complete', sum(pages[k][0] >= pages[k][1] for k in others), len(others))
    return {'rank': c['rank'], 'gold': round(c['gold']), 'gems': c['gems'], 'souls': c['souls'], 'dungeons': len(c['dungeons']), 'cleared': len(cleared),
            'raidsWon': c['counters']['raidsWon'], 'downed': c['stats']['heroesDowned'], 'downedByClass': downed, 'merges': c['stats']['merges'], 'hires': c['stats']['hires'],
            'crew': len(c['monsters']), 'ml': ml, 'lords': lord_l, 'sites': site_l, 'classes': cls_l, 'pages': pages,
            'mstats': {m['id']: mstats(c, m['id']) for m in B['monsters'] if mstats(c, m['id'])},
            'directors': {d['id']: {'level': d['level'], 'tenure': d['tenure']} for d in (c.get('directors') or [])},
            'siteStats': {d['theme']: {'won': d['raidsWon'], 'lost': d['raidsLost']} for d in c['dungeons'] if d['n'] <= 6}}

out = {s: state(s) for s in ('fresh', '1h', '3h', '8h', '20h')}
print('window.BDATA = ' + json.dumps(out, separators=(',', ':')) + ';')
for s, d in out.items():
    done = [k for k, v in d['pages'].items() if v[0] >= v[1]]
    print(f'// {s}: rank {d["rank"]}, pages complete: {done}', file=sys.stderr)
    print(f'//   {d["pages"]}', file=sys.stderr)
