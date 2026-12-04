import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { getThemeColors, TV_FONTS } from '../constants/tv-tokens';

type CardTagsProps = {
  riwayaLabel: string;
  sourceLabel: string;
  recentLabel?: string;
  showRecentTag?: boolean;
  captionSize: number;
  isDark: boolean;
  isRTL: boolean;
};

function createStyles(captionSize: number, isDark: boolean, isRTL: boolean) {
  const { border, ring, textSecondary, gold } = getThemeColors(isDark);
  const uiSemiBold = isRTL ? TV_FONTS.uiSemiBold : undefined;

  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      direction: isRTL ? 'rtl' : 'ltr',
      flexWrap: 'nowrap',
      overflow: 'hidden',
      alignItems: 'center',
      gap: 5,
    },
    recentTag: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: isDark
        ? 'rgba(1, 144, 221, 0.20)'
        : 'rgba(1, 105, 168, 0.14)',
    },
    recentText: {
      fontFamily: uiSemiBold,
      fontSize: captionSize,
      fontWeight: '600',
      color: ring,
    },
    riwayaTag: {
      flexShrink: 0,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: isDark
        ? 'rgba(201, 162, 39, 0.16)'
        : 'rgba(125, 98, 27, 0.14)',
    },
    riwayaText: {
      fontFamily: uiSemiBold,
      fontSize: captionSize,
      fontWeight: '600',
      color: gold,
    },
    sourceTag: {
      flexShrink: 1,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: border,
      backgroundColor: 'transparent',
    },
    sourceText: {
      fontFamily: uiSemiBold,
      fontSize: captionSize,
      fontWeight: '600',
      color: textSecondary,
    },
  });
}

/** Up to 3 compact tags on a reciter card: optional Recent, Riwaya, Source. */
const CardTags = ({
  riwayaLabel,
  sourceLabel,
  recentLabel,
  showRecentTag = false,
  captionSize,
  isDark,
  isRTL,
}: CardTagsProps) => {
  const { ring } = getThemeColors(isDark);
  const styles = useMemo(
    () => createStyles(captionSize, isDark, isRTL),
    [captionSize, isDark, isRTL],
  );
  const iconSize = Math.round(captionSize * 0.9);

  return (
    <View style={styles.row}>
      {showRecentTag && Boolean(recentLabel) && (
        <View style={styles.recentTag}>
          <Ionicons name="time-outline" size={iconSize} color={ring} />
          <Text style={styles.recentText} numberOfLines={1}>
            {recentLabel}
          </Text>
        </View>
      )}
      <View style={styles.riwayaTag}>
        <Text style={styles.riwayaText} numberOfLines={1}>
          {riwayaLabel}
        </Text>
      </View>
      <View style={styles.sourceTag}>
        <Text style={styles.sourceText} numberOfLines={1} ellipsizeMode="tail">
          {sourceLabel}
        </Text>
      </View>
    </View>
  );
};

export default memo(CardTags);
