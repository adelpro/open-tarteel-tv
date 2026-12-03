import React, { memo, useMemo } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SpatialNavigationFocusableView } from 'react-tv-space-navigation';

import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
} from '../constants/tv-tokens';

type SettingRowProps = {
  label: string;
  isEnabled: boolean;
  onToggle: () => void;
  isDark: boolean;
  /** Render as an action row (no switch) instead of a toggle. */
  action?: boolean;
  actionIcon?: keyof typeof Ionicons.glyphMap;
};

function createStyles(isDark: boolean) {
  const { textPrimary, cardBg, ring } = getThemeColors(isDark);

  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: cardBg,
      padding: 15,
      paddingHorizontal: 20,
      borderRadius: 8,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
      marginBottom: 10,
      // Add a minHeight to ensure it's easily focusable/clickable
      minHeight: 60,
    },
    rowFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryLight,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    label: {
      color: textPrimary,
      fontSize: 18,
      fontWeight: '500',
    },
  });
}

export const SettingRow = memo(
  ({
    label,
    isEnabled,
    onToggle,
    isDark,
    action,
    actionIcon = 'trash-outline',
  }: SettingRowProps) => {
    const { textPrimary } = getThemeColors(isDark);
    const styles = useMemo(() => createStyles(isDark), [isDark]);

    return (
      <SpatialNavigationFocusableView onSelect={onToggle}>
        {({ isFocused }) => (
          <View style={[styles.row, isFocused && styles.rowFocused]}>
            <Text style={styles.label}>{label}</Text>
            {action ? (
              <Ionicons name={actionIcon} size={22} color={textPrimary} />
            ) : (
              <View pointerEvents="none">
                <Switch
                  value={isEnabled}
                  trackColor={{ false: '#767577', true: colorPrimary }}
                  thumbColor={isEnabled ? '#fff' : '#f4f3f4'}
                  focusable={false}
                />
              </View>
            )}
          </View>
        )}
      </SpatialNavigationFocusableView>
    );
  },
);

SettingRow.displayName = 'SettingRow';
