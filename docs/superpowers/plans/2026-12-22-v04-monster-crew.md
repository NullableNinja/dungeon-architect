# v0.4 Monster Crew Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A playable, polished portrait v0.4: tavern crew, 10-wave floors of team auto-battles with 1-of-3 cards, company attributes and ranks, souls, monster levels, looted levelable/mergeable gear, with placeholder content/art swappable for ChatGPT's deliveries.

**Architecture:** A self-contained `src/v04/` module. The pure TypeScript engine (`engine/`) is snapshot state plus deterministic seeded battles that emit an event log. The React UI (`ui/`) plays back the log. Content comes from `src/v04/content/*.json` when present (ChatGPT), otherwise from engine placeholders. `src/main.tsx` renders the v0.4 app.

**Tech Stack:** TypeScript 5.9, React 19, Vite 8, Vitest 5. No new dependencies. Reuse `createRng` from `src/engine/rng.ts`.

**Spec:** `docs/superpowers/specs/2026-12-22-v04-monster-crew-design.md` · Work split: `docs/20_V04_WORK_SPLIT_AND_CHATGPT_PROMPT.md`

## Global Constraints
- IDs exactly as design section 10 (monsters, classes, champions, attributes, card effect types, stat profiles, rarities).
- Claude writes nothing under `src/v04/content/` or `art-source/v04/` (ChatGPT-owned).
- Damage `power × 100 / (100 + defence)`, minimum 1; crit multiplier `1.5 + CRITDMG%`; battle cap 120 actions.
- First attribute level free; growth ≈1.10 per level; rank cap `10 × rank` per core; promotion needs all five at cap.
- Rarities: Common ×1, Uncommon ×1.5, Rare ×2.2, Epic ×3.2, Legendary ×4.6, Mythic ×6.6, Absurd ×9.5; gear level cap 100; merge 3 same item + rarity → next rarity, keeping the highest level.
- Save key `dungeon-architect:v04:company`; never touch old keys.
- No paid randomness; no native `<select>` in core flows.

## Review Focus
- Reload mid-battle or mid-card-pick: no re-roll, no double reward.
- Gold or souls can never go negative; buying at the cap or rank-locked is rejected.
- Merging equipped or locked items: locked items are excluded; an equipped item that is consumed unequips cleanly.
- Content JSON with unknown or missing ids (ChatGPT delivery drift): the validator reports it, and the game falls back to placeholders without crashing.
- Very large numbers (floor 300+): no NaN/Infinity, and abbreviations render.

---

### Task 1: Engine core — stats, data, economy curves
Files: `src/v04/engine/{types,data,economy,stats,format}.ts`, `tests/v04-economy-curves.test.ts`
- Tests: first core level free, then a strictly increasing cost; rank cap and rank step; gear level cost and stat growth; rarity multipliers; effective monster stats combine level, attributes, rank, souls and gear; number abbreviation (999, 1.2K, 3.4M, …, then aa).

### Task 2: Battle simulator
Files: `src/v04/engine/{battle,party}.ts`, `tests/v04-battle.test.ts`
- Tests: deterministic event log for the same seed; always terminates within 120 actions; specials fire every 3rd action; taunt targeting; healer heals; crits/dodges only with chance > 0; party size and scaling by floor/wave; champion at wave 10.

### Task 3: Company and shift state machine plus saves
Files: `src/v04/engine/{company,shift,save,content}.ts`, `tests/v04-company.test.ts`
- Tests: hire (cost rises, gold checked), lineup slots by rank, buy attribute (cap, gold), promote (requires all at cap), souls tuning locked before rank 2, blacksmith locked before rank 3, gear drop/equip/level/merge/lock, shift flow (start → battle → reward once → pick card → next → floor clear/loss), reload mid-battle gives the same result, save round trip, content validator and placeholder fallback.

### Task 4: Economy simulator and tuning
Files: `tests/v04-economy.test.ts` (prints the pacing table); tuning constants in `data.ts`
- Policy player: always hire to fill slots, spend gold on the cheapest attribute and then gear, merge when possible, pick the highest-value card, retry the highest floor. Asserts the design 8.4 pacing bands.

### Task 5: UI
Files: `src/v04/ui/*.tsx`, `src/v04/ui/v04.css`, `src/v04/ui/sound.ts`, `src/main.tsx`
- Tabs Floor · Crew · Company · Blacksmith · Tavern; battle arena with event playback, damage numbers, crit/KO effects, speed 1×/2×/4×; card pick; shift summary; promotion ceremony; inventory with rarity frames; locked states; sound and haptics toggles; placeholder art from existing atlases.
- Static render test of each screen; browser playtest at 390×844.

### Task 6: Publish
- Clean build and tests, gh-pages publish as v0.4.0, live verification, ledger and work logs.
