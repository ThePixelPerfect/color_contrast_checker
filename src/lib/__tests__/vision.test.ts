import { contrastRatio, relativeLuminance } from '../contrast';
import { simulateVision, VISION_MODES } from '../vision';

describe('simulateVision', () => {
  it('returns the color unchanged for normal vision', () => {
    expect(simulateVision('#3d5a80', 'normal')).toBe('#3d5a80');
  });

  it('preserves black, white and neutral greys in every mode', () => {
    for (const { value } of VISION_MODES) {
      expect(simulateVision('#000000', value)).toBe('#000000');
      expect(simulateVision('#ffffff', value)).toBe('#ffffff');
      expect(simulateVision('#777777', value)).toBe('#777777');
    }
  });

  it('makes red and green indistinguishable in hue for red–green dichromats', () => {
    for (const mode of ['protanopia', 'deuteranopia'] as const) {
      const red = simulateVision('#ff0000', mode);
      const green = simulateVision('#00ff00', mode);
      // Both collapse onto the yellow–blue axis: red and green channels end up close together.
      for (const c of [red, green]) {
        const r = Number.parseInt(c.slice(1, 3), 16);
        const g = Number.parseInt(c.slice(3, 5), 16);
        expect(Math.abs(r - g)).toBeLessThan(70);
      }
    }
  });

  it('turns colors into greys of the same luminance for achromatopsia', () => {
    const grey = simulateVision('#3d5a80', 'achromatopsia');
    expect(grey.slice(1, 3)).toBe(grey.slice(3, 5));
    expect(grey.slice(3, 5)).toBe(grey.slice(5, 7));
    expect(relativeLuminance(grey)).toBeCloseTo(relativeLuminance('#3d5a80'), 2);
    // So the WCAG ratio is (almost exactly) unchanged — luminance contrast is all that is left.
    const ratio = contrastRatio(grey, simulateVision('#f1eee6', 'achromatopsia'));
    expect(ratio).toBeCloseTo(contrastRatio('#3d5a80', '#f1eee6'), 1);
  });

  it('returns valid normalized HEX for out-of-gamut results', () => {
    for (const { value } of VISION_MODES) {
      expect(simulateVision('#ff00ff', value)).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
