import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import FilterPills from '../components/filter-pills';
import RetryButton from '../components/retry-button';
import SectionFeatured from '../components/section-featured';
import SectionRecitersGrid from '../components/section-reciters-grid';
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
import { Reciter, Riwaya } from '../types';
import {
  HOME_GRID_LIMIT,
  type HomeSortMode,
  NEXT_HOME_SORT,
  sortHomeReciters,
} from '../utils/home-sort';
import { formatCount } from '../utils/number-format';

function createStyles(
  bg: string,
  textPrimary: string,
  textSecondary: string,
  errorPrimary: string,
  isRTL: boolean,
  titleFontSize: number,
  bodyFontSize: number,
  captionFontSize: number,
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingBottom: 24,
    },
    allRecitersHeader: {
      marginTop: 4,
    },
    sectionTitle: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      fontSize: titleFontSize,
      fontWeight: '700',
      color: textPrimary,
      marginBottom: 8,
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 10,
      opacity: 0.9,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
    },
    loadingText: {
      color: textPrimary,
      marginTop: 10,
      fontSize: bodyFontSize,
    },
    errorMessage: {
      fontSize: bodyFontSize,
      color: textSecondary,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 24,
    },
    sourceWarning: {
      fontSize: captionFontSize,
      color: errorPrimary,
      textAlign: 'center',
      marginBottom: 12,
    },
    errorContainer: {
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    errorTitle: {
      fontSize: titleFontSize,
      fontWeight: '700',
      color: textPrimary,
      marginTop: 20,
      marginBottom: 12,
    },
  });
}

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { viewCounts } = useViewCounts();
  const { favoriteCounts } = useFavorites();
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

  const [selectedRiwaya, setSelectedRiwaya] = useState<Riwaya | 'all'>('all');
  const [sortMode, setSortMode] = useState<HomeSortMode>('most_listened');

  const { bg, textPrimary, textSecondary, errorPrimary } =
    getThemeColors(isDark);
  const typeScale = getTvTypeScale(width);
  const recentBadgeLabel = t('recently_played_badge');

  const styles = useMemo(
    () =>
      createStyles(
        bg,
        textPrimary,
        textSecondary,
        errorPrimary,
        isRTL,
        typeScale.title,
        typeScale.body,
        typeScale.caption,
      ),
    [
      bg,
      textPrimary,
      textSecondary,
      errorPrimary,
      isRTL,
      typeScale.title,
      typeScale.body,
      typeScale.caption,
    ],
  );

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

  const handleCycleSort = useCallback(() => {
    setSortMode((prev) => NEXT_HOME_SORT[prev]);
  }, []);

  const handleSeeAll = useCallback(() => {
    navigation.navigate(
      'Browse',
      selectedRiwaya !== 'all' ? { riwaya: selectedRiwaya } : undefined,
    );
  }, [navigation, selectedRiwaya]);

  const continueListeningReciters = useMemo(() => {
    if (!reciters.length || !recentlyPlayed.length) return [];
    const reciterMap = new Map<string, Reciter>();
    reciters.forEach((r) => {
      const key = String(r.id);
      if (!reciterMap.has(key)) reciterMap.set(key, r);
    });

    const seen = new Set<string>();
    const result: Reciter[] = [];
    for (const item of recentlyPlayed) {
      if (seen.has(item.reciterId)) continue;
      const match = reciterMap.get(item.reciterId);
      if (!match) continue;
      seen.add(item.reciterId);
      result.push(match);
      if (result.length === 4) break;
    }
    return result;
  }, [reciters, recentlyPlayed]);

  const popularReciters = useMemo(() => {
    if (!reciters.length) return [];
    const seen = new Set<string>();
    return reciters
      .filter((r) => {
        const key = String(r.id);
        if (seen.has(key)) return false;
        seen.add(key);
        return (viewCounts[key] ?? 0) > 0;
      })
      .sort(
        (a, b) =>
          (viewCounts[String(b.id)] ?? 0) - (viewCounts[String(a.id)] ?? 0),
      )
      .slice(0, 10);
  }, [reciters, viewCounts]);

  const allRecitersFiltered = useMemo(() => {
    const filtered =
      selectedRiwaya === 'all'
        ? reciters
        : reciters.filter((r) => r.moshaf.riwaya === selectedRiwaya);
    return sortHomeReciters(
      filtered,
      sortMode,
      viewCounts,
      favoriteCounts,
      lang,
    );
  }, [reciters, selectedRiwaya, sortMode, viewCounts, favoriteCounts, lang]);

  const previewReciters = useMemo(
    () => allRecitersFiltered.slice(0, HOME_GRID_LIMIT),
    [allRecitersFiltered],
  );

  const { itemWidth } = useReciterGridLayout(width - TV_RAIL_WIDTH);
  const { itemHeight } = useItemHeight();

  const sourceWarning =
    sourceErrorCount > 0 ? (
      <Text style={styles.sourceWarning} accessibilityRole="alert">
        {t('sources_unavailable')}
      </Text>
    ) : null;

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colorPrimary} />
        <Text style={styles.loadingText}>{t('Loading_Reciters')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={errorPrimary} />
          <Text style={styles.errorTitle}>{t('Failed_to_Load_Reciters')}</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <RetryButton onPress={handleRetry} />
        </View>
      </View>
    );
  }

  if (reciters.length === 0) {
    return (
      <View style={styles.centerContainer}>
        {sourceWarning}
        <EmptyState
          icon="library-outline"
          title={t('No_Reciters_Found_Title')}
          message={t('No_Reciters_Found_Content')}
        />
        <RetryButton onPress={handleRetry} />
      </View>
    );
  }

  const hasContinue = continueListeningReciters.length > 0;
  const hasPopular = popularReciters.length > 0;

  return (
    <View style={styles.container}>
      {sourceWarning}
      <SpatialNavigationScrollView style={styles.scroll} offsetFromStart={56}>
        <SpatialNavigationView direction="vertical" style={styles.content}>
          <SpatialNavigationView direction="vertical">
            {hasContinue && (
              <SectionFeatured
                title={`${t('continue_listening')} (${formatCount(continueListeningReciters.length)})`}
                reciters={continueListeningReciters}
                variant="wide"
                itemWidth={itemWidth}
                itemHeight={itemHeight}
                typeScale={typeScale}
                isDark={isDark}
                isRTL={isRTL}
                showRecentTag
                recentBadgeLabel={recentBadgeLabel}
                onReciterPress={handleReciterPress}
                textPrimary={textPrimary}
                viewCounts={viewCounts}
                favoriteCounts={favoriteCounts}
                preferredFocus
              />
            )}
          </SpatialNavigationView>

          <SpatialNavigationView direction="vertical">
            {hasPopular && (
              <SectionFeatured
                title={`${t('popular_recitations')} (${formatCount(popularReciters.length)})`}
                reciters={popularReciters}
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
                preferredFocus={!hasContinue}
              />
            )}
          </SpatialNavigationView>

          <View style={styles.allRecitersHeader}>
            <Text style={styles.sectionTitle}>
              {t('all_reciters')} ({formatCount(allRecitersFiltered.length)})
            </Text>
            <FilterPills
              selectedRiwaya={selectedRiwaya}
              onSelectRiwaya={setSelectedRiwaya}
              sortMode={sortMode}
              onCycleSort={handleCycleSort}
              totalCount={allRecitersFiltered.length}
              onSeeAll={handleSeeAll}
              isDark={isDark}
              isRTL={isRTL}
              typeScale={typeScale}
            />
          </View>

          {previewReciters.length > 0 ? (
            <SectionRecitersGrid
              reciters={previewReciters}
              windowWidth={width}
              itemHeight={itemHeight}
              typeScale={typeScale}
              isDark={isDark}
              isRTL={isRTL}
              viewCounts={viewCounts}
              favoriteCounts={favoriteCounts}
              preferredFocus={!hasContinue && !hasPopular}
              onReciterPress={handleReciterPress}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title={t('No_Search_Results_Title')}
              message={t('No_Search_Results_Content')}
            />
          )}
        </SpatialNavigationView>
      </SpatialNavigationScrollView>
    </View>
  );
}
