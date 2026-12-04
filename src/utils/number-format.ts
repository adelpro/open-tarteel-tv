/**
 * Format numeric counts according to the active device locale, never the UI language.
 * Media timecodes (`00:00`) and surah track numbers stay Latin per design spec.
 */
export function formatCount(value: number, deviceLocale?: string): string {
  try {
    return new Intl.NumberFormat(deviceLocale).format(value);
  } catch {
    return String(value);
  }
}
