import { describe, expect, it } from 'vitest';

import { LinkSource, type Reciter, Riwaya } from '../types';
import {
  ARABIC_ALPHABET,
  filterBrowseReciters,
  getAlphabetForScript,
  LATIN_ALPHABET,
} from './browse-filters';

function makeReciter(
  id: string,
  name: string,
  riwaya: Riwaya = Riwaya.HAFS_A_ASIM,
  source: LinkSource = LinkSource.MP3QURAN,
): Reciter {
  return {
    id,
    name,
    source,
    moshaf: {
      id: 1,
      name: 'Murattal',
      riwaya,
      server: 'https://example.test',
      surah_total: 114,
      playlist: [],
    },
  };
}

describe('browse-filters', () => {
  it('exposes 28 Arabic letters and 26 Latin letters independently', () => {
    expect(ARABIC_ALPHABET).toHaveLength(28);
    expect(LATIN_ALPHABET).toHaveLength(26);
    expect(getAlphabetForScript('ar')[0]).toBe('أ');
    expect(getAlphabetForScript('en')[0]).toBe('A');
  });

  it('filters by riwaya, source, and authoritative script letter', () => {
    const reciters = [
      makeReciter('1', 'أحمد العجمي', Riwaya.HAFS_A_ASIM, LinkSource.MP3QURAN),
      makeReciter(
        '2',
        'إبراهيم الدوسري',
        Riwaya.WARSH_AN_NAFI,
        LinkSource.ITQAN,
      ),
      makeReciter('3', 'Ahmed Ali', Riwaya.HAFS_A_ASIM, LinkSource.QURANAI),
    ];

    const byArabicAlif = filterBrowseReciters({
      reciters,
      selectedRiwaya: 'all',
      selectedSource: 'all',
      selectedLetter: 'أ',
      script: 'ar',
      sortMode: 'az',
      viewCounts: {},
      favoriteCounts: {},
      lang: 'en',
    });
    expect(byArabicAlif.map((r) => r.id)).toEqual(['1', '2']);

    const byWarshAndItqan = filterBrowseReciters({
      reciters,
      selectedRiwaya: Riwaya.WARSH_AN_NAFI,
      selectedSource: LinkSource.ITQAN,
      selectedLetter: 'all',
      script: 'en',
      sortMode: 'az',
      viewCounts: {},
      favoriteCounts: {},
      lang: 'en',
    });
    expect(byWarshAndItqan.map((r) => r.id)).toEqual(['2']);
  });

  it('applies sortMode without mutating the input list', () => {
    const reciters = [
      makeReciter('1', 'Zayd'),
      makeReciter('2', 'Amr'),
      makeReciter('3', 'Bakr'),
    ];

    const byViews = filterBrowseReciters({
      reciters,
      selectedRiwaya: 'all',
      selectedSource: 'all',
      selectedLetter: 'all',
      script: 'en',
      sortMode: 'most_listened',
      viewCounts: { '1': 15, '2': 50, '3': 5 },
      favoriteCounts: {},
      lang: 'en',
    });
    expect(byViews.map((r) => r.id)).toEqual(['2', '1', '3']);
  });
});
