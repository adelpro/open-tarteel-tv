import { describe, expect, it } from 'vitest';

import { resolveBrowseFocusRow } from './browse-grid-focus';

describe('resolveBrowseFocusRow', () => {
  it('clamps a stale index into the narrowed result set', () => {
    expect(
      resolveBrowseFocusRow({
        searchFocused: false,
        justLeftSearch: false,
        itemCount: 3,
        currentIndex: 9,
      }),
    ).toBe(2);
  });

  it('returns null when there are no results to focus', () => {
    expect(
      resolveBrowseFocusRow({
        searchFocused: false,
        justLeftSearch: false,
        itemCount: 0,
        currentIndex: 0,
      }),
    ).toBeNull();
  });

  it('returns null while search owns focus', () => {
    expect(
      resolveBrowseFocusRow({
        searchFocused: true,
        justLeftSearch: false,
        itemCount: 10,
        currentIndex: 4,
      }),
    ).toBeNull();
  });

  it('returns the first row after leaving search', () => {
    expect(
      resolveBrowseFocusRow({
        searchFocused: false,
        justLeftSearch: true,
        itemCount: 10,
        currentIndex: 4,
      }),
    ).toBe(0);
  });
});
