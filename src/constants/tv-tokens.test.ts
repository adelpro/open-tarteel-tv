import { describe, expect, it } from 'vitest';

import {
  getThemeColors,
  TV_FOCUS_DURATION_MS,
  TV_FOCUS_RING_WIDTH,
  TV_FOCUS_SCALE,
  TV_RAIL_WIDTH,
  TV_SAFE_AREA,
} from './tv-tokens';

describe('tv-tokens', () => {
  it('exposes the locked layout and focus constants', () => {
    expect(TV_SAFE_AREA).toEqual({ inline: 48, block: 27 });
    expect(TV_RAIL_WIDTH).toBe(200);
    expect(TV_FOCUS_RING_WIDTH).toBe(3);
    expect(TV_FOCUS_SCALE).toBe(1.05);
    expect(TV_FOCUS_DURATION_MS).toBe(140);
  });

  it('returns dark and light theme colors with contrast-adjusted ring and gold', () => {
    const dark = getThemeColors(true);
    const light = getThemeColors(false);

    expect(dark).toMatchObject({
      bg: '#121212',
      railBg: '#181818',
      cardBg: '#1E1E1E',
      focusBg: '#2E2E2E',
      border: '#333333',
      primary: '#0190DD',
      ring: '#0190DD',
      textPrimary: '#FFFFFF',
      textSecondary: '#AAAAAA',
      gold: '#C9A227',
    });

    expect(light).toMatchObject({
      bg: '#FFFFFF',
      railBg: '#F7F7F7',
      cardBg: '#EFEFEF',
      focusBg: '#E0E0E0',
      border: '#D0D0D0',
      primary: '#0190DD',
      ring: '#0169A8',
      textPrimary: '#111111',
      textSecondary: '#555555',
      gold: '#7D621B',
    });
  });
});
