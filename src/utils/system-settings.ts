export type LanguagePreference = 'system' | 'en' | 'ar';
export type ReduceMotionPreference = 'system' | 'on' | 'off';

/** Resolve `'ar' | 'en'` from the device locale (or Intl fallback). */
export function resolveDeviceLanguage(deviceLocale?: string): 'ar' | 'en' {
  let raw = deviceLocale;
  if (!raw) {
    try {
      raw = Intl.DateTimeFormat().resolvedOptions().locale;
    } catch {
      raw = 'en';
    }
  }
  return raw.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function resolveEffectiveLanguage(
  preference: LanguagePreference,
  deviceLang: 'ar' | 'en',
): 'ar' | 'en' {
  return preference === 'system' ? deviceLang : preference;
}

export function resolveEffectiveReduceMotion(
  preference: ReduceMotionPreference,
  systemReduceMotion: boolean,
): boolean {
  if (preference === 'system') return systemReduceMotion;
  return preference === 'on';
}

export function resolveEffectiveTheme(
  mode: 'system' | 'light' | 'dark',
  systemColorScheme: 'light' | 'dark' | null | undefined,
): 'dark' | 'light' {
  if (mode === 'system') {
    return systemColorScheme === 'light' ? 'light' : 'dark';
  }
  return mode;
}
