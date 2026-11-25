import { Riwaya } from '../types';

/** Resolve a deep-link riwaya value, accepting both slugs and short names. */
export function resolveRiwayaParam(value: unknown): Riwaya | 'all' {
  if (typeof value !== 'string' || !value) return 'all';

  const lower = value.toLowerCase();
  const values = Object.values(Riwaya) as string[];
  const exact = values.find((item) => item.toLowerCase() === lower);
  if (exact) return exact as Riwaya;

  const prefix = values.find((item) =>
    item.toLowerCase().startsWith(`${lower}-`),
  );
  return (prefix as Riwaya | undefined) ?? 'all';
}
