import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import i18n from '../i18n';
import { clearCache } from '../services/audio-cache';
import { clearItqanPlaylistCache } from '../services/reciters/itqan-playlist-cache';
import { resetQuranFoundationCache } from '../services/reciters/quranfoundation.adapter';
import { clearRecitersCache } from '../services/reciters-cache';
import { LinkSource } from '../types';
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from '../utils/playback-speed';
import {
  migrateEnabledSources,
  SETTINGS_MIGRATION_VERSION,
} from '../utils/settings-migration';
import {
  type LanguagePreference,
  type ReduceMotionPreference,
  resolveDeviceLanguage,
  resolveEffectiveLanguage,
  resolveEffectiveReduceMotion,
  resolveEffectiveTheme,
} from '../utils/system-settings';

const SETTINGS_STORAGE_KEY = '@open_tarteel_settings';
const SETTINGS_VERSION_STORAGE_KEY = '@open_tarteel_settings_version';
const THEME_STORAGE_KEY = '@open_tarteel_theme';
const KEEP_AWAKE_STORAGE_KEY = '@open_tarteel_keep_awake';
const LANGUAGE_STORAGE_KEY = '@open_tarteel_language';
const REDUCE_MOTION_STORAGE_KEY = '@open_tarteel_reduce_motion';
const DEFAULT_SPEED_STORAGE_KEY = '@open_tarteel_default_speed';

// Typed as Record<LinkSource, …> so a newly added source cannot be forgotten
// here without a compile error. MP3Quran v4 stays opt-in because its upstream
// is staging; the feature flag is what decides whether it is shown at all.
const DEFAULT_ENABLED_SOURCES: Record<LinkSource, boolean> = {
  [LinkSource.MP3QURAN]: true,
  [LinkSource.ITQAN]: true,
  [LinkSource.QURANAI]: true,
  [LinkSource.QURAN_FOUNDATION]: true,
  [LinkSource.MP3QURAN_V4]: false,
};

export type ThemeMode = 'system' | 'light' | 'dark';

type SettingsContextValue = {
  enabledSources: Record<string, boolean>;
  isSourceEnabled: (source: string) => boolean;
  toggleSource: (source: string) => Promise<void>;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resolvedTheme: 'dark' | 'light';
  isDark: boolean;
  languageMode: LanguagePreference;
  setLanguageMode: (mode: LanguagePreference) => void;
  deviceLanguage: 'ar' | 'en';
  resolvedLanguage: 'ar' | 'en';
  reduceMotionMode: ReduceMotionPreference;
  setReduceMotionMode: (mode: ReduceMotionPreference) => void;
  systemReduceMotion: boolean;
  reduceMotion: boolean;
  defaultPlaybackSpeed: PlaybackSpeed;
  setDefaultPlaybackSpeed: (speed: PlaybackSpeed) => void;
  keepScreenAwake: boolean;
  toggleKeepScreenAwake: () => void;
  cacheEpoch: number;
  clearCaches: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const deviceLanguage = useMemo(() => resolveDeviceLanguage(), []);

  const [enabledSources, setEnabledSources] = useState<Record<string, boolean>>(
    DEFAULT_ENABLED_SOURCES,
  );
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [languageMode, setLanguageModeState] =
    useState<LanguagePreference>('system');
  const [reduceMotionMode, setReduceMotionModeState] =
    useState<ReduceMotionPreference>('system');
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [defaultPlaybackSpeed, setDefaultPlaybackSpeedState] =
    useState<PlaybackSpeed>(1);
  const [keepScreenAwake, setKeepScreenAwake] = useState<boolean>(true);
  const [cacheEpoch, setCacheEpoch] = useState(0);

  /* load once */
  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
      AsyncStorage.getItem(SETTINGS_VERSION_STORAGE_KEY),
    ])
      .then(([stored, storedVersion]) => {
        const parsedJson = stored ? JSON.parse(stored) : null;
        const parsed: Record<string, unknown> =
          parsedJson !== null &&
          typeof parsedJson === 'object' &&
          !Array.isArray(parsedJson)
            ? (parsedJson as Record<string, unknown>)
            : {};

        const rawVersion =
          storedVersion !== null && storedVersion.trim() !== ''
            ? Number(storedVersion)
            : undefined;
        const version =
          rawVersion !== undefined && !Number.isNaN(rawVersion)
            ? rawVersion
            : undefined;

        const migrated = migrateEnabledSources(parsed, version);

        // Merge with defaults so newly added sources are still handled.
        setEnabledSources((prev) => ({ ...prev, ...migrated.enabledSources }));

        // Persist the migrated toggles so the fix is durable: otherwise the
        // untouched stale value would be re-merged on the next launch, when
        // the version is already 2 and migration no longer runs.
        if (version === undefined || version < SETTINGS_MIGRATION_VERSION) {
          AsyncStorage.setItem(
            SETTINGS_STORAGE_KEY,
            JSON.stringify(migrated.enabledSources),
          ).catch(() => {});
        }
        // Write the schema version exactly once per load.
        AsyncStorage.setItem(
          SETTINGS_VERSION_STORAGE_KEY,
          String(migrated.version),
        ).catch(() => {});
      })
      .catch(() => {});

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setThemeModeState(stored);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(KEEP_AWAKE_STORAGE_KEY)
      .then((stored) => {
        if (stored !== null) {
          setKeepScreenAwake(stored === 'true');
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
      .then((stored) => {
        if (stored === 'system' || stored === 'en' || stored === 'ar') {
          setLanguageModeState(stored);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(REDUCE_MOTION_STORAGE_KEY)
      .then((stored) => {
        if (stored === 'system' || stored === 'on' || stored === 'off') {
          setReduceMotionModeState(stored);
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(DEFAULT_SPEED_STORAGE_KEY)
      .then((stored) => {
        if (stored !== null) {
          const parsed = Number(stored);
          if (PLAYBACK_SPEEDS.includes(parsed as PlaybackSpeed)) {
            setDefaultPlaybackSpeedState(parsed as PlaybackSpeed);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReduceMotion(enabled);
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        setSystemReduceMotion(enabled);
      },
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const resolvedLanguage = resolveEffectiveLanguage(
    languageMode,
    deviceLanguage,
  );
  const resolvedTheme = resolveEffectiveTheme(themeMode, systemColorScheme);
  const isDark = resolvedTheme === 'dark';
  const reduceMotion = resolveEffectiveReduceMotion(
    reduceMotionMode,
    systemReduceMotion,
  );

  useEffect(() => {
    if (i18n.language !== resolvedLanguage) {
      i18n.changeLanguage(resolvedLanguage).catch(() => {});
    }
  }, [resolvedLanguage]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const setLanguageMode = useCallback((mode: LanguagePreference) => {
    setLanguageModeState(mode);
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const setReduceMotionMode = useCallback((mode: ReduceMotionPreference) => {
    setReduceMotionModeState(mode);
    AsyncStorage.setItem(REDUCE_MOTION_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const setDefaultPlaybackSpeed = useCallback((speed: PlaybackSpeed) => {
    setDefaultPlaybackSpeedState(speed);
    AsyncStorage.setItem(DEFAULT_SPEED_STORAGE_KEY, String(speed)).catch(
      () => {},
    );
  }, []);

  const toggleKeepScreenAwake = useCallback(() => {
    setKeepScreenAwake((prev) => {
      const newValue = !prev;
      AsyncStorage.setItem(KEEP_AWAKE_STORAGE_KEY, String(newValue)).catch(
        () => {},
      );
      return newValue;
    });
  }, []);

  const isSourceEnabled = useCallback(
    (source: string) => {
      // If key doesn't exist, default to true
      return enabledSources[source] !== false;
    },
    [enabledSources],
  );

  const toggleSource = useCallback(async (source: string) => {
    setEnabledSources((prev) => {
      const current = prev[source] !== false;

      // Guard: If trying to disable, ensure at least one source remains enabled
      if (current) {
        const enabledCount = Object.values(prev).filter(
          (v) => v !== false,
        ).length;
        if (enabledCount <= 1) {
          return prev;
        }
      }

      const updated = { ...prev, [source]: !current };
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCaches = useCallback(async () => {
    resetQuranFoundationCache();
    await Promise.all([
      clearRecitersCache(),
      clearItqanPlaylistCache(),
      clearCache(),
    ]);
    // Bump the epoch so mounted screens (e.g. Home) refetch immediately.
    setCacheEpoch((prev) => prev + 1);
  }, []);

  const contextValue = useMemo(
    () => ({
      enabledSources,
      isSourceEnabled,
      toggleSource,
      themeMode,
      setThemeMode,
      resolvedTheme,
      isDark,
      languageMode,
      setLanguageMode,
      deviceLanguage,
      resolvedLanguage,
      reduceMotionMode,
      setReduceMotionMode,
      systemReduceMotion,
      reduceMotion,
      defaultPlaybackSpeed,
      setDefaultPlaybackSpeed,
      keepScreenAwake,
      toggleKeepScreenAwake,
      cacheEpoch,
      clearCaches,
    }),
    [
      enabledSources,
      isSourceEnabled,
      toggleSource,
      themeMode,
      setThemeMode,
      resolvedTheme,
      isDark,
      languageMode,
      setLanguageMode,
      deviceLanguage,
      resolvedLanguage,
      reduceMotionMode,
      setReduceMotionMode,
      systemReduceMotion,
      reduceMotion,
      defaultPlaybackSpeed,
      setDefaultPlaybackSpeed,
      keepScreenAwake,
      toggleKeepScreenAwake,
      cacheEpoch,
      clearCaches,
    ],
  );

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
}

/* hook */
export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return ctx;
}
