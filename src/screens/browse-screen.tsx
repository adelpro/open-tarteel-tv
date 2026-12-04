import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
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
  SpatialNavigationFocusableView,
  type SpatialNavigationNodeRef,
  SpatialNavigationScrollView,
  SpatialNavigationView,
  SpatialNavigationVirtualizedGrid,
  type SpatialNavigationVirtualizedListRef,
} from 'react-tv-space-navigation';

import EmptyState from '../components/empty-state';
import ReciterCard from '../components/reciter-card';
import RetryButton from '../components/retry-button';
import SearchInput from '../components/search-input';
import { RIWAYA_FILTER_VALUES } from '../components/section-filters';
import { ACTIVE_SOURCES } from '../config/providers';
import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  TV_RAIL_WIDTH,
  TV_SAFE_AREA,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { useFavorites } from '../context/favorites.context';
import { useSettings } from '../context/settings.context';
import { useItemHeight } from '../hooks/ise-item-height';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { useRecitersLoader } from '../hooks/use-reciters-loader';
import { useViewCounts } from '../hooks/use-view-counts';
import { LinkSource, Reciter, Riwaya } from '../types';
import {
  filterBrowseReciters,
  getAlphabetForScript,
} from '../utils/browse-filters';
import { resolveBrowseFocusRow } from '../utils/browse-grid-focus';
import {
  getVirtualGridRowContainerStyle,
  getVirtualGridRowHeight,
} from '../utils/home-grid-metrics';
import { type HomeSortMode } from '../utils/home-sort';
import { formatCount } from '../utils/number-format';
import {
  buildReciterSearchIndex,
  searchReciters,
} from '../utils/reciter-search';
import { getRiwayaLabelKey } from '../utils/riwaya-label';
import { resolveRiwayaParam } from '../utils/riwaya-param';
import { normalizeSearchText } from '../utils/search';
import { getSourceLabelKey } from '../utils/source-label';

const PANEL_GAP = 16;

const SORT_OPTIONS: readonly { mode: HomeSortMode; labelKey: string }[] = [
  { mode: 'most_listened', labelKey: 'sort_most_listened' },
  { mode: 'most_favorited', labelKey: 'sort_most_favorited' },
  { mode: 'az', labelKey: 'sort_az' },
];

function chunkItems<T>(items: readonly T[], perRow: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += perRow) {
    rows.push(items.slice(i, i + perRow));
  }
  return rows;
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

function createStyles(
  isDark: boolean,
  isRTL: boolean,
  typeScale: TvTypeScale,
  panelWidth: number,
  letterChipWidth: number,
) {
  const { bg, cardBg, focusBg, border, ring, textPrimary, textSecondary } =
    getThemeColors(isDark);

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    layoutLtr: {
      flex: 1,
      direction: 'ltr',
      flexDirection: 'row',
      gap: PANEL_GAP,
    },
    layoutRtl: {
      flex: 1,
      direction: 'rtl',
      flexDirection: 'row',
      gap: PANEL_GAP,
    },
    filterPanel: {
      width: panelWidth,
      flexShrink: 0,
      height: '100%',
    },
    filterScroll: {
      flex: 1,
    },
    filterContent: {
      paddingHorizontal: 8,
      paddingVertical: 6,
      paddingBottom: 24,
    },
    sectionLabel: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textSecondary,
      fontSize: typeScale.caption,
      fontWeight: '700',
      textTransform: 'uppercase',
      textAlign: isRTL ? 'right' : 'left',
      marginTop: 10,
      marginBottom: 6,
    },
    chipRowLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },
    chipRowRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: typeScale.minTarget,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: cardBg,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
    },
    letterChip: {
      width: letterChipWidth,
      paddingHorizontal: 4,
    },
    chipSelected: {
      backgroundColor: colorPrimary,
      borderColor: colorPrimary,
    },
    chipFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    chipSelectedFocused: {
      backgroundColor: colorPrimary,
      borderColor: textPrimary,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    chipText: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.caption,
      fontWeight: '600',
    },
    chipTextSelected: {
      color: '#111111',
    },
    resultsPane: {
      flex: 1,
    },
    resultsHeaderRowLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginBottom: 6,
      gap: 12,
    },
    resultsHeaderRowRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginBottom: 6,
      gap: 12,
    },
    resultsHeaderStacked: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      marginBottom: 6,
      gap: 8,
    },
    sortRowLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sortRowRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    title: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.title,
      fontWeight: '700',
      textAlign: isRTL ? 'right' : 'left',
    },
    gridViewport: {
      flex: 1,
      overflow: 'hidden',
      paddingTop: 4,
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
      fontSize: typeScale.body,
    },
    errorText: {
      color: textPrimary,
      fontSize: typeScale.body,
      textAlign: 'center',
      marginBottom: 8,
    },
  });
}

type BrowseChipProps = {
  label: string;
  selected?: boolean;
  fixedWidth?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
  textColor: string;
  iconSize: number;
};

const BrowseChip = ({
  label,
  selected = false,
  fixedWidth = false,
  iconName,
  onPress,
  styles,
  textColor,
  iconSize,
}: BrowseChipProps) => (
  <SpatialNavigationFocusableView onSelect={onPress}>
    {({ isFocused }) => (
      <Pressable
        style={[
          styles.chip,
          fixedWidth && styles.letterChip,
          selected && styles.chipSelected,
          isFocused &&
            (selected ? styles.chipSelectedFocused : styles.chipFocused),
        ]}
        focusable
        accessibilityRole="button"
        accessibilityLabel={`${label}${selected ? ' selected' : ''}`}
        onPress={onPress}
      >
        {iconName && (
          <Ionicons
            name={iconName}
            size={iconSize}
            color={selected ? '#111111' : textColor}
          />
        )}
        <Text
          style={[styles.chipText, selected && styles.chipTextSelected]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Pressable>
    )}
  </SpatialNavigationFocusableView>
);

/** Dedicated TV search and filter screen with leading filter panel. */
export default function BrowseScreen() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const lang: 'ar' | 'en' = i18n.language === 'ar' ? 'ar' : 'en';
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const { viewCounts } = useViewCounts();
  const { favoriteCounts } = useFavorites();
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
  const [selectedSource, setSelectedSource] = useState<LinkSource | 'all'>(
    'all',
  );
  const script: 'ar' | 'en' = isRTL ? 'ar' : 'en';
  const [selectedLetter, setSelectedLetter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<HomeSortMode>('most_listened');
  const [searchFocused, setSearchFocused] = useState(false);
  const wasSearchFocusedRef = useRef(false);
  const debouncedQuery = useDebouncedValue(searchQuery, 150);

  useEffect(() => {
    setSearchQuery(initialQuery);
    setSelectedRiwaya(initialRiwaya);
  }, [initialQuery, initialRiwaya]);

  useEffect(() => {
    setSelectedLetter('all');
  }, [i18n.language, isRTL]);

  const handleRetry = useCallback(() => {
    loadReciters(lang);
  }, [lang, loadReciters]);

  const handleSelectRiwaya = useCallback((riwaya: Riwaya | 'all') => {
    setSelectedRiwaya(riwaya);
    setSelectedLetter('all');
  }, []);

  const handleSelectSource = useCallback((source: LinkSource | 'all') => {
    setSelectedSource(source);
    setSelectedLetter('all');
  }, []);

  const { textPrimary } = getThemeColors(isDark);
  const typeScale = getTvTypeScale(width);
  const availableWidth = width - TV_RAIL_WIDTH - TV_SAFE_AREA.inline * 2;
  const panelWidth =
    availableWidth >= 1100
      ? 540
      : Math.max(260, Math.round(availableWidth * 0.38));
  const letterColumns = panelWidth >= 460 ? 7 : 5;
  const letterChipWidth = Math.floor(
    (panelWidth - 16 - 6 * (letterColumns - 1)) / letterColumns,
  );

  const styles = useMemo(
    () => createStyles(isDark, isRTL, typeScale, panelWidth, letterChipWidth),
    [isDark, isRTL, typeScale, panelWidth, letterChipWidth],
  );

  const catalogFiltered = useMemo(
    () =>
      reciters.filter((reciter) => {
        if (
          selectedRiwaya !== 'all' &&
          reciter.moshaf.riwaya !== selectedRiwaya
        ) {
          return false;
        }
        if (selectedSource !== 'all' && reciter.source !== selectedSource) {
          return false;
        }
        return true;
      }),
    [reciters, selectedRiwaya, selectedSource],
  );

  const baseList = useMemo(
    () =>
      catalogFiltered
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, lang)),
    [catalogFiltered, lang],
  );

  const searchIndex = useMemo(
    () => buildReciterSearchIndex(baseList, lang),
    [baseList, lang],
  );

  const filteredReciters = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery, lang);
    if (!normalizedQuery.length) {
      return filterBrowseReciters({
        reciters: catalogFiltered,
        selectedRiwaya: 'all',
        selectedSource: 'all',
        selectedLetter,
        script,
        sortMode,
        viewCounts,
        favoriteCounts,
        lang,
      });
    }
    return searchReciters(searchIndex, debouncedQuery, lang);
  }, [
    catalogFiltered,
    searchIndex,
    searchQuery,
    debouncedQuery,
    lang,
    selectedLetter,
    script,
    sortMode,
    viewCounts,
    favoriteCounts,
  ]);

  const gridWidth = Math.max(0, availableWidth - panelWidth - PANEL_GAP);
  const stackHeader = gridWidth < 680;
  const gridColumns = gridWidth >= 820 ? 3 : gridWidth >= 380 ? 2 : 1;
  const itemWidth = useMemo(() => {
    const gutter = 12 * (gridColumns - 1);
    const usable = gridWidth - 24 - gutter;
    const widthPerCard = Math.floor(usable / gridColumns);
    return widthPerCard > 0 ? widthPerCard : 200;
  }, [gridWidth, gridColumns]);

  const { itemHeight } = useItemHeight();
  const gridItemStyle = useMemo(
    () => ({ width: itemWidth, paddingTop: 8, paddingBottom: 4 }),
    [itemWidth],
  );
  const gridRef = useRef<SpatialNavigationVirtualizedListRef>(null!);
  const searchFocusRef = useRef<SpatialNavigationNodeRef | null>(null);
  const reciterCount = filteredReciters.length;
  const gridKey = `${selectedRiwaya}-${selectedSource}-${selectedLetter}-${script}-${sortMode}-${debouncedQuery}-${isRTL}-${gridColumns}`;

  const letterRows = useMemo(() => {
    const letters = ['all', ...getAlphabetForScript(script)];
    return chunkItems(letters, letterColumns);
  }, [script, letterColumns]);

  const riwayaRows = useMemo(() => {
    const items: (Riwaya | 'all')[] = ['all', ...RIWAYA_FILTER_VALUES];
    const perRow = panelWidth >= 460 ? 3 : 2;
    return chunkItems(items, perRow);
  }, [panelWidth]);

  const sourceRows = useMemo(() => {
    const items: (LinkSource | 'all')[] = ['all', ...ACTIVE_SOURCES];
    return chunkItems(items, 2);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const timers = [250, 700, 1400].map((delay) =>
        setTimeout(() => focusWhenReady(searchFocusRef), delay),
      );
      return () => timers.forEach((timer) => clearTimeout(timer));
    }, []),
  );

  // Only move focus to the grid when exiting an active text-input search;
  // clicking filter chips keeps focus inside the filter panel.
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
        <Ionicons name="alert-circle" size={48} color={textPrimary} />
        <Text style={styles.errorText}>{error}</Text>
        <RetryButton onPress={handleRetry} />
      </View>
    );
  }

  const iconSize = Math.round(typeScale.caption * 1.1);
  const rowStyle = isRTL ? styles.chipRowRtl : styles.chipRowLtr;

  return (
    <View style={styles.container}>
      {sourceWarning}
      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? styles.layoutRtl : styles.layoutLtr}
      >
        <View style={styles.filterPanel}>
          <SpatialNavigationScrollView
            style={styles.filterScroll}
            offsetFromStart={24}
          >
            <SpatialNavigationView
              direction="vertical"
              style={styles.filterContent}
            >
              <SearchInput
                focusRef={searchFocusRef}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocusChange={setSearchFocused}
                isDark={isDark}
              />

              <Text style={styles.sectionLabel}>{t('filter_letters')}</Text>
              {letterRows.map((row, rowIndex) => (
                <SpatialNavigationView
                  key={`letters-${script}-${rowIndex}`}
                  direction="horizontal"
                  style={rowStyle}
                >
                  {row.map((letter) => (
                    <BrowseChip
                      key={letter}
                      label={letter === 'all' ? t('filter_all') : letter}
                      selected={selectedLetter === letter}
                      fixedWidth
                      onPress={() =>
                        setSelectedLetter(
                          letter === 'all' || selectedLetter === letter
                            ? 'all'
                            : letter,
                        )
                      }
                      styles={styles}
                      textColor={textPrimary}
                      iconSize={iconSize}
                    />
                  ))}
                </SpatialNavigationView>
              ))}

              <Text style={styles.sectionLabel}>{t('filter_riwaya')}</Text>
              {riwayaRows.map((row, rowIndex) => (
                <SpatialNavigationView
                  key={`riwaya-${rowIndex}`}
                  direction="horizontal"
                  style={rowStyle}
                >
                  {row.map((riwaya) => (
                    <BrowseChip
                      key={riwaya}
                      label={
                        riwaya === 'all'
                          ? t('filter_all')
                          : t(getRiwayaLabelKey(riwaya))
                      }
                      selected={selectedRiwaya === riwaya}
                      onPress={() => handleSelectRiwaya(riwaya)}
                      styles={styles}
                      textColor={textPrimary}
                      iconSize={iconSize}
                    />
                  ))}
                </SpatialNavigationView>
              ))}

              <Text style={styles.sectionLabel}>{t('filter_source')}</Text>
              {sourceRows.map((row, rowIndex) => (
                <SpatialNavigationView
                  key={`source-${rowIndex}`}
                  direction="horizontal"
                  style={rowStyle}
                >
                  {row.map((source) => (
                    <BrowseChip
                      key={source}
                      label={
                        source === 'all'
                          ? t('filter_all')
                          : t(getSourceLabelKey(source))
                      }
                      selected={selectedSource === source}
                      onPress={() => handleSelectSource(source)}
                      styles={styles}
                      textColor={textPrimary}
                      iconSize={iconSize}
                    />
                  ))}
                </SpatialNavigationView>
              ))}
            </SpatialNavigationView>
          </SpatialNavigationScrollView>
        </View>

        <SpatialNavigationView direction="vertical" style={styles.resultsPane}>
          <View
            style={
              stackHeader
                ? styles.resultsHeaderStacked
                : isRTL
                  ? styles.resultsHeaderRowRtl
                  : styles.resultsHeaderRowLtr
            }
          >
            <Text style={styles.title}>
              {t('reciters')} ({formatCount(reciterCount)})
            </Text>
            <SpatialNavigationView
              direction="horizontal"
              style={isRTL ? styles.sortRowRtl : styles.sortRowLtr}
            >
              {SORT_OPTIONS.map((option) => {
                const isAlphaOption = option.mode === 'az';
                const isAlphaSelected =
                  isAlphaOption && (sortMode === 'az' || sortMode === 'za');
                const selected = isAlphaOption
                  ? isAlphaSelected
                  : sortMode === option.mode;
                const label =
                  isAlphaOption && sortMode === 'za'
                    ? t('sort_za')
                    : t(option.labelKey);

                return (
                  <BrowseChip
                    key={option.mode}
                    label={label}
                    selected={selected}
                    onPress={() => {
                      if (isAlphaOption) {
                        setSortMode((prev) => (prev === 'az' ? 'za' : 'az'));
                      } else {
                        setSortMode(option.mode);
                      }
                    }}
                    styles={styles}
                    textColor={textPrimary}
                    iconSize={iconSize}
                  />
                );
              })}
            </SpatialNavigationView>
          </View>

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
                      viewCount={viewCounts[String(item.id)]}
                      favoriteCount={favoriteCounts[String(item.id)]}
                      onPress={handleReciterPress}
                    />
                  </View>
                )}
                numberOfColumns={gridColumns}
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
      </SpatialNavigationView>
    </View>
  );
}
