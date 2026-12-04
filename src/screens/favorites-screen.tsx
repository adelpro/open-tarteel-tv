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
import RetryButton from '../components/retry-button';
import SectionFeatured from '../components/section-featured';
import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_FONTS,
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
import { formatCount } from '../utils/number-format';

function createStyles(
  bg: string,
  textPrimary: string,
  titleFontSize: number,
  bodyFontSize: number,
  isRTL: boolean,
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    title: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textPrimary,
      fontSize: titleFontSize,
      fontWeight: '700',
      textAlign: isRTL ? 'right' : 'left',
      marginBottom: 14,
      paddingHorizontal: 10,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingBottom: 24,
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: bg,
    },
    centerText: {
      color: textPrimary,
      marginTop: 10,
      fontSize: bodyFontSize,
    },
    errorText: {
      color: textPrimary,
      fontSize: bodyFontSize,
      textAlign: 'center',
      marginBottom: 8,
    },
  });
}

/** Library destination showing all personal Favorites and Recently played. */
export default function FavoritesScreen() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { favorites, favoriteCounts } = useFavorites();
  const { viewCounts } = useViewCounts();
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
    const seen = new Set<string>();
    const result: Reciter[] = [];
    for (const reciter of reciters) {
      const id = String(reciter.id);
      if (!favoriteSet.has(id) || seen.has(id)) continue;
      seen.add(id);
      result.push(reciter);
    }
    return result.sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [reciters, favorites, lang]);

  const recentlyPlayedReciters = useMemo(() => {
    if (!reciters.length || !recentlyPlayed.length) return [];
    const reciterMap = new Map<string, Reciter>();
    reciters.forEach((reciter) => {
      const id = String(reciter.id);
      if (!reciterMap.has(id)) reciterMap.set(id, reciter);
    });

    const seen = new Set<string>();
    const result: Reciter[] = [];
    for (const item of recentlyPlayed) {
      if (seen.has(item.reciterId)) continue;
      const match = reciterMap.get(item.reciterId);
      if (!match) continue;
      seen.add(item.reciterId);
      result.push(match);
    }
    return result;
  }, [reciters, recentlyPlayed]);

  const { bg, textPrimary, errorPrimary } = getThemeColors(isDark);
  const typeScale = getTvTypeScale(width);
  const { itemWidth } = useReciterGridLayout(width - TV_RAIL_WIDTH);
  const { itemHeight } = useItemHeight();
  const styles = useMemo(
    () =>
      createStyles(bg, textPrimary, typeScale.display, typeScale.body, isRTL),
    [bg, textPrimary, typeScale.display, typeScale.body, isRTL],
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

  const hasFavorites = myFavoritedReciters.length > 0;
  const hasRecent = recentlyPlayedReciters.length > 0;
  const hasContent = hasFavorites || hasRecent;

  return (
    <View style={styles.container}>
      {sourceErrorCount > 0 && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {t('sources_unavailable')}
        </Text>
      )}
      <Text style={styles.title}>{t('library')}</Text>
      {hasContent ? (
        <SpatialNavigationScrollView style={styles.scroll} offsetFromStart={48}>
          <SpatialNavigationView direction="vertical" style={styles.content}>
            {hasFavorites && (
              <SectionFeatured
                title={`${t('favorites')} (${formatCount(myFavoritedReciters.length)})`}
                reciters={myFavoritedReciters}
                variant="popular"
                itemWidth={itemWidth}
                itemHeight={itemHeight}
                typeScale={typeScale}
                isDark={isDark}
                isRTL={isRTL}
                showRecentTag={false}
                onReciterPress={handleReciterPress}
                textPrimary={textPrimary}
                viewCounts={viewCounts}
                favoriteCounts={favoriteCounts}
                preferredFocus
              />
            )}
            {hasRecent && (
              <SectionFeatured
                title={`${t('recently_played')} (${formatCount(recentlyPlayedReciters.length)})`}
                reciters={recentlyPlayedReciters}
                variant="wide"
                itemWidth={itemWidth}
                itemHeight={itemHeight}
                typeScale={typeScale}
                isDark={isDark}
                isRTL={isRTL}
                showRecentTag
                recentBadgeLabel={t('recently_played_badge')}
                onReciterPress={handleReciterPress}
                textPrimary={textPrimary}
                viewCounts={viewCounts}
                favoriteCounts={favoriteCounts}
                preferredFocus={!hasFavorites}
              />
            )}
          </SpatialNavigationView>
        </SpatialNavigationScrollView>
      ) : (
        <EmptyState
          icon="library-outline"
          title={t('library_empty_title')}
          message={t('library_empty_message')}
        />
      )}
    </View>
  );
}
