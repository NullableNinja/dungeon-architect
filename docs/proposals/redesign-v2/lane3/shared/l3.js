/* Redesign v2 · Lane 3 (gear and money) · shared helpers for the five room prototypes.
 * Loaded after l3-data.js and before kit.js; everything that draws uses window.K lazily (kit.js defines it later). */
(function () {
  'use strict';
  const D = window.L3DATA;
  // Partners (Silent Partners): the 20 h save holds 0 shares (no buyout yet); the live HQ tile offers 52 ("Buyout · 52 shares offered").
  // Bones fold into gold (merge map, LANGUAGE §2b). DRAFT NUMBERS: 1 bone = 1 gold until the economy designer's table lands.
  for (const k of ['fresh', '3h', '20h']) { D[k].goldToday = D[k].gold; D[k].gold = D[k].gold + (D[k].bones || 0); }
  D.fresh.partners = 0; D['3h'].partners = 0; D['20h'].partners = 0; D['20h'].partnerOffer = 52;
  const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd'];
  const LETTER = { common: 'C', uncommon: 'U', rare: 'R', epic: 'E', legendary: 'L', mythic: 'M', absurd: 'A' };
  const STAT = { hp: 'HP', atk: 'Attack', mag: 'Magic', def: 'Defence', res: 'Resistance', spd: 'Speed', crit: 'Crit', critdmg: 'Crit damage', dodge: 'Dodge', goldfind: 'Gold find' };
  const POINT = new Set(['crit', 'critdmg', 'dodge', 'goldfind']);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  /** Cross-room paths (ROOMS.md ids). From a lane3/<room>/index.html page. */
  const ROOM = {
    gear: '../gear/index.html', forge: '../forge/index.html', treasury: '../treasury/index.html', hq: '../hq-desk/index.html', wallet: '../wallet/index.html',
    tavern: '../../lane2/tavern/index.html', crew: '../../lane2/crew/index.html', monster: '../../lane2/monster-file/index.html',
    strategy: '../../lane4/boardroom/index.html', boardroom: '../../lane4/boardroom/index.html', hqhub: '../../lane4/hq/index.html', memo: '../../lane5/memo/index.html', shop: '../../shop/index.html', events: '../../events/index.html',
    raid: '../../lane1/raid/index.html',
  };
  const K = () => window.K;
  const SLOT_ICON = { weapon: 'icons/gear-weapons-0.webp', armor: 'icons/gear-armor-0.webp', trinket: 'icons/gear-trinkets-0.webp' };
  const gearSrc = (it) => (it && it.art ? K().game('v05/gear/' + it.art + '.webp') : it && SLOT_ICON[it.slot] ? K().game(SLOT_ICON[it.slot]) : K().art('ui/ui-blacksmith.webp'));
  const gearImg = (it, alt = '') => `<img class="ds-art" src="${gearSrc(it)}" alt="${K().esc(alt)}" loading="lazy" decoding="async">`;
  const face = (look, alt = '') => (look ? K().sprite('v05/monsters/' + look + '.webp', alt, { game: true }) : K().icon('ui/ui-crew.webp', alt));
  const statLine = (stats, n = 2) => Object.entries(stats || {}).slice(0, n).map(([k, v]) => `+${POINT.has(k) ? v.toFixed(1) : K().fmt(Math.round(v))} ${STAT[k] || k}`).join(' · ');

  /** The frontier dungeon on each save (the newest one opened): fresh D1, 3 h D3, 20 h D13. */
  const FRONT = { fresh: 1, '3h': 3, '20h': 13 };
  const frontOf = (d) => (d.rank >= 7 ? 13 : d.rank >= 2 ? 3 : 1);
  /**
   * The ladder (LANGUAGE §3b), DRAFT NUMBERS until the economy designer's table lands:
   * grades unlock by dungeon over the 13 dungeons; the gear level cap is 15 per dungeon reached.
   */
  const GRADE_AT = { common: 1, uncommon: 2, rare: 3, epic: 5, legendary: 7, mythic: 10, absurd: 13 }; // chosen so today's golden saves stay legal
  const levelCap = (front) => 15 * front;
  const nextGrade = (front) => RAR.find((r) => GRADE_AT[r] > front);

  /**
   * The money model (DESIGN.md §0 on Tommy's merge map, LANGUAGE §2b): five currencies, one job each, named by the room
   * that spends it. Bones fold into gold. icon: kit art path. held(d) reads the save numbers.
   */
  const MONEY = [
    { id: 'gold', name: 'Gold', icon: 'ui/ui-gold.webp', job: 'Hires, rooms, and gear upgrades at the Forge', spend: ['Forge', ROOM.forge],
      held: (d) => d.gold, earn: (d) => [['Repel raids', 'the pot and hero purses'], ['Collect takings', d.takingsPerH ? K().rate(d.takingsPerH) + ' from supervisors' : 'after your first clear']],
      next: (d) => (d.forge && d.forge.max.levels ? `Forge: +${d.forge.max.levels} levels for ${K().fmt(d.forge.max.bones + d.forge.max.gold)} gold (draft numbers)` : 'Forge: opens after Dungeon 1'),
      note: 'Bones fold into gold (merge map): today\u2019s bones join this balance.' },
    { id: 'souls', name: 'Souls', icon: 'ui/ui-souls.webp', job: 'Permanent perks in the Boardroom', spend: ['Boardroom', ROOM.boardroom], lockRank: 'Opens after Dungeon 3',
      held: (d) => d.souls, earn: () => [['Down heroes in raids', 'more from bosses'], ['Collect takings', 'supervisors pay souls too']],
      next: (d) => `Next perk: ${K().fmt(d.nextNodeSouls)} souls · you have ${K().fmt(d.souls)}` },
    { id: 'redtape', name: 'Red Tape', icon: 'ui/emblem-red_tape.webp', job: 'Re-rolls and the roll multiplier on the raid board', spend: ['raid board', ROOM.raid], lockRank: 'Opens after Dungeon 2',
      held: () => null, heldText: 'per raid', earn: () => [['Every raid starts with some', 'build sites and memos add more']], next: () => 'Unused Red Tape ends with the raid' },
    { id: 'partners', name: 'Partners', icon: 'ui/cert-dividend.webp', job: 'Each one raises all income by 2%', spend: ['HQ', ROOM.hqhub], lockRank: 'Opens after Dungeon 5', prestige: true,
      held: (d) => d.partners || 0, earn: (d) => [['Sell the company (Buyout)', d.partnerOffer ? `today: +${d.partnerOffer} partners` : 'opens after Dungeon 5']],
      next: (d) => (d.partnerOffer ? `Sell now: +${d.partnerOffer} partners · +${2 * d.partnerOffer}% income` : 'Buyout opens after Dungeon 5') },
    { id: 'gems', name: 'Gems', icon: 'ui/stat-gems.webp', job: 'Premium: chests and extras at the Treasury', spend: ['Treasury', ROOM.treasury],
      held: (d) => d.gems, earn: () => [['Earned free', 'first clears, champions, the Memo from the Board'], ['This week, free', 'about 20 gems (draft numbers)'], ['Or buy more', 'the store is in the Treasury']],
      next: (d) => `Rare Chest: 40 gems · you have ${K().fmt(d.gems)}` },
  ];
  const moneyIcon = (m, alt = '') => K().icon(m.icon, alt);
  /** Whether a resource is open on this save (the live unlock schedule, read from the save). */
  const isOpen = (m, d) => {
    const f = frontOf(d);
    if (m.id === 'souls') return f >= 3 || d.nodes > 0;
    if (m.id === 'redtape') return f >= 2;
    if (m.id === 'partners') return f >= 6;
    return true;
  };
  function wrow(m, d, K) {
    const open = isOpen(m, d);
    const held = m.held(d);
    const amt = !open ? `<span class="wl-amt is-lock">${K.esc(m.lockRank || 'Opens later')}</span>`
      : held == null ? `<span class="wl-amt" style="font:800 var(--t-caption)/1.2 var(--f-body)">${K.esc(m.heldText)}</span>` : `<span class="wl-amt">${K.num(held)}</span>`;
    const earn = m.earn(d).map(([a, b]) => `<span><b>${K.esc(a)}</b> · ${K.esc(b)}</span>`).join('');
    return `<button type="button" class="wl-row ds-press${open ? '' : ' is-locked'}" data-act="pick" data-m="${m.id}" aria-expanded="false" aria-controls="wl-${m.id}">` +
      `${moneyIcon(m, '')}<span><b>${K.esc(m.name)}</b><small>${K.esc(m.job)}</small></span>${amt}</button>` +
      `<div class="wl-more" id="wl-${m.id}" hidden><span class="wl-k">Earn</span>${earn}<span class="wl-k">Next</span><span>${K.esc(open ? m.next(d) : (m.lockRank || '') + ': ' + m.job.toLowerCase())}</span>` +
      (m.note ? `<span>${K.esc(m.note)}</span>` : '') + (m.id === 'gems' ? `<button type="button" class="ds-btn ds-btn--secondary ds-press k-stack" data-goto-room="${ROOM.shop}"><span>Sponsored memo · +5 gems</span><span class="k-btn-sub">Optional · once a day</span></button>` : '') + (m.prestige && open && d.partnerOffer ? K.prestige({ partners: d.partners || 0, pct: 2 * (d.partners || 0), gain: d.partnerOffer, gainPct: 2 * d.partnerOffer, attrs: `data-goto-room="${ROOM.hqhub}"` }) : '') + `</div>`;
  }
  function sheetBody(d, K) {
    return `<div class="wl-list" style="margin-top:12px">${MONEY.map((m) => wrow(m, d, K)).join('')}</div>` +
      `<div class="k-dock"><button type="button" class="ds-btn ds-btn--primary ds-press k-stack" id="wl-go" data-goto-room=""><span id="wl-go-t">Spend</span><span class="k-btn-sub" id="wl-go-s"></span></button></div>`;
  }
  const GO_LABEL = { gold: 'Spend gold at the Forge', souls: 'Spend souls in the Boardroom', redtape: 'Use it on the raid board', partners: 'See Partners at HQ', gems: 'Open the Treasury' };
  const GO_SUB = { gold: 'Or hire at the Tavern, build in Dungeons', souls: 'Permanent perks for the whole company', redtape: 'Starts the next raid', partners: 'Sell now estimate and what each one does', gems: 'Gem chests and the store' };
  function pick(id, screen, K, d) {
    screen.querySelectorAll('.wl-row').forEach((r) => { const on = r.dataset.m === id; r.setAttribute('aria-expanded', String(on)); const more = screen.querySelector('#wl-' + r.dataset.m); if (more) more.hidden = !on; });
    const m = MONEY.find((x) => x.id === id) || MONEY[0]; const open = isOpen(m, d);
    const btn = screen.querySelector('#wl-go'); if (!btn) return;
    btn.dataset.gotoRoom = open ? m.spend[1] : '';
    btn.setAttribute('aria-disabled', String(!open));
    screen.querySelector('#wl-go-t').textContent = open ? GO_LABEL[m.id] : `${m.name}: ${m.lockRank}`;
    screen.querySelector('#wl-go-s').textContent = open ? GO_SUB[m.id] : 'It appears here when it opens';
    const el = screen.querySelector(`[data-m="${m.id}"]`); el && el.scrollIntoView({ block: 'nearest' });
  }
  const walletSheet = (d, K) => K.sheet('k-wallet', 'Wallet', sheetBody(d, K), { why: 'Five currencies, one job each. Tap one for where it comes from.', tall: true });
  /** Every lane-3 room: a HUD stub opens the real wallet on its own currency. */
  function wireWallet(screen, K, d) {
    screen.__l3d = d; if (screen.__l3w) return; screen.__l3w = true;
    screen.addEventListener('click', (e) => { const c = e.target.closest('.ds-coin[data-cur]'); if (c && screen.querySelector('#k-wallet .wl-row')) setTimeout(() => pick(c.dataset.cur, screen, K, screen.__l3d), 0);
      const r = e.target.closest('.wl-row[data-m]'); if (r && !(window.ROOM.act && window.ROOM.act.pick)) pick(r.dataset.m, screen, K, screen.__l3d); });
  }
  /** Back names where you came from (LANGUAGE §5 rule 5): ?from=hq returns to the HQ desk, else the Town. */
  const back = () => (new URLSearchParams(location.search).get('from') === 'hq' ? ['HQ', '../hq-desk/index.html'] : ['Town', '../../lane1/town/index.html']);

  window.L3 = { D, RAR, LETTER, STAT, POINT, cap, ROOM, gearSrc, gearImg, face, statLine, MONEY, moneyIcon, isOpen, FRONT, frontOf, GRADE_AT, levelCap, nextGrade, walletSheet, walletPick: pick, wireWallet, back,
    rarStyle: (r) => `--rc:var(--r-${r === 'absurd' ? 'mythic' : r})` };
})();
