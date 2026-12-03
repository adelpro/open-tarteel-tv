import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { SpatialNavigationFocusableView } from 'react-tv-space-navigation';

import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
} from '../constants/tv-tokens';

type LanguageSwitchProps = {
  isDark: boolean;
  wide?: boolean;
} & Omit<PressableProps, 'onPress'>;

const LANGUAGE_KEY = 'app_language';

function createStyles(isDark: boolean, isRTL: boolean, wide: boolean) {
  const { textPrimary, cardBg, border, ring } = getThemeColors(isDark);

  return StyleSheet.create({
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
      gap: 8,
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
  });
}

const LanguageSwitch = ({
  isDark,
  wide = false,
  ...pressableProps
}: LanguageSwitchProps) => {
  const { t, i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState(i18n.language);
  const isRTL = i18n.dir() === 'rtl';

  const styles = useMemo(
    () => createStyles(isDark, isRTL, wide),
    [isDark, isRTL, wide],
  );

  // Load saved language on mount
  useEffect(() => {
    (async () => {
      const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
      if (savedLang && savedLang !== i18n.language) {
        await i18n.changeLanguage(savedLang);
        setCurrentLang(savedLang);
      }
    })();
  }, [i18n]);

  const toggleLanguage = async () => {
    const newLang = currentLang === 'en' ? 'ar' : 'en';
    await i18n.changeLanguage(newLang);
    await AsyncStorage.setItem(LANGUAGE_KEY, newLang);
    setCurrentLang(newLang);
  };

  return (
    <SpatialNavigationFocusableView onSelect={toggleLanguage}>
      {({ isFocused }) => (
        <Pressable
          style={[styles.menuButton, isFocused && styles.menuButtonFocused]}
          focusable
          accessibilityRole="button"
          accessibilityLabel={t('change_language')}
          {...pressableProps}
        >
          <View style={styles.menuButtonContent}>
            <Ionicons
              name="language"
              size={18}
              color={
                isFocused
                  ? colorPrimary
                  : isDark
                    ? colorPrimaryLight
                    : colorPrimaryDark
              }
            />
            <Text style={styles.menuButtonText}>{t('change_language')}</Text>
          </View>
        </Pressable>
      )}
    </SpatialNavigationFocusableView>
  );
};

export default LanguageSwitch;
