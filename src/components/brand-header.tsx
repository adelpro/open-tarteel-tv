import React, { memo, useMemo } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import { getTvTypeScale } from '../constants/tv-scale';
import { useSettings } from '../context/settings.context';
import i18n from '../i18n';

function createStyles(
  isDark: boolean,
  isRTL: boolean,
  title: number,
  caption: number,
) {
  return StyleSheet.create({
    brandRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    brandLogo: {
      width: 64,
      height: 64,
    },
    brandTextContainer: {
      marginLeft: isRTL ? 0 : 12,
      marginRight: isRTL ? 12 : 0,
    },
    brandTitle: {
      fontSize: title,
      fontWeight: 'bold',
      textAlign: isRTL ? 'right' : 'left',
      color: isDark ? '#ffffff' : undefined,
    },
    brandSubtitle: {
      fontSize: caption,
      color: '#4e4d4dff',
      textAlign: isRTL ? 'right' : 'left',
      paddingHorizontal: 2,
    },
  });
}

const BrandHeader = () => {
  const isRTL = i18n.dir() === 'rtl';
  const { t } = useTranslation();
  const { isDark } = useSettings();
  const { width } = useWindowDimensions();
  const { title, caption } = getTvTypeScale(width);
  const styles = useMemo(
    () => createStyles(isDark, isRTL, title, caption),
    [isDark, isRTL, title, caption],
  );

  return (
    <View style={styles.brandRow}>
      <Image
        source={require('../../assets/icon.png')}
        style={styles.brandLogo}
      />
      <View style={styles.brandTextContainer}>
        <Text style={styles.brandTitle}>{t('app_name')}</Text>
        <Text style={styles.brandSubtitle}>{t('app_description')}</Text>
      </View>
    </View>
  );
};

export default memo(BrandHeader);
