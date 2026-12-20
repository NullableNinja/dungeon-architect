# Technical architecture, mobile, testing & preview

## Web-first, mobile-first, native-ready

Use the web build as the fastest feedback channel; potentially release a limited, explicitly approved public preview to gauge interest before native apps. Do not promise "all platforms easily": browser compatibility, native wrapping, signing, stores, performance, lifecycle, storage and platform-specific integrations need validation. Android first proposed, iOS second, desktop/browser optional. PWA/offline and Capacitor are options, not claims of existing support. Verify current official documentation and licenses before pinning technology versions.

| Layer | Recommended candidate | Boundary |
|---|---|---|
| Simulation and data | TypeScript + validated JSON/data | Pure deterministic functions, no dependency on React, renderer, DOM, storage, Capacitor |
| Dev/build | Vite, npm lockfile | Reproducible clean build and base-path hosting |
| UI | React, CSS, optional Zustand | Commands/views, not game rules |
| Combat render | Lightweight CSS/DOM graybox first, PixiJS candidate | Consumes state/events; can replace independently |
| Storage | IndexedDB candidate, platform adapter | Versioned save transactions, migration/recovery; test native persistence |
| Native | Capacitor candidate | Android/iOS lifecycle, haptics, storage and future purchases behind adapters |
| Tests | Vitest and Playwright candidates | Simulation, integration, browser, phone viewports, actual device |
| Automation | GitHub Actions candidate | build/test, audit receipts, private preview or authorized publish |
| Future large economy | break_eternity.js or another evaluated representation | Explicit numeric codec, comparison/rounding/formatting tests |

Earlier alternatives considered Godot (C# especially 2D; mobile export/license current verification), Unity (mobile ecosystem), Flutter/Flame (UI-heavy), Capacitor (web simulation), Unreal (excessive for small 2D scope). Current recommendation is web-first due to agent coding speed and user testing; confirm after P00 native packaging spike. Do not implement all candidates, introduce extra frameworks without evidence, or assume a web build satisfies mobile stores.

### Modular repo plan (illustrative, reconcile with actual repo)

```
src/engine/       pure run, commands, combat, placement, generation, effects
src/content/      small versioned content, schemas, pool definitions
src/ui/           React cards, navigation and combat view
src/platform/     save store, lifecycle, time and native adapter contracts
src/devtools/     debug builds/export/replay (excluded from public build)
tests/            deterministic fixtures, save/invariant and integration tests
e2e/              browser/viewport and smoke tests
docs/ worklogs/   specs, ownership, audit trail
```

Start small: no empty elaborate hierarchy or generic plugin system just to satisfy this drawing. Components consume immutable snapshots or reducer state, emit validated commands; engine resolves commands atomically and emits structured events. Render cannot mutate sim or consume mechanics RNG. Clock is injected when needed for future business; no real-time timers mutate deterministic battle state. Stable typed IDs, content schema, versioned seeded RNG, separate encounter/combat/cosmetic streams, documented deterministic tie breaks, integer base stats and explicit rounding. Content source canonical for rules/UI/fixtures (avoid duplicate hardcoded text). No backend in P00.

## Save design and developer diagnostics

A versioned envelope stores schema/content/engine versions, save/run/session ID, current RNG states/streams, incident index and phase, hero identity/seed, resolved offers/outcomes, room/order/attachments, occupant IDs/HP/gear/status, lord/core HP, balances, temp upgrades, inventory, combat event stream/checkpoint/cursor, action/transaction IDs, settlement status, statistics, timestamp. As each system arrives add corresponding persistent profile, collection/business/branch progress. Do not add 60 unimplemented fields. Save only stable valid state at every meaningful transition, before UI presents generated offer; commit atomic state plus receipt/cursor. Use last-known-good/recoverable previous version when possible. Prevent rapid repeated commands, reward duplicates, same incident regeneration, storage full/corruption errors. Future offline time is elapsed calculation, not background simulation. Test refresh, app suspend/resume, OS kill, storage persistence, migration and old versions; if incompatible state cannot safely migrate, display recovery options; don't silently reset. No guarantee of OS persistence or cloud sync until tested; export/import for developer fixtures, optionally user backup later.

Diagnostics: build version + commit (actual build injection when CI ready), content/rules version, original seed, RNG checkpoints, state hash if deterministically serialized, input commands, combat/AI reasons and exact outcome, clear reproduction. Dev controls: choose/force incident, class/personality combinations, edit hero/monster stats/gear, room layout, grant currency, replay, instant resolve, trigger event, save export/restore, jump milestone, simulation runner, mobile preview, bug reporter. P00 minimal seed, inspect, replay, force event in separate dev sandbox, export JSON. Later labs: combat, encounter, economy, progression, loot, offline, prestige, build and adventurer/room analyzer. Do not auto-export personal data or expose dev controls to production; guard via build-time flag and separate save namespace.

## Testing requirements

- Each engine test asserts specific state/event values, not mere output. Cover deterministic seeds, illegal commands, sequential IDs, no resource underflow, KO, trigger chain/action budgets, same outcomes across playback speeds, pending choices, saves, reload/settlement idempotency. Fuzz many seeds for invariants; record counts, failing seeds, versions. Tests must terminate.
- Browser test real interactions, not overflow only: first run, choice, room reorder, combat speeds, reward, close/reload, summary, start again. Test responsive text, touch targets, desktop expanded view. Independent QA reports device/browser, URL, actual revision, build commands, screenshots, receipts, untested behavior.
- Physical Android minimal wrapper spike: install, app background/restore, airplane mode if supported and save retrieval, version, OS/device and permission behavior. Later iOS tests and app store readiness separately. Emulator viewport isn't a physical device; no release claim until demonstrated.
- Measure run times, decision time, build diversity, reasons for loss, voluntary replay and user comprehension. Prototype first, balance using simulations and Tommy playtests; metrics are not marketing claims.

## Mobile UX / performance (design targets, unverified)

Portrait-first, touch-first, comfortable one-hand use, readable text and high contrast, 44px-ish large actionable targets, icons plus labels not colors alone, scalable fonts, no overlapping overlays, no hidden mechanics, reduced motion, mute, keyboard where applicable. Layout: incident header with resources/integrity, encounter/choice, dungeon stack, controls and bottom navigation. Main screens later: HQ (prominent Play/Resume, offline claim when eligible, upgrades), run (shift/incident/choices), dungeon (order/traps/occupants/support synergy preview), combat (hero progress/status/events), reward summary, roster/collection, Marketplace (sell loot and buy goods), branches/company, More (research/collections/settings). [Papercraft visual and mobile navigation reference](09_VISUAL_AND_NAVIGATION.md) guides the layout; P00 uses only implemented controls and a simple start/resume page. Keep choices 1–3 taps; rough timing per choice 3–8s, build/reorder 5–10s, ordinary combat 3–15s, elite 10–25s, shift prep 15–45s, boss 15–45s. Aim ~15m full standard, P00 quicker, brief 30–60s meaningful progress. Autosave anytime. Accessibility options, optional confetti on rare rewards, lightweight expressive visuals, clear audio/haptics with opt-out. No forced animation wait, energy timers or alerts.

Candidate targets 60 FPS with 30 FPS option, <200MB download, <5s launch on supported device, minimal idle CPU/battery; measure, don't claim. Rendering decoupled, sprite atlases/pooling later, lazy assets, no offscreen branch simulation, summarize high-speed events. Web hosted preview should use correct base path, version, safe local data storage, no unnecessary permissions. Offline fully validated only after service worker/bundle and lifecycle testing. Native platform adapters for storage/notifications/lifecycle/haptics/purchases; defer unused integrations.

## Development environments and public preview

Proposed local → experimental → integration/development → private preview (Tommy) → stable production. Avoid deploying unapproved changes to existing stable version. Branches per task with isolated saves, pinned preview URL/version/commit. GitHub Pages or another static host candidate, not configured here. Verify actual remote and deployment. Run private preview smoke first (incognito/mobile, deep/reload base path, storage, dev flags). Public teaser with original assets/title, explicit limited features and feedback channel only after Tommy approves. No misleading release dates, guaranteed store release, monetization or hype. Collect privacy-conscious voluntary feedback, short sessions, return/replay intent, usability and interest. If telemetry proposed, obtain consent and privacy design; don't collect personal data unnecessarily. Use demo feedback to decide improve/pivot/continue; preserve meaningful prototype not a disposable rewrite. Native wrapping test early enough to avoid years of web-only assumptions.
