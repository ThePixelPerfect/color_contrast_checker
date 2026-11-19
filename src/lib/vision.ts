import { hexToRgb, linearToSrgb, rgbToHex, srgbToLinear, type HexColor } from './color';

export type VisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export const VISION_MODES: readonly { value: VisionMode; label: string }[] = [
  { value: 'normal', label: 'Normal vision' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
  { value: 'achromatopsia', label: 'Achromatopsia' },
];

type Matrix3 = readonly [number, number, number, number, number, number, number, number, number];

/**
 * Dichromacy matrices at full severity from Machado, Oliveira & Fernandes (2009),
 * "A Physiologically-based Model for Simulation of Color Vision Deficiency".
 * They operate on linear RGB; each row sums to 1, so neutral greys are preserved.
 */
const DICHROMACY: Record<'protanopia' | 'deuteranopia' | 'tritanopia', Matrix3> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** How `color` appears under the given type of color vision, as an sRGB color. */
export function simulateVision(color: HexColor, mode: VisionMode): HexColor {
  if (mode === 'normal') return color;

  const { r, g, b } = hexToRgb(color);
  const lin = [srgbToLinear(r / 255), srgbToLinear(g / 255), srgbToLinear(b / 255)];
  let out: number[];

  if (mode === 'achromatopsia') {
    // Complete achromatopsia (rod monochromacy): only luminance is perceived.
    const y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    out = [y, y, y];
  } else {
    const m = DICHROMACY[mode];
    out = [0, 1, 2].map((row) => m[row * 3] * lin[0] + m[row * 3 + 1] * lin[1] + m[row * 3 + 2] * lin[2]);
  }

  const [sr, sg, sb] = out.map((c) => linearToSrgb(clamp01(c)) * 255);
  return rgbToHex({ r: sr, g: sg, b: sb });
}
