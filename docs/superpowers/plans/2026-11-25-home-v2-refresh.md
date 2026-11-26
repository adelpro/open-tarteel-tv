# Home v2 Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the stacked filter-and-rail Home screen with a TV browse layout: one brand, content shelves first, compact filters, and a separate Browse screen.

**Architecture:** Four phases, each leaving the app runnable and visually checkable on `Television_720p`. Phase 1 fixes the shell and introduces shared TV type/focus tokens. Phase 2 rebuilds the Home information architecture from pure shelf helpers. Phase 3 moves long filters to a Browse screen. Phase 4 adds focus detail and the Favorites destination. Pure decisions live in `src/utils/home-shelves.ts` and `src/utils/letter-script.ts` so they can be unit-tested; screens stay thin.

**Tech Stack:** Expo SDK 54, `react-native-tvos@0.81-stable`, React 19.1.0, React Compiler on, `react-tv-space-navigation@6.0.0-beta1`, TypeScript strict, Vitest 4 (node env).

**Spec:** `docs/superpowers/specs/2026-11-25-home-v2-design.md`

## Global Constraints

- Branch: `feat/home-v2-refresh`. Never commit to `develop` from this plan.
- No new dependencies. No Expo, React Native, React or `react-tv-space-navigation` upgrades.
- No changes to source fetching, caching, adapters, deep-link parsing or playback logic.
- Both `ar` (RTL) and `en` (LTR) must work after every phase.
- Keep the virtualized grid, the pure focus helpers in `src/utils/home-grid-focus.ts`, and the RTL DPAD inversion in `src/navigation/app-navigator.tsx`.
- Verification commands (run at every visual checkpoint): `yarn type-check`, `yarn lint`, `yarn test`.
- Screenshot capture from PowerShell (PowerShell redirection corrupts PNG bytes):
  `cmd.exe /c "adb -s emulator-5554 exec-out screencap -p > \"C:\Users\user\AppData\Local\Temp\opencode\tv-v2\NN-name.png\"""`

## Review Focus

- **Empty catalog or failed source:** shelves must render nothing, not titles with "Nothing here yet", and the source warning must still appear. Pin: `buildHomeShelves` empty test in Task 4; checkpoint 2 visual with an empty list.
- **Recent history smaller than 4:** "Continue listening" must show only available reciters and never duplicate the same card twice. Pin: `buildHomeShelves` short-list test in Task 4.
- **RTL after reorder:** shelf order, chevron and DPAD inversion must remain correct in Arabic. Pin: checkpoint 2 and 3 screenshots in both languages.
- **Focus restoration:** leaving search and narrowing by riwaya must not strand focus on a header. Pin: checkpoint 2 visual checks 4.2-4.4 of `docs/runbooks/tv-home-grid-check.md`.
- **Mixed-script letter chips:** Arabic and Latin letters must never share one row. Pin: `filterLettersByScript` tests in Task 7.

---

## Phase 1 — Shell and TV scale

Visual checkpoint 1: one brand lockup; readable chips, tags and search; focus clearly visible.

### Task 1: Remove the duplicate native header

**Files:**

- Modify: `src/navigation/app-navigator.tsx:126-139`

**Interfaces:**

- Produces: Home and Search routes render without the native stack header; `BrandHeader` remains the only brand lockup.

- [ ] **Step 1: Hide the stack header for Home and Search**

In `src/navigation/app-navigator.tsx`, add `headerShown: false` to the `options` of the `Home` and `Search` stack screens. Leave Player, About, Privacy and Settings unchanged.

- [ ] **Step 2: Verify statically**

Run: `yarn type-check && yarn lint`
Expected: both pass.

- [ ] **Step 3: Commit**

```bash
git add src/navigation/app-navigator.tsx
git commit -m "feat(home-v2): remove duplicate native header on Home"
```

### Task 2: Add TV type and focus tokens

**Files:**

- Create: `src/constants/tv-scale.ts`
- Create: `src/constants/tv-scale.test.ts`
- Modify: `src/constants/interaction-colors.ts`

**Interfaces:**

- Produces: `getTvTypeScale(width: number): TvTypeScale` where `TvTypeScale = { display, title, body, caption, chip, minTarget }` (all numbers except `minTarget` is a number).
- Produces: `FOCUS_RING_WIDTH: number` in `src/constants/interaction-colors.ts`, value `3`.

- [ ] **Step 1: Write failing tests for the breakpoints**

`src/constants/tv-scale.test.ts` must assert:

- width 1280 returns `{ display: 26, title: 22, body: 18, caption: 15, chip: 18, minTarget: 48 }`
- width 1920 returns `body >= 20` and `minTarget >= 48`
- width 2560 returns `body >= 22` and `minTarget >= 56`
- width 3840 returns `body >= 24` and `minTarget >= 64`
- values never decrease as width increases

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test src/constants/tv-scale.test.ts`
Expected: FAIL, module does not exist.

- [ ] **Step 3: Implement `getTvTypeScale`**

Return a fixed object per breakpoint: `<1600`, `>=1600`, `>=2200`, `>=2800`. Match the exact 1280 values from the tests. No React imports.

- [ ] **Step 4: Add the focus token**

Add `export const FOCUS_RING_WIDTH = 3;` to `src/constants/interaction-colors.ts`. Keep `focusScale = 1.05` unchanged.

- [ ] **Step 5: Run tests and static checks**

Run: `yarn test src/constants/tv-scale.test.ts && yarn type-check && yarn lint`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/constants/tv-scale.ts src/constants/tv-scale.test.ts src/constants/interaction-colors.ts
git commit -m "feat(home-v2): add TV type scale and focus ring tokens"
```

### Task 3: Apply tokens to Home controls

**Files:**

- Modify: `src/components/filter-chip.tsx`, `src/components/search-input.tsx`, `src/components/riwaya-tag.tsx`, `src/components/source-tag.tsx`, `src/components/brand-header.tsx`, `src/components/reciter-card.tsx`, `src/components/section-featured.tsx`

**Interfaces:**

- Consumes: `getTvTypeScale(width)`, `FOCUS_RING_WIDTH` from Tasks 2.

- [ ] **Step 1: Apply the type scale**

Replace hard-coded font sizes with scale values: filter chip label `scale.chip`; search input `scale.title`; riwaya/source tags and card counters `scale.caption`; brand title `scale.title`; brand subtitle `scale.caption`; section title `scale.title`; empty text `scale.body`. Keep existing breakpoint behaviour for padding where a larger value is already present.

- [ ] **Step 2: Raise filter chip hit area**

In `filter-chip.tsx`, set `minHeight: scale.minTarget` and `justifyContent: 'center'` so every chip is at least 48px tall at 720p.

- [ ] **Step 3: Make focus a non-shifting ring**

Use `FOCUS_RING_WIDTH` for `borderWidth` on cards, chips and menu buttons. In `search-input.tsx`, keep `borderWidth` constant between normal and focused states; express focus with `borderColor`, background and a shadow instead of changing `borderWidth` from 2 to 3. Fix selected-chip contrast: white on `#0190dd` is 3.48:1, so either use `#111` text on that blue (5.43:1) or darken the primary token until white text reaches 4.5:1. Recompute the ratio after the change and record it in the commit message.

- [ ] **Step 4: Verify statically**

Run: `yarn type-check && yarn lint && yarn test`
Expected: all pass, 154+ tests still green.

- [ ] **Step 5: Visual checkpoint 1**

Force-stop, relaunch, select the dev server if the launcher appears, wait for the catalog, then capture `01-shell.png` and `02-focused-chip.png` (DPAD DOWN from top until a chip is focused). Expect: the title "Open Tarteel TV" appears once, chip labels are visibly larger, and the focused chip has a 3px blue ring with no layout jump.

- [ ] **Step 6: Commit**

```bash
git add src/components/filter-chip.tsx src/components/search-input.tsx src/components/riwaya-tag.tsx src/components/source-tag.tsx src/components/brand-header.tsx src/components/reciter-card.tsx src/components/section-featured.tsx
git commit -m "feat(home-v2): apply TV type and focus tokens to Home controls"
```

---

## Phase 2 — Home information architecture

Visual checkpoint 2: shelves first, grid below, no empty rails, focus lands on a card.

### Task 4: Shelf selection helper

**Files:**

- Create: `src/utils/home-shelves.ts`
- Create: `src/utils/home-shelves.test.ts`

**Interfaces:**

- Produces: `buildHomeShelves(input: { recentlyPlayed: Reciter[]; mostViewed: Reciter[]; myFavorites: Reciter[] }): HomeShelf[]` where `HomeShelf = { id: 'continue' | 'popular' | 'favorites'; titleKey: string; reciters: Reciter[] }`.
- Consumes: `Reciter` from `src/types`.

- [ ] **Step 1: Write failing tests**

`src/utils/home-shelves.test.ts` must assert:

- `continue` contains at most the first 4 `recentlyPlayed` reciters
- `popular` contains at most the first 10 `mostViewed` reciters
- a shelf with zero reciters is absent from the result
- an all-empty input returns `[]`
- no reciter id appears twice inside one shelf

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test src/utils/home-shelves.test.ts`
Expected: FAIL, module does not exist.

- [ ] **Step 3: Implement `buildHomeShelves`**

Pure function. Order: `continue`, `popular`, `favorites`. Use `slice`, never mutate the input arrays.

- [ ] **Step 4: Run tests**

Run: `yarn test src/utils/home-shelves.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/home-shelves.ts src/utils/home-shelves.test.ts
git commit -m "feat(home-v2): add pure home shelf selection helper"
```

### Task 5: Render shelves and hide empty rails

**Files:**

- Modify: `src/components/section-featured.tsx`
- Modify: `src/components/home-header.tsx`
- Modify: `src/screens/home-screen.tsx`
- Modify: `src/locales/en.json`, `src/locales/ar.json`

**Interfaces:**

- Consumes: `buildHomeShelves` from Task 4.
- Produces: `HomeHeader` props `continueListeningReciters`, `popularReciters`, `myFavoritedReciters`, `reciterCount`; `SectionFeatured` gains `preferredFocus?: boolean` (default `false`).

- [ ] **Step 1: Make empty shelves render nothing**

In `section-featured.tsx`, return `null` when `reciters.length === 0`; delete the `emptyText` block and its translation usage. Title uses `scale.title` from Task 2.

- [ ] **Step 2: Give each shelf an explicit focus preference**

Change `preferredFocus={index === 0}` in `section-featured.tsx` to `preferredFocus={preferredFocus && index === 0}`. In `HomeHeader`, pass `preferredFocus` true only to the first shelf returned by `buildHomeShelves`.

- [ ] **Step 3: Reorder `HomeHeader`**

Render order: `SearchInput`, one compact filter bar containing a single focusable `MenuButton` labelled `t('filters')` that navigates to `Browse`, the `buildHomeShelves` result (each as `SectionFeatured`), then the `Reciters (N)` title. Remove the riwaya filter row, the letter filter row, and the direct `recentlyPlayedReciters`, `mostViewedReciters` and `mostFavoritedReciters` shelf blocks from `HomeHeader`. Long riwaya and letter chips now live only on Browse (Phase 3).

- [ ] **Step 4: Add the `filters` translation key**

Add `"filters": "Filters"` to `src/locales/en.json` and the Arabic equivalent to `src/locales/ar.json`. Do not rename existing keys.

- [ ] **Step 5: Wire the new props in `HomeScreen`**

Pass `continueListeningReciters={recentlyPlayedReciters.slice(0, 4)}`, `popularReciters={mostViewedReciters}` and keep `myFavoritedReciters`. Keep `mostFavoritedReciters` computed but unused until Phase 4.

- [ ] **Step 6: Verify statically**

Run: `yarn type-check && yarn lint && yarn test`
Expected: all pass.

- [ ] **Step 7: Visual checkpoint 2**

Capture `03-shelves-top.png` on a fresh launch: expect the top of the page to show search then shelves, with no "Nothing here yet" text. Send three `KEYCODE_DPAD_DOWN` presses and capture `04-focus-on-card.png`: expect focus on a card in the first shelf, not on "About". Repeat in Arabic (via the language button) and capture `05-shelves-ar.png`. Re-run checks 4.2-4.4 of `docs/runbooks/tv-home-grid-check.md`.

- [ ] **Step 8: Commit**

```bash
git add src/components/section-featured.tsx src/components/home-header.tsx src/screens/home-screen.tsx src/locales/en.json src/locales/ar.json
git commit -m "feat(home-v2): put content shelves above the reciter grid"
```

---

## Phase 3 — Dedicated Browse screen

Visual checkpoint 3: one DPAD CENTER from Home search opens Browse; letter chips are split by script.

### Task 6: Split letter chips by script

**Files:**

- Create: `src/utils/letter-script.ts`
- Create: `src/utils/letter-script.test.ts`
- Modify: `src/components/section-letter-filter.tsx`

**Interfaces:**

- Produces: `filterLettersByScript(letters: string[], script: 'ar' | 'en'): string[]`.
- Produces: `SectionLetterFilter` gains `script: 'ar' | 'en'` prop.

- [ ] **Step 1: Write failing tests**

`filterLettersByScript` must:

- return only Arabic-range letters (`\u0600-\u06FF`) for `script === 'ar'`
- return only ASCII `A-Z` for `script === 'en'`
- return `[]` for an empty input
- not mutate the input

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test src/utils/letter-script.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement and wire**

Implement the pure function, then in `SectionLetterFilter` render `filterLettersByScript(letters, script)` instead of all letters.

- [ ] **Step 4: Run tests and static checks**

Run: `yarn test src/utils/letter-script.test.ts && yarn type-check && yarn lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/letter-script.ts src/utils/letter-script.test.ts src/components/section-letter-filter.tsx
git commit -m "feat(home-v2): split letter filters by script"
```

### Task 7: Browse screen and navigation

**Files:**

- Create: `src/screens/browse-screen.tsx`
- Modify: `src/navigation/app-navigator.tsx`
- Modify: `src/components/search-input.tsx`
- Modify: `src/components/section-top-nav.tsx`

**Interfaces:**

- Consumes: `filterLettersByScript`, `SectionFilters`, `SectionLetterFilter`, `ReciterCard`, `SpatialNavigationVirtualizedGrid`.
- Produces: route `Browse` with optional params `{ q?: string; riwaya?: string }`.

- [ ] **Step 1: Build the Browse screen**

`BrowseScreen` renders `SearchInput`, `SectionFilters`, `SectionLetterFilter` with `script` derived from `i18n.dir()`, and a `SpatialNavigationVirtualizedGrid` of reciters filtered by the same `searchReciters` / `buildReciterSearchIndex` helpers `HomeScreen` uses. Reuse those helpers; do not reimplement search.

- [ ] **Step 2: Register the route and top-bar tab**

Add `<Stack.Screen name="Browse" component={BrowseScreen} options={{ title: t('search_title') }} />` and a `Browse` entry in `SectionTopNav` that calls `navigation.navigate('Browse')`. Keep `About`, `Privacy`, `Settings` and language reachable.

- [ ] **Step 3: Open Browse from Home search**

Change `SearchInput`'s spatial `onSelect` to accept an optional `onOpenBrowse?: () => void` and call it when provided; `HomeScreen` passes a handler that navigates to `Browse`. Keep the existing keyboard focus behaviour for the `Search` deep-link route.

- [ ] **Step 4: Verify statically**

Run: `yarn type-check && yarn lint && yarn test`
Expected: all pass.

- [ ] **Step 5: Visual checkpoint 3**

From Home, focus the search box and press DPAD CENTER; capture `06-browse.png`. Expect a dedicated screen with one search field, one riwaya row, one script-specific letter row and a results grid. Switch to Arabic, capture `07-browse-ar.png`; expect only Arabic letters. Deep-link `opentarteeltv://search/ali/hafs` and capture `08-browse-deeplink.png`; expect the query and riwaya pre-filled.

- [ ] **Step 6: Commit**

```bash
git add src/screens/browse-screen.tsx src/navigation/app-navigator.tsx src/components/search-input.tsx src/components/section-top-nav.tsx
git commit -m "feat(home-v2): add dedicated Browse screen"
```

---

## Phase 4 — Focus detail and Favorites

Visual checkpoint 4: a focused card reveals metadata; Favorites holds the rails removed from Home.

### Task 8: Detail-on-focus and Favorites screen

**Files:**

- Create: `src/screens/favorites-screen.tsx`
- Create: `src/components/reciter-detail.tsx`
- Modify: `src/components/reciter-card.tsx`
- Modify: `src/components/section-featured.tsx`
- Modify: `src/components/home-header.tsx`
- Modify: `src/navigation/app-navigator.tsx`
- Modify: `src/components/section-top-nav.tsx`

**Interfaces:**

- Consumes: `Reciter`, `useFavorites`, `buildHomeShelves`.
- Produces: `ReciterCard` gains `onFocusReciter?: (reciter: Reciter) => void`; `SectionFeatured` forwards it; `HomeHeader` gains `onFocusReciter`.

- [ ] **Step 1: Report focus from a card**

Add `onFocusReciter` to `ReciterCard`, fired in the existing `onFocus` callback. Forward it through `SectionFeatured` and `HomeHeader`. No change to the grid card path.

- [ ] **Step 2: Show a detail panel on Home only**

Create `ReciterDetail` showing localized reciter name, moshaf, riwaya and source. Render it in `HomeHeader` as a right-side panel bound to the last focused reciter; clear it when focus leaves the shelves. Keep the card itself to name + one metadata line.

- [ ] **Step 3: Build the Favorites screen**

Render `buildHomeShelves` with empty `recentlyPlayed` and `mostViewed`, plus the existing `myFavoritedReciters` and `mostFavoritedReciters` shelves. Register `Favorites` in the navigator and in `SectionTopNav`.

- [ ] **Step 4: Verify statically**

Run: `yarn type-check && yarn lint && yarn test`
Expected: all pass.

- [ ] **Step 5: Visual checkpoint 4**

Focus a shelf card and capture `09-detail.png`; expect the detail panel beside the shelves. Open Favorites from the top bar and capture `10-favorites.png`; expect favorite shelves and no empty rails. Switch to Arabic, capture `11-favorites-ar.png`.

- [ ] **Step 6: Commit**

```bash
git add src/screens/favorites-screen.tsx src/components/reciter-detail.tsx src/components/reciter-card.tsx src/components/section-featured.tsx src/components/home-header.tsx src/navigation/app-navigator.tsx src/components/section-top-nav.tsx
git commit -m "feat(home-v2): add focus detail and Favorites screen"
```

---

## Final gate

- [ ] Run `yarn type-check && yarn lint && yarn test && yarn format:check`.
- [ ] Run checks 2-5 of `docs/runbooks/tv-home-grid-check.md` on `feat/home-v2-refresh`.
- [ ] Compare `01-shell.png` through `11-favorites-ar.png` side by side with the pre-v2 captures in `C:\Users\user\AppData\Local\Temp\opencode\home-grid-evidence\`.
- [ ] Stop here. Do not merge or open a PR until the visual review is approved.
