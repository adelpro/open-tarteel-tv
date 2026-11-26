import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SpatialNavigationView } from 'react-tv-space-navigation';

import LanguageSwitch from './language-switch';
import MenuButton from './menu-button';

type TopNavigationProps = {
  isRTL: boolean;
  isDark: boolean;
};

const SectionTopNav = ({ isRTL, isDark }: TopNavigationProps) => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  const styles = StyleSheet.create({
    menuRow: {
      direction: isRTL ? 'rtl' : 'ltr',
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginBottom: 20,
    },
  });

  const buttons = [
    <MenuButton
      key="browse"
      label={t('search_title')}
      iconName="search-outline"
      onPress={() => navigation.navigate('Browse')}
      isDark={isDark}
      accessibilityLabel={t('search_title')}
      accessibilityRole="button"
    />,
    <MenuButton
      key="favorites"
      label={t('favorites')}
      iconName="heart-outline"
      onPress={() => navigation.navigate('Favorites')}
      isDark={isDark}
      accessibilityLabel={t('favorites')}
      accessibilityRole="button"
    />,
    <MenuButton
      key="about"
      label={t('About')}
      iconName="information-circle-outline"
      onPress={() => navigation.navigate('About')}
      isDark={isDark}
      accessibilityLabel={t('About')}
      accessibilityRole="button"
    />,
    <MenuButton
      key="privacy"
      label={t('Privacy')}
      iconName="shield-checkmark-outline"
      onPress={() => navigation.navigate('Privacy')}
      isDark={isDark}
      accessibilityLabel={t('Privacy')}
      accessibilityRole="button"
    />,
    <MenuButton
      key="settings"
      label={t('settings')}
      iconName="settings-outline"
      onPress={() => navigation.navigate('Settings')}
      isDark={isDark}
      accessibilityLabel={t('settings')}
      accessibilityRole="button"
    />,
    <LanguageSwitch
      key="lang"
      isDark={isDark}
      accessibilityLabel={t('change_language')}
      accessibilityRole="button"
    />,
  ];

  return (
    <View>
      <SpatialNavigationView direction="horizontal" style={styles.menuRow}>
        {/*isRTL ? [...buttons].reverse() : buttons*/}
        {buttons}
      </SpatialNavigationView>
    </View>
  );
};

export default SectionTopNav;
