/** A normalized color: `#` followed by six lowercase hex digits, e.g. `#3d5a80`. */
export type HexColor = `#${string}`;

/** The two colors being compared. */
export interface ColorPair {
  foreground: HexColor;
  background: HexColor;
}

/** sRGB channels as integers in 0–255. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Parse user input as a HEX color. Accepts 3- or 6-digit notation, with or without `#`,
 * surrounded by whitespace. Returns the normalized color, or `null` if the input is not
 * (yet) a complete, valid HEX value.
 */
export function parseHex(input: string): HexColor | null {
  const match = HEX_PATTERN.exec(input.trim());
  if (!match) return null;
  let digits = match[1].toLowerCase();
  if (digits.length === 3) {
    digits = digits
      .split('')
      .map((d) => d + d)
      .join('');
  }
  return `#${digits}`;
}

/** The most digits a HEX field holds: `rrggbb`. */
export const MAX_HEX_DIGITS = 6;

/**
 * Strip the `#` and whitespace that typed or pasted values may carry. Length is left alone,
 * so the caller can tell a full field receiving extra input from a long value pasted in.
 */
export function sanitizeHexInput(input: string): string {
  return input.replace(/[\s#]/g, '');
}

/** Digits shown in the HEX field: uppercase, without `#`. */
export function toHexDigits(color: HexColor): string {
  return color.slice(1).toUpperCase();
}

/**
 * Convert a HEX color to RGB channels. Shorthand and un-normalized input (`#fff`, `FFF`)
 * is expanded first, so `#fff` is white rather than being read as `#000fff`.
 */
export function hexToRgb(color: string): Rgb {
  const normalized = parseHex(color);
  if (!normalized) throw new RangeError(`Invalid HEX color: "${color}"`);
  const n = Number.parseInt(normalized.slice(1), 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

const clampChannel = (v: number) => Math.min(255, Math.max(0, Math.round(v)));

export function rgbToHex({ r, g, b }: Rgb): HexColor {
  const hex = [r, g, b].map((c) => clampChannel(c).toString(16).padStart(2, '0')).join('');
  return `#${hex}`;
}

/** sRGB transfer function: gamma-encoded channel (0–1) to linear light (0–1). */
export function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** Inverse sRGB transfer function: linear light (0–1) to gamma-encoded channel (0–1). */
export function linearToSrgb(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}
