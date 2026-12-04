import React, { memo, useMemo } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SpatialNavigationFocusableView } from 'react-tv-space-navigation';

import {
  colorPrimary,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
} from '../constants/tv-tokens';

type SettingRowProps = {
  label: string;
  description?: string;
  isEnabled: boolean;
  onToggle: () => void;
  isDark: boolean;
  isRTL?: boolean;
  reduceMotion?: boolean;
  /** Render as an action row (no switch) instead of a toggle. */
  action?: boolean;
  actionIcon?: keyof typeof Ionicons.glyphMap;
};

function createStyles(isDark: boolean, isRTL: boolean, reduceMotion: boolean) {
  const { textPrimary, textSecondary, cardBg, focusBg, border, ring } =
    getThemeColors(isDark);

  return StyleSheet.create({
    row: {
      direction: isRTL ? 'rtl' : 'ltr',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: cardBg,
      padding: 15,
      paddingHorizontal: 20,
      borderRadius: 10,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
      marginBottom: 10,
      minHeight: 60,
      gap: 12,
    },
    rowFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: reduceMotion ? [] : [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    textCol: {
      flex: 1,
    },
    label: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      color: textPrimary,
      fontSize: 18,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    description: {
      fontFamily: isRTL ? TV_FONTS.uiRegular : undefined,
      color: textSecondary,
      fontSize: 14,
      marginTop: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
  });
}

export const SettingRow = memo(
  ({
    label,
    description,
    isEnabled,
    onToggle,
    isDark,
    isRTL = false,
    reduceMotion = false,
    action,
    actionIcon = 'trash-outline',
  }: SettingRowProps) => {
    const { textPrimary } = getThemeColors(isDark);
    const styles = useMemo(
      () => createStyles(isDark, isRTL, reduceMotion),
      [isDark, isRTL, reduceMotion],
    );

    return (
      <SpatialNavigationFocusableView onSelect={onToggle}>
        {({ isFocused }) => (
          <View style={[styles.row, isFocused && styles.rowFocused]}>
            <View style={styles.textCol}>
              <Text style={styles.label}>{label}</Text>
              {Boolean(description) && (
                <Text style={styles.description}>{description}</Text>
              )}
            </View>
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
