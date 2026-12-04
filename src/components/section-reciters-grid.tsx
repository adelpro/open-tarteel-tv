import React, { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { SpatialNavigationView } from 'react-tv-space-navigation';

import ReciterCard from './reciter-card';
import {
  TV_RAIL_WIDTH,
  TV_SAFE_AREA,
  type TvTypeScale,
} from '../constants/tv-tokens';
import type { Reciter } from '../types';
import { HOME_GRID_LIMIT } from '../utils/home-sort';
import { getRiwayaLabelKey } from '../utils/riwaya-label';
import { getSourceLabelKey } from '../utils/source-label';

type SectionRecitersGridProps = {
  reciters: Reciter[];
  windowWidth: number;
  itemHeight: number;
  typeScale: TvTypeScale;
  isDark: boolean;
  isRTL: boolean;
  viewCounts?: Record<string, number>;
  favoriteCounts?: Record<string, number>;
  preferredFocus?: boolean;
  onReciterPress: (reciter: Reciter) => void;
};

const ROW_GAP = 12;
const ROW_HORIZONTAL_PADDING = 10;

function getHomeGridColumns(windowWidth: number): number {
  const contentWidth = windowWidth - TV_RAIL_WIDTH - TV_SAFE_AREA.inline * 2;
  if (contentWidth >= 1200) return 5;
  if (contentWidth >= 900) return 4;
  return 3;
}

const styles = StyleSheet.create({
  grid: {
    width: '100%',
    paddingBottom: 16,
  },
  rowLtr: {
    direction: 'ltr',
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: ROW_HORIZONTAL_PADDING,
    paddingVertical: 8,
    gap: ROW_GAP,
  },
  rowRtl: {
    direction: 'rtl',
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: ROW_HORIZONTAL_PADDING,
    paddingVertical: 8,
    gap: ROW_GAP,
  },
});

/** Static 20-card Home reciters grid rendered inside Home's vertical ScrollView. */
const SectionRecitersGrid = ({
  reciters,
  windowWidth,
  itemHeight,
  typeScale,
  isDark,
  isRTL,
  viewCounts,
  favoriteCounts,
  preferredFocus = false,
  onReciterPress,
}: SectionRecitersGridProps) => {
  const { t } = useTranslation();

  const columns = getHomeGridColumns(windowWidth);
  const cardWidth = useMemo(() => {
    const contentWidth = windowWidth - TV_RAIL_WIDTH - TV_SAFE_AREA.inline * 2;
    const available = contentWidth - ROW_HORIZONTAL_PADDING * 2;
    const gutters = ROW_GAP * (columns - 1);
    const width = Math.floor((available - gutters) / columns);
    return width > 0 ? width : 200;
  }, [windowWidth, columns]);

  const cardWrapperStyle = useMemo(() => ({ width: cardWidth }), [cardWidth]);

  const rows = useMemo(() => {
    const limited = reciters.slice(0, HOME_GRID_LIMIT);
    const chunked: Reciter[][] = [];
    for (let i = 0; i < limited.length; i += columns) {
      chunked.push(limited.slice(i, i + columns));
    }
    return chunked;
  }, [reciters, columns]);

  if (rows.length === 0) {
    return null;
  }

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <SpatialNavigationView
          key={`home-grid-row-${rowIndex}`}
          direction="horizontal"
          style={isRTL ? styles.rowRtl : styles.rowLtr}
        >
          {row.map((reciter, colIndex) => (
            <View
              key={`${reciter.source}-${reciter.id}-${reciter.moshaf.id}`}
              style={cardWrapperStyle}
            >
              <ReciterCard
                reciter={reciter}
                variant="grid"
                showRecentTag={false}
                riwayaLabel={t(getRiwayaLabelKey(reciter.moshaf.riwaya))}
                sourceLabel={t(getSourceLabelKey(reciter.source))}
                typeScale={typeScale}
                isDark={isDark}
                isRTL={isRTL}
                itemHeight={itemHeight}
                viewCount={viewCounts?.[String(reciter.id)]}
                favoriteCount={favoriteCounts?.[String(reciter.id)]}
                preferredFocus={
                  preferredFocus && rowIndex === 0 && colIndex === 0
                }
                onPress={onReciterPress}
              />
            </View>
          ))}
        </SpatialNavigationView>
      ))}
    </View>
  );
};

export default memo(SectionRecitersGrid);
