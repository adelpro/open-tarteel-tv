import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';

import { SpatialNavigationFocusableView } from 'react-tv-space-navigation';

import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryTint,
  FOCUS_RING_WIDTH,
  focusScale,
} from '../constants/interaction-colors';
import { getThemeColors } from '../constants/theme';
import { getTvTypeScale } from '../constants/tv-scale';
import { useSettings } from '../context/settings.context';

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function createStyles(
  isDark: boolean,
  isVeryWide: boolean,
  isWide: boolean,
  chipFontSize: number,
  minTarget: number,
) {
  const { textPrimary, cardBg, border } = getThemeColors(isDark);

  return StyleSheet.create({
    filterChip: {
      backgroundColor: cardBg,
      paddingVertical: isVeryWide ? 8 : isWide ? 6 : 6,
      paddingHorizontal: isVeryWide ? 16 : isWide ? 14 : 12,
      borderRadius: 6,
      borderWidth: FOCUS_RING_WIDTH,
      borderColor: border,
      minHeight: minTarget,
      justifyContent: 'center',
      margin: 2,
      marginRight: 8,
      marginBottom: 4,
    },
    filterChipText: {
      color: textPrimary,
      fontSize: chipFontSize,
      fontWeight: '600',
    },
    filterChipTextSelected: {
      // #111 on #0190dd is 5.43:1; white on that blue is only 3.48:1.
      color: '#111',
    },
    filterChipFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryTint,
      borderColor: colorPrimary,
      transform: [{ scale: focusScale }],
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    filterChipSelected: {
      backgroundColor: colorPrimary,
      borderColor: colorPrimary,
    },
  });
}

const FilterChip = ({ label, selected, onPress }: FilterChipProps) => {
  const { isDark } = useSettings();
  const { width } = useWindowDimensions();
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const { chip: chipFontSize, minTarget } = getTvTypeScale(width);

  const styles = useMemo(
    () => createStyles(isDark, isVeryWide, isWide, chipFontSize, minTarget),
    [isDark, isVeryWide, isWide, chipFontSize, minTarget],
  );

  return (
    <SpatialNavigationFocusableView onSelect={onPress}>
      {({ isFocused }) => (
        <Pressable
          style={[
            styles.filterChip,
            isFocused && styles.filterChipFocused,
            selected && styles.filterChipSelected,
          ]}
          focusable
          accessibilityRole="button"
          accessibilityLabel={`Filter ${label}${selected ? ' selected' : ''}`}
          onPress={onPress}
        >
          <Text
            style={[
              styles.filterChipText,
              selected && styles.filterChipTextSelected,
            ]}
          >
            {label}
          </Text>
        </Pressable>
      )}
    </SpatialNavigationFocusableView>
  );
};

export default memo(FilterChip);
