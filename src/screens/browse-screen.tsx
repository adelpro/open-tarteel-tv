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
import ReciterCard from '../components/reciter-card';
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
import { useSettings } from '../context/settings.context';
import { useItemHeight } from '../hooks/ise-item-height';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { useReciterGridLayout } from '../hooks/use-reciter-grid-layout';
import { useRecitersLoader } from '../hooks/use-reciters-loader';
import { Reciter, Riwaya } from '../types';
import { resolveBrowseFocusRow } from '../utils/browse-grid-focus';
import {
  getVirtualGridRowContainerStyle,
  getVirtualGridRowHeight,
} from '../utils/home-grid-metrics';
import {
  buildReciterSearchIndex,
  searchReciters,
} from '../utils/reciter-search';
import { getRiwayaLabelKey } from '../utils/riwaya-label';
import { resolveRiwayaParam } from '../utils/riwaya-param';
import { normalizeArabicLetter, normalizeSearchText } from '../utils/search';
import { getSourceLabelKey } from '../utils/source-label';

function createStyles(
  bg: string,
  textPrimary: string,
  titleFontSize: number,
  filterRowHeight: number,
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    // SpatialNavigationScrollView forces `flex: 1`, so wrap horizontal chip
    // rows in fixed-height boxes to preserve their vertical footprint.
    filterRowBox: {
      height: filterRowHeight,
      flexShrink: 0,
      marginBottom: 8,
    },
    gridViewport: { flex: 1, overflow: 'hidden', paddingTop: 4 },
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

function focusGridRowWhenReady(
  ref: React.RefObject<SpatialNavigationVirtualizedListRef>,
  row: number,
) {
  try {
    ref.current?.focus(row);
  } catch {
    // Grid not mounted yet.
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
  const { width } = useWindowDimensions();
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
  const typeScale = getTvTypeScale(width);
  const { title: titleFontSize } = typeScale;
  const filterRowHeight = typeScale.minTarget + 20;
  const styles = useMemo(
    () => createStyles(bg, textPrimary, titleFontSize, filterRowHeight),
    [bg, textPrimary, titleFontSize, filterRowHeight],
  );

  const handleSelectRiwaya = useCallback((riwaya: Riwaya | 'all') => {
    setSelectedRiwaya(riwaya);
    setSelectedLetter('all');
  }, []);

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
  const gridItemStyle = useMemo(
    () => ({ width: itemWidth, paddingTop: 8, paddingBottom: 4 }),
    [itemWidth],
  );
  const gridRef = useRef<SpatialNavigationVirtualizedListRef>(null!);
  const searchFocusRef = useRef<SpatialNavigationNodeRef | null>(null);
  const reciterCount = filteredReciters.length;
  const gridKey = `${selectedRiwaya}-${selectedLetter}-${debouncedQuery}-${isRTL}-${cardsPerRow}`;

  useFocusEffect(
    useCallback(() => {
      const timers = [250, 700, 1400].map((delay) =>
        setTimeout(() => focusWhenReady(searchFocusRef), delay),
      );
      return () => timers.forEach((timer) => clearTimeout(timer));
    }, []),
  );

  // Only move focus to the grid when exiting an active text-input search;
  // clicking a Riwaya/letter filter chip keeps focus on the chip bar.
  useEffect(() => {
    const justLeftSearch = wasSearchFocusedRef.current && !searchFocused;
    wasSearchFocusedRef.current = searchFocused;
    if (!justLeftSearch || reciterCount === 0) return;

    const row = resolveBrowseFocusRow({
      searchFocused,
      justLeftSearch: true,
      itemCount: reciterCount,
      currentIndex: 0,
    });
    if (row !== null) {
      focusGridRowWhenReady(gridRef, row);
    }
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
      <View style={styles.filterRowBox}>
        <SectionFilters
          selectedRiwaya={selectedRiwaya}
          onSelectRiwaya={handleSelectRiwaya}
          isRTL={isRTL}
        />
      </View>
      <View style={styles.filterRowBox}>
        <SectionLetterFilter
          letters={letters}
          selectedLetter={selectedLetter}
          onSelectLetter={(letter) =>
            setSelectedLetter(selectedLetter === letter ? 'all' : letter)
          }
          isRTL={isRTL}
          script={script}
        />
      </View>
      <Text style={styles.title}>
        {t('reciters')} ({reciterCount})
      </Text>

      {reciterCount > 0 ? (
        <View style={styles.gridViewport}>
          <SpatialNavigationVirtualizedGrid<Reciter>
            key={gridKey}
            ref={gridRef}
            data={filteredReciters}
            renderItem={({ item }) => (
              <View style={gridItemStyle}>
                <ReciterCard
                  reciter={item}
                  variant="grid"
                  showRecentTag={false}
                  riwayaLabel={t(getRiwayaLabelKey(item.moshaf.riwaya))}
                  sourceLabel={t(getSourceLabelKey(item.source))}
                  typeScale={typeScale}
                  isDark={isDark}
                  isRTL={isRTL}
                  itemHeight={itemHeight}
                  onPress={handleReciterPress}
                />
              </View>
            )}
            numberOfColumns={cardsPerRow}
            itemHeight={getVirtualGridRowHeight(itemHeight) + 12}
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
