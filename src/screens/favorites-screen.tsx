import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import EmptyState from '../components/empty-state';
import { type ReciterCardSize } from '../components/reciter-card';
import RetryButton from '../components/retry-button';
import SectionFeatured from '../components/section-featured';
import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_RAIL_WIDTH,
  TV_SAFE_AREA,
} from '../constants/tv-tokens';
import { useFavorites } from '../context/favorites.context';
import { useRecentlyPlayed } from '../context/recently-played.context';
import { useSettings } from '../context/settings.context';
import { useItemHeight } from '../hooks/ise-item-height';
import { useReciterGridLayout } from '../hooks/use-reciter-grid-layout';
import { useRecitersLoader } from '../hooks/use-reciters-loader';
import { useViewCounts } from '../hooks/use-view-counts';
import { Reciter } from '../types';
import { buildHomeShelves } from '../utils/home-shelves';

function createStyles(bg: string, textPrimary: string, titleFontSize: number) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    header: { flex: 0, marginBottom: 12 },
    title: {
      color: textPrimary,
      fontSize: titleFontSize,
      fontWeight: '700',
    },
    shelves: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    centerText: { color: textPrimary, marginTop: 10, fontSize: 18 },
    errorText: { color: textPrimary, fontSize: 18, textAlign: 'center' },
  });
}

/** Favorites destination with the personal rails moved off Home. */
export default function FavoritesScreen() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { viewCounts } = useViewCounts();
  const { favorites, favoriteCounts } = useFavorites();
  const { recentlyPlayed } = useRecentlyPlayed();
  const { enabledSources, isDark, cacheEpoch } = useSettings();

  const enabledSourcesRef = useRef(enabledSources);
  useEffect(() => {
    enabledSourcesRef.current = enabledSources;
  }, [enabledSources]);

  const sourcesSignature = useMemo(
    () =>
      Object.keys(enabledSources)
        .sort()
        .map((source) => `${source}:${enabledSources[source] !== false}`)
        .join('|'),
    [enabledSources],
  );

  const { reciters, loading, error, sourceErrorCount, loadReciters } =
    useRecitersLoader(enabledSourcesRef);

  useEffect(() => {
    loadReciters(lang);
  }, [lang, sourcesSignature, cacheEpoch, loadReciters]);

  const handleRetry = useCallback(() => {
    loadReciters(lang);
  }, [lang, loadReciters]);

  const handleReciterPress = useCallback(
    (reciter: Reciter) => {
      navigation.navigate('Player', { reciter });
    },
    [navigation],
  );

  const myFavoritedReciters = useMemo(() => {
    if (!reciters.length || !favorites.length) return [];
    const favoriteSet = new Set(favorites);
    return reciters
      .filter((reciter) => favoriteSet.has(String(reciter.id)))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [reciters, favorites, lang]);

  const mostFavoritedReciters = useMemo(() => {
    const unique = new Map<string, Reciter>();
    reciters.forEach((reciter) => {
      const id = String(reciter.id);
      if (!unique.has(id)) unique.set(id, reciter);
    });
    return Array.from(unique.values())
      .filter((reciter) => (favoriteCounts[String(reciter.id)] ?? 0) > 0)
      .sort(
        (a, b) =>
          (favoriteCounts[String(b.id)] ?? 0) -
          (favoriteCounts[String(a.id)] ?? 0),
      )
      .slice(0, 10);
  }, [reciters, favoriteCounts]);

  const shelves = useMemo(
    () =>
      buildHomeShelves({
        recentlyPlayed: [],
        mostViewed: [],
        myFavorites: myFavoritedReciters,
        favoritesLimit: myFavoritedReciters.length,
      }),
    [myFavoritedReciters],
  );

  const { bg, textPrimary, errorPrimary } = getThemeColors(isDark);
  const { title: titleFontSize, caption } = getTvTypeScale(width);
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const isMedium = width >= 1600 && width < 2200;
  const cardSize: ReciterCardSize = isVeryWide
    ? 'xl'
    : isWide
      ? 'lg'
      : isMedium
        ? 'md'
        : 'sm';
  const recentBadgeLabel = t('recently_played_badge');
  const recentlyPlayedIds = useMemo(
    () => new Set(recentlyPlayed.map((item) => item.reciterId)),
    [recentlyPlayed],
  );
  const { itemWidth } = useReciterGridLayout(width - TV_RAIL_WIDTH);
  const { itemHeight } = useItemHeight();
  const styles = useMemo(
    () => createStyles(bg, textPrimary, titleFontSize),
    [bg, textPrimary, titleFontSize],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colorPrimary} />
        <Text style={styles.centerText}>{t('Loading_Reciters')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={errorPrimary} />
        <Text style={styles.errorText}>{error}</Text>
        <RetryButton onPress={handleRetry} />
      </View>
    );
  }

  const hasShelves = shelves.length > 0 || mostFavoritedReciters.length > 0;

  return (
    <View style={styles.container}>
      {sourceErrorCount > 0 && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {t('sources_unavailable')}
        </Text>
      )}
      <SpatialNavigationScrollView style={styles.header} offsetFromStart={20}>
        <Text style={styles.title}>{t('favorites')}</Text>
      </SpatialNavigationScrollView>
      <SpatialNavigationView direction="vertical" style={styles.shelves}>
        {hasShelves ? (
          <>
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
                onReciterPress={handleReciterPress}
                textPrimary={textPrimary}
                preferredFocus={index === 0}
              />
            ))}
            {mostFavoritedReciters.length > 0 && (
              <SectionFeatured
                title={`${t('most_favorited')} (${mostFavoritedReciters.length})`}
                reciters={mostFavoritedReciters}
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
                onReciterPress={handleReciterPress}
                textPrimary={textPrimary}
              />
            )}
          </>
        ) : (
          <EmptyState
            icon="heart-outline"
            title={t('favorites_empty_title')}
            message={t('favorites_empty_message')}
          />
        )}
      </SpatialNavigationView>
    </View>
  );
}
