import React, { memo, type Ref, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  type SpatialNavigationNodeRef,
} from 'react-tv-space-navigation';

import {
  colorPrimary,
  getThemeColors,
  getTvTypeScale,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  type TvTypeScale,
} from '../constants/tv-tokens';

type SearchInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onFocusChange?: (focused: boolean) => void;
  isDark: boolean;
  /** When provided, DPAD CENTER opens Browse instead of the soft keyboard. */
  onOpenBrowse?: () => void;
  focusRef?: Ref<SpatialNavigationNodeRef>;
};

function createStyles(isDark: boolean, isRTL: boolean, typeScale: TvTypeScale) {
  const { cardBg, focusBg, textPrimary, border, ring } = getThemeColors(isDark);

  return StyleSheet.create({
    searchInputContainer: {
      direction: isRTL ? 'rtl' : 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: cardBg,
      borderRadius: 10,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
      paddingHorizontal: 12,
      minHeight: typeScale.minTarget,
      width: '100%',
      gap: 8,
      marginBottom: 10,
    },
    searchInputFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    searchInput: {
      backgroundColor: 'transparent',
      color: textPrimary,
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 0,
      fontSize: typeScale.body,
      fontFamily: isRTL ? TV_FONTS.uiRegular : undefined,
      textAlign: isRTL ? 'right' : 'left',
    },
  });
}

/** Focusable search input with TV remote navigation support. */
const SearchInput = ({
  value,
  onChangeText,
  onFocusChange,
  isDark,
  onOpenBrowse,
  focusRef,
}: SearchInputProps) => {
  const inputRef = useRef<TextInput>(null);
  const [textFocused, setTextFocused] = useState(false);
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';

  const { width } = useWindowDimensions();
  const typeScale = getTvTypeScale(width);
  const { textSecondary } = getThemeColors(isDark);

  const styles = useMemo(
    () => createStyles(isDark, isRTL, typeScale),
    [isDark, isRTL, typeScale],
  );

  return (
    <SpatialNavigationFocusableView
      ref={focusRef}
      onSelect={() => {
        if (onOpenBrowse) {
          onOpenBrowse();
          return;
        }
        inputRef.current?.focus();
      }}
    >
      {({ isFocused }) => {
        const active = textFocused || isFocused;
        return (
          <View
            style={[
              styles.searchInputContainer,
              active && styles.searchInputFocused,
            ]}
          >
            <Ionicons
              name="search"
              size={18}
              color={active ? colorPrimary : textSecondary}
            />
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              value={value}
              onChangeText={onChangeText}
              onFocus={() => {
                setTextFocused(true);
                onFocusChange?.(true);
              }}
              onBlur={() => {
                setTextFocused(false);
                onFocusChange?.(false);
              }}
              showSoftInputOnFocus
              placeholder={t('search_placeholder')}
              placeholderTextColor={textSecondary}
            />
          </View>
        );
      }}
    </SpatialNavigationFocusableView>
  );
};

export default memo(SearchInput);
