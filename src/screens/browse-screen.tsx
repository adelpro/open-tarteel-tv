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
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  type SpatialNavigationNodeRef,
  SpatialNavigationView,
  SpatialNavigationVirtualizedGrid,
  type SpatialNavigationVirtualizedListRef,
} from 'react-tv-space-navigation';

import EmptyState from '../components/empty-state';
import ReciterCard, { type ReciterCardSize } from '../components/reciter-card';
import RetryButton from '../components/retry-button';
import SearchInput from '../components/search-input';
import SectionFilters from '../components/section-filters';
import SectionLetterFilter from '../components/section-letter-filter';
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
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { useReciterGridLayout } from '../hooks/use-reciter-grid-layout';
import { useRecitersLoader } from '../hooks/use-reciters-loader';
import { useViewCounts } from '../hooks/use-view-counts';
import { Reciter, Riwaya } from '../types';
import { resolveBrowseFocusRow } from '../utils/browse-grid-focus';
import { toFiniteGridRow } from '../utils/home-grid-focus';
import {
  getVirtualGridRowContainerStyle,
  getVirtualGridRowHeight,
} from '../utils/home-grid-metrics';
import {
  buildReciterSearchIndex,
  searchReciters,
} from '../utils/reciter-search';
import { resolveRiwayaParam } from '../utils/riwaya-param';
import { normalizeArabicLetter, normalizeSearchText } from '../utils/search';

function createStyles(
  bg: string,
  textPrimary: string,
  titleFontSize: number,
  controlsHeight: number,
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    // The library's ScrollView forces `flex: 1`, which ignores a height set on
    // it directly. A sized wrapper gives the filter stack real vertical room
    // while the inner scroll view still handles remote scrolling.
    controlsBox: { height: controlsHeight, flexShrink: 0, marginBottom: 12 },
    controls: { flex: 1 },
    gridViewport: { flex: 1, overflow: 'hidden' },
    title: {
      color: textPrimary,
      fontSize: titleFontSize,
      fontWeight: '700',
      marginBottom: 8,
    },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    centerText: { color: textPrimary, marginTop: 10, fontSize: 18 },
    errorText: { color: textPrimary, fontSize: 18, textAlign: 'center' },
  });
}

/** The grid registers first and steals default focus; retry until the tree is ready. */
function focusWhenReady(ref: React.RefObject<SpatialNavigationNodeRef | null>) {
  try {
    ref.current?.focus();
  } catch {
    // Node not registered yet.
  }
}

/** Dedicated TV search and filter screen. */
export default function BrowseScreen() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const script: 'ar' | 'en' = isRTL ? 'ar' : 'en';
  const lang = i18n.language === 'ar' ? 'ar' : 'en';
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width, height } = useWindowDimensions();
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

  useEffect(() => {
    loadReciters(lang);
  }, [lang, sourcesSignature, cacheEpoch, loadReciters]);

  const initialQuery =
    typeof route.params?.q === 'string' ? route.params.q : '';
  const initialRiwaya = resolveRiwayaParam(route.params?.riwaya);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedRiwaya, setSelectedRiwaya] = useState<Riwaya | 'all'>(
    initialRiwaya,
  );
  const [selectedLetter, setSelectedLetter] = useState<string>('all');
  const [searchFocused, setSearchFocused] = useState(false);
  const wasSearchFocusedRef = useRef(false);
  const debouncedQuery = useDebouncedValue(searchQuery, 150);

  useEffect(() => {
    setSearchQuery(initialQuery);
    setSelectedRiwaya(initialRiwaya);
  }, [initialQuery, initialRiwaya]);

  const handleRetry = useCallback(() => {
    loadReciters(lang);
  }, [lang, loadReciters]);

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
  const controlsHeight = Math.round(height * 0.65);
  const styles = useMemo(
    () => createStyles(bg, textPrimary, titleFontSize, controlsHeight),
    [bg, textPrimary, titleFontSize, controlsHeight],
  );

  const riwayaFilteredReciters = useMemo(
    () =>
      selectedRiwaya === 'all'
        ? reciters
        : reciters.filter(
            (reciter) => reciter.moshaf.riwaya === selectedRiwaya,
          ),
    [reciters, selectedRiwaya],
  );

  const baseList = useMemo(
    () =>
      riwayaFilteredReciters
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, lang)),
    [riwayaFilteredReciters, lang],
  );

  const searchIndex = useMemo(
    () => buildReciterSearchIndex(baseList, lang),
    [baseList, lang],
  );

  const letters = useMemo(() => {
    const result = new Set<string>();
    baseList.forEach((reciter) => {
      let char = reciter.name.charAt(0);
      if (!char || !/[A-Za-z\u0600-\u06FF]/.test(char)) return;
      if (lang === 'ar') char = normalizeArabicLetter(char);
      else char = char.toUpperCase();
      result.add(char);
    });
    return Array.from(result).sort((a, b) =>
      a.localeCompare(b, lang === 'ar' ? 'ar' : undefined),
    );
  }, [baseList, lang]);

  const filteredReciters = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery, lang);
    if (!normalizedQuery.length) {
      if (!selectedLetter || selectedLetter === 'all') return baseList;
      return baseList.filter((reciter) => {
        const first = reciter.name.charAt(0);
        if (lang === 'ar') {
          return normalizeArabicLetter(first) === selectedLetter;
        }
        return first.toUpperCase() === selectedLetter.toUpperCase();
      });
    }
    return searchReciters(searchIndex, debouncedQuery, lang);
  }, [
    baseList,
    searchIndex,
    searchQuery,
    debouncedQuery,
    lang,
    selectedLetter,
  ]);

  const { cardsPerRow, itemWidth } = useReciterGridLayout(
    width - TV_RAIL_WIDTH,
  );
  const { itemHeight } = useItemHeight();
  const gridItemStyle = useMemo(() => ({ width: itemWidth }), [itemWidth]);
  const gridRef = useRef<SpatialNavigationVirtualizedListRef>(null!);
  const searchFocusRef = useRef<SpatialNavigationNodeRef | null>(null);
  const reciterCount = filteredReciters.length;

  useFocusEffect(
    useCallback(() => {
      const timers = [250, 700, 1400].map((delay) =>
        setTimeout(() => focusWhenReady(searchFocusRef), delay),
      );
      return () => timers.forEach((timer) => clearTimeout(timer));
    }, []),
  );

  // A filter change can unregister the focused virtual node. Clamp and refocus
  // so DPAD never lands on the header or on nothing.
  useEffect(() => {
    if (reciterCount === 0) return;
    const grid = gridRef.current;
    if (!grid) return;

    const justLeftSearch = wasSearchFocusedRef.current && !searchFocused;
    const row = resolveBrowseFocusRow({
      searchFocused,
      justLeftSearch,
      itemCount: reciterCount,
      currentIndex: toFiniteGridRow(grid.currentlyFocusedItemIndex),
    });
    wasSearchFocusedRef.current = searchFocused;

    if (row !== null) grid.focus(row);
  }, [reciterCount, searchFocused]);

  const handleReciterPress = useCallback(
    (reciter: Reciter) => {
      navigation.navigate('Player', { reciter });
    },
    [navigation],
  );

  const sourceWarning =
    sourceErrorCount > 0 ? (
      <Text style={styles.errorText} accessibilityRole="alert">
        {t('sources_unavailable')}
      </Text>
    ) : null;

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

  return (
    <SpatialNavigationView direction="vertical" style={styles.container}>
      {sourceWarning}
      <SearchInput
        focusRef={searchFocusRef}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onFocusChange={setSearchFocused}
        isDark={isDark}
      />
      <SectionFilters
        selectedRiwaya={selectedRiwaya}
        onSelectRiwaya={setSelectedRiwaya}
        isRTL={isRTL}
      />
      <SectionLetterFilter
        letters={letters}
        selectedLetter={selectedLetter}
        onSelectLetter={(letter) =>
          setSelectedLetter(selectedLetter === letter ? 'all' : letter)
        }
        isRTL={isRTL}
        script={script}
      />
      <Text style={styles.title}>
        {t('reciters')} ({reciterCount})
      </Text>

      {reciterCount > 0 ? (
        <View style={styles.gridViewport}>
          <SpatialNavigationVirtualizedGrid<Reciter>
            ref={gridRef}
            data={filteredReciters}
            renderItem={({ item }) => (
              <View style={gridItemStyle}>
                <ReciterCard
                  reciter={item}
                  onPress={handleReciterPress}
                  viewCount={viewCounts[String(item.id)]}
                  favoriteCount={favoriteCounts[String(item.id)]}
                  isRecentlyPlayed={recentlyPlayedIds.has(String(item.id))}
                  recentBadgeLabel={recentBadgeLabel}
                  isDark={isDark}
                  isRTL={isRTL}
                  itemHeight={itemHeight}
                  cardSize={cardSize}
                  caption={caption}
                />
              </View>
            )}
            numberOfColumns={cardsPerRow}
            itemHeight={getVirtualGridRowHeight(itemHeight)}
            additionalRenderedRows={2}
            rowContainerStyle={getVirtualGridRowContainerStyle(isRTL)}
          />
        </View>
      ) : (
        <EmptyState
          icon="search-outline"
          title={t('No_Search_Results_Title')}
          message={t('No_Search_Results_Content')}
        />
      )}
    </SpatialNavigationView>
  );
}
