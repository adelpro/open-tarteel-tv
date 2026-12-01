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
  colorPrimaryDark,
  colorPrimaryLight,
  colorPrimaryTint,
  FOCUS_RING_WIDTH,
  focusScale,
} from '../constants/interaction-colors';
import { getThemeColors } from '../constants/theme';
import { getTvTypeScale } from '../constants/tv-scale';

type SearchInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onFocusChange?: (focused: boolean) => void;
  isDark: boolean;
  /** When provided, DPAD CENTER opens Browse instead of the soft keyboard. */
  onOpenBrowse?: () => void;
  focusRef?: Ref<SpatialNavigationNodeRef>;
};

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
  const { t } = useTranslation();

  const width = useWindowDimensions().width;

  const isVeryWide = width >= 2800;
  const isWide = width >= 2200;
  const { title: searchFontSize } = getTvTypeScale(width);

  const { cardBg, textPrimary, border } = getThemeColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        searchContainer: {
          marginBottom: 16,
          alignItems: 'center',
          paddingHorizontal: 20,
          width: '100%',
        },
        searchInput: {
          backgroundColor: cardBg,
          color: textPrimary,
          flex: 1,
          paddingVertical: isVeryWide ? 16 : isWide ? 14 : 12,
          paddingHorizontal: isVeryWide ? 16 : isWide ? 14 : 12,
          borderRadius: 8,
          fontSize: searchFontSize,
        },
        searchInputContainer: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: cardBg,
          borderRadius: 8,
          borderWidth: FOCUS_RING_WIDTH,
          borderColor: border,
          paddingHorizontal: 8,
          width: `${100 / focusScale}%`,
          marginBottom: 16,
          alignSelf: 'center',
        },
        searchInputIcon: {
          marginLeft: 10,
        },
        searchInputFocused: {
          backgroundColor: isDark ? colorPrimaryDark : colorPrimaryTint,
          borderColor: colorPrimary,
          // Border width and margins stay fixed between states so focus
          // never reflows the field. Depth comes from the shadow instead.
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
          elevation: 3,
          transform: [{ scale: focusScale }],
          transformOrigin: 'top',
        },
      }),
    [isDark, isVeryWide, isWide, cardBg, textPrimary, border, searchFontSize],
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
      {({ isFocused }) => (
        <View
          style={[
            styles.searchInputContainer,
            (textFocused || isFocused) && styles.searchInputFocused,
          ]}
        >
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
            placeholderTextColor={isDark ? '#888' : '#999'}
          />

          <Ionicons
            name="search"
            size={20}
            color={
              textFocused || isFocused
                ? colorPrimary
                : isDark
                  ? colorPrimaryLight
                  : colorPrimaryDark
            }
            style={styles.searchInputIcon}
          />
        </View>
      )}
    </SpatialNavigationFocusableView>
  );
};

export default memo(SearchInput);
