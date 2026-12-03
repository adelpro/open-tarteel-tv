import { describe, expect, it } from 'vitest';

import {
  resolveDeviceLanguage,
  resolveEffectiveLanguage,
  resolveEffectiveReduceMotion,
  resolveEffectiveTheme,
} from './system-settings';

describe('system-settings', () => {
  it('resolves Arabic and non-Arabic device locales to ar or en', () => {
    expect(resolveDeviceLanguage('ar-EG')).toBe('ar');
    expect(resolveDeviceLanguage('ar')).toBe('ar');
    expect(resolveDeviceLanguage('en-US')).toBe('en');
    expect(resolveDeviceLanguage('fr-FR')).toBe('en');
  });

  it('resolves language preference against device language', () => {
    expect(resolveEffectiveLanguage('system', 'ar')).toBe('ar');
    expect(resolveEffectiveLanguage('system', 'en')).toBe('en');
    expect(resolveEffectiveLanguage('en', 'ar')).toBe('en');
    expect(resolveEffectiveLanguage('ar', 'en')).toBe('ar');
  });

  it('resolves reduce-motion preference against system accessibility flag', () => {
    expect(resolveEffectiveReduceMotion('system', true)).toBe(true);
    expect(resolveEffectiveReduceMotion('system', false)).toBe(false);
    expect(resolveEffectiveReduceMotion('on', false)).toBe(true);
    expect(resolveEffectiveReduceMotion('off', true)).toBe(false);
  });

  it('resolves display theme against system color scheme', () => {
    expect(resolveEffectiveTheme('system', 'light')).toBe('light');
    expect(resolveEffectiveTheme('system', 'dark')).toBe('dark');
    expect(resolveEffectiveTheme('system', null)).toBe('dark');
    expect(resolveEffectiveTheme('dark', 'light')).toBe('dark');
    expect(resolveEffectiveTheme('light', 'dark')).toBe('light');
  });
});
