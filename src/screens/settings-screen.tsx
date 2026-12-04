import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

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
  getThemeColors,
  getTvTypeScale,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_FONTS,
  TV_SAFE_AREA,
  type TvTypeScale,
} from '../constants/tv-tokens';
import { ThemeMode, useSettings } from '../context/settings.context';
import { getRecitersCacheTimestamp } from '../services/reciters-cache';
import { formatPlaybackSpeed, PLAYBACK_SPEEDS } from '../utils/playback-speed';
import type {
  LanguagePreference,
  ReduceMotionPreference,
} from '../utils/system-settings';

type SpatialRef = { focus: () => void };

type SettingsCategory =
  | 'appearance'
  | 'playback'
  | 'sources'
  | 'storage'
  | 'about';

type CategoryConfig = {
  key: SettingsCategory;
  labelKey: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const CATEGORIES: readonly CategoryConfig[] = [
  {
    key: 'appearance',
    labelKey: 'theme_appearance',
    icon: 'color-palette-outline',
  },
  {
    key: 'playback',
    labelKey: 'playback_settings',
    icon: 'play-circle-outline',
  },
  {
    key: 'sources',
    labelKey: 'sources_management',
    icon: 'cloud-outline',
  },
  {
    key: 'storage',
    labelKey: 'storage_settings',
    icon: 'server-outline',
  },
  {
    key: 'about',
    labelKey: 'About',
    icon: 'information-circle-outline',
  },
];

function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate(),
  )} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createStyles(
  isDark: boolean,
  isRTL: boolean,
  reduceMotion: boolean,
  typeScale: TvTypeScale,
) {
  const { bg, cardBg, focusBg, border, ring, textPrimary, textSecondary } =
    getThemeColors(isDark);

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bg,
      paddingHorizontal: TV_SAFE_AREA.inline,
      paddingVertical: TV_SAFE_AREA.block,
    },
    title: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.display,
      fontWeight: '700',
      textAlign: isRTL ? 'right' : 'left',
      marginBottom: 16,
      paddingHorizontal: 10,
    },
    layoutLtr: {
      flex: 1,
      direction: 'ltr',
      flexDirection: 'row',
      gap: 16,
    },
    layoutRtl: {
      flex: 1,
      direction: 'rtl',
      flexDirection: 'row',
      gap: 16,
    },
    categoriesColumn: {
      width: 210,
      flexShrink: 0,
      paddingHorizontal: 10,
      paddingVertical: 10,
      gap: 8,
    },
    categoryBtn: {
      direction: isRTL ? 'rtl' : 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: typeScale.minTarget,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: 'transparent',
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: 'transparent',
    },
    categoryBtnActive: {
      backgroundColor: cardBg,
      borderColor: border,
    },
    categoryBtnFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: reduceMotion ? [] : [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    categoryLabel: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      flex: 1,
      color: textSecondary,
      fontSize: typeScale.body,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    categoryLabelActive: {
      color: textPrimary,
    },
    detailScroll: {
      flex: 1,
    },
    detailContent: {
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 24,
    },
    panelHeading: {
      fontFamily: isRTL ? TV_FONTS.uiBold : undefined,
      color: textSecondary,
      fontSize: typeScale.caption,
      fontWeight: '700',
      textTransform: 'uppercase',
      textAlign: isRTL ? 'right' : 'left',
      marginBottom: 12,
    },
    settingBlock: {
      backgroundColor: cardBg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: border,
      paddingHorizontal: 18,
      paddingVertical: 14,
      marginBottom: 14,
    },
    settingLabel: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.body,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    settingDesc: {
      fontFamily: isRTL ? TV_FONTS.uiRegular : undefined,
      color: textSecondary,
      fontSize: typeScale.caption,
      marginTop: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
    optionRowLtr: {
      direction: 'ltr',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 12,
      paddingHorizontal: 6,
      paddingVertical: 6,
    },
    optionRowRtl: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 12,
      paddingHorizontal: 6,
      paddingVertical: 6,
    },
    optionPill: {
      minHeight: typeScale.minTarget,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: bg,
      borderWidth: TV_FOCUS_RING_WIDTH,
      borderColor: border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    optionPillSelected: {
      backgroundColor: colorPrimary,
      borderColor: colorPrimary,
    },
    optionPillFocused: {
      backgroundColor: focusBg,
      borderColor: ring,
      transform: reduceMotion ? [] : [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    optionPillSelectedFocused: {
      backgroundColor: colorPrimary,
      borderColor: textPrimary,
      transform: reduceMotion ? [] : [{ scale: TV_FOCUS_SCALE }],
      zIndex: 20,
    },
    optionText: {
      fontFamily: isRTL ? TV_FONTS.uiSemiBold : undefined,
      color: textPrimary,
      fontSize: typeScale.caption,
      fontWeight: '600',
    },
    optionTextSelected: {
      color: '#111111',
      fontWeight: '700',
    },
    cacheMetaText: {
      color: textSecondary,
      fontSize: typeScale.caption,
      marginTop: 4,
      paddingHorizontal: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
  });
}

type SegmentOption<T> = {
  value: T;
  label: string;
};

type SegmentedSettingProps<T> = {
  label: string;
  description?: string;
  options: readonly SegmentOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  isRTL: boolean;
  styles: ReturnType<typeof createStyles>;
};

function SegmentedSetting<T>({
  label,
  description,
  options,
  selectedValue,
  onSelect,
  isRTL,
  styles,
}: SegmentedSettingProps<T>) {
  return (
    <View style={styles.settingBlock}>
      <Text style={styles.settingLabel}>{label}</Text>
      {Boolean(description) && (
        <Text style={styles.settingDesc}>{description}</Text>
      )}
      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? styles.optionRowRtl : styles.optionRowLtr}
      >
        {options.map((opt) => {
          const isSelected = opt.value === selectedValue;
          return (
            <SpatialNavigationFocusableView
              key={String(opt.value)}
              onSelect={() => onSelect(opt.value)}
            >
              {({ isFocused }) => (
                <Pressable
                  focusable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${label}: ${opt.label}`}
                  onPress={() => onSelect(opt.value)}
                  style={[
                    styles.optionPill,
                    isSelected && styles.optionPillSelected,
                    isFocused &&
                      (isSelected
                        ? styles.optionPillSelectedFocused
                        : styles.optionPillFocused),
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              )}
            </SpatialNavigationFocusableView>
          );
        })}
      </SpatialNavigationView>
    </View>
  );
}

const SettingsScreen = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const { width } = useWindowDimensions();
  const firstItemRef = useRef<SpatialRef | null>(null);
  const {
    isSourceEnabled,
    toggleSource,
    isDark,
    themeMode,
    setThemeMode,
    resolvedTheme,
    languageMode,
    setLanguageMode,
    deviceLanguage,
    reduceMotionMode,
    setReduceMotionMode,
    systemReduceMotion,
    reduceMotion,
    defaultPlaybackSpeed,
    setDefaultPlaybackSpeed,
    keepScreenAwake,
    toggleKeepScreenAwake,
    clearCaches,
  } = useSettings();

  const [activeCategory, setActiveCategory] =
    useState<SettingsCategory>('appearance');
  const [cacheTimestamp, setCacheTimestamp] = useState<number | null>(null);

  const typeScale = getTvTypeScale(width);
  const { textSecondary } = getThemeColors(isDark);
  const styles = useMemo(
    () => createStyles(isDark, isRTL, reduceMotion, typeScale),
    [isDark, isRTL, reduceMotion, typeScale],
  );

  const refreshCacheTimestamp = useCallback(async () => {
    setCacheTimestamp(await getRecitersCacheTimestamp());
  }, []);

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

  const displayDescription =
    themeMode === 'system'
      ? t('settings_system_resolved', {
          value: t(resolvedTheme === 'dark' ? 'theme_dark' : 'theme_light'),
        })
      : undefined;

  const languageDescription =
    languageMode === 'system'
      ? t('settings_system_resolved', {
          value: t(
            deviceLanguage === 'ar'
              ? 'settings_language_ar'
              : 'settings_language_en',
          ),
        })
      : undefined;

  const reduceMotionDescription =
    reduceMotionMode === 'system'
      ? `${t('settings_system_resolved', {
          value: t(systemReduceMotion ? 'settings_on' : 'settings_off'),
        })} ${t('settings_reduce_motion_desc')}`
      : t('settings_reduce_motion_desc');

  const displayOptions: readonly SegmentOption<ThemeMode>[] = [
    { value: 'system', label: t('settings_system') },
    { value: 'dark', label: t('theme_dark') },
    { value: 'light', label: t('theme_light') },
  ];

  const languageOptions: readonly SegmentOption<LanguagePreference>[] = [
    { value: 'system', label: t('settings_system') },
    { value: 'en', label: t('settings_language_en') },
    { value: 'ar', label: t('settings_language_ar') },
  ];

  const reduceMotionOptions: readonly SegmentOption<ReduceMotionPreference>[] =
    [
      { value: 'system', label: t('settings_system') },
      { value: 'on', label: t('settings_on') },
      { value: 'off', label: t('settings_off') },
    ];

  const speedOptions = PLAYBACK_SPEEDS.map((speed) => ({
    value: speed,
    label: formatPlaybackSpeed(speed),
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings')}</Text>

      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? styles.layoutRtl : styles.layoutLtr}
      >
        <SpatialNavigationView
          direction="vertical"
          style={styles.categoriesColumn}
        >
          {CATEGORIES.map((category, index) => {
            const isSelected = activeCategory === category.key;
            return (
              <SpatialNavigationFocusableView
                key={category.key}
                ref={index === 0 ? firstItemRef : undefined}
                onSelect={() => setActiveCategory(category.key)}
              >
                {({ isFocused: isItemFocused }) => (
                  <Pressable
                    focusable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setActiveCategory(category.key)}
                    style={[
                      styles.categoryBtn,
                      isSelected && styles.categoryBtnActive,
                      isItemFocused && styles.categoryBtnFocused,
                    ]}
                  >
                    <Ionicons
                      name={category.icon}
                      size={20}
                      color={
                        isSelected || isItemFocused
                          ? colorPrimary
                          : textSecondary
                      }
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.categoryLabel,
                        (isSelected || isItemFocused) &&
                          styles.categoryLabelActive,
                      ]}
                    >
                      {t(category.labelKey)}
                    </Text>
                  </Pressable>
                )}
              </SpatialNavigationFocusableView>
            );
          })}
        </SpatialNavigationView>

        <SpatialNavigationScrollView
          style={styles.detailScroll}
          offsetFromStart={140}
        >
          <SpatialNavigationView
            direction="vertical"
            style={styles.detailContent}
          >
            {activeCategory === 'appearance' && (
              <>
                <Text style={styles.panelHeading}>{t('theme_appearance')}</Text>
                <SegmentedSetting
                  label={t('settings_display')}
                  description={displayDescription}
                  options={displayOptions}
                  selectedValue={themeMode}
                  onSelect={setThemeMode}
                  isRTL={isRTL}
                  styles={styles}
                />
                <SegmentedSetting
                  label={t('settings_language')}
                  description={languageDescription}
                  options={languageOptions}
                  selectedValue={languageMode}
                  onSelect={setLanguageMode}
                  isRTL={isRTL}
                  styles={styles}
                />
                <SegmentedSetting
                  label={t('settings_reduce_motion')}
                  description={reduceMotionDescription}
                  options={reduceMotionOptions}
                  selectedValue={reduceMotionMode}
                  onSelect={setReduceMotionMode}
                  isRTL={isRTL}
                  styles={styles}
                />
              </>
            )}

            {activeCategory === 'playback' && (
              <>
                <Text style={styles.panelHeading}>
                  {t('playback_settings')}
                </Text>
                <SettingRow
                  label={t('keep_screen_awake')}
                  description={t('settings_keep_awake_desc')}
                  isEnabled={keepScreenAwake}
                  onToggle={toggleKeepScreenAwake}
                  isDark={isDark}
                  isRTL={isRTL}
                  reduceMotion={reduceMotion}
                />
                <SegmentedSetting
                  label={t('settings_default_speed')}
                  description={t('settings_default_speed_desc')}
                  options={speedOptions}
                  selectedValue={defaultPlaybackSpeed}
                  onSelect={setDefaultPlaybackSpeed}
                  isRTL={isRTL}
                  styles={styles}
                />
              </>
            )}

            {activeCategory === 'sources' && (
              <>
                <Text style={styles.panelHeading}>
                  {t('sources_management')}
                </Text>
                {ACTIVE_SOURCES.map((source) => (
                  <SettingRow
                    key={source}
                    label={t(`source_${source}`)}
                    isEnabled={isSourceEnabled(source)}
                    onToggle={() => toggleSource(source)}
                    isDark={isDark}
                    isRTL={isRTL}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </>
            )}

            {activeCategory === 'storage' && (
              <>
                <Text style={styles.panelHeading}>{t('storage_settings')}</Text>
                <SettingRow
                  label={t('clear_cache')}
                  isEnabled={false}
                  action
                  onToggle={handleClearCaches}
                  isDark={isDark}
                  isRTL={isRTL}
                  reduceMotion={reduceMotion}
                />
                <Text style={styles.cacheMetaText}>
                  {cacheTimestamp
                    ? `${t('cache_last_updated')}: ${formatTimestamp(
                        cacheTimestamp,
                      )}`
                    : t('cache_empty')}
                </Text>
              </>
            )}

            {activeCategory === 'about' && (
              <>
                <Text style={styles.panelHeading}>{t('About')}</Text>
                <SettingRow
                  label={t('About')}
                  isEnabled={false}
                  action
                  actionIcon="information-circle-outline"
                  onToggle={() => navigation.navigate('About')}
                  isDark={isDark}
                  isRTL={isRTL}
                  reduceMotion={reduceMotion}
                />
                <SettingRow
                  label={t('Privacy')}
                  isEnabled={false}
                  action
                  actionIcon="shield-checkmark-outline"
                  onToggle={() => navigation.navigate('Privacy')}
                  isDark={isDark}
                  isRTL={isRTL}
                  reduceMotion={reduceMotion}
                />
              </>
            )}
          </SpatialNavigationView>
        </SpatialNavigationScrollView>
      </SpatialNavigationView>
    </View>
  );
};

export default SettingsScreen;
