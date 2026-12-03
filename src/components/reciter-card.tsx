import { memo, type Ref, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  SpatialNavigationFocusableView,
  type SpatialNavigationNodeRef,
} from 'react-tv-space-navigation';

import CardTags from './card-tags';
import {
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { Reciter } from '../types';

export type ReciterCardVariant = 'wide' | 'popular' | 'grid' | 'compact';

type ReciterCardProps = {
  reciter: Reciter;
  variant?: ReciterCardVariant;
  showRecentTag?: boolean;
  recentLabel?: string;
  riwayaLabel: string;
  sourceLabel: string;
  typeScale: TvTypeScale;
  isDark: boolean;
  isRTL: boolean;
  itemHeight: number;
  preferredFocus?: boolean;
  focusRef?: Ref<SpatialNavigationNodeRef>;
  onPress: (reciter: Reciter) => void;
  onFocus?: () => void;
};

const PADDING_VERTICAL: Record<ReciterCardVariant, number> = {
  wide: 16,
  popular: 16,
  grid: 14,
  compact: 12,
};

const PADDING_HORIZONTAL: Record<ReciterCardVariant, number> = {
  wide: 16,
  popular: 16,
  grid: 16,
  compact: 14,
};

function createStyles(
  variant: ReciterCardVariant,
  typeScale: TvTypeScale,
  isDark: boolean,
  isRTL: boolean,
  itemHeight: number,
) {
  const { textPrimary, textSecondary, cardBg, focusBg, border, ring } =
    getThemeColors(isDark);

  return StyleSheet.create({
    reciterCard: {
      direction: isRTL ? 'rtl' : 'ltr',
      height: itemHeight,
      justifyContent: 'space-between',
      backgroundColor: cardBg,
      paddingVertical: PADDING_VERTICAL[variant],
      paddingHorizontal: PADDING_HORIZONTAL[variant],
      borderRadius: 10,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
    },
    reciterCardFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    textGroup: {
      width: '100%',
    },
    reciterName: {
      fontSize: typeScale.title,
      fontWeight: '700',
      color: textPrimary,
      width: '100%',
    },
    reciterDesc: {
      fontSize: typeScale.body,
      fontWeight: '400',
      color: textSecondary,
      marginTop: 4,
      width: '100%',
    },
  });
}

/** Context-free text-only reciter card optimized for 10-foot TV scanning. */
const ReciterCard = ({
  reciter,
  variant = 'grid',
  showRecentTag = false,
  recentLabel,
  riwayaLabel,
  sourceLabel,
  typeScale,
  isDark,
  isRTL,
  itemHeight,
  preferredFocus = false,
  focusRef,
  onPress,
  onFocus,
}: ReciterCardProps) => {
  const styles = useMemo(
    () => createStyles(variant, typeScale, isDark, isRTL, itemHeight),
    [variant, typeScale, isDark, isRTL, itemHeight],
  );

  return (
    <SpatialNavigationFocusableView
      ref={focusRef}
      onFocus={onFocus}
      onSelect={() => onPress(reciter)}
    >
      {({ isFocused }) => (
        <Pressable
          style={[styles.reciterCard, isFocused && styles.reciterCardFocused]}
          focusable
          hasTVPreferredFocus={preferredFocus}
          accessibilityRole="button"
          accessibilityLabel={`Reciter ${reciter.name}, Moshaf ${reciter.moshaf.name}`}
        >
          <View style={styles.textGroup}>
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
              {reciter.moshaf.name}
            </Text>
          </View>

          <CardTags
            riwayaLabel={riwayaLabel}
            sourceLabel={sourceLabel}
            recentLabel={recentLabel}
            showRecentTag={showRecentTag}
            captionSize={typeScale.caption}
            isDark={isDark}
            isRTL={isRTL}
          />
        </Pressable>
      )}
    </SpatialNavigationFocusableView>
  );
};

export default memo(ReciterCard);
