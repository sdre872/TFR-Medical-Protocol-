export const LB_PER_KG = 2.20462;

export type WeightUnit = 'kg' | 'lb';

export function lbToKg(lb: number): number {
  return lb / LB_PER_KG;
}

export function kgToLb(kg: number): number {
  return kg * LB_PER_KG;
}

export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : lbToKg(value);
}

/** Round half away from zero to `dp` decimal places, avoiding float drift (1.005 → 1.01). */
export function roundTo(value: number, dp: number): number {
  const f = 10 ** dp;
  return Math.sign(value) * Math.round(Math.abs(value) * f + Number.EPSILON * f) / f;
}

/** Display a number with up to `maxDp` decimals and no trailing zeros. */
export function fmt(value: number, maxDp = 2): string {
  const r = roundTo(value, maxDp);
  return r.toLocaleString('en-US', { maximumFractionDigits: maxDp, minimumFractionDigits: 0 });
}

/** Parse a user-typed number; returns null for empty / invalid / non-finite input. */
export function parseNumber(text: string): number | null {
  const cleaned = text.replace(/,/g, '.').trim();
  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
