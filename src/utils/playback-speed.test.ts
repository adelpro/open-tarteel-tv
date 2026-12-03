import { describe, expect, it } from 'vitest';

import {
  formatPlaybackSpeed,
  getNextPlaybackSpeed,
  PLAYBACK_SPEEDS,
} from './playback-speed';

describe('playback-speed', () => {
  it('cycles through all five speeds and wraps from 2x back to 0.75x', () => {
    expect(getNextPlaybackSpeed(0.75)).toBe(1);
    expect(getNextPlaybackSpeed(1)).toBe(1.25);
    expect(getNextPlaybackSpeed(1.25)).toBe(1.5);
    expect(getNextPlaybackSpeed(1.5)).toBe(2);
    expect(getNextPlaybackSpeed(2)).toBe(0.75);
  });

  it('formats each preset with the multiplication sign', () => {
    expect(PLAYBACK_SPEEDS.map(formatPlaybackSpeed)).toEqual([
      '0.75×',
      '1×',
      '1.25×',
      '1.5×',
      '2×',
    ]);
  });
});
