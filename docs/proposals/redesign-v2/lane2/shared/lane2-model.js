/* Lane 2 shared model: pure functions over window.L2 (lane2-data.js). No DOM. Every number here comes from the data
 * file, which the engine computed; the only logic added is presentation (sorting, advice wording, the Fill-to-6 target). */
(function () {
  'use strict';
  const L2 = window.L2;
  const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  const RAR_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
  const ROLE_LABEL = { tank: 'Tank', bruiser: 'Bruiser', caster: 'Caster', support: 'Support' };

  /** "2,603" under 10,000; "12.4K", "1.2M" above (the game's abbreviate). */
  function num(v) {
    v = Math.round(v);
    const a = Math.abs(v);
    if (a < 10000) return v.toLocaleString('en-US');
    for (const [d, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (a >= d) return (v / d).toFixed(1) + s;
    return String(v);
  }
  const pct = (a, b) => (b ? Math.round((a - b) / b * 100) : 0);
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : (many || one + 's')}`;

  function save(key) {
    const s = L2[key];
    if (!s) throw new Error('No save ' + key);
    if (!s._by) {
      s._by = new Map(s.monsters.map(m => [m.uid, m]));
      s._dn = new Map(s.dungeons.map(d => [d.n, d]));
      s.openDesks = s.dungeons.reduce((t, d) => t + Math.max(0, d.desks - d.staffed), 0);
      s.totalDesks = s.dungeons.reduce((t, d) => t + d.desks, 0);
    }
    return s;
  }
  const art = look => (look ? `../shared/monsters/${look.replace(/_\d+$/, m => m)}.webp` : '');
  const gearArt = id => (id ? `../shared/gear/${id}.webp` : '');
  function monsterArt(s, m) {
    const p = `../shared/monsters/${m.look}.webp`;
    return m.look && m.look.startsWith('brimstone_golem_doorman') ? '../shared/monsters/brimstone_golem_doorman.webp' : p;
  }

  /** Is this monster idle (in the break room)? */
  const idle = m => !m.post;
  const dungeonName = (s, n) => (s._dn.get(n) || {}).name || `Dungeon ${n}`;
  const postLabel = (s, m) => (m.post ? `D${m.post.n} · ${m.post.place}` : 'Idle · break room');

  /**
   * L2 merge advice (P-L2-2): a Merger is "worth doing" when it empties no desk (the engine's own emptied count), or the
   * company has more monsters than desks. The rule itself (who can merge, the fee, the result) is the engine's.
   */
  function mergeAdvice(s, m) {
    const v = m.merge;
    if (!v) return null;
    if (v.reason) return { kind: 'cannot', text: v.reason, copies: m.copies };
    const keep = s._by.get(v.keep), donors = v.donors.map(u => s._by.get(u));
    const surplus = s.staff > s.totalDesks;
    const worth = v.emptied === 0 || surplus;
    const after = v.keepAfter, before3 = v.threeBefore;
    return {
      kind: worth ? 'worth' : 'hold', keep, donors, fee: v.fee, to: v.to, level: v.level, emptied: v.emptied, vouchers: v.vouchers,
      keepBefore: v.keepBefore, keepAfter: after, threeBefore: before3, gearBack: v.gearBack,
      headline: worth
        ? (v.emptied === 0 ? `Worth doing: ${donors.map(d => d.name).join(' and ')} ${donors.every(idle) ? 'are idle' : 'leave no desk empty'}` : `Worth doing: you have ${s.staff - s.totalDesks} more monsters than desks`)
        : `Hold: ${plural(v.emptied, 'post')} would go empty and Power drops ${num(before3)} → ${num(after)}`,
    };
  }
  /** Keepers whose Merger is worth doing (one stamp per three of a kind, on the one who stays). */
  function worthKeepers(s) {
    const out = new Set();
    for (const m of s.monsters) { const a = mergeAdvice(s, m); if (a && a.kind === 'worth' && a.keep.uid === m.uid) out.add(m.uid); }
    return out;
  }

  /** One advice line for the file's Overview, from the save's own facts. */
  function adviceLine(s, m) {
    if (idle(m)) {
      const open = s.dungeons.filter(d => d.staffed < d.desks);
      return open.length ? `Idle. ${dungeonName(s, open[0].n)} has ${plural(open[0].desks - open[0].staffed, 'empty post')}.` : 'Idle. Every post is filled.';
    }
    const peers = s.monsters.filter(x => x.post && x.post.n === m.post.n && x.role === m.role).sort((a, b) => b.power - a.power);
    const rank = peers.findIndex(x => x.uid === m.uid) + 1;
    const a = mergeAdvice(s, m);
    if (a && a.kind === 'worth') return a.headline + '.';
    return rank === 1 ? `Strongest ${ROLE_LABEL[m.role]} in D${m.post.n}.` : `${ordinal(rank)} strongest ${ROLE_LABEL[m.role]} of ${peers.length} in D${m.post.n}.`;
  }
  const ordinal = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');

  const SORTS = {
    power: { label: 'Power', line: 'Strongest first', cmp: (a, b) => b.power - a.power },
    weakest: { label: 'Weakest', line: 'Weakest first: who to merge or bench', cmp: (a, b) => a.power - b.power, proposal: 'P-L2-3' },
    level: { label: 'Level', line: 'Highest level first', cmp: (a, b) => b.level - a.level || b.power - a.power },
    rarity: { label: 'Rarity', line: 'Mythic to common', cmp: (a, b) => RAR.indexOf(b.rarity) - RAR.indexOf(a.rarity) || b.power - a.power },
    type: { label: 'Type', line: 'Duplicates side by side', cmp: (a, b) => a.typeName.localeCompare(b.typeName) || RAR.indexOf(b.rarity) - RAR.indexOf(a.rarity) || b.power - a.power },
    post: { label: 'Dungeon', line: 'Frontier first, break room last', cmp: (a, b) => (b.post ? b.post.n : -1) - (a.post ? a.post.n : -1) || b.power - a.power },
  };

  /**
   * The Staff sheet's plan. "Fill every desk" (P-L2-1 default): the frontier's open desks plus up to 6 a cleared dungeon
   * (the supervisor staff-bonus cap); "Fill all" every desk. Costs are the engine's quotes from the data file.
   */
  function staffPlan(s) {
    const rows = s.dungeons.slice().reverse().map(d => {
      const role = d.n === s.frontier && !d.cleared ? 'Frontier' : d.cleared ? (d.interim ? 'Cleared · interim' : d.supervised ? 'Cleared · supervised' : 'Cleared') : 'Open';
      const want = role === 'Frontier' ? d.desks : Math.min(6, d.desks);
      return { d, role, want, gap: Math.max(0, want - d.staffed), allGap: Math.max(0, d.desks - d.staffed), bonus: Math.min(6, d.staffed) };
    });
    return {
      rows,
      fill: { posted: s.fillTo6.posted, hires: s.fillTo6.n, gold: s.fillTo6.gold, gap: s.fillTo6.gap },
      all: { posted: s.staffAll.posted, hires: s.staffAll.hires, gold: s.staffAll.gold },
    };
  }

  /** LANGUAGE §3b draft rungs (until the economy table lands): level cap ~15 per dungeon cleared-to; grades unlock
   *  doc 70 / LANGUAGE §3b economy table: cap 15 per dungeon to D7 then +10 (160 at D13); common D1, uncommon D3, rare D5, epic D7, legendary D9, mythic D11, absurd D13 (gear only). Marked "draft numbers" wherever shown. */
  const DRAFT = { cap: n => (n <= 7 ? 15 * n : 100 + 10 * (n - 7)), grade: { common: 1, uncommon: 3, rare: 5, epic: 7, legendary: 9, mythic: 11, absurd: 13 } };
  window.L2M = { DRAFT, save, num, pct, plural, RAR, RAR_LABEL, ROLE_LABEL, monsterArt, gearArt, idle, dungeonName, postLabel, mergeAdvice, worthKeepers, adviceLine, SORTS, staffPlan, ordinal };
})();
