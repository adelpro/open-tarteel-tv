import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationView,
  SpatialNavigationVirtualizedListRef,
} from 'react-tv-space-navigation';

import Playlist from '../components/play-list';
import PlayerComponent from '../components/player';
import RetryButton from '../components/retry-button';
import {
  colorPrimary,
  getThemeColors,
  TV_SAFE_AREA,
} from '../constants/tv-tokens';
import { useRecentlyPlayed } from '../context/recently-played.context';
import { useSettings } from '../context/settings.context';
import { usePlayer } from '../hooks/use-player';
import { useViewCounts } from '../hooks/use-view-counts';

export default function PlayerScreen() {
  const { isDark, keepScreenAwake } = useSettings();
  const { i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const styles = useMemo(() => createStyles(isDark), [isDark]);
  const playlistRef = useRef<SpatialNavigationVirtualizedListRef | null>(null);

  const { incrementView } = useViewCounts();
  const { addToRecentlyPlayed } = useRecentlyPlayed();
  const player = usePlayer();
  const {
    playlistData,
    reciter,
    selectedSurah,
    playlistLoading,
    playlistError,
    retryLoadPlaylist,
  } = player;

  useEffect(() => {
    if (reciter?.id) {
      incrementView(reciter.id.toString());
      addToRecentlyPlayed(reciter.id.toString());
    }
  }, [reciter?.id, incrementView, addToRecentlyPlayed]);

  useEffect(() => {
    // Autoplay can pick the surah while a lazy playlist is still loading; wait
    // until the list is mounted before focusing its item.
    if (!selectedSurah || playlistLoading || !reciter) return;

    const index = playlistData.findIndex((s) => s.id === selectedSurah);

    if (index >= 0) {
      playlistRef.current?.focus(index);
    }
  }, [playlistData, selectedSurah, playlistLoading, reciter]);

  useEffect(() => {
    if (keepScreenAwake) {
      activateKeepAwakeAsync('player-screen');
    } else {
      deactivateKeepAwake('player-screen');
    }
    return () => {
      deactivateKeepAwake('player-screen');
    };
  }, [keepScreenAwake]);

  if (playlistLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colorPrimary} />
        <Text style={styles.errorText}>Loading playlist…</Text>
      </View>
    );
  }

  if (playlistError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Failed to load playlist</Text>
        <RetryButton onPress={retryLoadPlaylist} />
      </View>
    );
  }

  if (!reciter) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>No reciter selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? styles.mainContentRtl : styles.mainContentLtr}
      >
        <PlayerComponent player={player.core} />
        <Playlist player={player.core} listRef={playlistRef} />
      </SpatialNavigationView>
    </View>
  );
}

function createStyles(isDark: boolean) {
  const { bg, textPrimary } = getThemeColors(isDark);
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: bg,
    },
    errorText: {
      color: textPrimary,
      fontSize: 18,
    },
    mainContentLtr: {
      flex: 1,
      direction: 'ltr',
      flexDirection: 'row',
      gap: 16,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    mainContentRtl: {
      flex: 1,
      direction: 'rtl',
      flexDirection: 'row',
      gap: 16,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
  });
}
