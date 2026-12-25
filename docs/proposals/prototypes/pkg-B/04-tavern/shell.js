/*
 * The shell, as one mountable piece for the prototypes: the 52 px HUD (rank ring, gold / souls / gems with +, menu),
 * the menu pop-over, the wallet sheet behind each +, and the 64 px five-slot bar with Defend raised.
 * In the game this is Navigation.tsx + the V04App header rebuilt on the ds- classes (PROPOSAL.md §2).
 */
(function () {
  'use strict';
  const DS = window.DS;
  const TABS = [
    { id: 'town', label: 'Town', art: '../shared/tiles/basement-start.webp' },
    { id: 'dungeons', label: 'Dungeons', art: '../shared/ui/ui-dungeons.webp' },
    { id: 'defend' },
    { id: 'crew', label: 'Crew', art: '../shared/ui/ui-crew.webp' },
    { id: 'hq', label: 'HQ', art: '../shared/ui/ui-company.webp' },
  ];
  const DEFEND = {
    ready: ['Defend', 'Risky', 'Start the next raid. Threat: risky'],
    resume: ['Resume', 'Raid 4 · lap 2', 'Resume the raid in progress'],
    collect: ['Defend', 'Collect first', 'Collect the last raid, then start the next'],
    blocked: ['Defend', 'Needs staff', 'Blocked: the boss room has no staff. Tap to staff it'],
  };
  const COINS = {
    gold: { name: 'Gold', art: '../shared/ui/ui-gold.webp' },
    souls: { name: 'Souls', art: '../shared/ui/ui-souls.webp' },
    gems: { name: 'Gems', art: '../shared/ui/stat-gems.webp' },
    bones: { name: 'Bones', art: '../shared/ui/stat-bones.webp' },
  };
  const WALLET = {
    gold: { earn: [['Repel raids', '../shared/ui/ui-roll.webp', 'Defend'], ['Supervisor pay', '../shared/company/objective_collect.webp', 'Dungeons'], ['Sell spare gear', '../shared/ui/ui-blacksmith.webp', 'Town']],
      spend: [['Hire monsters', '../shared/ui/ui-tavern.webp', 'Town'], ['Company training', '../shared/ui/stat-might.webp', 'HQ'], ['Rooms and traps', '../shared/ui/ui-dungeons.webp', 'Dungeons']] },
    souls: { earn: [['Knock out heroes', '../shared/ui/stat-attack.webp', 'Defend'], ['Daily Briefing', '../shared/ui/emblem-goal_today.webp', 'HQ']], spend: [['Monster levels', '../shared/ui/ui-crew.webp', 'Crew'], ['Merge paperwork', '../shared/company/objective_merge.webp', 'Crew']] },
    gems: { earn: [['Dungeon stars', '../shared/company/renewal_star.webp', 'Dungeons'], ['Case Files', '../shared/company/objective_win.webp', 'HQ']], spend: [['Treasury crates', '../shared/ui/stat-chest.webp', 'Town'], ['Rush a review', '../shared/ui/stat-promotion.webp', 'HQ']] },
    bones: { earn: [['Salvage gear', '../shared/ui/ui-blacksmith.webp', 'Town']], spend: [['Forge upgrades', '../shared/ui/ui-blacksmith.webp', 'Town']] },
  };

  DS.mountShell = (app, opts = {}) => {
    const o = Object.assign({ tab: 'town', defend: 'ready', gold: 912200, souls: 211, gems: 18, bones: null, compact: false }, opts);
    const coins = ['gold', 'souls', 'gems'].concat(o.bones !== null ? ['bones'] : []);
    const hud = document.createElement('header'); hud.className = 'ds-hud';
    hud.innerHTML = `<button type="button" class="ds-rank ds-press" aria-label="Career: Vice President, rank 7, review 3 of 5">
        <span class="ds-ring" style="--v:.6"><img class="ds-art" src="../shared/ui/rank-rank_7.webp" alt=""></span><span class="ds-rank-n">7</span></button>
      <div class="ds-wallet">${coins.map((k) => `<button type="button" class="ds-coin ds-press" data-coin="${k}" aria-label="${COINS[k].name}: get more">
        <span class="ds-coin-stub"><img class="ds-art" src="${COINS[k].art}" alt=""><span class="ds-coin-n"></span><span class="ds-coin-plus">${DS.icon('plus')}</span></span></button>`).join('')}</div>
      <button type="button" class="ds-menu ds-press" aria-label="Menu" aria-haspopup="menu" aria-expanded="false"><span>${DS.icon('menu')}</span></button>`;
    const bar = document.createElement('nav'); bar.className = 'ds-bar5'; bar.setAttribute('aria-label', 'Main');
    bar.innerHTML = TABS.map((t) => t.id === 'defend'
      ? `<button type="button" class="ds-defend ds-press${o.compact ? ' ds-defend--compact' : ''}" data-tab="defend" aria-describedby="ds-defend-status"><b></b><small id="ds-defend-status"></small></button>`
      : `<button type="button" class="ds-tab ds-press" data-tab="${t.id}"><img class="ds-art" src="${t.art}" alt=""><span>${t.label}</span></button>`).join('');
    app.appendChild(hud); app.appendChild(bar);
    const odo = {}; coins.forEach((k) => { odo[k] = new DS.Odometer(hud.querySelector(`[data-coin="${k}"] .ds-coin-n`), o[k]); });

    const shell = { hud, bar, odo, tab: o.tab, coinEl: (k) => hud.querySelector(`[data-coin="${k}"]`) };
    shell.setTab = (id, silent) => {
      bar.querySelectorAll('.ds-tab').forEach((b) => { if (b.dataset.tab === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      shell.tab = id; if (!silent) { DS.sound('tap'); DS.haptic('tick', bar.querySelector(`[data-tab="${id}"]`)); }
    };
    shell.setDefend = (state) => {
      const d = bar.querySelector('.ds-defend'); const [w, s, name] = DEFEND[state]; d.dataset.state = state; d.querySelector('b').textContent = w; d.querySelector('small').textContent = s;
      d.setAttribute('aria-label', name); if (state === 'blocked') d.setAttribute('aria-disabled', 'true'); else d.removeAttribute('aria-disabled');
    };
    shell.setBadge = (id, html) => { const b = bar.querySelector(`[data-tab="${id}"]`); b.querySelector('.ds-badge')?.remove(); if (html) b.insertAdjacentHTML('beforeend', html); };
    shell.setTab(o.tab, true); shell.setDefend(o.defend);
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      if (b.dataset.tab === 'defend') { if (b.dataset.state === 'blocked') { DS.nope(b); o.onDefend && o.onDefend('blocked', b); return; } DS.sound('stamp'); DS.haptic('heavy', b); o.onDefend && o.onDefend(b.dataset.state, b); return; }
      if (b.dataset.tab === shell.tab) return; const from = shell.tab; shell.setTab(b.dataset.tab); o.onTab && o.onTab(b.dataset.tab, from);
    });

    /* menu pop-over: Settings, Handbook, Everything A to Z, Clock out (with what it does), Save code */
    const scrim = document.createElement('div'); scrim.className = 'ds-scrim ds-scrim--clear'; scrim.hidden = true;
    const menu = document.createElement('div'); menu.className = 'ds-popover'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Menu');
    menu.style.cssText = 'top:56px;right:6px;--ox:100%;--oy:0%';
    menu.innerHTML = [['Settings', 'Sound, vibration, motion, text size', '../shared/ui/ui-settings.webp'], ['Handbook', 'How every room works', '../shared/ui/ui-handbook.webp'],
      ['Everything, A to Z', 'Find any department or rule', '../shared/ui/ui-help.webp'], ['Clock out', 'End the shift; a one-page report waits next time', '../shared/company/briefing_claimed.webp'],
      ['Save code', 'Back up or move your company', '../shared/ui/ui-lock.webp']]
      .map(([b, s, a]) => `<button type="button" class="ds-opt ds-press" role="menuitem"><img class="ds-art" src="${a}" alt=""><span><b>${b}</b><small>${s}</small></span>${DS.icon('next')}</button>`).join('');
    app.appendChild(scrim); app.appendChild(menu);
    const mb = hud.querySelector('.ds-menu');
    shell.closeMenu = () => { menu.classList.remove('is-open'); scrim.classList.remove('is-open'); mb.setAttribute('aria-expanded', 'false'); setTimeout(() => { scrim.hidden = true; }, DS.ms(160)); };
    shell.openMenu = () => { scrim.hidden = false; void scrim.offsetWidth; menu.classList.add('is-open'); mb.setAttribute('aria-expanded', 'true'); DS.sound('flip'); DS.haptic('tick', mb); setTimeout(() => menu.querySelector('button').focus({ preventScroll: true }), DS.ms(40)); };
    mb.addEventListener('click', () => (menu.classList.contains('is-open') ? shell.closeMenu() : shell.openMenu()));
    scrim.addEventListener('click', shell.closeMenu);
    menu.addEventListener('click', (e) => { if (e.target.closest('.ds-opt')) { DS.sound('tap'); shell.closeMenu(); o.onMenu && o.onMenu(e.target.closest('.ds-opt').querySelector('b').textContent); } });
    menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { shell.closeMenu(); mb.focus(); } });

    /* wallet sheet behind every + */
    const wScrim = document.createElement('div'); wScrim.className = 'ds-scrim'; wScrim.hidden = true;
    const sheet = document.createElement('section'); sheet.className = 'ds-sheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'ds-wallet-title');
    app.appendChild(wScrim); app.appendChild(sheet);
    shell.openWallet = (k) => {
      const c = COINS[k]; const w = WALLET[k];
      const tiles = (list) => list.map(([t, a, where]) => `<button type="button" class="ds-card ds-row ds-press" style="grid-template-columns:40px 1fr auto"><img class="ds-art" src="${a}" alt="">
        <span><span class="ds-row-title">${t}</span><span class="ds-row-meta" style="display:block">${where}</span></span><span class="ds-btn ds-btn--secondary" style="min-height:36px;padding:0 12px" aria-hidden="true">Go</span></button>`).join('');
      sheet.innerHTML = `<button type="button" class="ds-handle" data-hit="44" aria-label="Close ${c.name}"></button>
        <div class="ds-ov-head"><img class="ds-art" src="${c.art}" alt="" style="width:56px;height:56px"><div style="flex:1"><h2 class="ds-h1" id="ds-wallet-title" tabindex="-1">${c.name}</h2>
        <div class="ds-h-display ds-num">${DS.fmt(odo[k] ? odo[k].value : 0)}</div></div><button type="button" class="ds-close ds-press" aria-label="Close">${DS.icon('close')}</button></div>
        <div class="ds-ov-body" style="display:grid;gap:8px"><div class="ds-cap-label">Earn here</div>${tiles(w.earn)}<div class="ds-cap-label" style="margin-top:6px">Spend here</div>${tiles(w.spend)}</div>`;
      sheet.style.height = 'auto';
      const close = DS.openSheet(sheet, wScrim); sheet.querySelector('.ds-close').onclick = close; wScrim.onclick = close; DS.dragToClose(sheet);
      return close;
    };
    hud.addEventListener('click', (e) => { const c = e.target.closest('[data-coin]'); if (c) { DS.sound('tap'); DS.haptic('light', c); (o.onPlus || shell.openWallet)(c.dataset.coin); } });
    app.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet._close) sheet._close(); });
    return shell;
  };
})();
