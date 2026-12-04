import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import {
  colorPrimary,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { Riwaya } from '../types';
import type { HomeSortMode } from '../utils/home-sort';
import { formatCount } from '../utils/number-format';
import { getRiwayaLabelKey } from '../utils/riwaya-label';

type FilterPillsProps = {
  selectedRiwaya: Riwaya | 'all';
  onSelectRiwaya: (riwaya: Riwaya | 'all') => void;
  sortMode: HomeSortMode;
  onCycleSort: () => void;
  totalCount: number;
  onSeeAll: () => void;
  isDark: boolean;
  isRTL: boolean;
  typeScale: TvTypeScale;
};

type PillItemProps = {
  label: string;
  selected?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconAfter?: boolean;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
  textColor: string;
  selectedTextColor: string;
  iconSize: number;
};

const QUICK_RIWAYA_OPTIONS: readonly (Riwaya | 'all')[] = [
  'all',
  Riwaya.HAFS_A_ASIM,
  Riwaya.WARSH_AN_NAFI,
  Riwaya.QALUN_AN_NAFI,
];

const SORT_LABEL_KEY: Record<HomeSortMode, string> = {
  most_listened: 'sort_most_listened',
  most_favorited: 'sort_most_favorited',
  az: 'sort_az',
  za: 'sort_za',
};

function createStyles(isDark: boolean, isRTL: boolean, typeScale: TvTypeScale) {
  const { cardBg, focusBg, border, ring, textPrimary } = getThemeColors(isDark);

  return StyleSheet.create({
    wrapper: {
      height: typeScale.minTarget + 20,
      marginBottom: 12,
    },
    rowLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 10,
      gap: 10,
    },
    rowRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 10,
      gap: 10,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: typeScale.minTarget,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: cardBg,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
    },
    pillSelected: {
      backgroundColor: colorPrimary,
      borderColor: colorPrimary,
    },
    pillFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    pillSelectedFocused: {
      backgroundColor: colorPrimary,
      borderColor: textPrimary,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    pillText: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.chip,
      fontWeight: '600',
    },
    pillTextSelected: {
      color: '#111111',
    },
    divider: {
      width: 1,
      height: Math.round(typeScale.minTarget * 0.55),
      backgroundColor: border,
      marginHorizontal: 2,
    },
  });
}

const ActionPill = ({
  label,
  selected = false,
  iconName,
  iconAfter = false,
  onPress,
  styles,
  textColor,
  selectedTextColor,
  iconSize,
}: PillItemProps) => {
  const activeColor = selected ? selectedTextColor : textColor;

  return (
    <SpatialNavigationFocusableView onSelect={onPress}>
      {({ isFocused }) => (
        <Pressable
          style={[
            styles.pill,
            selected && styles.pillSelected,
            isFocused &&
              (selected ? styles.pillSelectedFocused : styles.pillFocused),
          ]}
          focusable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
        >
          {iconName && !iconAfter && (
            <Ionicons name={iconName} size={iconSize} color={activeColor} />
          )}
          <Text
            style={[styles.pillText, selected && styles.pillTextSelected]}
            numberOfLines={1}
          >
            {label}
          </Text>
          {iconName && iconAfter && (
            <Ionicons name={iconName} size={iconSize} color={activeColor} />
          )}
        </Pressable>
      )}
    </SpatialNavigationFocusableView>
  );
};

/** Compact Home filter, sort, and Browse handoff pills. */
const FilterPills = ({
  selectedRiwaya,
  onSelectRiwaya,
  sortMode,
  onCycleSort,
  totalCount,
  onSeeAll,
  isDark,
  isRTL,
  typeScale,
}: FilterPillsProps) => {
  const { t } = useTranslation();
  const { textPrimary } = getThemeColors(isDark);
  const styles = useMemo(
    () => createStyles(isDark, isRTL, typeScale),
    [isDark, isRTL, typeScale],
  );
  const iconSize = Math.round(typeScale.chip * 0.95);
  const seeAllIcon = isRTL ? 'arrow-back' : 'arrow-forward';

  return (
    <View style={styles.wrapper}>
      <SpatialNavigationScrollView horizontal offsetFromStart={16}>
        <SpatialNavigationView
          direction="horizontal"
          style={isRTL ? styles.rowRtl : styles.rowLtr}
        >
          {QUICK_RIWAYA_OPTIONS.map((riwaya) => {
            const label =
              riwaya === 'all' ? t('filter_all') : t(getRiwayaLabelKey(riwaya));
            return (
              <ActionPill
                key={riwaya}
                label={label}
                selected={selectedRiwaya === riwaya}
                onPress={() => onSelectRiwaya(riwaya)}
                styles={styles}
                textColor={textPrimary}
                selectedTextColor="#111111"
                iconSize={iconSize}
              />
            );
          })}

          <View style={styles.divider} />

          <ActionPill
            label={t(SORT_LABEL_KEY[sortMode])}
            iconName="swap-vertical-outline"
            onPress={onCycleSort}
            styles={styles}
            textColor={textPrimary}
            selectedTextColor="#111111"
            iconSize={iconSize}
          />

          <ActionPill
            label={t('see_all_count', { total: formatCount(totalCount) })}
            iconName={seeAllIcon}
            iconAfter
            onPress={onSeeAll}
            styles={styles}
            textColor={textPrimary}
            selectedTextColor="#111111"
            iconSize={iconSize}
          />
        </SpatialNavigationView>
      </SpatialNavigationScrollView>
    </View>
  );
};

export default memo(FilterPills);
