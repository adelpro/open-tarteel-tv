import React, { useCallback, useMemo } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import EmptyState from './empty-state';
import MenuButton from './menu-button';
import { type ReciterCardSize } from './reciter-card';
import SearchInput from './search-input';
import SectionFeatured from './section-featured';
import { Reciter } from '../types';
import { normalizeHeaderHeight } from '../utils/home-header';
import { buildHomeShelves } from '../utils/home-shelves';

type HomeHeaderProps = {
  searchQuery: string;
  onSearchQueryChange: (text: string) => void;
  onSearchFocusChange: (focused: boolean) => void;
  isDark: boolean;
  isRTL: boolean;

  continueListeningReciters: Reciter[];
  popularReciters: Reciter[];
  myFavoritedReciters: Reciter[];
  recentlyPlayedIds: Set<string>;
  recentBadgeLabel: string;
  itemWidth: number;
  itemHeight: number;
  cardSize: ReciterCardSize;
  caption: number;
  titleFontSize: number;
  viewCounts: Record<string, number>;
  favoriteCounts: Record<string, number>;
  onReciterPress: (reciter: Reciter) => void;
  isVeryWide: boolean;
  isWide: boolean;
  textPrimary: string;

  reciterCount: number;
  onHeight: (height: number) => void;
  onOpenFilters?: () => void;
  onOpenBrowse?: () => void;
  onFocusReciter?: (reciter: Reciter | null) => void;
};

function createStyles(
  textPrimary: string,
  isVeryWide: boolean,
  isWide: boolean,
) {
  return StyleSheet.create({
    filterBar: {
      paddingHorizontal: 20,
      marginBottom: 8,
      alignItems: 'flex-start',
    },
    recitersTitleContainer: {
      marginTop: 20,
    },
    recitersTitle: {
      color: textPrimary,
      fontSize: isVeryWide ? 28 : isWide ? 24 : 20,
      fontWeight: '700',
      marginBottom: 12,
      paddingHorizontal: 20,
    },
  });
}

/**
 * The scrollable, non-grid part of the Home screen: search, one compact
 * filter control, content shelves and the Reciters title (or its empty
 * state). Reports its own measured height so the virtualized grid can size
 * itself to the remaining viewport.
 */
export default function HomeHeader({
  searchQuery,
  onSearchQueryChange,
  onSearchFocusChange,
  isDark,
  isRTL,
  continueListeningReciters,
  popularReciters,
  myFavoritedReciters,
  recentlyPlayedIds,
  recentBadgeLabel,
  itemWidth,
  itemHeight,
  cardSize,
  caption,
  titleFontSize,
  viewCounts,
  favoriteCounts,
  onReciterPress,
  isVeryWide,
  isWide,
  textPrimary,
  reciterCount,
  onHeight,
  onOpenFilters,
  onOpenBrowse,
  onFocusReciter,
}: HomeHeaderProps) {
  const { t } = useTranslation();

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      onHeight(normalizeHeaderHeight(event.nativeEvent.layout.height));
    },
    [onHeight],
  );

  const handleOpenFilters = useCallback(() => {
    onOpenFilters?.();
  }, [onOpenFilters]);

  const shelves = useMemo(
    () =>
      buildHomeShelves({
        recentlyPlayed: continueListeningReciters,
        mostViewed: popularReciters,
        myFavorites: myFavoritedReciters,
      }),
    [continueListeningReciters, popularReciters, myFavoritedReciters],
  );

  const styles = useMemo(
    () => createStyles(textPrimary, isVeryWide, isWide),
    [textPrimary, isVeryWide, isWide],
  );

  return (
    <View onLayout={handleLayout}>
      <SearchInput
        value={searchQuery}
        onChangeText={onSearchQueryChange}
        onFocusChange={onSearchFocusChange}
        isDark={isDark}
        onOpenBrowse={onOpenBrowse}
      />

      <View style={styles.filterBar}>
        <MenuButton
          label={t('filters')}
          iconName="options-outline"
          onPress={handleOpenFilters}
          isDark={isDark}
          accessibilityRole="button"
        />
      </View>

      {shelves.map((shelf, index) => (
        <SectionFeatured
          key={shelf.id}
          title={`${t(shelf.titleKey)} (${shelf.reciters.length})`}
          reciters={shelf.reciters}
          itemWidth={itemWidth}
          itemHeight={itemHeight}
          cardSize={cardSize}
          caption={caption}
          titleFontSize={titleFontSize}
          isDark={isDark}
          isRTL={isRTL}
          recentlyPlayedIds={recentlyPlayedIds}
          recentBadgeLabel={recentBadgeLabel}
          viewCounts={viewCounts}
          favoriteCounts={favoriteCounts}
          onReciterPress={onReciterPress}
          textPrimary={textPrimary}
          preferredFocus={index === 0}
          onFocusReciter={onFocusReciter}
        />
      ))}

      {reciterCount > 0 ? (
        <View style={styles.recitersTitleContainer}>
          <Text style={styles.recitersTitle}>
            {t('reciters')} ({reciterCount})
          </Text>
        </View>
      ) : (
        <EmptyState
          icon="search-outline"
          title={t('No_Search_Results_Title')}
          message={t('No_Search_Results_Content')}
        />
      )}
    </View>
  );
}
