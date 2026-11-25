import { describe, expect, it } from 'vitest';

import { filterLettersByScript } from './letter-script';

describe('filterLettersByScript', () => {
  it('returns only Arabic-range letters for the Arabic script', () => {
    expect(filterLettersByScript(['ا', 'ب', 'A', 'Z', 'ة'], 'ar')).toEqual([
      'ا',
      'ب',
      'ة',
    ]);
  });

  it('returns only ASCII capitals for the Latin script', () => {
    expect(filterLettersByScript(['ا', 'ب', 'A', 'Z', 'M'], 'en')).toEqual([
      'A',
      'Z',
      'M',
    ]);
  });

  it('returns no letters for an empty input', () => {
    expect(filterLettersByScript([], 'ar')).toEqual([]);
    expect(filterLettersByScript([], 'en')).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const input = ['ا', 'A'];
    const snapshot = [...input];
    filterLettersByScript(input, 'ar');
    expect(input).toEqual(snapshot);
  });
});
