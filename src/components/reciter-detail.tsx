import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import RiwayaTag from './riwaya-tag';
import SourceTag from './source-tag';
import { getThemeColors } from '../constants/theme';
import { getTvTypeScale } from '../constants/tv-scale';
import { Reciter } from '../types';

type ReciterDetailProps = {
  reciter: Reciter;
  isRTL: boolean;
  isDark: boolean;
};

/** Compact detail banner shown while a shelf card holds remote focus. */
const ReciterDetail = ({ reciter, isRTL, isDark }: ReciterDetailProps) => {
  const { width } = useWindowDimensions();
  const { body, caption } = getTvTypeScale(width);
  const { textPrimary, textSecondary, cardBg, border } = getThemeColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          direction: isRTL ? 'rtl' : 'ltr',
          backgroundColor: cardBg,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 8,
          paddingHorizontal: 16,
          paddingVertical: 10,
          marginBottom: 12,
          alignItems: 'flex-start',
        },
        name: {
          color: textPrimary,
          fontSize: body,
          fontWeight: '700',
        },
        moshaf: {
          color: textSecondary,
          fontSize: caption,
          marginTop: 2,
        },
        tags: {
          flexDirection: isRTL ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: 6,
          marginTop: 6,
        },
      }),
    [isRTL, cardBg, border, textPrimary, textSecondary, body, caption],
  );

  return (
    <View style={styles.container} accessibilityRole="summary">
      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
        {reciter.name}
      </Text>
      <Text style={styles.moshaf} numberOfLines={1} ellipsizeMode="tail">
        {reciter.moshaf.name}
      </Text>
      <View style={styles.tags}>
        <RiwayaTag riwaya={reciter.moshaf.riwaya} />
        <SourceTag source={reciter.source} />
      </View>
    </View>
  );
};

export default memo(ReciterDetail);
