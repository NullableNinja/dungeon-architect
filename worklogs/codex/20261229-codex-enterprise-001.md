# Dungeon Enterprise • Market design and implementation planning
- Change ID: 20261229-codex-enterprise-001
- 29 December 2026 (America/Chicago) · Codex · Tommy's design request · codex/foldhaven-review-1228 from aee38fcce20aa7f84fe45278f929ab11fa0a78ca · PR #179.
- Scope covers docs/foldhaven, the project ledger and this work log. The catalog was drafted in parallel. Independent read-only checks covered rival economics and runtime integration. The source files edited here matched the GitHub branch by blob identity before changes.
- Added DA-051 through DA-053 to revision 0.18. Documented independent earnings, supply links, branch management, regional growth, NPC competition, a local sale and a possible later group acquisition. Prices, named connections to Goodwill and the engineering plan remain proposals.
- Checked runtime integration points against main at 12d40257c6ac0ec39876cb6a936ef0ee51f79ba9. Current ladder Market Share and Investor Buyout have existing meanings. Preserve both. The new offer concerns a local division.
- Validation recorded below covers the written examples. No new gameplay, changes to saves, balance acceptance, build, device test, site deployment or production authorization. Next handoff is E0 in the [implementation plan](../../docs/foldhaven/ENTERPRISE_PLAN.md).

## Evidence

Local Python 3 assertions passed on the design files. The catalog lists six groups of four distinct businesses. Eight orders reproduce all five sample snapshots. The price, cash balance, revised quotes, capacity limits, payback and timed earnings match the tables. For each of the 128 possible subsets of the seven orders beyond the initial charter, moving either rival's remaining holdings conserves the total of 100. These 256 arithmetic cases include hypothetical transfers that would be gated in play. They do not establish game balance or runtime transaction safety.

Run this check from the repository root with Python 3 to reproduce the design arithmetic. No saved game or dependencies required.

```python
from pathlib import Path
from collections import Counter
from itertools import product
import re
docs=Path('docs/foldhaven')
def table(file,header):
    text=(docs/file).read_text()
    block=text.split('| '+header+' |',1)[1].split('\n\n',1)[0].splitlines()[2:]
    return [[v.strip().replace('**','') for v in row.strip('|').split('|')] for row in block]
catalog=table('ENTERPRISE_CATALOG.md','Industry')
assert len(catalog)==len(set(x[1] for x in catalog))==24 and sorted(Counter(x[0] for x in catalog).values())==[4]*6
print('24 distinct businesses, six groups of four')
market=table('ENTERPRISE.md','Customer order')
assert len(market)==len(set(x[0] for x in market))==8
players=['Player','Unserved','Lowchimney','Sootglen']
start=tuple(players.index(x[2]) for x in market)
weights=tuple(int(x[1]) for x in market)
assert min(weights)>0 and sum(weights)==100
def totals(s):
    return [sum(w for w,h in zip(weights,s) if h==p) for p in range(4)]
def price(s,r):
    return 600+30*totals(s)[r]
snapshots=[start]
for ids in [(1,),(2,),(3,4),(5,6,7)]:
    snapshots.append(tuple(0 if i in ids else h for i,h in enumerate(snapshots[-1])))
assert [totals(s) for s in snapshots]==[list(map(int,row[1:])) for row in table('ENTERPRISE.md','Event')]
print('Order totals and snapshots:',[totals(s) for s in snapshots])
s=snapshots[2]
assert price(s,2)==1200 and 2000-price(s,2)==800
assert price(s[:3]+(0,)+s[4:],2)==900
assert price(snapshots[3],2)==600
def income(s,c): return min(totals(s)[0],c)*2
a,b=income(s,50),income(snapshots[3],50)
assert (a,b,income(snapshots[3],55))==(70,100,110)
assert price(s,2)/(b-a)==40 and 2000+10*a-price(s,2)+10*b==2500
print('Deal 1200, remaining 800, revised 900 or 600, income 70/100/110, payback 40 min, timed balance 2500')
n=0
for bits in product([0,1],repeat=7):
    s=(0,)+tuple(0 if win else h for win,h in zip(bits,start[1:]))
    assert sum(totals(s))==100
    for r in (2,3):
        after=tuple(0 if h==r else h for h in s)
        assert sum(totals(after))==100 and totals(after)[0]==totals(s)[0]+totals(s)[r]
        assert totals(after)[r]==0 and price(s,r)==600+30*(totals(after)[0]-totals(s)[0])
        n+=1
print('Verified conservation and arithmetic on',n,'hypothetical transfers regardless of unlocks')
for path in docs.glob("ENTERPRISE*.md"):
    width=0
    for line in path.read_text().splitlines():
        if line.startswith('|'):
            width=width or line.count('|')
            assert width==line.count('|'),line
        else: width=0
    for dest in re.findall(r'\]\(([^)]+)\)',path.read_text()):
        if not dest.startswith('https://'): assert (docs/dest.split('#')[0]).is_file(),dest
print('Enterprise markdown column widths and local destination files pass')
```
