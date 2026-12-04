import React, { memo, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import PlayerProgress from './player-progress';
import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { useFavorites } from '../context/favorites.context';
import { useSettings } from '../context/settings.context';
import type { PlayerCoreState } from '../hooks/use-player';
import { formatPlaybackSpeed } from '../utils/playback-speed';
import { getPlayerStatusLabel } from '../utils/player-label';
import { getRiwayaLabelKey } from '../utils/riwaya-label';
import { getSourceLabelKey } from '../utils/source-label';

type PlayerProps = { player: PlayerCoreState };

export const Player = ({ player }: PlayerProps) => {
  const { isDark } = useSettings();
  const { width } = useWindowDimensions();
  const typeScale = getTvTypeScale(width);
  const { isFavorited, toggleFavorite } = useFavorites();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';

  const styles = useMemo(
    () => createStyles(isDark, isRTL, typeScale),
    [isDark, isRTL, typeScale],
  );
  const { textPrimary, ring } = getThemeColors(isDark);

  const {
    audioPlayer,
    playlistData,
    reciter,
    selectedSurah,
    isPlaying,
    repeat,
    playbackRate,
    handlePlayPause,
    handlePrevious,
    handleNext,
    handleToggleRepeat,
    handleCycleSpeed,
    handleSeekBackward,
    handleSeekForward,
  } = player;

  const favorited = reciter ? isFavorited(reciter.id.toString()) : false;

  const PLAYER_CONTROLS: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onSelect: () => void;
    size: number;
    wide?: boolean;
    active?: boolean;
    key: string;
  }[] = [
    {
      icon: 'play-skip-back',
      label: 'Previous surah',
      onSelect: handlePrevious,
      size: 20,
      key: 'backward',
    },
    {
      icon: 'play-back',
      label: 'Seek backward 10 seconds',
      onSelect: handleSeekBackward,
      size: 22,
      key: 'seek-backward',
    },
    {
      icon: isPlaying ? 'pause' : 'play',
      label: isPlaying ? 'Pause' : 'Play',
      onSelect: handlePlayPause,
      size: 26,
      wide: true,
      key: 'play-pause',
    },
    {
      icon: 'play-forward',
      label: 'Seek forward 10 seconds',
      onSelect: handleSeekForward,
      size: 22,
      key: 'seek-forward',
    },
    {
      icon: 'play-skip-forward',
      label: 'Next surah',
      onSelect: handleNext,
      size: 20,
      key: 'forward',
    },
    {
      icon: favorited ? 'heart' : 'heart-outline',
      label: t('favorites'),
      onSelect: () => reciter && toggleFavorite(reciter.id.toString()),
      size: 20,
      active: favorited,
      key: 'favorite',
    },
    {
      icon: 'repeat',
      label: 'Repeat',
      onSelect: handleToggleRepeat,
      size: 20,
      active: repeat,
      key: 'repeat',
    },
  ];

  const hasSelection = selectedSurah !== null;
  const currentIndex = hasSelection
    ? playlistData.findIndex((s) => s.id === selectedSurah)
    : -1;
  const currentSurah = currentIndex >= 0 ? playlistData[currentIndex] : null;
  const nextSurah =
    currentIndex >= 0 && currentIndex < playlistData.length - 1
      ? playlistData[currentIndex + 1]
      : null;

  if (!reciter) {
    return (
      <View style={styles.playerColumn}>
        <View style={styles.identityBlock}>
          <Text style={styles.reciterTitle}>
            {t('No_Reciters_Found_Title')}
          </Text>
        </View>
      </View>
    );
  }

  const speedLabel = formatPlaybackSpeed(playbackRate);
  const riwayaLabel = t(getRiwayaLabelKey(reciter.moshaf.riwaya));
  const sourceLabel = t(getSourceLabelKey(reciter.source));

  return (
    <View style={styles.playerColumn}>
      <View style={styles.identityBlock}>
        <Text style={styles.reciterTitle} numberOfLines={1}>
          {reciter.name}
        </Text>
        <Text style={styles.reciterMeta} numberOfLines={1}>
          {reciter.moshaf.name} • {riwayaLabel} • {sourceLabel}
        </Text>
      </View>

      <View style={styles.playerSurface}>
        {hasSelection && currentSurah ? (
          <View style={styles.nowPlayingHeader}>
            <Text style={styles.statusMeta}>
              {t(getPlayerStatusLabel(isPlaying))} • {currentSurah.id} /{' '}
              {reciter.moshaf.surah_total}
            </Text>
            <Text style={styles.surahTitle} numberOfLines={1}>
              {isRTL ? currentSurah.name : currentSurah.englishName}
            </Text>
            <Text style={styles.surahArabic} numberOfLines={1}>
              {isRTL ? currentSurah.englishName : currentSurah.name}
            </Text>
            {nextSurah && (
              <Text style={styles.upNextText} numberOfLines={1}>
                {t('up_next')}: {isRTL ? nextSurah.name : nextSurah.englishName}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.nowPlayingHeader}>
            <Text style={styles.surahTitle}>{t('select_surah')}</Text>
            <Text style={styles.upNextText}>{t('select_surah_hint')}</Text>
          </View>
        )}

        {/* Progress bar — subscribes to the audio status on its own so a
            status tick does not re-render the controls. */}
        {hasSelection && <PlayerProgress player={audioPlayer} />}

        <SpatialNavigationView
          style={styles.controlsRow}
          direction="horizontal"
        >
          {PLAYER_CONTROLS.map((btn) => (
            <SpatialNavigationFocusableView
              key={btn.key}
              onSelect={btn.onSelect}
            >
              {({ isFocused }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={btn.label}
                  focusable
                  style={[
                    btn.wide ? styles.controlBtnWide : styles.controlBtnRect,
                    btn.active && styles.controlBtnActive,
                    isFocused && styles.controlBtnFocused,
                  ]}
                >
                  <Ionicons
                    name={btn.icon}
                    size={btn.size}
                    color={isFocused || btn.active ? ring : textPrimary}
                  />
                </Pressable>
              )}
            </SpatialNavigationFocusableView>
          ))}

          <SpatialNavigationFocusableView onSelect={handleCycleSpeed}>
            {({ isFocused }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t('playback_speed')} ${speedLabel}`}
                focusable
                style={[
                  styles.speedBtn,
                  playbackRate !== 1 && styles.controlBtnActive,
                  isFocused && styles.controlBtnFocused,
                ]}
              >
                <Text
                  style={[
                    styles.speedText,
                    (isFocused || playbackRate !== 1) && styles.speedTextActive,
                  ]}
                >
                  {speedLabel}
                </Text>
              </Pressable>
            )}
          </SpatialNavigationFocusableView>
        </SpatialNavigationView>
      </View>
    </View>
  );
};

function createStyles(isDark: boolean, isRTL: boolean, typeScale: TvTypeScale) {
  const { textPrimary, textSecondary, cardBg, focusBg, border, ring } =
    getThemeColors(isDark);
  const controlBg = isDark ? '#252525' : '#E2E2E2';
  const controlBgWide = isDark ? '#2F2F2F' : '#D6D6D6';
  const btnSize = typeScale.minTarget;
  const wideSize = Math.round(btnSize * 1.28);

  return StyleSheet.create({
    playerColumn: {
      flex: 1,
      justifyContent: 'space-between',
      gap: 16,
    },
    identityBlock: {
      direction: isRTL ? 'rtl' : 'ltr',
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderRadius: 10,
      backgroundColor: cardBg,
      borderWidth: 1,
      borderColor: border,
    },
    reciterTitle: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      fontSize: typeScale.title,
      fontWeight: '700',
      color: textPrimary,
      textAlign: isRTL ? 'right' : 'left',
    },
    reciterMeta: {
      fontFamily: isRTL ? TV_FONTS.uiRegular : undefined,
      fontSize: typeScale.body,
      color: textSecondary,
      marginTop: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
    playerSurface: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 20,
      paddingVertical: 20,
      backgroundColor: cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: border,
      borderTopWidth: 3,
      borderTopColor: colorPrimary,
      alignItems: 'center',
    },
    nowPlayingHeader: {
      alignItems: 'center',
      marginBottom: 14,
      width: '100%',
    },
    statusMeta: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      fontSize: typeScale.caption,
      fontWeight: '600',
      color: colorPrimary,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    surahTitle: {
      fontFamily: isRTL ? TV_FONTS.quranBold : undefined,
      fontSize: typeScale.display,
      fontWeight: '700',
      color: textPrimary,
      textAlign: 'center',
    },
    surahArabic: {
      fontFamily: TV_FONTS.quranRegular,
      fontSize: typeScale.title,
      color: textSecondary,
      marginTop: 4,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    upNextText: {
      fontFamily: isRTL ? TV_FONTS.uiRegular : undefined,
      fontSize: typeScale.body,
      color: textSecondary,
      marginTop: 10,
      textAlign: 'center',
    },
    controlsRow: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 10,
      gap: 8,
    },
    controlBtnWide: {
      width: wideSize,
      height: wideSize,
      borderRadius: wideSize / 2,
      backgroundColor: controlBgWide,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
    },
    controlBtnRect: {
      width: btnSize,
      height: btnSize,
      borderRadius: btnSize / 2,
      backgroundColor: controlBg,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
    },
    speedBtn: {
      minWidth: Math.round(btnSize * 1.4),
      height: btnSize,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: controlBg,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
    },
    speedText: {
      fontSize: typeScale.chip,
      fontWeight: '700',
      color: textPrimary,
    },
    speedTextActive: {
      color: ring,
    },
    controlBtnFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    controlBtnActive: {
      borderColor: colorPrimary,
    },
  });
}

export default memo(Player);
