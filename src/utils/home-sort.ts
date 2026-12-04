import type { Reciter } from '../types';

export type HomeSortMode = 'most_listened' | 'most_favorited' | 'az' | 'za';

export const HOME_GRID_LIMIT = 20;

export const NEXT_HOME_SORT: Record<HomeSortMode, HomeSortMode> = {
  most_listened: 'most_favorited',
  most_favorited: 'az',
  az: 'za',
  za: 'most_listened',
};

/** Sort reciters for the Home All-reciters grid without mutating the input array. */
export function sortHomeReciters(
  reciters: Reciter[],
  sortMode: HomeSortMode,
  viewCounts: Record<string, number>,
  favoriteCounts: Record<string, number>,
  lang: 'ar' | 'en',
): Reciter[] {
  return reciters.slice().sort((a, b) => {
    if (sortMode === 'most_listened') {
      const diff =
        (viewCounts[String(b.id)] ?? 0) - (viewCounts[String(a.id)] ?? 0);
      if (diff !== 0) return diff;
    } else if (sortMode === 'most_favorited') {
      const diff =
        (favoriteCounts[String(b.id)] ?? 0) -
        (favoriteCounts[String(a.id)] ?? 0);
      if (diff !== 0) return diff;
    } else if (sortMode === 'za') {
      return b.name.localeCompare(a.name, lang);
    }
    return a.name.localeCompare(b.name, lang);
  });
}
