import { describe, expect, it } from 'vitest';

import { LinkSource } from '../types';
import { getSourceLabelKey } from './source-label';

describe('getSourceLabelKey', () => {
  it('maps every source to a translation key, not a raw identifier', () => {
    expect(getSourceLabelKey(LinkSource.MP3QURAN)).toBe('source_mp3quran');
    expect(getSourceLabelKey(LinkSource.ITQAN)).toBe('source_itqan');
    expect(getSourceLabelKey(LinkSource.QURANAI)).toBe('source_qurani');
    expect(getSourceLabelKey(LinkSource.QURAN_FOUNDATION)).toBe(
      'source_quran-foundation',
    );
    expect(getSourceLabelKey(LinkSource.MP3QURAN_V4)).toBe(
      'source_mp3quran-v4',
    );
  });
});
