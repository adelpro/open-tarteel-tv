import { LinkSource } from '../types';

/** Translation key for a source, never the raw provider identifier. */
export function getSourceLabelKey(source: LinkSource): string {
  switch (source) {
    case LinkSource.MP3QURAN:
      return 'source_mp3quran';
    case LinkSource.ITQAN:
      return 'source_itqan';
    case LinkSource.QURANAI:
      return 'source_qurani';
    case LinkSource.QURAN_FOUNDATION:
      return 'source_quran-foundation';
    case LinkSource.MP3QURAN_V4:
      return 'source_mp3quran-v4';
    default:
      return 'source_mp3quran';
  }
}
