import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import LanguageSwitch from '../components/language-switch';
import MenuButton from '../components/menu-button';
import { getThemeColors } from '../constants/tv-tokens';
import { useSettings } from '../context/settings.context';

function createStyles(isDark: boolean) {
  const { bg } = getThemeColors(isDark);

  return StyleSheet.create({
    // Extra start-side room so a focused row's 5% scale never clips at the
    // screen edge (LTR left, RTL right).
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingVertical: 48,
      paddingStart: 80,
      paddingEnd: 40,
    },
    rows: { gap: 12, alignItems: 'flex-start' },
  });
}

/** Secondary destinations that used to crowd the Home top bar. */
export default function MoreScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { isDark } = useSettings();
  const styles = useMemo(() => createStyles(isDark), [isDark]);

  return (
    <View style={styles.container}>
      <SpatialNavigationScrollView offsetFromStart={20}>
        <SpatialNavigationView direction="vertical" style={styles.rows}>
          <MenuButton
            wide
            label={t('settings')}
            iconName="settings-outline"
            onPress={() => navigation.navigate('Settings')}
            isDark={isDark}
            accessibilityRole="button"
          />
          <MenuButton
            wide
            label={t('About')}
            iconName="information-circle-outline"
            onPress={() => navigation.navigate('About')}
            isDark={isDark}
            accessibilityRole="button"
          />
          <MenuButton
            wide
            label={t('Privacy')}
            iconName="shield-checkmark-outline"
            onPress={() => navigation.navigate('Privacy')}
            isDark={isDark}
            accessibilityRole="button"
          />
          <LanguageSwitch wide isDark={isDark} accessibilityRole="button" />
        </SpatialNavigationView>
      </SpatialNavigationScrollView>
    </View>
  );
}
