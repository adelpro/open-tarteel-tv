import React, { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import ReciterCard from './reciter-card';
import { getTvTypeScale } from '../constants/tv-scale';
import { useItemHeight } from '../hooks/ise-item-height';
import { Reciter } from '../types';

type FeaturedSectionProps = {
  title: string;
  reciters: Reciter[];
  itemWidth: number;
  isRTL: boolean;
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
  titleFontSize: number,
  bodyFontSize: number,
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
    emptyText: {
      fontSize: bodyFontSize,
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
  isRTL,
  viewCounts,
  favoriteCounts,
  onReciterPress,
  isVeryWide,
  textPrimary,
}: FeaturedSectionProps) => {
  const { itemHeight } = useItemHeight();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { title: titleFontSize, body: bodyFontSize } = getTvTypeScale(width);

  const styles = useMemo(
    () =>
      createStyles(
        itemHeight,
        isVeryWide,
        isRTL,
        textPrimary,
        titleFontSize,
        bodyFontSize,
      ),
    [itemHeight, isVeryWide, isRTL, textPrimary, titleFontSize, bodyFontSize],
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
                  style={[
                    {
                      width: itemWidth,
                      height: itemHeight,
                      marginHorizontal: 4,
                    },
                  ]}
                >
                  <ReciterCard
                    key={`${title}-${reciter.id}-${index}`}
                    reciter={reciter}
                    preferredFocus={index === 0} // first card gets focus
                    onPress={onReciterPress}
                    viewCount={viewCounts[String(reciter.id)]}
                    favoriteCount={favoriteCounts[String(reciter.id)]}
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

export default SectionFeatured;
