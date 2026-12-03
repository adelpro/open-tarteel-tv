import { type LinkSource, type Reciter, type Riwaya } from '../types';
import { type HomeSortMode, sortHomeReciters } from './home-sort';
import { normalizeArabicLetter } from './search';

export const ARABIC_ALPHABET: readonly string[] = [
  'أ',
  'ب',
  'ت',
  'ث',
  'ج',
  'ح',
  'خ',
  'د',
  'ذ',
  'ر',
  'ز',
  'س',
  'ش',
  'ص',
  'ض',
  'ط',
  'ظ',
  'ع',
  'غ',
  'ف',
  'ق',
  'ك',
  'ل',
  'م',
  'ن',
  'ه',
  'و',
  'ي',
];

export const LATIN_ALPHABET: readonly string[] = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
];

/** Return the fixed 28-letter Arabic or 26-letter Latin alphabet for the script toggle. */
export function getAlphabetForScript(script: 'ar' | 'en'): readonly string[] {
  return script === 'ar' ? ARABIC_ALPHABET : LATIN_ALPHABET;
}

export type BrowseFilterInput = {
  reciters: Reciter[];
  selectedRiwaya: Riwaya | 'all';
  selectedSource: LinkSource | 'all';
  selectedLetter: string;
  script: 'ar' | 'en';
  sortMode: HomeSortMode;
  viewCounts: Record<string, number>;
  favoriteCounts: Record<string, number>;
  lang: 'ar' | 'en';
};

/** Apply Browse riwaya, source, initial-letter (or script), and sort mode without mutating input. */
export function filterBrowseReciters({
  reciters,
  selectedRiwaya,
  selectedSource,
  selectedLetter,
  script,
  sortMode,
  viewCounts,
  favoriteCounts,
  lang,
}: BrowseFilterInput): Reciter[] {
  const targetArabic =
    selectedLetter !== 'all' && script === 'ar'
      ? normalizeArabicLetter(selectedLetter)
      : '';
  const targetLatin =
    selectedLetter !== 'all' && script === 'en'
      ? selectedLetter.toUpperCase()
      : '';

  const filtered = reciters.filter((reciter) => {
    if (selectedRiwaya !== 'all' && reciter.moshaf.riwaya !== selectedRiwaya) {
      return false;
    }
    if (selectedSource !== 'all' && reciter.source !== selectedSource) {
      return false;
    }
    if (selectedLetter !== 'all') {
      const first = reciter.name.trim().charAt(0);
      if (!first) return false;
      if (script === 'ar') {
        return normalizeArabicLetter(first) === targetArabic;
      }
      return first.toUpperCase() === targetLatin;
    }
    return true;
  });

  return sortHomeReciters(filtered, sortMode, viewCounts, favoriteCounts, lang);
}
