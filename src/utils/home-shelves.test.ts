import { describe, expect, it } from 'vitest';

import { LinkSource, type Reciter, Riwaya } from '../types';
import { buildHomeShelves } from './home-shelves';

function makeReciter(id: string): Reciter {
  return {
    id,
    name: `Reciter ${id}`,
    source: LinkSource.MP3QURAN,
    moshaf: {
      id: 1,
      name: 'Moshaf',
      riwaya: Riwaya.HAFS_A_ASIM,
      server: 'https://example.test',
      surah_total: 114,
      playlist: [],
    },
  };
}

function makeReciters(count: number): Reciter[] {
  return Array.from({ length: count }, (_, index) =>
    makeReciter(String(index + 1)),
  );
}

function ids(reciters: Reciter[]): string[] {
  return reciters.map((reciter) => reciter.id);
}

describe('buildHomeShelves', () => {
  it('keeps at most the first four recently played reciters in Continue', () => {
    const shelves = buildHomeShelves({
      recentlyPlayed: makeReciters(6),
      mostViewed: [],
      myFavorites: [],
    });

    const continueShelf = shelves.find((shelf) => shelf.id === 'continue');
    expect(ids(continueShelf?.reciters ?? [])).toEqual(['1', '2', '3', '4']);
  });

  it('keeps at most the first ten most-viewed reciters in Popular', () => {
    const shelves = buildHomeShelves({
      recentlyPlayed: [],
      mostViewed: makeReciters(12),
      myFavorites: [],
    });

    const popularShelf = shelves.find((shelf) => shelf.id === 'popular');
    expect(popularShelf?.reciters).toHaveLength(10);
    expect(ids(popularShelf?.reciters ?? [])[9]).toBe('10');
  });

  it('omits a shelf whose list is empty', () => {
    const shelves = buildHomeShelves({
      recentlyPlayed: makeReciters(2),
      mostViewed: [],
      myFavorites: [],
    });

    expect(shelves.map((shelf) => shelf.id)).toEqual(['continue']);
  });

  it('returns no shelves when every list is empty', () => {
    expect(
      buildHomeShelves({
        recentlyPlayed: [],
        mostViewed: [],
        myFavorites: [],
      }),
    ).toEqual([]);
  });

  it('can keep the full favorites list when a larger limit is requested', () => {
    const shelves = buildHomeShelves({
      recentlyPlayed: [],
      mostViewed: [],
      myFavorites: makeReciters(12),
      favoritesLimit: 12,
    });

    const favoritesShelf = shelves.find((shelf) => shelf.id === 'favorites');
    expect(favoritesShelf?.reciters).toHaveLength(12);
  });

  it('does not repeat a reciter id inside one shelf', () => {
    const duplicate = makeReciter('1');
    const shelves = buildHomeShelves({
      recentlyPlayed: [duplicate, duplicate, makeReciter('2')],
      mostViewed: [],
      myFavorites: [],
    });

    const continueIds = ids(
      shelves.find((shelf) => shelf.id === 'continue')?.reciters ?? [],
    );
    expect(new Set(continueIds).size).toBe(continueIds.length);
  });
});
