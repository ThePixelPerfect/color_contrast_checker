import { hexToRgb, srgbToLinear, type HexColor } from './color';

/**
 * WCAG 2.2 relative luminance (https://www.w3.org/TR/WCAG22/#dfn-relative-luminance):
 * L = 0.2126 R + 0.7152 G + 0.0722 B, using linearized sRGB channels.
 */
export function relativeLuminance(color: HexColor): number {
  const { r, g, b } = hexToRgb(color);
  return 0.2126 * srgbToLinear(r / 255) + 0.7152 * srgbToLinear(g / 255) + 0.0722 * srgbToLinear(b / 255);
}

/** WCAG contrast ratio (L1 + 0.05) / (L2 + 0.05), where L1 is the lighter color. Range 1–21. */
export function contrastRatio(a: HexColor, b: HexColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Format a ratio for display, e.g. `4.82`. WCAG thresholds are exact, so the value is
 * truncated rather than rounded: 4.499 shows as 4.49 (fail), never as a passing 4.50.
 */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);
}

export type CriterionGroup = 'normal' | 'large' | 'ui';
export type ConformanceLevel = 'AA' | 'AAA';

export interface Criterion {
  group: CriterionGroup;
  level: ConformanceLevel;
  /** Minimum contrast ratio required. */
  minimum: number;
}

export interface CriterionResult extends Criterion {
  pass: boolean;
}

/** WCAG 2.2 success criteria 1.4.3 Contrast (Minimum), 1.4.6 Contrast (Enhanced), 1.4.11 Non-text Contrast. */
export const CRITERIA: readonly Criterion[] = [
  { group: 'normal', level: 'AA', minimum: 4.5 }, // 1.4.3
  { group: 'normal', level: 'AAA', minimum: 7 }, // 1.4.6
  { group: 'large', level: 'AA', minimum: 3 }, // 1.4.3
  { group: 'large', level: 'AAA', minimum: 4.5 }, // 1.4.6
  { group: 'ui', level: 'AA', minimum: 3 }, // 1.4.11
];

export type Rating = 'excellent' | 'good' | 'large-only' | 'poor';

export interface ContrastReport {
  ratio: number;
  /** Display value without the `:1` suffix, e.g. `4.82`. */
  label: string;
  rating: Rating;
  results: CriterionResult[];
}

export function rateContrast(ratio: number): Rating {
  if (ratio >= 7) return 'excellent';
  if (ratio >= 4.5) return 'good';
  if (ratio >= 3) return 'large-only';
  return 'poor';
}

/** Pass/fail for every criterion. A ratio exactly at the minimum passes. */
export function checkCriteria(ratio: number): CriterionResult[] {
  return CRITERIA.map((c) => ({ ...c, pass: ratio >= c.minimum }));
}

export function getContrastReport(foreground: HexColor, background: HexColor): ContrastReport {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    label: formatRatio(ratio),
    rating: rateContrast(ratio),
    results: checkCriteria(ratio),
  };
}
