import { type Ref, useMemo } from 'react';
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
  type SpatialNavigationNodeRef,
} from 'react-tv-space-navigation';

import { Reciter, Riwaya } from '../types';
import RiwayaTag from './riwaya-tag';
import SourceTag from './source-tag';
import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  FOCUS_RING_WIDTH,
  focusScale,
} from '../constants/interaction-colors';
import { getThemeColors } from '../constants/theme';
import { getTvTypeScale } from '../constants/tv-scale';
import { useRecentlyPlayed } from '../context/recently-played.context';
import { useSettings } from '../context/settings.context';
import { useItemHeight } from '../hooks/ise-item-height';

type ReciterCardProps = {
  reciter: Reciter;
  preferredFocus?: boolean;
  onPress: (reciter: Reciter) => void;
  /** Fired when spatial navigation focuses this card (used to track grid focus). */
  onFocus?: () => void;
  /** Realtime detail feed for shelf cards; `null` means focus left. */
  onFocusReciter?: (reciter: Reciter | null) => void;
  viewCount?: number;
  favoriteCount?: number;
  focusRef?: Ref<SpatialNavigationNodeRef>;
};

const RIWAYA_LABEL: Record<Riwaya, string> = {
  [Riwaya.HAFS_A_ASIM]: 'Hafs',
  [Riwaya.WARSH_AN_NAFI]: 'Warsh',
  [Riwaya.QALUN_AN_NAFI]: 'Qalun',
  [Riwaya.ALDURI_AN_ALKAISSAI]: 'Ad-Duri',
  [Riwaya.KHALAF_AN_HAMZAH]: 'Khalaf',
  [Riwaya.AL_BAZZI_AN_IBN_KATHIR]: 'Al-Bazzi',
  [Riwaya.AL_SOOSI_AN_ABU_AMR]: 'Al-Soosi',
  [Riwaya.AL_DOORI_AN_ABU_AMR]: 'Al-Doori (Abu Amr)',
  [Riwaya.SHUABA_AN_ASIM]: "Shu'ba",
  [Riwaya.IBN_ZAKWAN]: 'Ibn Zakwan',
  [Riwaya.HISHAM]: 'Hisham',
  [Riwaya.IBN_JAMMAZ]: 'Ibn Jammaz',
  [Riwaya.YAQOUB]: "Ya'qoub",
};

function createStyles(
  isRTL: boolean,
  itemHeight: number,
  cardBg: string,
  isDark: boolean,
  border: string,
  textPrimary: string,
  textSecondary: string,
  isVeryWide: boolean,
  isWide: boolean,
  isMedium: boolean,
  caption: number,
) {
  return StyleSheet.create({
    reciterCard: {
      position: 'relative',
      direction: isRTL ? 'rtl' : 'ltr',
      height: itemHeight + 5,
      backgroundColor: cardBg,
      paddingVertical: isVeryWide ? 28 : isWide ? 24 : 20,
      paddingHorizontal: isVeryWide ? 24 : isWide ? 20 : 16,
      margin: 2,
      borderRadius: 8,
      borderWidth: FOCUS_RING_WIDTH,
      borderColor: border,
    },
    reciterCardFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryLight,
      borderColor: colorPrimary,
      transform: [{ scale: focusScale }],
      zIndex: 2,
    },
    reciterName: {
      fontSize: isVeryWide ? 26 : isWide ? 24 : isMedium ? 20 : 18,
      fontWeight: 'bold',
      color: textPrimary,
      // Clear the absolutely positioned riwaya/source tags at the top.
      marginTop: 18,
      marginBottom: 5,
      width: '100%',
    },
    reciterDesc: {
      fontSize: isVeryWide ? 18 : isWide ? 16 : isMedium ? 15 : 14,
      color: textSecondary,
      width: '100%',
    },
    footer: {
      flexDirection: 'row-reverse',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginTop: 8,
    },
    counter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    recentlyPlayedBadge: {
      backgroundColor: colorPrimaryDark,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    recentlyPlayedText: {
      color: '#fff',
      fontSize: caption,
      fontWeight: 'bold',
    },
  });
}

const ReciterCard = ({
  reciter,
  preferredFocus = false,
  onPress,
  onFocus,
  onFocusReciter,
  viewCount,
  favoriteCount,
  focusRef,
}: ReciterCardProps) => {
  const { itemHeight } = useItemHeight();
  const { i18n, t } = useTranslation();
  const { recentlyPlayed } = useRecentlyPlayed();
  const { isDark } = useSettings();
  const { textPrimary, textSecondary, cardBg, border } = getThemeColors(isDark);
  const { width } = useWindowDimensions();
  const isRTL = i18n.dir() === 'rtl';
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const isMedium = width >= 1600 && width < 2200;
  const { caption } = getTvTypeScale(width);

  // Check if this reciter is in recently played
  const isRecentlyPlayed = recentlyPlayed.some(
    (item) => item.reciterId === reciter.id.toString(),
  );
  const styles = useMemo(
    () =>
      createStyles(
        isRTL,
        itemHeight,
        cardBg,
        isDark,
        border,
        textPrimary,
        textSecondary,
        isVeryWide,
        isWide,
        isMedium,
        caption,
      ),
    [
      isRTL,
      itemHeight,
      cardBg,
      isDark,
      border,
      textPrimary,
      textSecondary,
      isVeryWide,
      isWide,
      isMedium,
      caption,
    ],
  );

  const badgeIconSize = Math.round(caption * 0.9);
  return (
    <SpatialNavigationFocusableView
      ref={focusRef}
      onFocus={() => {
        onFocus?.();
        onFocusReciter?.(reciter);
      }}
      onSelect={() => onPress(reciter)}
    >
      {({ isFocused }) => {
        return (
          <Pressable
            style={[styles.reciterCard, isFocused && styles.reciterCardFocused]}
            focusable
            hasTVPreferredFocus={preferredFocus}
            accessibilityRole="button"
            accessibilityLabel={`Reciter ${reciter.name}, Moshaf ${reciter.moshaf.name}`}
          >
            <Text
              style={styles.reciterName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {reciter.name}
            </Text>
            <Text
              style={styles.reciterDesc}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {reciter.moshaf.name} • {RIWAYA_LABEL[reciter.moshaf.riwaya]}
            </Text>

            <View style={styles.footer}>
              {viewCount !== undefined && (
                <View style={styles.counter}>
                  <Ionicons
                    name="eye-outline"
                    size={badgeIconSize}
                    color={textSecondary}
                  />
                  <Text
                    style={[
                      styles.reciterDesc,
                      { fontSize: caption, width: 'auto' },
                    ]}
                  >
                    {viewCount}
                  </Text>
                </View>
              )}

              {favoriteCount !== undefined && (
                <View style={styles.counter}>
                  <Ionicons
                    name="heart-outline"
                    size={badgeIconSize}
                    color={textSecondary}
                  />
                  <Text
                    style={[
                      styles.reciterDesc,
                      { fontSize: caption, width: 'auto' },
                    ]}
                  >
                    {favoriteCount}
                  </Text>
                </View>
              )}

              {isRecentlyPlayed && (
                <View style={styles.recentlyPlayedBadge}>
                  <Ionicons name="play" size={badgeIconSize} color="#fff" />
                  <Text style={styles.recentlyPlayedText}>
                    {t('recently_played_badge')}
                  </Text>
                </View>
              )}
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                position: 'absolute',
                top: 6,
                end: 6,
                gap: 6,
              }}
            >
              <RiwayaTag riwaya={reciter.moshaf.riwaya} />
              <SourceTag source={reciter.source} />
            </View>
          </Pressable>
        );
      }}
    </SpatialNavigationFocusableView>
  );
};

export default ReciterCard;
