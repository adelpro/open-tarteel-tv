import { describe, expect, it } from 'vitest';

import { getTvTypeScale } from './tv-scale';

describe('getTvTypeScale', () => {
  it('returns the 720p TV scale at width 1280', () => {
    expect(getTvTypeScale(1280)).toEqual({
      display: 26,
      title: 22,
      body: 18,
      caption: 15,
      chip: 18,
      minTarget: 48,
    });
  });

  it('raises body text and target size at 1920', () => {
    const scale = getTvTypeScale(1920);
    expect(scale.body).toBeGreaterThanOrEqual(20);
    expect(scale.minTarget).toBeGreaterThanOrEqual(48);
  });

  it('raises body text and target size at 2560', () => {
    const scale = getTvTypeScale(2560);
    expect(scale.body).toBeGreaterThanOrEqual(22);
    expect(scale.minTarget).toBeGreaterThanOrEqual(56);
  });

  it('raises body text and target size at 3840', () => {
    const scale = getTvTypeScale(3840);
    expect(scale.body).toBeGreaterThanOrEqual(24);
    expect(scale.minTarget).toBeGreaterThanOrEqual(64);
  });

  it('never decreases a value as the screen gets wider', () => {
    const widths = [1280, 1600, 1920, 2200, 2560, 2800, 3840];
    const scales = widths.map(getTvTypeScale);
    const keys = [
      'display',
      'title',
      'body',
      'caption',
      'chip',
      'minTarget',
    ] as const;

    for (const key of keys) {
      for (let i = 1; i < scales.length; i += 1) {
        expect(scales[i][key]).toBeGreaterThanOrEqual(scales[i - 1][key]);
      }
    }
  });
});
