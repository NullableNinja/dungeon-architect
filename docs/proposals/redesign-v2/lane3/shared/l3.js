/* Redesign v2 · Lane 3 (gear and money) · shared helpers for the five room prototypes.
 * Loaded after l3-data.js and before kit.js; everything that draws uses window.K lazily (kit.js defines it later). */
(function () {
  'use strict';
  const D = window.L3DATA;
  const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd'];
  const LETTER = { common: 'C', uncommon: 'U', rare: 'R', epic: 'E', legendary: 'L', mythic: 'M', absurd: 'A' };
  const STAT = { hp: 'HP', atk: 'Attack', mag: 'Magic', def: 'Defence', res: 'Resistance', spd: 'Speed', crit: 'Crit', critdmg: 'Crit damage', dodge: 'Dodge', goldfind: 'Gold find' };
  const POINT = new Set(['crit', 'critdmg', 'dodge', 'goldfind']);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  /** Cross-room paths (ROOMS.md ids). From a lane3/<room>/index.html page. */
  const ROOM = {
    gear: '../gear/index.html', forge: '../forge/index.html', treasury: '../treasury/index.html', hq: '../hq-desk/index.html', wallet: '../wallet/index.html',
    tavern: '../../lane2/tavern/index.html', crew: '../../lane2/crew/index.html', monster: '../../lane2/monster-file/index.html',
    strategy: '../../lane4/strategy-board/index.html', hqhub: '../../lane4/hq/index.html', boardMeeting: '../../lane5/board-meetings/index.html',
    competitor: '../../lane5/competitor-analysis/index.html', raid: '../../lane1/raid/index.html', caseFiles: '../../lane4/case-files/index.html',
  };
  const K = () => window.K;
  const gearSrc = (it) => (it && it.art ? K().game('v05/gear/' + it.art + '.webp') : K().art('ui/ui-blacksmith.webp'));
  const gearImg = (it, alt = '') => `<img class="ds-art" src="${gearSrc(it)}" alt="${K().esc(alt)}" loading="lazy" decoding="async">`;
  const face = (look, alt = '') => (look ? K().sprite('v05/monsters/' + look + '.webp', alt, { game: true }) : K().icon('ui/ui-crew.webp', alt));
  const statLine = (stats, n = 2) => Object.entries(stats || {}).slice(0, n).map(([k, v]) => `+${POINT.has(k) ? v.toFixed(1) : K().fmt(Math.round(v))} ${STAT[k] || k}`).join(' · ');

  /**
   * The money model (DESIGN.md §0): one job per resource, named by the room that spends it. Order = the wallet's order.
   * icon: kit art path, or {game: 'v05/...'} for game art. held(d) reads the save numbers.
   */
  const MONEY = [
    { id: 'gold', group: 'Everyday money', name: 'Gold', icon: 'ui/ui-gold.webp', job: 'Hires, upgrades, rooms', spend: ['Tavern', ROOM.tavern],
      held: (d) => d.gold, earn: (d) => [['Repel raids', 'the pot and hero purses'], ['Collect takings', d.takingsPerH ? K().rate(d.takingsPerH) + ' from supervisors' : 'after your first clear']],
      next: (d) => (d.chests ? `Supply Crate: ${K().fmt(d.chests[0].price)} gold` : '') },
    { id: 'bones', group: 'Room money', name: 'Bones', icon: 'ui/stat-bones.webp', job: 'Gear upgrades at the Forge', spend: ['Forge', ROOM.forge], lock: (d) => (d.rank < 1 ? 'Opens after Dungeon 1' : null),
      held: (d) => d.bones, earn: () => [['Every raid', 'each step, battle and downed hero'], ['Salvage spare gear', 'at the Forge']],
      next: (d) => (d.forge && d.forge.max.levels ? `Forge: +${d.forge.max.levels} levels for ${K().fmt(d.forge.max.bones)} bones` : 'Forge: nothing worn yet') },
    { id: 'souls', group: 'Room money', name: 'Souls', icon: 'ui/ui-souls.webp', job: 'Strategy Board perks', spend: ['Strategy Board', ROOM.strategy], lockRank: 'Opens after Dungeon 3',
      held: (d) => d.souls, earn: (d) => [['Down heroes in raids', 'one soul per hero, more from bosses'], ['Collect takings', 'supervisors pay souls too']],
      next: (d) => `Next node: ${K().fmt(d.nextNodeSouls)} souls · you have ${K().fmt(d.souls)}` },
    { id: 'gems', group: 'Room money', name: 'Gems', icon: 'ui/stat-gems.webp', job: 'Gem chests at the Treasury', spend: ['Treasury', ROOM.treasury],
      held: (d) => d.gems, earn: () => [['First clears and champions', 'a few gems each'], ['Daily Briefing and Case Files', 'claim on the HQ desk']],
      next: (d) => `Rare Chest: 40 gems · you have ${K().fmt(d.gems)}` },
    { id: 'intel', group: 'Room money', name: 'Intel', icon: { game: 'v05/competitor/intel_folder.webp' }, job: 'Competitor Analysis upgrades', spend: ['Competitor Analysis', ROOM.competitor], lockRank: 'Opens after 3 wins in Dungeon 4',
      held: (d) => d.intel, earn: () => [['Competitor Analysis visits', 'Intel for every day you survive']], next: () => 'Cheapest node: see Competitor Analysis' },
    { id: 'pass', group: 'Passes', name: 'Free-hire pass', icon: 'ui/stamp-hired.webp', job: 'One free Tavern hire', spend: ['Tavern', ROOM.tavern], draftName: 'today "Exit Interview voucher"',
      held: (d) => d.exitVouchers, earn: () => [['Exit interviews', 'a monster that leaves can leave a pass']], next: () => 'Spent on your next hire, the dearest first' },
    { id: 'travel', group: 'Passes', name: 'Travel Voucher', icon: { game: 'v05/competitor/intel_keycard.webp' }, job: 'One Competitor Analysis visit', spend: ['Competitor Analysis', ROOM.competitor], lockRank: 'Opens after 3 wins in Dungeon 4',
      held: (d) => d.travelVouchers, earn: () => [['One a day', 'while Competitor Analysis is open; they wait for you']], next: () => 'A visit takes one voucher' },
    { id: 'redtape', group: 'Raid tokens', name: 'Red Tape', icon: 'ui/emblem-red_tape.webp', job: 'Nudge a raid die by one', spend: ['Defend', ROOM.raid], lockRank: 'Opens after Dungeon 2',
      held: () => null, heldText: '1 per raid · up to 3', earn: () => [['Every raid starts with 1', 'build sites and memos add more']], next: () => 'Unused tokens end with the raid' },
  ];
  const moneyIcon = (m, alt = '') => (typeof m.icon === 'string' ? K().icon(m.icon, alt) : `<img class="ds-art" src="${K().game(m.icon.game)}" alt="${K().esc(alt)}" loading="lazy" decoding="async">`);
  /** Whether a resource is open on this save (the live game's unlock schedule, read from the save's rank and departments). */
  const isOpen = (m, d) => {
    if (m.id === 'souls') return d.rank >= 2 || d.nodes > 0;
    if (m.id === 'intel' || m.id === 'travel') return d.rank >= 7;
    if (m.id === 'redtape') return d.rank >= 2;
    if (m.id === 'bones') return d.rank >= 2 || d.bones > 0;
    return true;
  };

  function wrow(m, d, K) {
    const open = isOpen(m, d);
    const held = m.held(d);
    const amt = !open ? `<span class="wl-amt is-lock">${K.esc(m.lockRank || 'Opens later')}</span>`
      : held == null ? `<span class="wl-amt" style="font:800 var(--t-caption)/1.2 var(--f-body)">${K.esc(m.heldText)}</span>` : `<span class="wl-amt">${K.fmt(held)}</span>`;
    const earn = m.earn(d).map(([a, b]) => `<span><b>${K.esc(a)}</b> · ${K.esc(b)}</span>`).join('');
    return `<button type="button" class="wl-row ds-press${open ? '' : ' is-locked'}" data-act="pick" data-m="${m.id}" aria-expanded="false" aria-controls="wl-${m.id}">` +
      `${moneyIcon(m, '')}<span><b>${K.esc(m.name)}</b><small>${K.esc(m.job)}</small></span>${amt}</button>` +
      `<div class="wl-more" id="wl-${m.id}" hidden><span class="wl-k">Earn</span>${earn}<span class="wl-k">Next</span><span>${K.esc(open ? m.next(d) : (m.lockRank || '') + ': ' + m.job.toLowerCase())}</span>` +
      (m.draftName ? `<span>Draft name; ${K.esc(m.draftName)}.</span>` : '') + `</div>`;
  }
  function sheetBody(d, K) {
    const groups = [...new Set(MONEY.map((m) => m.group))];
    return groups.map((g) => `<p class="ds-cap-label wl-group">${K.esc(g)}</p><div class="wl-list">${MONEY.filter((m) => m.group === g).map((m) => wrow(m, d, K)).join('')}</div>`).join('') +
      `<div class="k-dock"><button type="button" class="ds-btn ds-btn--primary ds-press k-stack" id="wl-go" data-goto-room=""><span id="wl-go-t">Spend</span><span class="k-btn-sub" id="wl-go-s"></span></button></div>`;
  }
  function pick(id, screen, K, d) {
    screen.querySelectorAll('.wl-row').forEach((r) => { const on = r.dataset.m === id; r.setAttribute('aria-expanded', String(on)); const more = screen.querySelector('#wl-' + r.dataset.m); if (more) more.hidden = !on; });
    const m = MONEY.find((x) => x.id === id); const open = isOpen(m, d);
    const btn = screen.querySelector('#wl-go');
    btn.dataset.gotoRoom = open ? m.spend[1] : '';
    btn.setAttribute('aria-disabled', String(!open));
    screen.querySelector('#wl-go-t').textContent = open ? `Spend ${m.name.toLowerCase()} at the ${m.spend[0]}`.replace('the Defend', 'a raid').replace('at the Tavern', 'at the Tavern') : `${m.name}: ${m.lockRank}`;
    screen.querySelector('#wl-go-s').textContent = open ? m.job : 'It appears here when it opens';
    const el = screen.querySelector(`[data-m="${id}"]`); el && el.scrollIntoView({ block: 'nearest' });
  }

  const walletSheet = (d, K) => K.sheet('k-wallet', 'Wallet', sheetBody(d, K), { why: 'One job each. Tap one to see where it comes from.', tall: true });
  /** Every lane-3 room: a HUD stub opens the real wallet on its own currency. */
  function wireWallet(screen, K, d) {
    screen.__l3d = d; if (screen.__l3w) return; screen.__l3w = true;
    screen.addEventListener('click', (e) => { const c = e.target.closest('.ds-coin[data-cur]'); if (c && screen.querySelector('#k-wallet .wl-row')) setTimeout(() => pick(c.dataset.cur, screen, K, screen.__l3d), 0);
      const r = e.target.closest('.wl-row[data-m]'); if (r && !(window.ROOM.act && window.ROOM.act.pick)) pick(r.dataset.m, screen, K, screen.__l3d); });
  }
  /** Back names where you came from (LANGUAGE §5 rule 5): ?from=hq returns to the HQ desk, else the Town. */
  const back = () => (new URLSearchParams(location.search).get('from') === 'hq' ? ['HQ', '../hq-desk/index.html'] : ['Town', '../../lane1/town/index.html']);

  window.L3 = { D, RAR, LETTER, STAT, POINT, cap, ROOM, gearSrc, gearImg, face, statLine, MONEY, moneyIcon, isOpen, walletSheet, walletPick: pick, wireWallet, back,
    rarStyle: (r) => `--rc:var(--r-${r === 'absurd' ? 'mythic' : r})` };
})();
