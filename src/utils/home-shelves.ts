import type { Reciter } from '../types';

export type HomeShelf = {
  id: 'continue' | 'popular' | 'favorites';
  titleKey: string;
  reciters: Reciter[];
};

type HomeShelvesInput = {
  recentlyPlayed: Reciter[];
  mostViewed: Reciter[];
  myFavorites: Reciter[];
  /** Home shows a short favorites rail; the Favorites screen shows all of them. */
  favoritesLimit?: number;
};

function limitUnique(reciters: Reciter[], limit: number): Reciter[] {
  const seen = new Set<string>();
  const result: Reciter[] = [];

  for (const reciter of reciters) {
    const id = String(reciter.id);
    if (seen.has(id)) continue;
    seen.add(id);
    result.push(reciter);
    if (result.length === limit) break;
  }

  return result;
}

/** Pure selection of the Home shelves, in display order. */
export function buildHomeShelves(input: HomeShelvesInput): HomeShelf[] {
  const candidates: HomeShelf[] = [
    {
      id: 'continue',
      titleKey: 'continue_listening',
      reciters: limitUnique(input.recentlyPlayed, 4),
    },
    {
      id: 'popular',
      titleKey: 'popular_recitations',
      reciters: limitUnique(input.mostViewed, 10),
    },
    {
      id: 'favorites',
      titleKey: 'my_favorites',
      reciters: limitUnique(input.myFavorites, input.favoritesLimit ?? 10),
    },
  ];

  return candidates.filter((shelf) => shelf.reciters.length > 0);
}
