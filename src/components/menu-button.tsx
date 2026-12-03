import React, { memo, type Ref, useMemo } from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import {
  SpatialNavigationFocusableView,
  type SpatialNavigationNodeRef,
} from 'react-tv-space-navigation';

import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
} from '../constants/tv-tokens';
import i18n from '../i18n';

type MenuButtonProps = {
  label: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  isDark: boolean;
  focusRef?: Ref<SpatialNavigationNodeRef>;
  /** Roomier row used by the More list, without growing the top bar. */
  wide?: boolean;
} & Omit<PressableProps, 'onPress'>;

function createStyles(isDark: boolean, isRTL: boolean, wide: boolean) {
  const { textPrimary, cardBg, border, focusBg, ring } = getThemeColors(isDark);

  return StyleSheet.create({
    menuRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'center',
      gap: 12,
      marginBottom: 10,
    },
    menuButton: {
      backgroundColor: cardBg,
      height: wide ? 56 : 50,
      width: wide ? 220 : 120,
      paddingVertical: 5,
      paddingHorizontal: wide ? 20 : 10,
      borderRadius: 8,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: wide ? 12 : 8,
    },
    menuButtonFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryLight,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
      ...(wide ? { transformOrigin: isRTL ? 'right' : 'left' } : {}),
    },
    menuButtonText: {
      color: textPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
    menuButtonContent: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
    },
    micButton: {
      width: 42,
      height: 42,
      borderRadius: 8,
      backgroundColor: cardBg,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
    },
    micButtonFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
  });
}

const MenuButton = ({
  label,
  iconName,
  onPress,
  isDark,
  focusRef,
  wide = false,
  ...pressableProps
}: MenuButtonProps) => {
  const isRTL = i18n.dir() === 'rtl';

  const styles = useMemo(
    () => createStyles(isDark, isRTL, wide),
    [isDark, isRTL, wide],
  );

  return (
    <SpatialNavigationFocusableView ref={focusRef} onSelect={onPress}>
      {({ isFocused }) => (
        <Pressable
          style={[styles.menuButton, isFocused && styles.menuButtonFocused]}
          focusable
          {...pressableProps}
        >
          <View style={[styles.menuButtonContent]}>
            {iconName ? (
              <Ionicons
                name={iconName}
                size={18}
                color={
                  isFocused
                    ? colorPrimary
                    : isDark
                      ? colorPrimaryLight
                      : colorPrimaryDark
                }
              />
            ) : null}

            <Text style={styles.menuButtonText}>{label}</Text>
          </View>
        </Pressable>
      )}
    </SpatialNavigationFocusableView>
  );
};

export default memo(MenuButton);
