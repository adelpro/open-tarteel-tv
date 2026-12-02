import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import ReciterCard, { type ReciterCardSize } from './reciter-card';
import { Reciter } from '../types';

type FeaturedSectionProps = {
  title: string;
  reciters: Reciter[];
  itemWidth: number;
  itemHeight: number;
  cardSize: ReciterCardSize;
  isDark: boolean;
  isRTL: boolean;
  recentlyPlayedIds: Set<string>;
  recentBadgeLabel: string;
  viewCounts: Record<string, number>;
  favoriteCounts: Record<string, number>;
  onReciterPress: (reciter: Reciter) => void;
  isVeryWide: boolean;
  isWide: boolean;
  textPrimary: string;
};

function createStyles(
  itemHeight: number,
  isVeryWide: boolean,
  isRTL: boolean,
  textPrimary: string,
) {
  const containerHeight = itemHeight + 20; // 10 is the marginBottom

  return StyleSheet.create({
    container: {
      marginBottom: 24,
    },
    contentContainer: {
      height: containerHeight,
    },
    sectionTitle: {
      fontSize: isVeryWide ? 26 : 22,
      fontWeight: '700',
      color: textPrimary,
      marginBottom: 8,
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 10,
      opacity: 0.9,
    },
    emptyText: {
      fontSize: 14,
      color: textPrimary,
      opacity: 0.6,
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    scrollContent: {
      direction: isRTL ? 'rtl' : 'ltr',
      flexDirection: isRTL ? 'row-reverse' : 'row',
      paddingHorizontal: 20,
    },
  });
}

const SectionFeatured = ({
  title,
  reciters,
  itemWidth,
  itemHeight,
  cardSize,
  isDark,
  isRTL,
  recentlyPlayedIds,
  recentBadgeLabel,
  viewCounts,
  favoriteCounts,
  onReciterPress,
  isVeryWide,
  textPrimary,
}: FeaturedSectionProps) => {
  const { t } = useTranslation();

  const styles = useMemo(
    () => createStyles(itemHeight, isVeryWide, isRTL, textPrimary),
    [itemHeight, isVeryWide, isRTL, textPrimary],
  );
  const cardWrapperStyle = useMemo(
    () => ({
      width: itemWidth,
      height: itemHeight,
      marginHorizontal: 4,
    }),
    [itemWidth, itemHeight],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {reciters.length === 0 ? (
        <Text style={styles.emptyText}>{t('featured_empty')}</Text>
      ) : (
        <View style={styles.contentContainer}>
          <SpatialNavigationScrollView horizontal offsetFromStart={20}>
            <SpatialNavigationView
              direction="horizontal"
              style={styles.scrollContent}
            >
              {reciters.map((reciter, index) => (
                <View
                  key={`view-${title}-${reciter.id}-${index}`}
                  style={cardWrapperStyle}
                >
                  <ReciterCard
                    key={`${title}-${reciter.id}-${index}`}
                    reciter={reciter}
                    preferredFocus={index === 0} // first card gets focus
                    onPress={onReciterPress}
                    viewCount={viewCounts[String(reciter.id)]}
                    favoriteCount={favoriteCounts[String(reciter.id)]}
                    isRecentlyPlayed={recentlyPlayedIds.has(String(reciter.id))}
                    recentBadgeLabel={recentBadgeLabel}
                    isDark={isDark}
                    isRTL={isRTL}
                    itemHeight={itemHeight}
                    cardSize={cardSize}
                  />
                </View>
              ))}
            </SpatialNavigationView>
          </SpatialNavigationScrollView>
        </View>
      )}
    </View>
  );
};

export default memo(SectionFeatured);
