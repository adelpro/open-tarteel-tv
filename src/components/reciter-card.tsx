import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SpatialNavigationFocusableView } from 'react-tv-space-navigation';

import { Reciter, Riwaya } from '../types';
import RiwayaTag from './riwaya-tag';
import SourceTag from './source-tag';
import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  focusScale,
} from '../constants/interaction-colors';
import { getThemeColors } from '../constants/theme';

export type ReciterCardSize = 'sm' | 'md' | 'lg' | 'xl';

type ReciterCardProps = {
  reciter: Reciter;
  preferredFocus?: boolean;
  onPress: (reciter: Reciter) => void;
  /** Fired when spatial navigation focuses this card (used to track grid focus). */
  onFocus?: () => void;
  viewCount?: number;
  favoriteCount?: number;
  isRecentlyPlayed: boolean;
  recentBadgeLabel: string;
  isDark: boolean;
  isRTL: boolean;
  itemHeight: number;
  cardSize: ReciterCardSize;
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

const BADGE_ICON_SIZE: Record<ReciterCardSize, number> = {
  xl: 12,
  lg: 11,
  md: 10,
  sm: 9,
};

const PADDING_VERTICAL: Record<ReciterCardSize, number> = {
  xl: 28,
  lg: 24,
  md: 20,
  sm: 20,
};

const PADDING_HORIZONTAL: Record<ReciterCardSize, number> = {
  xl: 24,
  lg: 20,
  md: 16,
  sm: 16,
};

const NAME_FONT_SIZE: Record<ReciterCardSize, number> = {
  xl: 26,
  lg: 24,
  md: 20,
  sm: 18,
};

const DESC_FONT_SIZE: Record<ReciterCardSize, number> = {
  xl: 18,
  lg: 16,
  md: 15,
  sm: 14,
};

const BADGE_FONT_SIZE: Record<ReciterCardSize, number> = {
  xl: 12,
  lg: 11,
  md: 10,
  sm: 9,
};

function createStyles(
  isRTL: boolean,
  itemHeight: number,
  isDark: boolean,
  cardSize: ReciterCardSize,
) {
  const { textPrimary, textSecondary, cardBg, border } = getThemeColors(isDark);
  const badgeSide: 'right' | 'left' = isRTL ? 'right' : 'left';

  return StyleSheet.create({
    reciterCard: {
      position: 'relative',
      direction: isRTL ? 'rtl' : 'ltr',
      height: itemHeight + 5,
      backgroundColor: cardBg,
      paddingVertical: PADDING_VERTICAL[cardSize],
      paddingHorizontal: PADDING_HORIZONTAL[cardSize],
      margin: 2,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: border,
    },
    reciterCardFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryLight,
      borderColor: colorPrimary,
      transform: [{ scale: focusScale }],
      zIndex: 2,
    },
    reciterName: {
      fontSize: NAME_FONT_SIZE[cardSize],
      fontWeight: 'bold',
      color: textPrimary,
      marginTop: 5,
      marginBottom: 5,
      width: '100%',
    },
    reciterDesc: {
      fontSize: DESC_FONT_SIZE[cardSize],
      color: textSecondary,
      width: '100%',
    },
    countsRow: {
      flexDirection: 'row-reverse',
      alignItems: 'center',
      marginTop: 5,
    },
    countItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    countText: {
      fontSize: 12,
      color: textSecondary,
      marginEnd: 4,
      width: 'auto',
    },
    tagsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'absolute',
      margin: 2,
      top: 4,
      end: 4,
      gap: 2,
    },
    recentlyPlayedBadge: {
      position: 'absolute',
      bottom: 8,
      [badgeSide]: 8,
      backgroundColor: colorPrimary,
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    recentlyPlayedText: {
      color: '#fff',
      fontSize: BADGE_FONT_SIZE[cardSize],
      fontWeight: 'bold',
    },
  });
}

const ReciterCard = ({
  reciter,
  preferredFocus = false,
  onPress,
  onFocus,
  viewCount,
  favoriteCount,
  isRecentlyPlayed,
  recentBadgeLabel,
  isDark,
  isRTL,
  itemHeight,
  cardSize,
}: ReciterCardProps) => {
  const { textSecondary } = getThemeColors(isDark);
  const styles = useMemo(
    () => createStyles(isRTL, itemHeight, isDark, cardSize),
    [isRTL, itemHeight, isDark, cardSize],
  );

  const badgeIconSize = BADGE_ICON_SIZE[cardSize];
  return (
    <SpatialNavigationFocusableView
      onFocus={onFocus}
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
            {isRecentlyPlayed && (
              <View style={styles.recentlyPlayedBadge}>
                <Ionicons name="play" size={badgeIconSize} color="#fff" />
                <Text style={styles.recentlyPlayedText}>
                  {recentBadgeLabel}
                </Text>
              </View>
            )}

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

            <View style={styles.countsRow}>
              {viewCount !== undefined && (
                <View style={styles.countItem}>
                  <Ionicons
                    name="eye-outline"
                    size={14}
                    color={textSecondary}
                  />
                  <Text style={styles.countText}>{viewCount}</Text>
                </View>
              )}

              {favoriteCount !== undefined && (
                <View style={styles.countItem}>
                  <Ionicons
                    name="heart-outline"
                    size={14}
                    color={textSecondary}
                  />
                  <Text style={styles.countText}>{favoriteCount}</Text>
                </View>
              )}
            </View>
            <View style={styles.tagsContainer}>
              <RiwayaTag riwaya={reciter.moshaf.riwaya} />
              <SourceTag source={reciter.source} />
            </View>
          </Pressable>
        );
      }}
    </SpatialNavigationFocusableView>
  );
};

export default memo(ReciterCard);
