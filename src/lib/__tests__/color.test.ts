import { hexToRgb, linearToSrgb, parseHex, rgbToHex, sanitizeHexInput, srgbToLinear, toHexDigits } from '../color';

describe('parseHex', () => {
  it('accepts 6-digit values with or without #', () => {
    expect(parseHex('#3D5A80')).toBe('#3d5a80');
    expect(parseHex('3d5a80')).toBe('#3d5a80');
  });

  it('expands 3-digit shorthand', () => {
    expect(parseHex('#fff')).toBe('#ffffff');
    expect(parseHex('a1C')).toBe('#aa11cc');
  });

  it('ignores surrounding whitespace', () => {
    expect(parseHex('  #000  ')).toBe('#000000');
  });

  it('rejects incomplete, overlong and non-hex input', () => {
    for (const bad of ['', '#', 'ff', 'ffff', 'fffff', '#1234567', 'ggg', '#12 345', 'red', '##fff']) {
      expect(parseHex(bad)).toBeNull();
    }
  });
});

describe('sanitizeHexInput', () => {
  it('drops # and whitespace and caps the length', () => {
    expect(sanitizeHexInput('#3D5A80')).toBe('3D5A80');
    expect(sanitizeHexInput(' 3d 5a 80 ')).toBe('3d5a80');
    expect(sanitizeHexInput('1234567')).toBe('123456');
  });
});

describe('conversions', () => {
  it('round-trips between HEX and RGB', () => {
    expect(hexToRgb('#3d5a80')).toEqual({ r: 61, g: 90, b: 128 });
    expect(rgbToHex({ r: 61, g: 90, b: 128 })).toBe('#3d5a80');
  });

  it('clamps and rounds channels', () => {
    expect(rgbToHex({ r: 300, g: -4, b: 127.6 })).toBe('#ff0080');
  });

  it('formats display digits in uppercase', () => {
    expect(toHexDigits('#3d5a80')).toBe('3D5A80');
  });

  it('inverts the sRGB transfer function', () => {
    // The standard constants leave a ~3e-8 seam at the knee — far below one 8-bit step.
    for (const v of [0, 0.02, 0.04045, 0.2, 0.5, 1]) {
      expect(linearToSrgb(srgbToLinear(v))).toBeCloseTo(v, 6);
    }
  });
});
