import { describe, expect, it } from 'vitest';

import ar from './ar.json';
import en from './en.json';

function flattenKeys(
  obj: Record<string, unknown>,
  prefix = '',
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(
        result,
        flattenKeys(value as Record<string, unknown>, path),
      );
    } else {
      result[path] = typeof value === 'string' ? value : String(value);
    }
  }
  return result;
}

describe('locales parity', () => {
  const enFlat = flattenKeys(en);
  const arFlat = flattenKeys(ar);

  it('has zero missing keys between en and ar', () => {
    const enKeys = Object.keys(enFlat);
    const arKeys = Object.keys(arFlat);

    expect(enKeys.filter((k) => !(k in arFlat))).toEqual([]);
    expect(arKeys.filter((k) => !(k in enFlat))).toEqual([]);
  });

  it('has no empty translation values', () => {
    const emptyEn = Object.entries(enFlat)
      .filter(([, value]) => value.trim().length === 0)
      .map(([key]) => key);
    const emptyAr = Object.entries(arFlat)
      .filter(([, value]) => value.trim().length === 0)
      .map(([key]) => key);

    expect(emptyEn).toEqual([]);
    expect(emptyAr).toEqual([]);
  });
});
