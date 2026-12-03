import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { I18nManager, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationFocusableView,
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import { SettingRow } from '../components/settings-row';
import { ACTIVE_SOURCES } from '../config/providers';
import {
  colorPrimary,
  colorPrimaryDark,
  colorPrimaryLight,
  getThemeColors,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_SAFE_AREA,
} from '../constants/tv-tokens';
import { ThemeMode, useSettings } from '../context/settings.context';
import { getRecitersCacheTimestamp } from '../services/reciters-cache';

type SpatialRef = { focus: () => void };

const THEME_OPTIONS: { key: ThemeMode; labelKey: string }[] = [
  { key: 'system', labelKey: 'theme_system' },
  { key: 'light', labelKey: 'theme_light' },
  { key: 'dark', labelKey: 'theme_dark' },
];

function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate(),
  )} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const SettingsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const firstItemRef = useRef<SpatialRef | null>(null);
  const {
    isSourceEnabled,
    toggleSource,
    isDark,
    themeMode,
    setThemeMode,
    keepScreenAwake,
    toggleKeepScreenAwake,
    clearCaches,
  } = useSettings();
  const isRTL = I18nManager.isRTL;
  const [cacheTimestamp, setCacheTimestamp] = useState<number | null>(null);
  const styles = useMemo(() => createStyles(isDark, isRTL), [isDark, isRTL]);

  const refreshCacheTimestamp = useCallback(async () => {
    setCacheTimestamp(await getRecitersCacheTimestamp());
  }, []);

  // When this screen becomes active, steal focus from whatever was focused before
  useEffect(() => {
    if (isFocused) {
      const timer = setTimeout(() => {
        firstItemRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isFocused]);

  useEffect(() => {
    if (isFocused) {
      refreshCacheTimestamp();
    }
  }, [isFocused, refreshCacheTimestamp]);

  const handleClearCaches = async () => {
    await clearCaches();
    await refreshCacheTimestamp();
  };

  const sources = ACTIVE_SOURCES;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings')}</Text>

      <SpatialNavigationScrollView style={styles.scroll}>
        <SpatialNavigationView
          direction="horizontal"
          style={styles.rowContainer}
        >
          {/* Column 1: Appearance */}
          <SpatialNavigationView direction="vertical" style={styles.column}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('theme_appearance')}</Text>
              {THEME_OPTIONS.map(({ key, labelKey }, index) => (
                <SpatialNavigationFocusableView
                  key={key}
                  ref={index === 0 ? firstItemRef : undefined}
                  onSelect={() => setThemeMode(key)}
                >
                  {({ isFocused }) => (
                    <View
                      style={[
                        styles.themeRow,
                        isFocused && styles.themeRowFocused,
                        themeMode === key && styles.themeRowSelected,
                      ]}
                    >
                      <Text style={styles.themeRowLabel}>{t(labelKey)}</Text>
                      {themeMode === key && (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color={colorPrimary}
                        />
                      )}
                    </View>
                  )}
                </SpatialNavigationFocusableView>
              ))}
            </View>
          </SpatialNavigationView>

          {/* Column 2: Sources & Playback */}
          <SpatialNavigationView direction="vertical" style={styles.lastColumn}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('playback_settings')}</Text>
              <SettingRow
                label={t('keep_screen_awake')}
                isEnabled={keepScreenAwake}
                onToggle={toggleKeepScreenAwake}
                isDark={isDark}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('sources_management')}</Text>
              {sources.map((source) => (
                <SettingRow
                  key={source}
                  label={t(`source_${source}`)}
                  isEnabled={isSourceEnabled(source)}
                  onToggle={() => toggleSource(source)}
                  isDark={isDark}
                />
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('storage_settings')}</Text>
              <SettingRow
                label={t('clear_cache')}
                isEnabled={false}
                action
                onToggle={() => handleClearCaches()}
                isDark={isDark}
              />
              <Text style={styles.cacheMetaText}>
                {cacheTimestamp
                  ? `${t('cache_last_updated')}: ${formatTimestamp(
                      cacheTimestamp,
                    )}`
                  : t('cache_empty')}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('About')}</Text>
              <SettingRow
                label={t('About')}
                isEnabled={false}
                action
                actionIcon="information-circle-outline"
                onToggle={() => navigation.navigate('About')}
                isDark={isDark}
              />
              <SettingRow
                label={t('Privacy')}
                isEnabled={false}
                action
                actionIcon="shield-checkmark-outline"
                onToggle={() => navigation.navigate('Privacy')}
                isDark={isDark}
              />
            </View>
          </SpatialNavigationView>
        </SpatialNavigationView>
      </SpatialNavigationScrollView>
    </View>
  );
};

export default SettingsScreen;

function createStyles(isDark: boolean, isRTL: boolean) {
  const { bg, textPrimary, textSecondary, cardBg, ring } =
    getThemeColors(isDark);
  const mirrorTransform = isRTL ? [{ scaleX: -1 }] : [];

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    title: {
      color: textPrimary,
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
    },
    scroll: {
      flex: 1,
    },
    rowContainer: {
      // For RTL spatial engine geometric calculations to be correct with flipped TV hardware events,
      // we must lay out physically LTR and flip visually to RTL using scaleX.
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 10,
      transform: mirrorTransform,
    },
    column: {
      flex: 1,
      paddingRight: isRTL ? 0 : 32,
      paddingLeft: isRTL ? 32 : 0,
      // Counter scale to undo the text/content mirroring
      transform: mirrorTransform,
    },
    lastColumn: {
      flex: 1,
      transform: mirrorTransform,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      color: textSecondary,
      fontSize: 18,
      marginBottom: 12,
      textTransform: 'uppercase',
      textAlign: 'left',
    },
    cacheMetaText: {
      color: textSecondary,
      fontSize: 14,
      marginTop: 4,
      marginBottom: 10,
      textAlign: 'left',
    },
    themeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: cardBg,
      padding: 12,
      paddingHorizontal: 20,
      borderRadius: 8,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
      marginBottom: 10,
      minHeight: 50,
    },
    themeRowFocused: {
      backgroundColor: isDark ? colorPrimaryDark : colorPrimaryLight,
      borderColor: ring,
      transform: [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    themeRowSelected: {
      borderColor: colorPrimary,
    },
    themeRowLabel: {
      color: textPrimary,
      fontSize: 18,
      fontWeight: '500',
    },
  });
}
