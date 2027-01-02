# 101 · Hosting the Defense shift (M1) at /shift/

K1, 2027-01-01. Tommy approved hosting M1 at an isolated **/shift/** path on the live site. This doc covers how to publish
`dist-shift/` there **without changing the live game's files, service worker or manifest**. It describes what the repo
does today; **nothing here has been deployed**. The lead publishes once the board is in.

## 1. How the live site is hosted (read from the repo, nothing changed)

- **Host:** GitHub Pages serves the `gh-pages` branch at `https://nullableninja.github.io/dungeon-architect/`.
  - There is no workflow in `.github/` and no `release.sh` in this checkout.
  - The branch is written by hand-made publish commits ("Published vX to gh-pages as …" in `PROJECT_LEDGER.md`).
  - `.nojekyll` is at its root, so folders and files are served as they are.
- **The live game** is the branch root: `index.html`, `assets/`, `sw.js`, `manifest.webmanifest`, `icons/`,
  `favicon.png`, `apple-touch-icon.png`, `playtest-build.json`.
- **Other isolated builds already sit beside it:**
  - `preview/` has its own `index.html`, `assets/`, `sw.js` and `preview-build.json`.
  - `wireframes/`, `demo/` and `docs/` are folders of their own.
  - The shift follows the same pattern as one more folder: `shift/`.
- **The live service worker:** `scripts/sw.template.js`, written to `dist/sw.js` by `scripts/sw-precache.mjs`.
  - It is registered by `src/v04/ui/platform/pwa.ts` with `register('./sw.js', { scope: './' })`, so its scope is
    `/dungeon-architect/`. `/dungeon-architect/shift/` is inside that scope.

## 2. Why the live service worker does not serve or cache /shift/

These points come from the code in `scripts/sw.template.js`, and the e2e in §5 checks them.

- **Its file lists come from `dist/` only.** The precache manifest (`shell`, `art`, `pages`) lists the live build's
  files. The shift is built into its own folder, so no `/shift/` URL is ever in it. The pages-layout build shows
  `grep -c 'shift/' sw.js` = 0.
- **Page loads:**
  - The worker answers a navigation only when it is the scope root or `index.html` at the scope root:
    `url.pathname === scope.pathname || key === INDEX`.
  - `/dungeon-architect/shift/` is neither, so the worker returns without `respondWith`. The browser then loads the
    page from the network.
  - The e2e checks this: `response.fromServiceWorker()` is `false` for the shift page.
- **The shift's files** (its JS, CSS and art under `/shift/assets/`) are in neither precache list. They go to the last
  branch of the handler: `respondWith(fetch(req).catch(() => caches.match(key) || Response.error()))`.
  - That branch is a network pass-through. It never calls `cache.put`, so nothing from `/shift/` is stored.
  - The e2e opens every cache after a shift with two fights: it finds no `/shift/` URL.
- **Activate** deletes only the old `da-shell-*` caches and prunes `da-art-v1` to the live art list. The shift has no
  caches and no worker of its own, so there is nothing of it to delete or keep.
- **It is still controlled by the live worker.** `/shift/` is in scope, so the live worker is the shift page's
  controller (`navigator.serviceWorker.controller` is set). It just passes the page and its files through. As a result:
  - the shift does **not** open offline (no copy of it is cached anywhere);
  - a live release that installs a new worker changes nothing for the shift.

  Taking `/shift/` out of the scope entirely would mean editing the live worker, which this task rules out. It isn't
  needed for correctness.
- **The live manifest:** `shift.html` links none. `vite.shift.config.ts` has `publicDir: false`, so the live
  `manifest.webmanifest`, icons and `sw.js` are not copied into `dist-shift/`. The page has its own empty icon
  (`<link rel="icon" href="data:,">`), so it never asks for the live favicon. It also carries `noindex`.
- **Saves (localStorage is per origin, so the whole `nullableninja.github.io` origin is shared):**
  - The shift writes only `da:shift:1` (the shift) and `da:shift:profile:1` (the banked profile).
  - The live game's keys are `dungeon-architect:v04:*`. Its backup pruning matches only
    `dungeon-architect:v04:company:backup*`, and its error-boundary reset removes only `dungeon-architect:v04:company`.
  - The two sets of keys never meet. The e2e checks that the live keys are byte-identical after a shift and that every
    new key starts with `da:shift:`.
- **The live bundle carries no shift code.** `vite build` (the live config) builds `index.html` only: `grep -rl
  da:shift` over the live build finds 0 files.

## 3. The build works from any folder

- `vite.shift.config.ts` sets `base: './'`, so every URL in the built `index.html` and its chunks is relative
  (`./assets/shift-….js`). The same bundle works at:
  - `/shift/` on a custom domain;
  - `/dungeon-architect/shift/` on Pages;
  - any other folder.

  No rebuild is needed per path.
- The page is authored as `shift.html`, so it never shadows the live `index.html` in dev. The build renames it to
  `index.html` in whatever `--outDir` it writes; the default is `dist-shift/`.
- Open it with the trailing slash: `…/shift/`. GitHub Pages redirects `…/shift` to `…/shift/` by itself.

## 4. Steps to publish (for the lead; nothing here has been run against `gh-pages`)

From a clean checkout of the source commit to publish (the M1 branch the lead names):

```sh
npm ci
npx tsc --noEmit -p .                      # 0
npx vitest run src/shift                   # green
npm run build:shift                        # → dist-shift/index.html + dist-shift/assets/
(cd tests/e2e && npm ci && npm run shift -- --trace off)   # one-shift, acceptance, pages: 12/12
test -f dist-shift/index.html && ! ls dist-shift | grep -qx 'sw.js\|manifest.webmanifest'   # no live worker or manifest in it
```

Then change **only** `shift/` on `gh-pages`, in a separate worktree, so the working checkout is never switched:

```sh
git fetch origin gh-pages
git worktree add ../da-pages origin/gh-pages   # detached, at the live head
cd ../da-pages
git rm -r -q --ignore-unmatch shift            # the previous shift build (none the first time)
mkdir shift && cp -R ../dungeon-architect/dist-shift/. shift/
git add shift
git diff --cached --name-only | grep -v '^shift/'   # must print nothing: no file outside shift/ is staged
git commit -m "Publish the Defense shift (M1) at /shift/ [<change id>]"
# the lead pushes this commit to gh-pages (HEAD:gh-pages); agents never do
cd - && git worktree remove ../da-pages
```

Checks after Pages has served it (about 1–2 minutes; the ledger's recent publishes took 70–100 s):

- `https://nullableninja.github.io/dungeon-architect/shift/` opens the shift's prep screen.
- The live root still serves the same `index.html` and `sw.js` as before: their bytes are unchanged, because the
  commit touched `shift/` only.
- The DevTools Application tab on the live root shows the same `da-shell-<version>` cache, and no `/shift/` entry in
  any cache after playing a shift.

### The build label (M8)

The map's footer reads "Foldhaven preview · build <short sha>". `vite.shift.config.ts` sets the sha from `git rev-parse --short HEAD` at build time, with a trailing "+" when the working tree had uncommitted changes, so a build for review should come from a clean checkout. The dev server and the unit tests read "dev". QA reports should quote the label.

### Keep /shift/ through live releases

A live publish that replaces the branch root must **keep `shift/`**, as it already keeps `preview/`, `wireframes/`,
`demo/` and `docs/`. If a release script wipes the tree and copies `dist/` in, add `shift/` to what it carries over,
or republish `shift/` right after.

### Size

`dist-shift/` is about **6.3 MB in 362 files**. It was 61 MB in 2,676 files before the art was narrowed (fh-k1-006).

- **The cause:** the stage and board import the production art tables. Those tables are eager `?url` globs of every image
  in the game: `src/v04/ui/art.tsx`, `src/v04/ui/artFiles.ts` and `src/V03Art.tsx`. Vite emits every file a glob
  names.
- **The list:** `src/shift/ui/shiftArt.test.tsx` renders every picture the shift can show and writes the files those
  renders name to `src/shift/ui/shiftArt.json`: 359 files, 4.75 MB. It covers:
  - the starter and camp-recruit monsters, in every look of their pool and both poses;
  - every raid and invasion hero, in every appearance and both poses;
  - the board on every lap, with each raid skirmish;
  - the battle stage's backdrop.

  The test fails if the committed list and the renders disagree. Refresh it with
  `UPDATE_SHIFT_ART=1 npx vitest run src/shift/ui/shiftArt.test.tsx`.
- **The filter:** `vite.shift.config.ts`'s `shift-art-only` plugin rewrites those three globs to the listed files, for
  the shift's build and dev server only.
  - The modules' own source and the live build are untouched. The live `dist/` is 73 MB and has 0 `da:shift` hits, as
    before.
  - When the shift adds a kind, a look or a board, the list test fails until the list is refreshed.
- **The hosting e2e guards it too (20 MB since fh-k1-012):**
  - `dist-shift` must stay under 20 MB (the lead, for the isolated preview; shared assets are revisited at the major release);
  - no placeholder may be drawn during play: the atlas stand-in `.v4-sprite-atlas`, the emoji icon
    `.v5-icon-fallback`, or the missing puppet `.sh-puppet-missing`.

  A negative check (the monster type sprites removed from the list) failed as it should.

## 5. The hosting e2e

`tests/e2e/shift/pages.shift.mjs`, with `tests/e2e/shift/pages-layout.mjs` as its server. Run it with the other shift
specs: `cd tests/e2e && npm run shift -- --trace off`.

- **The layout:** `pages-layout.mjs` builds a local copy of the Pages layout into `dist-pages/` (gitignored), then
  serves it with a plain static server (no SPA fallback, like Pages):
  - the live build (`vite build`: its `index.html`, `sw.js`, manifest) at `/dungeon-architect/`;
  - the shift build at `/dungeon-architect/shift/`.
- **The steps**, at 320, 390 and 430 px:
  1. Open the live game, wait for its worker to control the page, and note its `da-shell-*` cache and its
     localStorage.
  2. Open `/dungeon-architect/shift/`:
     - it loads with status 200, not from the service worker;
     - the prep screen shows;
     - Auto plays through at least one fight (the stage's art).
  3. Every request stayed under `/shift/`, none failed, and no image is broken.
  4. No cache holds a `/shift/` URL, the live keys are unchanged, and every new key is `da:shift:*`.
  5. The live game opens again, on the same `da-shell-*` version.

Also in `pages.shift.mjs`: the size guard (under 10 MB) and the no-placeholder check (§4, Size).

Evidence, 2027-01-01 (fh-k1-006, after the fh-shift merge with the Board):
- tsc 0;
- `vitest run src/shift`: 47 passed, 1 skipped (the lead's opt-in sim report);
- shift e2e 12/12: one-shift, acceptance, pages and the size guard, each at w320, w390 and w430.
