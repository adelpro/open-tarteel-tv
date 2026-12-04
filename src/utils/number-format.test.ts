import { describe, expect, it } from 'vitest';

import { formatCount } from './number-format';

describe('formatCount', () => {
  it('formats numbers using the given device locale rather than UI language', () => {
    const locales = ['en-US', 'ar-EG', 'ar-SA', 'ar-DZ', 'fr-FR'];
    for (const locale of locales) {
      expect(formatCount(849, locale)).toBe(
        new Intl.NumberFormat(locale).format(849),
      );
    }
  });

  it('falls back to String(value) without throwing on an invalid locale', () => {
    expect(formatCount(552, 'invalid_locale_tag___')).toBe('552');
  });
});
