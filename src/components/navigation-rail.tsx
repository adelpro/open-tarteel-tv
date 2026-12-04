import React, { memo, useCallback, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import {
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  TV_RAIL_WIDTH,
  TV_SAFE_AREA,
} from '../constants/tv-tokens';

export type RailDestination = 'Home' | 'Browse' | 'Favorites' | 'Settings';

type NavigationRailProps = {
  activeRoute: RailDestination;
  isDark: boolean;
  isRTL: boolean;
  onNavigate: (route: RailDestination) => void;
};

type RailItemConfig = {
  route: RailDestination;
  labelKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
};

const PRIMARY_ITEMS: readonly RailItemConfig[] = [
  {
    route: 'Home',
    labelKey: 'home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    route: 'Browse',
    labelKey: 'browse',
    icon: 'search-outline',
    activeIcon: 'search',
  },
  {
    route: 'Favorites',
    labelKey: 'library',
    icon: 'library-outline',
    activeIcon: 'library',
  },
];

const SETTINGS_ITEM: RailItemConfig = {
  route: 'Settings',
  labelKey: 'settings',
  icon: 'settings-outline',
  activeIcon: 'settings',
};

function createStyles(isDark: boolean, isRTL: boolean) {
  const {
    railBg,
    cardBg,
    focusBg,
    border,
    primary,
    ring,
    textPrimary,
    textSecondary,
  } = getThemeColors(isDark);

  return StyleSheet.create({
    rail: {
      width: TV_RAIL_WIDTH,
      height: '100%',
      backgroundColor: railBg,
      paddingVertical: TV_SAFE_AREA.block,
      paddingHorizontal: 12,
      borderEndWidth: 1,
      borderEndColor: border,
      direction: isRTL ? 'rtl' : 'ltr',
    },
    brandBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 10,
      paddingTop: 6,
      paddingBottom: 18,
    },
    brandLogo: {
      width: 30,
      height: 30,
    },
    brandText: {
      flex: 1,
      color: textPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    navColumn: {
      flex: 1,
      gap: 4,
    },
    bottomSpacer: {
      marginTop: 'auto',
    },
    item: {
      height: 52,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
      backgroundColor: 'transparent',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    itemActive: {
      backgroundColor: cardBg,
    },
    itemFocused: {
      borderColor: ring,
      backgroundColor: focusBg,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    itemLabel: {
      flex: 1,
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      fontSize: 17,
      fontWeight: '600',
      color: textSecondary,
      textAlign: isRTL ? 'right' : 'left',
    },
    itemLabelActive: {
      color: textPrimary,
    },
    itemLabelFocused: {
      color: textPrimary,
    },
    iconColorActive: {
      color: primary,
    },
    iconColorIdle: {
      color: textSecondary,
    },
  });
}

type RailStyles = ReturnType<typeof createStyles>;

type RailItemRowProps = {
  item: RailItemConfig;
  label: string;
  isActive: boolean;
  onNavigate: (route: RailDestination) => void;
  styles: RailStyles;
};

const RailItemRow = memo(
  ({ item, label, isActive, onNavigate, styles }: RailItemRowProps) => {
    const handleSelect = useCallback(() => {
      onNavigate(item.route);
    }, [onNavigate, item.route]);

    return (
      <SpatialNavigationFocusableView onSelect={handleSelect}>
        {({ isFocused }) => {
          const iconColor = isActive
            ? styles.iconColorActive.color
            : isFocused
              ? styles.itemLabelFocused.color
              : styles.iconColorIdle.color;

          return (
            <Pressable
              focusable
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={label}
              style={[
                styles.item,
                isActive && styles.itemActive,
                isFocused && styles.itemFocused,
              ]}
            >
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={22}
                color={iconColor}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.itemLabel,
                  isActive && styles.itemLabelActive,
                  isFocused && styles.itemLabelFocused,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        }}
      </SpatialNavigationFocusableView>
    );
  },
);

RailItemRow.displayName = 'RailItemRow';

const NavigationRail = ({
  activeRoute,
  isDark,
  isRTL,
  onNavigate,
}: NavigationRailProps) => {
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(isDark, isRTL), [isDark, isRTL]);

  return (
    <View style={styles.rail}>
      <View style={styles.brandBlock}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.brandLogo}
        />
        <Text numberOfLines={1} style={styles.brandText}>
          {t('app_name')}
        </Text>
      </View>

      <SpatialNavigationView direction="vertical" style={styles.navColumn}>
        {PRIMARY_ITEMS.map((item) => (
          <RailItemRow
            key={item.route}
            item={item}
            label={t(item.labelKey)}
            isActive={activeRoute === item.route}
            onNavigate={onNavigate}
            styles={styles}
          />
        ))}
        <View style={styles.bottomSpacer}>
          <RailItemRow
            item={SETTINGS_ITEM}
            label={t(SETTINGS_ITEM.labelKey)}
            isActive={activeRoute === SETTINGS_ITEM.route}
            onNavigate={onNavigate}
            styles={styles}
          />
        </View>
      </SpatialNavigationView>
    </View>
  );
};

export default memo(NavigationRail);
