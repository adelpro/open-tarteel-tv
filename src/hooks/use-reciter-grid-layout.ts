import { useMemo } from 'react';

import { TV_SAFE_AREA } from '../constants/tv-tokens';

export function useReciterGridLayout(width: number) {
  const cardsPerRow = useMemo(() => {
    if (width >= 2800) return 6;
    if (width >= 2200) return 5;
    if (width >= 1600) return 4;
    return 3;
  }, [width]);

  const itemWidth = useMemo(() => {
    // Safe-area inline padding (48) plus the grid row's horizontal focus buffer (12),
    // so scaled cards stay inside the grid's clipping viewport.
    const contentPadding = TV_SAFE_AREA.inline + 12;
    const rowGap = 12;
    const available = width - contentPadding * 2;
    const gutters = rowGap * (cardsPerRow - 1);
    const w = (available - gutters) / cardsPerRow;
    return w > 0 ? Math.floor(w) : 0;
  }, [width, cardsPerRow]);

  return { cardsPerRow, itemWidth };
}
