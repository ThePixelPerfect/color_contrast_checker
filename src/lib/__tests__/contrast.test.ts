import { parseHex, type HexColor } from '../color';
import {
  checkCriteria,
  contrastRatio,
  CRITERIA,
  formatRatio,
  getContrastReport,
  rateContrast,
  relativeLuminance,
} from '../contrast';

describe('relativeLuminance', () => {
  it('matches the WCAG endpoints and primaries', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 10);
    expect(relativeLuminance('#ff0000')).toBeCloseTo(0.2126, 4);
    expect(relativeLuminance('#00ff00')).toBeCloseTo(0.7152, 4);
    expect(relativeLuminance('#0000ff')).toBeCloseTo(0.0722, 4);
  });
});

describe('contrastRatio', () => {
  it('is 21:1 for black on white and 1:1 for identical colors', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 10);
    expect(contrastRatio('#3d5a80', '#3d5a80')).toBe(1);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#3d5a80', '#f1eee6')).toBe(contrastRatio('#f1eee6', '#3d5a80'));
  });

  it.each([
    ['3-digit, no #, lowercase', 'fff', '000'],
    ['3-digit, no #, uppercase', 'FFF', '000'],
    ['3-digit, with #, lowercase', '#fff', '#000'],
    ['3-digit, with #, uppercase', '#FFF', '#000'],
    ['6-digit, no #, lowercase', 'ffffff', '000000'],
    ['6-digit, no #, uppercase', 'FFFFFF', '000000'],
    ['6-digit, with #, lowercase', '#ffffff', '#000000'],
    ['6-digit, with #, uppercase', '#FFFFFF', '#000000'],
  ])('gives 21:1 for white on black written as %s', (_, light, dark) => {
    const ratio = contrastRatio(dark as HexColor, light as HexColor);
    expect(ratio).toBeCloseTo(21, 10);
    expect(ratio).toBe(contrastRatio(parseHex(dark)!, parseHex(light)!));
  });

  it('matches well-known reference values', () => {
    expect(formatRatio(contrastRatio('#767676', '#ffffff'))).toBe('4.54'); // lightest grey passing AA on white
    expect(formatRatio(contrastRatio('#777777', '#ffffff'))).toBe('4.47');
    expect(formatRatio(contrastRatio('#595959', '#ffffff'))).toBe('7.00');
    expect(formatRatio(contrastRatio('#0000ff', '#ffffff'))).toBe('8.59');
    expect(formatRatio(contrastRatio('#ff0000', '#ffffff'))).toBe('3.99');
  });
});

describe('formatRatio', () => {
  it('truncates instead of rounding up past a threshold', () => {
    expect(formatRatio(4.4999)).toBe('4.49');
    expect(formatRatio(2.999)).toBe('2.99');
    expect(formatRatio(21)).toBe('21.00');
    expect(formatRatio(1)).toBe('1.00');
  });
});

describe('getContrastReport', () => {
  const passes = (fg: HexColor, bg: HexColor) =>
    Object.fromEntries(getContrastReport(fg, bg).results.map((r) => [`${r.group} ${r.level}`, r.pass]));

  it('applies all five WCAG 2.2 thresholds', () => {
    expect(passes('#000000', '#ffffff')).toEqual({
      'normal AA': true,
      'normal AAA': true,
      'large AA': true,
      'large AAA': true,
      'ui AA': true,
    });
    // 6.09:1 — AA everywhere, AAA only for large text.
    expect(passes('#3d5a80', '#f1eee6')).toEqual({
      'normal AA': true,
      'normal AAA': false,
      'large AA': true,
      'large AAA': true,
      'ui AA': true,
    });
    // 3.99:1 — large text and UI only.
    expect(passes('#ff0000', '#ffffff')).toEqual({
      'normal AA': false,
      'normal AAA': false,
      'large AA': true,
      'large AAA': false,
      'ui AA': true,
    });
  });

  it('fails 4.47:1 for normal text even though it is close to 4.5', () => {
    const report = getContrastReport('#777777', '#ffffff');
    expect(report.results.find((r) => r.group === 'normal' && r.level === 'AA')?.pass).toBe(false);
  });

  it('rates exactly at the threshold as passing', () => {
    expect(rateContrast(7)).toBe('excellent');
    expect(rateContrast(4.5)).toBe('good');
    expect(rateContrast(3)).toBe('large-only');
    expect(rateContrast(2.99)).toBe('poor');
  });

  it.each(CRITERIA)('passes $group $level exactly at $minimum:1 and fails just below', (criterion) => {
    const resultAt = (ratio: number) =>
      checkCriteria(ratio).find((r) => r.group === criterion.group && r.level === criterion.level);
    expect(resultAt(criterion.minimum)?.pass).toBe(true);
    expect(resultAt(criterion.minimum - 1e-9)?.pass).toBe(false);
  });
});
