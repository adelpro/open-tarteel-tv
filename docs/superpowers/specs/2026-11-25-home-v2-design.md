# Home v2 refresh — short design

**Branch:** `feat/home-v2-refresh` (from `develop`)
**Status:** proposed. No product code until this doc and the phase plan are approved.

## Intent

Make the TV Home screen content-first. The current Home puts a duplicate brand title, a search box, 15 riwaya chips, ~30 letter chips and four featured rails above the reciter grid. On a 10-foot screen that is too much reading and too many DPAD presses before playback. Borrow the browse pattern used by Netflix, YouTube and Apple TV: one brand lockup, one nav location, horizontal shelves, filters out of the main path, and focus that reveals detail.

## Goals

- One brand lockup and one navigation area. No duplicate "Open Tarteel TV".
- Content-first Home: shelves of reciter cards, then a compact all-reciters grid.
- Default remote focus lands on a content card, not on "About".
- One shared TV type/target scale: primary labels 24-28px, secondary 18-20px, min focusable target 48px.
- Focus ring 3-4px with a clear background shift; no layout shift on focus.
- Selected chip contrast >= 4.5:1.
- Every phase is independently runnable and visually checkable on `Television_720p`.

## Non-goals

- No new dependencies, no Expo/RN upgrades.
- No changes to source fetching, caching, adapters, deep links or playback logic.
- No full design system or DESIGN.md in this pass.
- No removal of RTL support; every phase must work in both `ar` and `en`.

## Anti-goals (would make this a failure)

- A Home that still needs ~6 DPAD DOWN presses to reach a card.
- Empty shelves rendering titles and "Nothing here yet".
- Mixed Arabic and Latin letter chips in one filter row.
- Developer-facing source IDs (`mp3quran-v4`, `quran-foundation`) shown as user labels.

## Constraints

- Expo SDK 54, `react-native-tvos@0.81-stable`, React 19, `react-tv-space-navigation@6.0.0-beta1`, React Compiler on.
- Keep `SpatialNavigationVirtualizedGrid`, the pure focus helpers and RTL row inversion.
- Existing on-device checks: `docs/runbooks/tv-home-grid-check.md`.
- Verification path: emulator `Television_720p`, Metro from this checkout on 8081, `adb exec-out screencap` via `cmd.exe`.

## Approaches considered

1. **Light reorder.** Keep all current components, reorder Home and bump type sizes. Small diff, but keeps four rails, the long chip rows and the duplicate header unless separately fixed. Rejected as too narrow for "v2".
2. **Full browse-style refresh (chosen).** Home becomes shelves + compact grid; long filters move to a dedicated Browse screen; focus reveals a detail panel. Bigger diff, but it removes the root problem rather than restyling it. This is the direction the user asked for.

## Decisions made here

- Home shelves: `Continue listening` (first 4 of `recentlyPlayed`, larger cards), `Popular recitations` (top 10 most-viewed), and `My favorites` when non-empty. `Recently played` and `Most favorited` move to the Favorites screen. Empty shelves render nothing.
- There is no playback-progress data today (`RecentlyPlayedItem` is `{ reciterId, playedAt }`), so "Continue listening" is a recent-history shelf, not a resume-position feature.
- One compact filter bar above the all-reciters grid: search + riwaya selector + script toggle (`أ-ي | A-Z`).
- Browse screen owns riwaya chips and letter chips, split by script. Home search control opens it with one DPAD CENTER.
- Top bar: brand once, then `Home / Browse / Favorites`, then language + settings icons. Native stack header hidden for Home.
- Focus detail panel is a phase-3 addition; phases 1 and 2 keep the current card content.

## Left to the builder

- Exact component split and file names, per phase, in the implementation plan.
- Type-scale token values and focus-ring token, chosen once in `interaction-colors.ts` or a new theme token.
- Whether the detail panel is an overlay or a right pane, decided against a phase-3 screenshot.
