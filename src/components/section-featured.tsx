import React, { memo, type Ref, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import {
  type SpatialNavigationNodeRef,
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import ReciterCard, { type ReciterCardVariant } from './reciter-card';
import { TV_FONTS, type TvTypeScale } from '../constants/tv-tokens';
import { Reciter } from '../types';
import { getRiwayaLabelKey } from '../utils/riwaya-label';
import { getSourceLabelKey } from '../utils/source-label';

type FeaturedSectionProps = {
  title: string;
  reciters: Reciter[];
  variant: ReciterCardVariant;
  itemWidth: number;
  itemHeight: number;
  typeScale: TvTypeScale;
  isDark: boolean;
  isRTL: boolean;
  showRecentTag?: boolean;
  recentBadgeLabel?: string;
  onReciterPress: (reciter: Reciter) => void;
  textPrimary: string;
  viewCounts?: Record<string, number>;
  favoriteCounts?: Record<string, number>;
  preferredFocus?: boolean;
  firstCardRef?: Ref<SpatialNavigationNodeRef>;
};

function createStyles(
  itemHeight: number,
  isRTL: boolean,
  textPrimary: string,
  titleFontSize: number,
) {
  // Room for vertical focus scale (1.05) + 3px border above/below cards.
  const containerHeight = itemHeight + 28;

  return StyleSheet.create({
    container: {
      marginBottom: 20,
    },
    contentContainer: {
      height: containerHeight,
    },
    sectionTitle: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      fontSize: titleFontSize,
      fontWeight: '700',
      color: textPrimary,
      marginBottom: 6,
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 10,
      opacity: 0.9,
    },
    scrollContentLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 10,
      gap: 12,
    },
    scrollContentRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 10,
      gap: 12,
    },
  });
}

const SectionFeatured = ({
  title,
  reciters,
  variant,
  itemWidth,
  itemHeight,
  typeScale,
  isDark,
  isRTL,
  showRecentTag = false,
  recentBadgeLabel,
  onReciterPress,
  textPrimary,
  viewCounts,
  favoriteCounts,
  preferredFocus = false,
  firstCardRef,
}: FeaturedSectionProps) => {
  const { t } = useTranslation();
  const cardWidth =
    variant === 'wide' ? Math.round(itemWidth * 1.35) : itemWidth;

  const styles = useMemo(
    () => createStyles(itemHeight, isRTL, textPrimary, typeScale.title),
    [itemHeight, isRTL, textPrimary, typeScale.title],
  );
  const cardWrapperStyle = useMemo(
    () => ({
      width: cardWidth,
      height: itemHeight,
    }),
    [cardWidth, itemHeight],
  );

  if (reciters.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.contentContainer}>
        <SpatialNavigationScrollView horizontal offsetFromStart={16}>
          <SpatialNavigationView
            direction="horizontal"
            style={isRTL ? styles.scrollContentRtl : styles.scrollContentLtr}
          >
            {reciters.map((reciter, index) => (
              <View
                key={`view-${title}-${reciter.id}-${index}`}
                style={cardWrapperStyle}
              >
                <ReciterCard
                  key={`${title}-${reciter.id}-${index}`}
                  reciter={reciter}
                  variant={variant}
                  showRecentTag={showRecentTag}
                  recentLabel={recentBadgeLabel}
                  riwayaLabel={t(getRiwayaLabelKey(reciter.moshaf.riwaya))}
                  sourceLabel={t(getSourceLabelKey(reciter.source))}
                  typeScale={typeScale}
                  isDark={isDark}
                  isRTL={isRTL}
                  itemHeight={itemHeight}
                  viewCount={viewCounts?.[String(reciter.id)]}
                  favoriteCount={favoriteCounts?.[String(reciter.id)]}
                  preferredFocus={preferredFocus && index === 0}
                  focusRef={index === 0 ? firstCardRef : undefined}
                  onPress={onReciterPress}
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
