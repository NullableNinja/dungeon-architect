# 73 — Monetization and platform: gems, ad-free, stores and accounts

**Status:** PROPOSAL, 2026-12-26 UTC. **Owner:** the monetization and platform planner (Claude), for the lead developer.
**Approval:** Tommy. Nothing here changes the shipping game (v0.30.0), and no external account has been created or
configured. Every price, rate and fee below is a proposal or an estimate; fees and store rules change, so each one is
re-checked on the day Tommy signs up.

**Tommy's decision (2026-12-26, verbatim):** "I do want gems, few are earned in game and I want people to buy them as
well as ad free so that I can make SOME money." Recorded in [doc 43](43_V1_PLAN.md) (the last 2026-12-26 rows): gems
stay the premium currency, rarely earned in play and purchasable, and an ad-free purchase is offered.

**Depends on, and must line up with:** doc 70 (economy v2, one progression curve, branch `claude/economy-v2`), doc 71
(Endless Dungeon and async PvP, which needs a backend, branch `claude/endless-pvp`), doc 72 (weekly live events and
mini-games, branch `claude/live-events`), the Redesign v2 [language](proposals/redesign-v2/LANGUAGE.md) and kit, and
[doc 46](46_PLATFORM.md) (PWA, offline, save codes). None of docs 70–72 were on the remote when this was written; the
places they decide are marked **[doc 70]**, **[doc 71]** and **[doc 72]**.

**Prototype:** [docs/proposals/redesign-v2/shop/index.html](proposals/redesign-v2/shop/index.html). It opens as a
static file and shows the gem shop, the ad-free offer, a rewarded-ad prompt, the wallet and a free player's gem rewards.

Contents: 0 Decisions for Tommy · 1 What gems buy · 2 Ads and ad-free · 3 Platform options · 4 Backend, receipts and
accounts · 5 Compliance and trust · 6 Save and account migration · 7 Estimates · 8 What Tommy sets up himself ·
9 Hand-offs to the other designs · 10 Open risks

---

## 0. Decisions for Tommy

Each has a recommendation. Nothing on this list is built until Tommy answers.

| # | Decision | Recommendation |
|---|---|---|
| T1 | **The PvP fairness rule** (§1.1): gems never buy anything that changes a PvP result. | Approve as a binding rule, the same standing as Priya's ethics rules. |
| T2 | **Gems never buy a random reward** (§1.2, §5.1). Today gems buy the Rare and Legendary Chests (random gear) and the Hiring and Mythic Contracts (random recruits, and power). Once gems are sold, those are paid loot boxes, banned in Belgium, restricted for minors in Brazil and pushed to an M rating in Australia. | Move those four to earned currencies or earned tickets before gems are sold. Gems buy only things whose contents are shown before you pay. |
| T3 | **Red Tape and extra rolls for gems** (§1.4). Doc 51 forbids a paid reroll; Red Tape *is* a reroll. | Gems buy **event rolls only, with their prize odds shown** (no Red Tape for gems in raids or in PvP). Or keep the doc 51 rule whole and sell no rolls. |
| T4 | **Doc 51's "no currency can be bought"** is superseded by your 2026-12-26 decision for gems only. | Record the supersession; every other doc 51 ethics rule stays. |
| T5 | **Ad-free style** (§2.3). | One-time purchase that removes every ad prompt and **pays ad bonuses automatically at the full rate, inside the same daily limits** a free player has. |
| T6 | **Platform path** (§3). | **(c) Both, in phases:** native Android first, then iOS, through Capacitor with store purchases and rewarded ads; the PWA stays as a free web build with no ads and no web shop at first. |
| T7 | **Backend** (§4). | One backend, shared with PvP (doc 71's recommendation, Supabase), plus RevenueCat for store receipts. Accounts optional to play, needed to buy, sync or play PvP. |
| T8 | **Price ladder** (§1.6). | Five packs from $0.99 to $49.99 (no $99.99 pack), a one-time $2.99 Welcome Packet, a 30-day Expense Account at $4.99 that does not auto-renew, and the ad-free Do Not Disturb sign at $4.99. |
| T9 | **Interstitial ads** (§2.1). | None, ever. Rewarded ads only, opt-in, capped at 8 a day. |
| T10 | **Age rating target** (§5.2). | 12+ / Teen; not designed for children, so not in Google's Families programme. Needs T2. |
| T11 | **Seller identity** (§8). | Decide individual or company account before signing up: an individual account shows your legal name as the seller on both stores. A company needs a D-U-N-S number for Apple (free, days to weeks). |
| T12 | **Today's earned gems** (§6.3). | Every gem already earned is kept when the economy changes. |

---

## 1. What gems buy

### 1.1 The rule: no PvP power

> **Gems never buy anything that changes the result of a PvP fight.** Not a stat, not a monster, not a piece of gear,
> not a trap, not a layout option, not a roll, not a retry, and not a currency that buys any of those. Rewarded ads
> follow the same rule.

How it holds when the Endless Dungeon (the PvP dungeon) is fed by every main-game upgrade **[doc 71]**:
1. **Nothing gems buy is a PvP input.** Cosmetics change how a board looks, never its tiles, traps, odds or monsters.
2. **Speed does not equal PvP strength.** Gems buy time skips in the main game (§1.3), and main-game power feeds the
   Endless Dungeon. So PvP must match by a power rating or a bracket (doc 71's call), so a player who spends to go
   faster meets harder opponents, not weaker ones. If doc 71 does not match by power, time skips are capped at a level
   that keeps a spender within the free player's weekly progress range (proposal: at most 4 h of takings a day).
3. **PvP rewards are not sold.** Ladder rewards, titles and PvP-only cosmetics are earned only.
4. **Audit:** every new gem item states "PvP effect: none" in its data row; a test asserts no item with a gem price
   writes to a PvP input field (Codex's contract review, when assigned).

### 1.2 What gems may buy, and what they never buy

| Bucket | Examples | PvP effect | Notes |
|---|---|---|---|
| **Cosmetics** (the main sink) | Endless Dungeon board skins and tile sets ("Tax Season", "Open-plan Crypt"); monster uniforms; die skins; office décor in Town; nameplates and raid frames; a PvP banner (looks only) | none | Biggest bucket. Each is shown in full before you pay. Some are also earnable from events and the album, so free players own some. |
| **Endless Dungeon slots** | A fourth, fifth… saved layout; a second showcase board to keep a layout you're not using | none | Storage only. Every layout *option* (traps, tiles, monsters) is earned in play, never bought. |
| **Time skips (PvE)** | "Expedite": collect 2 h of supervisor takings now; finish a Forge or Careers timer | none if §1.1.2 holds | Capped (proposal: 3 a day). Never on raids or PvP. |
| **Event extras** **[doc 72]** | An extra event roll (odds shown, see T3); an event cosmetic track; the event shop restocked once | none | Every event reward a gem buys is also reachable free in the same or the next rotation (doc 51: events come back). |
| **Convenience** | Career change (today 30 gems); rename the company; extra save backups; an auto-sell filter preset | none | Small, cheap items. |
| **Never** | Monsters, gear, attribute levels, souls, Partners, Red Tape inside a raid, Endless traps or tiles, PvP entries, retries of a lost raid or PvP fight, anything random whose odds aren't shown, anything random at all (T2) | — | Doc 51: "never a paid or ad retry; never a paid reroll". |

### 1.3 Today's gems, and what changes (engine v0.30.0)

Read from `src/v04/engine` on this branch's base. These are the numbers doc 70 replaces.

| Today | Where | Proposal |
|---|---|---|
| Sources: 5 gems a daily objective (15 a day), +20 a 7-day streak | `daily.ts` `DAILY_REWARD` | The Daily Briefing folds into the Memo from the Board (doc 43). Pay gems weekly, not daily (below). |
| 25 + 5 × n gems on a dungeon's first clear; 10 a champion; 20 a promotion | `data05.ts` `GEMS` | Keep as one-time milestones **[doc 70]**. |
| 0.125 gems a supervisor-hour per dungeon (gem dust) | `data05.ts` `GEMS_PER_MANAGER_HOUR` | Remove: with 13 dungeons it mints ~39 gems a day idle, which is not "few". Grandfather any dust held. |
| 30 gems an album page | `album.ts` `PAGE_REWARD` | Keep. Moves to live events **[doc 72]**. |
| **Sinks:** Rare Chest and Legendary Chest (random gear, gems) | `treasury.ts` `CHESTS` | **T2:** price them in an earned currency (souls, or an earned chest key), keep pity visible. |
| **Sinks:** Hiring Contract 150, Mythic Contract 600 (random recruit, power) | `data07.ts` | **T2 and T1:** move to an earned hiring ticket. A mythic recruit is power and is never sold. |
| Career change 30 gems | `careers.ts` `RESPEC_GEMS` | Keep (convenience). |

Measured against the 20 h golden save (`tests/fixtures/saves/20h.json`): 17 gems in hand. The 3 h save holds 0. So
today's player sees gems, but almost no sinks they would choose; the prototype shows the new sinks.

### 1.4 Free earn rates

Target: **a free player earns about 40–60 gems a week from play, about 75–95 with the optional ads**, and can buy one
board skin or several time skips a month, without ever spending. Numbers are proposals for doc 70 to fit to the curve.

| Source | Gems | How often | A week |
|---|---|---|---|
| Memo from the Board, weekly sign-off **[doc 70/72]** | 15 | weekly | 15 |
| Live event milestones (the 3rd and 6th of 8) **[doc 72]** | 10 + 10 | weekly | 20 |
| Album page filed **[doc 72]** | 30 | ~1 every 2 weeks | 15 |
| Milestones: first clears, promotions, champions | 10–90 | one-time, a few a week early, rarer later | 0–40 |
| **Play, total** | | | **~50 (40–60)** |
| Sponsored memo (rewarded ad, §2) | 5 | 1 a day | 35 |
| **With ads** | | | **~85 (75–95)** |

What it buys at the §1.6 prices: a board skin (400) about every 6–8 weeks without ads, 4–5 weeks with; a time skip
(20) any day. That is the "meaningful use": a free player does own cosmetics and does skip a wait now and then.

### 1.5 Item prices (proposal)

Priced so a pack buys whole items (no stranded leftovers, §5.6).

| Item | Gems | ≈ money at the 420-gem pack |
|---|---|---|
| Expedite (2 h of takings) | 20 | $0.24 |
| Career change | 30 | $0.36 |
| Event roll (odds shown, T3), 3 a day max | 20 | $0.24 |
| Extra Endless layout slot | 150 | $1.78 |
| Monster uniform | 200 | $2.38 |
| Board skin / tile set | 400 | $4.75 |
| Event cosmetic track (one event) | 400 | $4.75 |

### 1.6 Price ladder (proposal)

US prices; the stores convert to local price tiers. Bonus is against the $0.99 rate (80 gems a dollar).

| Product | Price | Gems | Bonus | Store type |
|---|---|---|---|---|
| Handful of gems | $0.99 | 80 | — | consumable |
| Pouch | $4.99 | 420 | +5% | consumable |
| Strongbox | $9.99 | 900 | +13% | consumable |
| Vault | $19.99 | 1,900 | +19% | consumable |
| Treasury reserve | $49.99 | 5,000 | +25% | consumable |
| **Welcome Packet** (once per account, from the Dungeon 2 clear, in the shop only, never a pop-up) | $2.99 | 300 + one board skin | — | consumable, one-time flag on the server |
| **Expense Account**, 30 days, does not auto-renew | $4.99 | 100 now + 15 a day = 550 | — | consumable or non-renewing subscription |
| **Do Not Disturb sign** (ad-free, §2.3) | $4.99 | — (optionally +200 gems as thanks) | — | non-consumable, restorable |

- **No $99.99 pack** at launch: a small game earns trust before it earns whales. Add one only if players ask.
- **The Expense Account accrues.** Its 15 a day bank while you're away and are claimed in one go (doc 51 rule 1,
  "nothing expires that you've earned", and rule 2). A daily-login gate would break both.
- **No auto-renewing subscription at launch.** Auto-renew brings cancellation-flow rules on both stores and the
  dark-pattern risk; a 30-day pass bought again by choice is simpler and fairer.

---

## 2. Ads, and ad-free

### 2.1 Rewarded only

- **Rewarded ads only, always opt-in.** The player taps "Watch a short ad"; nothing plays without that tap.
- **No interstitials, no banners, no ad on launch, on a loss, between raids or in PvP.** (T9. A "very light" rule such
  as one interstitial every 30 minutes earns little at this scale, see §7.3, and costs the corporate-calm tone.)
- **The skip keeps the base reward.** Closing an ad early never costs what you already earned; it only drops the bonus.
- **An ad never retries a loss and never rerolls** (doc 51).
- **Caps:** 8 rewarded ads a day across all placements, each placement capped below.

| Placement | Reward | Cap a day |
|---|---|---|
| Away sheet: "Watch to double" | ×2 the idle takings (gold and souls only) | 3 |
| Live event: "+1 event roll" **[doc 72]** | one extra roll | 3 |
| Sponsored memo (wallet) | +5 gems | 1 |
| Forge or Careers timer | −30 min | 1 |

None touches PvP (§1.1): Endless Dungeon takings and PvP rewards are never doubled by an ad.

Voice: an ad is a **sponsored memo**: "A word from our sponsors. About 30 seconds. Close it whenever; the 8.0K stays."
Never "FREE!", never "Don't miss out".

### 2.2 Where ads can run

| Build | Rewarded ads | Notes |
|---|---|---|
| Android app | Yes: AdMob rewarded, with server-side verification (SSV) to the backend | Google's consent tool (UMP) for the EEA, UK and Switzerland. |
| iOS app | Yes: AdMob rewarded | Ask App Tracking Transparency only if personalised ads are wanted; non-personalised is the default proposal (fewer prompts, lower pay). |
| Web (PWA) | **No** at launch | Web rewarded ads (Google's H5 games ads) are approval-gated, fill poorly and differ from the apps. The web build simply hides ad placements; the base rewards are unchanged. |

### 2.3 Ad-free: the Do Not Disturb sign

**Recommendation (T5): remove every ad prompt and grant the ad bonuses automatically at the full rate, within the same
daily caps.**

| Option | What the buyer gets | Verdict |
|---|---|---|
| Remove prompts only | No bonuses at all; strictly worse than a free player who watches ads | No: it punishes the buyer. |
| Auto-grant at a reduced rate (e.g. 50%) | Some bonus, less than watching | No: confusing, and buyers feel short-changed. |
| **Auto-grant at the full rate, same caps** | Exactly what a free player gets by watching every ad, without watching | **Yes.** Equal to a diligent free player, so not pay-to-win; simple to explain; nothing here reaches PvP. |
| Auto-grant without caps | Unlimited doubling | No: pay-to-win in the main game. |

How it reads: the Away sheet's button becomes "Collect 16.0K gold · Do Not Disturb doubled it". The sponsored memo's
5 gems arrive with the Memo. Restorable on every device signed in to the account.

---

## 3. Platform options

### 3.1 The three paths

**(a) Native store apps, wrapping the web app with Capacitor.**
The React/Vite build runs in the platform WebView; Capacitor adds native plugins (purchases, ads, storage, sign-in).
DEC-014 already names Capacitor as the candidate after a spike.

| | |
|---|---|
| Pros | Store discovery and trust; store purchases are one tap with the player's saved payment; rewarded ads (AdMob) work properly; parental controls and refunds are the stores'; a home-screen app with protected storage (fixes doc 46's Safari 7-day clean-up). |
| Cons | Store fees; review delays and possible rejections (Apple guideline 4.2 "minimum functionality" for web wrappers: this game has enough native feel, but it is a known risk); two consoles, privacy labels, age ratings, a privacy policy, account deletion; native builds need a Mac for iOS (a cloud Mac build service works). |
| Store rules | Digital goods (gems, ad-free) **must** use the store's own purchase (Apple 3.1.1, Google Play payments policy). In the US, since 2025, apps may also link out to web purchases (court-ordered, still settling; check at sign-up). Odds must be shown for any paid random item (both stores). Restore purchases is required on iOS for non-consumables. In-app account deletion is required if accounts can be created in the app. |
| Fees | Apple: $99 a year; 15% commission under the Small Business Program (under $1M a year; enrol), else 30%. Google: $25 once; 15% on the first $1M a year, 15% on subscriptions. RevenueCat: free until $2.5K monthly tracked revenue, then 1%. AdMob: free; Google keeps its share before the payout. |
| Timeline | Native spike 3–5 days (the gate CLAUDE.md requires); Android to closed test 2–3 weeks; **new personal Google accounts must run a closed test with at least 12 testers for 14 days before production**; iOS 2–3 weeks more, reviews 1–3 days each, sometimes more rounds. |

**(b) Web-only payments (Stripe or a merchant of record on the PWA).**

| | |
|---|---|
| Pros | No store commission; no review; ships when ready; the PWA already installs and runs offline (doc 46). |
| Cons | Weak discovery (no store listing); typing card details in a game is friction, so conversion is low; **Stripe's 2.9% + 30¢ takes 33% of a $0.99 pack**; you handle sales tax and VAT yourself (or pay a merchant of record ~5% + 50¢ to do it); no rewarded-ad parity; refunds and chargebacks are yours; iOS PWA storage is fragile without installing. |
| Store rules | Don't apply. Card rules and consumer law (refunds, EU withdrawal right) do. |
| Fees | Stripe 2.9% + 30¢ (US cards; more abroad), Stripe Tax +0.5%; or a merchant of record ~5% + 50¢ with tax included. |
| Timeline | 1–2 weeks after the backend exists. |

**(c) Both.** Native apps for most players and all ads; the web build stays the fast playtest and demo channel. One
account, one gem ledger and one cloud save across them (§4). Purchases made on one platform are honoured on the others
(both stores allow consumables bought elsewhere to be used, provided they are also sold in-app).

### 3.2 Recommendation: (c), phased

Android first (DEC-014; $25, faster review), then iOS, with the PWA kept free and ad-free; a web shop only if the apps
show demand.

| Phase | What | Gate to the next phase | Build effort |
|---|---|---|---|
| **P0 Economy and shop, no money** | Doc 70's gem sources and sinks in the engine; the T2 changes (chests and contracts off gems); the Treasury gem shop with prices but "Opens with the phone apps" on packs; cosmetic data rows; the PvP-effect field and its test | Doc 44-style guards pass; Tommy plays the shop | 1–2 weeks |
| **P1 Backend and accounts** (shared with doc 71) | Optional accounts (anonymous first, then Google / Apple sign-in), cloud save, gem ledger, entitlements, account deletion | Save migration tests (§6) green; no save lost on 100 replayed migrations | 2–3 weeks (most of it shared with PvP) |
| **P2 Native spike** (CLAUDE.md gate) | Capacitor Android and iOS shells; storage persistence, offline, performance on a real low-end phone, art bundle size (~29 MB of art), back button, safe areas | Tommy sees it running on his phone; persistence survives a force-quit and an OS update | 3–5 days |
| **P3 Android release** | RevenueCat + Play Billing, AdMob rewarded with SSV, UMP consent, privacy policy, Data safety form, IARC rating, closed test (12 testers, 14 days) | Test purchases and refunds work end to end; Tommy approves the listing | 2–3 weeks + 14-day test |
| **P4 iOS release** | StoreKit via RevenueCat, Sign in with Apple, ATT (if personalised ads), privacy labels, age rating, TestFlight, review | App Review passes | 2–3 weeks + review |
| **P5 Web shop (optional)** | Stripe or a merchant of record on the PWA, same ledger | Only if apps show demand and the fee maths beat the store | 1–2 weeks |

Total to Android: about **6–9 weeks** of work plus the 14-day test; iOS about **3 more weeks**. These assume the
current agent-team pace and that doc 71's backend is built in P1, not twice.

---

## 4. Backend, receipts and accounts

**Purchases need server-side receipt validation and an account to restore them. This plan shares the backend with
PvP: doc 71's recommendation (Supabase).** One project, one auth system, one database; PvP tables and purchase tables
side by side. Tommy pays for one backend, not two.

### 4.1 Pieces

| Piece | Choice | Why |
|---|---|---|
| Auth | Supabase Auth: anonymous accounts first, linked later to Sign in with Apple and Google | Play without signing up; sign in only to buy, sync or play PvP. Apple requires Sign in with Apple when other social logins are offered. |
| Receipts | **RevenueCat** (Capacitor SDK) validates App Store and Play receipts on its servers and sends webhooks | Writing StoreKit 2 and Play Billing validation ourselves is weeks of fiddly, security-sensitive work; RevenueCat is free at our scale. |
| Gem ledger | A Supabase table, written only by a server function on a RevenueCat webhook (or a Stripe webhook later) | The server is the source of truth for **bought** gems and for entitlements. |
| Ad rewards | AdMob server-side verification callback to a server function | Stops faked ad rewards for the gem placement. |
| Cloud save | A Supabase row per account (the save envelope, compressed), with version and device stamps | Restores a company on a new phone; shares state with PvP. |

### 4.2 Tables (sketch for doc 71 to merge with its own)

- `accounts` (id, created, linked providers, region, age band, spend limit)
- `saves` (account, slot, envelope, version, device, updated) — one current, five backups
- `entitlements` (account, product, granted, source, revoked) — ad-free, Welcome Packet used, Expense Account until
- `gem_ledger` (account, delta, reason, receipt id, at) — purchases, refunds (negative), ad SSV grants
- `receipts` (store, transaction id, product, account, status) — idempotency for webhooks
- PvP tables: doc 71's

### 4.3 How bought gems reach a local-first save

1. A purchase completes in the store sheet; RevenueCat confirms it and calls our webhook; the function writes the
   ledger row and returns a signed **grant** (account, amount, id).
2. The app pulls ungranted grants on start and after a purchase, adds them to the save, and acknowledges them.
3. Gems are spent locally, offline included. The save keeps `gemsBought` and `gemsEarned` separately (the wallet shows
   both).
4. A refund arrives as a negative ledger row; the next sync removes those gems, never below zero, and never takes back
   a cosmetic already applied (a store refund is the store's call; we don't punish it in game).
5. **Honest limit:** a determined player can edit a local save and give themselves gems. That is acceptable because
   gems buy nothing that matters to anyone else (§1.1). PvP state is validated on the server by doc 71, never trusted
   from the local save.

---

## 5. Compliance and trust

### 5.1 Odds and loot boxes

- **Rule (T2): gems never buy a random reward.** That removes the paid loot-box question almost everywhere:
  - Belgium treats paid random rewards as illegal gambling;
  - the Netherlands has tried to (overturned in court in 2022, still watched);
  - Australia rates games with paid loot boxes M at least since September 2024;
  - Brazil bans loot boxes in games aimed at or likely to be used by minors (the 2025 digital-child law, in force from
    2026);
  - China, South Korea and Japan require odds disclosure and regulate certain mechanics ("kompu gacha" in Japan);
  - both stores require odds to be shown before any paid random purchase.
- **If T3 sells event rolls for gems,** they are paid random rewards: show every prize and its odds before the roll,
  show pity, block the gem price in Belgium (and on any age band under 18), and expect the Australian M rating.
  That's why the recommendation for T3 is narrow.
- **Earned random rewards** (Petty Cash envelopes, peg-drop, chests bought with earned currency) still show their odds
  on the screen (doc 43 Package A already shows Petty Cash odds 5 / 60 / 28 / 7%), and keep pity visible (doc 51).

### 5.2 Age rating

- Target **12+ / Teen** (Apple's age questionnaire; IARC for Google, which issues PEGI, ESRB and the rest). Drivers:
  cartoon fantasy violence, mild crude humour, in-app purchases (shown as a notice, not a rating step), and, with T2,
  no gambling-like paid mechanics.
- **Not child-directed**, so not in Google's Families programme and not COPPA-directed. If Tommy wants under-13s, that
  is a different build (no personalised ads, stricter data, the Families ads SDK list): a separate decision.

### 5.3 Privacy policy and data collected

A short, plain privacy policy hosted on GitHub Pages, linked from both listings and Settings. Data:

| Data | Why | Shared with |
|---|---|---|
| Account id, linked sign-in (Apple / Google id, email if given) | Accounts, restore, PvP | Supabase (processor) |
| Save data and PvP boards | Cloud save, PvP | Supabase |
| Purchase history (product, date, store transaction id) | Receipts, restore, refunds | RevenueCat, the stores |
| Advertising id and coarse device data (only in the apps, only with consent where needed) | Rewarded ads | Google AdMob |
| Crash reports (optional, later) | Fixing bugs | the chosen crash tool |

No location, contacts, photos or microphone. The game works without an account and, on the web, sends nothing.
Required alongside: Apple privacy "nutrition" labels, Google's Data safety form, EEA/UK consent through Google's UMP
(mandatory for AdMob there since 2024), in-app **account deletion** (Apple and Google) that also deletes the cloud save
and PvP boards, and a data export on request (GDPR).

### 5.4 Refunds and restoring purchases

- **Refunds** are handled by the stores (Apple's reportaproblem, Google Play's refund window); the game reacts to the
  refund webhook (§4.3) and never bans or shames.
- **Restore purchases:** a "Restore purchases" button in Settings › Purchases (Apple requires it for non-consumables).
  Signing in restores the ad-free sign, the Expense Account's remaining days and the gem balance from the cloud save.
- **Purchase history** in Settings: every purchase with date, product and gems, and the total spent this month.

### 5.5 Parental controls

- The stores' own controls do the heavy lifting: Apple's Ask to Buy and Screen Time, Google Family Link and the Play
  purchase-authentication setting. The game never works around them.
- In game: an optional **monthly spend limit** in Settings › Purchases (off by default; "Ask me before spending over $X
  a month"), and a neutral age band asked once at account creation (no default answer): under 18 gets the spend-limit
  prompt pre-set to $20, no personalised ads, and no gem-priced random item even if T3 passes.

### 5.6 No dark patterns

Binding on every monetization screen, checked with doc 51's review checklist:
1. **No countdown offers, no "limited time", no fake "was" prices.** An offer that rotates says when it returns.
2. **No pop-up offers.** Offers live in the Treasury. Never after a loss, never during a raid or PvP, never on launch.
3. **Real money is always shown in real money.** A pack shows its store price; an item shows gems and, in its detail,
   the approximate money value.
4. **No stranded gems.** Packs and item prices fit together (§1.5).
5. **No confirm-shaming.** "Not now" is a plain button, never "No, I like waiting".
6. **Two taps to buy, one to back out.** Every purchase passes a confirmation (the store sheet); nothing is bought from
   a single accidental tap.
7. **Ads are opt-in and the skip keeps what you earned.**
8. **The free player is never told they are losing out.** The wallet says what gems are for and where to earn them, in
   the same voice as the rest of the office.
9. **Gems are the only bought currency** (T4); gold, souls, Red Tape and Partners are never sold.

---

## 6. Save and account migration

### 6.1 Today

Saves live in `localStorage` (versioned envelope `dungeon-architect-v04`, doc 46 §4), with on-device backups and
save codes. Safari and the iOS home-screen app have separate storage; Safari may clear an unused site after 7 days.

### 6.2 Moving to accounts without loss

1. **Accounts are optional.** A player who never signs in keeps playing exactly as today, locally.
2. **First sign-in uploads, never downloads over.** The local save goes up as the account's save. If the account
   already has a cloud save (a second device), the game shows both summaries side by side (rank, deepest dungeon,
   play time, gems, last played; `summarizeCompany` already exists) and asks which to keep. **The other is kept as a
   backup**, locally and in the cloud's five backup slots, never deleted.
3. **Web to app:** the native app's storage is new and empty. Its first screen offers "Continue a company: sign in or
   paste a save code" before starting a fresh one. Save codes (doc 46) keep working everywhere, account or not.
4. **Version guard:** a cloud save from a newer build than the app is refused with "update first", exactly like save
   codes today.
5. **Tests before release (P1 gate):** replay every golden save (`tests/fixtures/saves`) through upload → download →
   decode and compare; conflict choice keeps both; a mid-upload network loss leaves the local save untouched.

### 6.3 Offline play and cloud save

- **Local-first.** The game always plays offline from the local save (the service worker and doc 46 stay). The cloud
  copy syncs on start, after a raid, on going to the background, and at most every 5 minutes; failures retry quietly.
- **Conflicts:** each save carries a counter and a device id. If both sides moved on since the last sync, the
  side-by-side choice of §6.2 step 2 appears; nothing merges silently.
- **Offline purchases:** the stores need a connection to buy; grants wait in the ledger and arrive on the next sync.
  Ad-free works offline once granted (cached entitlement).
- **PvP** needs a connection by nature **[doc 71]**; the main game never does.
- **Earned gems are kept.** Gems in today's saves become `gemsEarned` (T12); gem dust converts to whole gems, rounded up.

---

## 7. Estimates

### 7.1 Build effort

See §3.2: roughly 6–9 weeks to Android (plus the 14-day closed test), 3 more weeks to iOS, 1–2 weeks for an optional
web shop. Ongoing: about a day a month for store updates, SDK upgrades, privacy-form changes and refund questions.

### 7.2 Running costs (a year)

| Item | Cost |
|---|---|
| Apple Developer Program | $99 a year |
| Google Play Console | $25 once |
| Supabase | free tier for tests; **Pro $25 a month** once live (the free tier pauses idle projects) — shared with PvP |
| RevenueCat | free under $2.5K a month tracked revenue |
| AdMob | free |
| Domain for the privacy policy and `app-ads.txt` (optional; GitHub Pages works for the policy) | ~$12 a year |
| A cloud Mac build for iOS, if Tommy has no Mac | free tiers exist; ~$0–$20 a month |
| **Total** | **~$400–$650 in year one** |

### 7.3 Revenue: an honest, rough range

**This is an estimate, not a forecast.** Most small indie mobile games earn very little; discovery, not monetization
design, decides the outcome. Assumptions: no paid marketing, Android and iOS live, the rules above, ~2% of monthly
players buy something, ~$8 average a payer a month, rewarded ads at roughly $3–$15 per 1,000 views (country mix).

| Scenario | Monthly players | IAP / month | Ads / month | Net after store fees (15%) / month |
|---|---|---|---|---|
| Quiet (most likely) | 100–500 | $15–$80 | $5–$40 | **~$20–$100** |
| Modest (it finds a niche: a Reddit or TikTok moment, good reviews) | 2,000–10,000 | $300–$1,600 | $100–$700 | **~$350–$2,000** |
| Breakout (unlikely) | 50,000+ | $8,000+ | $2,500+ | **$9,000+** |

Year one, realistically: **a few hundred to a few thousand dollars**, against ~$500 of costs. "Some money", as Tommy
put it, is a fair expectation; a living is not, without marketing and luck. The ad-free sign and the Welcome Packet are
the most reliable earners at small scale; ads matter only with thousands of daily players.

---

## 8. What Tommy sets up himself

No agent creates or configures any of these (this burst's ground rule). Listed in the order needed.

| # | Account / form | Cost | When | Notes |
|---|---|---|---|---|
| 1 | Decide **individual or company** seller (T11) | — | before 2–3 | Individual: your legal name shows as the seller. Company (an LLC, optional): needs a free D-U-N-S number for Apple, days to weeks. |
| 2 | **Google Play Console** developer account | $25 once | P3 start | Identity verification; a new personal account must run a closed test (12+ testers, 14 days) before production. |
| 3 | Google **payments profile**, bank account, **tax info** (US: W-9) | — | P3 | Needed to sell anything. Enrol in the 15% service-fee tier if it asks. |
| 4 | **Apple Developer Program** | $99 a year | P4 start (or earlier for TestFlight) | Apple ID with two-factor; organisation needs D-U-N-S. |
| 5 | Apple **Paid Apps agreement**, banking, **tax forms** (W-9), **Small Business Program** enrolment | — | P4 | The 15% rate only applies after enrolling. |
| 6 | **AdMob** account, linked payments and tax info | free | P3 | Needs the app's store listing and an `app-ads.txt` on the developer website named in the listing. Consent messages (UMP) set up in AdMob. |
| 7 | **Supabase** account and project (shared with PvP) | free → $25/month | P1 | Tommy owns the account; agents get keys only through the environment's secret store, never in the repo. |
| 8 | **RevenueCat** account, linked to both stores | free | P3 | Store API keys from each console. |
| 9 | **Privacy policy and support contact** (an address players can write to) | — | P3 | Draft written by the team; Tommy approves and publishes. |
| 10 | Store listings: screenshots, age-rating questionnaires, privacy labels / Data safety | — | P3, P4 | Doc 49 has store copy drafts. |
| 11 | **Stripe** (only if P5) | free; fees per sale | later | Plus sales-tax registration or a merchant of record. |

---

## 9. Hand-offs to the other designs

- **Economy v2 (doc 70):** fit §1.4's ~50 gems a week (free) to the curve; remove gem dust; take the chests and
  contracts off gems (T2); keep milestone gems one-time; confirm no gem sink reaches a progression currency.
- **Endless Dungeon and PvP (doc 71):** adopt the §1.1 rule; match by power rating or bracket so time skips don't
  become PvP strength; cosmetic board skins and layout slots are the Endless gem sinks; host one backend (§4) with the
  purchase tables beside the PvP tables; PvP validated on the server.
- **Live events (doc 72):** event milestones pay ~20 gems a week; the album pays 30 a page; "+1 event roll" is a
  rewarded-ad placement (cap 3); gem-bought rolls only if T3 passes, with odds shown; every gem-bought event extra comes
  back free next rotation.
- **Redesign v2 (orchestrator):** the kit's HUD rule says "no '+' that opens a store (there is no store)". With Tommy's
  decision there is a store; it lives in the **Treasury** (glossary C5 already pairs gems with the Treasury). Proposal:
  keep the HUD free of any "+" or shop button (calmer, no dark pattern); the wallet sheet links to the Treasury.
  Glossary rows to add: **Do Not Disturb sign** (ad-free), **Sponsored memo** (a rewarded ad), **Expense Account**
  (the 30-day pass), **Welcome Packet** (the starter pack). Lane 3 owns the wallet; this prototype shows a proposal for
  its gem part.

---

## 10. Open risks

- **Apple 4.2 (web wrappers).** Mitigation: the native spike adds native feel (haptics, safe areas, back handling,
  offline), and the game's depth helps. A rejection costs a week.
- **Store rules move.** US link-out rules, EU Digital Markets Act options and loot-box laws all changed in 2024–2026.
  Re-check §3 and §5 at sign-up.
- **Backend outage.** The main game never depends on it (local-first); purchases wait; PvP shows "the office is
  closed, try later".
- **Local-save editing** gives free gems to cheaters. Accepted (§4.3 step 5).
- **Doc 70–72 numbers** may move the earn rates; §1.4 is the target, not a promise.
- **None of this is validated on a phone.** The P2 native spike is the gate (CLAUDE.md); nothing is promised before it.
