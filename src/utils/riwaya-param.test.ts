import { describe, expect, it } from 'vitest';

import { Riwaya } from '../types';
import { resolveRiwayaParam } from './riwaya-param';

describe('resolveRiwayaParam', () => {
  it('resolves the short hafs alias used by deep links', () => {
    expect(resolveRiwayaParam('hafs')).toBe(Riwaya.HAFS_A_ASIM);
  });

  it('resolves a full enum value', () => {
    expect(resolveRiwayaParam(Riwaya.WARSH_AN_NAFI)).toBe(Riwaya.WARSH_AN_NAFI);
  });

  it('returns all for an unknown value', () => {
    expect(resolveRiwayaParam('bogus')).toBe('all');
  });

  it('returns all for a missing value', () => {
    expect(resolveRiwayaParam(undefined)).toBe('all');
  });
});
