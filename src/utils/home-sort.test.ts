import { describe, expect, it } from 'vitest';

import { LinkSource, type Reciter, Riwaya } from '../types';
import { HOME_GRID_LIMIT, NEXT_HOME_SORT, sortHomeReciters } from './home-sort';

function makeReciter(id: string, name: string): Reciter {
  return {
    id,
    name,
    source: LinkSource.MP3QURAN,
    moshaf: {
      id: 1,
      name: 'Murattal',
      riwaya: Riwaya.HAFS_A_ASIM,
      server: 'https://example.test',
      surah_total: 114,
      playlist: [],
    },
  };
}

describe('home-sort', () => {
  it('sets HOME_GRID_LIMIT to 20 cards', () => {
    expect(HOME_GRID_LIMIT).toBe(20);
  });

  it('cycles sort modes in fixed order', () => {
    expect(NEXT_HOME_SORT.most_listened).toBe('most_favorited');
    expect(NEXT_HOME_SORT.most_favorited).toBe('az');
    expect(NEXT_HOME_SORT.az).toBe('za');
    expect(NEXT_HOME_SORT.za).toBe('most_listened');
  });

  it('sorts by most_listened descending and breaks ties alphabetically', () => {
    const input = [
      makeReciter('1', 'Zayd'),
      makeReciter('2', 'Amr'),
      makeReciter('3', 'Bakr'),
    ];
    const snapshot = [...input];

    const sorted = sortHomeReciters(
      input,
      'most_listened',
      { '1': 10, '2': 10, '3': 25 },
      {},
      'en',
    );

    expect(sorted.map((r) => r.id)).toEqual(['3', '2', '1']);
    expect(input).toEqual(snapshot);
  });

  it('sorts by most_favorited descending and breaks ties alphabetically', () => {
    const input = [
      makeReciter('1', 'Zayd'),
      makeReciter('2', 'Amr'),
      makeReciter('3', 'Bakr'),
    ];

    const sorted = sortHomeReciters(
      input,
      'most_favorited',
      {},
      { '1': 50, '2': 5, '3': 5 },
      'en',
    );

    expect(sorted.map((r) => r.id)).toEqual(['1', '2', '3']);
  });

  it('sorts alphabetically in az mode', () => {
    const input = [
      makeReciter('1', 'Zayd'),
      makeReciter('2', 'Amr'),
      makeReciter('3', 'Bakr'),
    ];

    const sorted = sortHomeReciters(
      input,
      'az',
      { '1': 999 },
      { '3': 999 },
      'en',
    );

    expect(sorted.map((r) => r.name)).toEqual(['Amr', 'Bakr', 'Zayd']);
  });

  it('sorts reverse alphabetically in za mode', () => {
    const input = [
      makeReciter('1', 'Amr'),
      makeReciter('2', 'Zayd'),
      makeReciter('3', 'Bakr'),
    ];

    const sorted = sortHomeReciters(
      input,
      'za',
      { '1': 999 },
      { '3': 999 },
      'en',
    );

    expect(sorted.map((r) => r.name)).toEqual(['Zayd', 'Bakr', 'Amr']);
  });
});
