import { cardIndexToGridRow, resolveGridFocus } from './home-grid-focus';

export type BrowseFocusInput = {
  searchFocused: boolean;
  justLeftSearch: boolean;
  itemCount: number;
  currentIndex: number;
};

/** Grid row to refocus after a Browse filter change, or null to leave focus alone. */
export function resolveBrowseFocusRow(input: BrowseFocusInput): number | null {
  const { focusIndex } = resolveGridFocus({
    ...input,
    dataReady: input.itemCount > 0,
  });
  return focusIndex === null ? null : cardIndexToGridRow(focusIndex, false);
}
