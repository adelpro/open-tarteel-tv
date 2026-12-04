import React, { memo, useEffect, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  SpatialNavigationView,
  SpatialNavigationVirtualizedList,
  SpatialNavigationVirtualizedListRef,
} from 'react-tv-space-navigation';

import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_FOCUS_RING_WIDTH,
  TV_FONTS,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { useSettings } from '../context/settings.context';
import type { PlayerCoreState } from '../hooks/use-player';

const SURAH_ITEM_HEIGHT = 64;

type PlaylistProps = {
  listRef: React.RefObject<SpatialNavigationVirtualizedListRef | null>;
  player: PlayerCoreState;
};

const Playlist = ({ player, listRef }: PlaylistProps) => {
  const { handleSurahPress, playlistData, selectedSurah } = player;
  const { isDark } = useSettings();
  const { width } = useWindowDimensions();
  const typeScale = getTvTypeScale(width);
  const { t, i18n } = useTranslation();

  const isRTL = i18n.dir() === 'rtl';
  const panelWidth = Math.min(320, Math.round(width * 0.3));
  const styles = useMemo(
    () => createStyles(isDark, isRTL, panelWidth, typeScale),
    [isDark, isRTL, panelWidth, typeScale],
  );

  useEffect(() => {
    if (selectedSurah === null && playlistData.length > 0) {
      handleSurahPress(playlistData[0].id);
    }
  }, [handleSurahPress, playlistData, selectedSurah]);

  useEffect(() => {
    const index = playlistData.findIndex((surah) => surah.id === selectedSurah);
    if (index >= 0 && listRef.current) {
      listRef.current.focus(index);
    }
  }, [listRef, playlistData, selectedSurah]);

  const renderItem = ({ item }: { item: (typeof playlistData)[0] }) => (
    <SpatialNavigationFocusableView
      onSelect={() => handleSurahPress(item.id)}
      style={styles.surahCard}
    >
      {({ isFocused }) => {
        const isActive = selectedSurah === item.id;
        const showFocus = isFocused && !isActive;

        return (
          <View
            style={[
              styles.surahCard,
              isActive && styles.surahCardSelected,
              showFocus && styles.surahCardFocused,
            ]}
          >
            <View
              style={[
                styles.surahNumberWrapper,
                showFocus && styles.surahNumberWrapperFocused,
                isActive && styles.surahNumberWrapperSelected,
              ]}
            >
              <Text
                style={[
                  styles.surahNumber,
                  showFocus && styles.surahNumberFocused,
                  isActive && styles.surahNumberSelected,
                ]}
              >
                {item.id}
              </Text>
            </View>

            <Text
              numberOfLines={1}
              style={[
                styles.surahName,
                showFocus && styles.surahNameFocused,
                isActive && styles.surahNameSelected,
              ]}
            >
              {isRTL ? item.name : item.englishName}
            </Text>
          </View>
        );
      }}
    </SpatialNavigationFocusableView>
  );

  return (
    <View style={styles.playlistPanel}>
      <View style={styles.playlistHeaderRow}>
        <Text style={styles.playlistTitle}>{t('playlist')}</Text>
      </View>

      <View style={styles.playlistBody}>
        <SpatialNavigationView direction="vertical">
          <SpatialNavigationVirtualizedList
            ref={listRef}
            additionalItemsRendered={2}
            data={playlistData}
            itemSize={SURAH_ITEM_HEIGHT}
            orientation="vertical"
            renderItem={renderItem}
            style={styles.playlistContent}
          />
        </SpatialNavigationView>
      </View>
    </View>
  );
};

function createStyles(
  isDark: boolean,
  isRTL: boolean,
  panelWidth: number,
  typeScale: TvTypeScale,
) {
  const { cardBg, focusBg, border, ring, textPrimary, textSecondary } =
    getThemeColors(isDark);

  return StyleSheet.create({
    playlistPanel: {
      backgroundColor: cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: border,
      height: '100%',
      overflow: 'hidden',
      width: panelWidth,
    },
    playlistHeaderRow: {
      direction: isRTL ? 'rtl' : 'ltr',
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: border,
    },
    playlistTitle: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.body,
      fontWeight: '700',
    },
    playlistBody: {
      flex: 1,
    },
    playlistContent: {
      paddingBottom: 8,
      paddingTop: 8,
    },
    surahCard: {
      direction: isRTL ? 'rtl' : 'ltr',
      alignItems: 'center',
      backgroundColor: cardBg,
      flexDirection: 'row',
      height: SURAH_ITEM_HEIGHT,
      paddingHorizontal: 12,
      gap: 10,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
      borderRadius: 8,
      width: '100%',
    },
    surahCardFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
    },
    surahCardSelected: {
      backgroundColor: colorPrimary,
      borderColor: colorPrimary,
    },
    surahNumberWrapper: {
      alignItems: 'center',
      height: 30,
      justifyContent: 'center',
      width: 32,
      borderRadius: 15,
    },
    surahNumberWrapperFocused: {
      backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
    },
    surahNumberWrapperSelected: {
      backgroundColor: 'rgba(17,17,17,0.16)',
    },
    surahNumber: {
      fontSize: typeScale.caption,
      fontWeight: '600',
      color: textSecondary,
      textAlign: 'center',
    },
    surahNumberFocused: {
      color: ring,
    },
    surahNumberSelected: {
      color: '#111111',
      fontWeight: '700',
    },
    surahName: {
      fontFamily: isRTL ? TV_FONTS.quranRegular : undefined,
      color: textPrimary,
      flexShrink: 1,
      fontSize: typeScale.body,
      fontWeight: '500',
    },
    surahNameFocused: {
      fontFamily: isRTL ? TV_FONTS.quranBold : undefined,
      color: ring,
      fontWeight: '600',
    },
    surahNameSelected: {
      fontFamily: isRTL ? TV_FONTS.quranBold : undefined,
      color: '#111111',
      fontWeight: '700',
    },
  });
}

export default memo(Playlist);
