# Character style pilot

The [Doc 52 pilot](../../docs/52_CHATGPT_V1_PACKAGE.md#1-character-pilot-queue-item-11-ready) tests two paper constructions for three existing heroes and the paladin champion. **P-A, House style** uses the crew's face construction, simplified armor, and a shared ivory and ink-navy base. **P-B, Mascot** uses rounder heads, larger eyes and a broader block of each class color.

## Sheets on cream and basalt

The three hero rows are knight, cleric and ranger. Each runs P-A idle, P-A action, P-B idle and P-B action. The champion pair below the hero sheet runs P-A then P-B. The gallery shows the source art on cream `#F8F1E3` and basalt `#3A2F2C`.

![Four poses per hero and two champion busts on cream and basalt](gallery.webp)

[Hero atlas](heroes_pilot.webp) · [Champion atlas](champion_pilot.webp) · [Manifest](manifest.json) · [Production notes](NOTES.md)

## Side-by-side comparison

| Row | Left | Center | Right |
| --- | --- | --- | --- |
| Shipped monsters | Goblin grunt | Archdemon VP | Slime intern |
| Current heroes | Knight | Cleric | Ranger |
| P-A idle | Knight | Cleric | Ranger |
| P-B idle | Knight | Cleric | Ranger |
| Champion bust | Current paladin | P-A paladin | P-B paladin |

![Current monster and hero sprites alongside both pilot treatments and three champion busts](compare.webp)

Run `python3 -I art-source/character-pilot/validate.py` from the repository root. It checks the source sheets and rebuilds the comparison using the current runtime references. The comparison applies a 9 px preview edge to the pilot sprites. Claude will bake the runtime edge in a scratch copy for the in-game comparison before Tommy chooses a treatment.
