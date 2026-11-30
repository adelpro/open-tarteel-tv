import React, { type Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  type SpatialNavigationNodeRef,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import MenuButton from './menu-button';

type TopNavigationProps = {
  isRTL: boolean;
  isDark: boolean;
  firstButtonRef?: Ref<SpatialNavigationNodeRef>;
};

const SectionTopNav = ({
  isRTL,
  isDark,
  firstButtonRef,
}: TopNavigationProps) => {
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
      focusRef={firstButtonRef}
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
      key="more"
      label={t('more')}
      iconName="ellipsis-horizontal"
      onPress={() => navigation.navigate('More')}
      isDark={isDark}
      accessibilityLabel={t('more')}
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
