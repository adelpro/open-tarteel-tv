export { getTvTypeScale, type TvTypeScale } from './tv-scale';

export const TV_SAFE_AREA = {
  inline: 48,
  block: 27,
} as const;

export const TV_RAIL_WIDTH = 200;
export const TV_FOCUS_RING_WIDTH = 3;
export const FOCUS_RING_WIDTH = TV_FOCUS_RING_WIDTH;
export const TV_FOCUS_SCALE = 1.05;
export const focusScale = TV_FOCUS_SCALE;
export const TV_FOCUS_DURATION_MS = 140;

export const TV_FONTS = {
  uiRegular: 'IBMPlexSansArabic-Regular',
  uiSemiBold: 'IBMPlexSansArabic-SemiBold',
  uiBold: 'IBMPlexSansArabic-Bold',
  quranRegular: 'Amiri-Regular',
  quranBold: 'Amiri-Bold',
} as const;

export const colorPrimary = '#0190DD';
export const colorPrimaryDark = '#07507f';
export const colorPrimaryLight = '#DBEAFE';
export const colorPrimaryTint = '#EFF6FF';

export type AppThemeColors = {
  bg: string;
  railBg: string;
  cardBg: string;
  focusBg: string;
  border: string;
  primary: string;
  ring: string;
  textPrimary: string;
  textSecondary: string;
  gold: string;
  errorPrimary: string;
};

export function getThemeColors(isDark: boolean): AppThemeColors {
  return {
    bg: isDark ? '#121212' : '#FFFFFF',
    railBg: isDark ? '#181818' : '#F7F7F7',
    cardBg: isDark ? '#1E1E1E' : '#EFEFEF',
    focusBg: isDark ? '#2E2E2E' : '#E0E0E0',
    border: isDark ? '#333333' : '#D0D0D0',
    primary: colorPrimary,
    ring: isDark ? '#0190DD' : '#0169A8',
    textPrimary: isDark ? '#FFFFFF' : '#111111',
    textSecondary: isDark ? '#AAAAAA' : '#555555',
    gold: isDark ? '#C9A227' : '#7D621B',
    errorPrimary: isDark ? '#dc2626' : '#fee2e2',
  };
}
