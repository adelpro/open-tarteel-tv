import React, { memo, type Ref, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  type SpatialNavigationNodeRef,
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
  caption: number;
  titleFontSize: number;
  isDark: boolean;
  isRTL: boolean;
  recentlyPlayedIds: Set<string>;
  recentBadgeLabel: string;
  viewCounts: Record<string, number>;
  favoriteCounts: Record<string, number>;
  onReciterPress: (reciter: Reciter) => void;
  textPrimary: string;
  preferredFocus?: boolean;
  onFocusReciter?: (reciter: Reciter | null) => void;
  firstCardRef?: Ref<SpatialNavigationNodeRef>;
};

function createStyles(
  itemHeight: number,
  isRTL: boolean,
  textPrimary: string,
  titleFontSize: number,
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
      fontSize: titleFontSize,
      fontWeight: '700',
      color: textPrimary,
      marginBottom: 8,
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 10,
      opacity: 0.9,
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
  caption,
  titleFontSize,
  isDark,
  isRTL,
  recentlyPlayedIds,
  recentBadgeLabel,
  viewCounts,
  favoriteCounts,
  onReciterPress,
  textPrimary,
  preferredFocus = false,
  onFocusReciter,
  firstCardRef,
}: FeaturedSectionProps) => {
  const styles = useMemo(
    () => createStyles(itemHeight, isRTL, textPrimary, titleFontSize),
    [itemHeight, isRTL, textPrimary, titleFontSize],
  );
  const cardWrapperStyle = useMemo(
    () => ({
      width: itemWidth,
      height: itemHeight,
      marginHorizontal: 4,
    }),
    [itemWidth, itemHeight],
  );

  if (reciters.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>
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
                  preferredFocus={preferredFocus && index === 0}
                  focusRef={index === 0 ? firstCardRef : undefined}
                  onFocusReciter={onFocusReciter}
                  onPress={onReciterPress}
                  viewCount={viewCounts[String(reciter.id)]}
                  favoriteCount={favoriteCounts[String(reciter.id)]}
                  isRecentlyPlayed={recentlyPlayedIds.has(String(reciter.id))}
                  recentBadgeLabel={recentBadgeLabel}
                  isDark={isDark}
                  isRTL={isRTL}
                  itemHeight={itemHeight}
                  cardSize={cardSize}
                  caption={caption}
                />
              </View>
            ))}
          </SpatialNavigationView>
        </SpatialNavigationScrollView>
      </View>
    </View>
  );
};

export default memo(SectionFeatured);
