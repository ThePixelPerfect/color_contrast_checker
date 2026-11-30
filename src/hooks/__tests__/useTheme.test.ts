import { act, renderHook } from '@testing-library/react';
import { THEME_STORAGE_KEY, useTheme } from '../useTheme';

type Listener = (e: MediaQueryListEvent) => void;

/** A controllable stand-in for `prefers-color-scheme: dark`; jsdom has no matchMedia. */
function mockSystemTheme(initiallyDark: boolean) {
  const listeners = new Set<Listener>();
  const query = {
    matches: initiallyDark,
    addEventListener: (_: string, l: Listener) => listeners.add(l),
    removeEventListener: (_: string, l: Listener) => listeners.delete(l),
  };
  vi.stubGlobal('matchMedia', () => query);
  return {
    setDark(dark: boolean) {
      query.matches = dark;
      act(() => listeners.forEach((l) => l({ matches: dark } as MediaQueryListEvent)));
    },
  };
}

describe('useTheme', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('follows the system setting without saving it', () => {
    mockSystemTheme(true);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('keeps following the system setting while the user has not chosen', () => {
    const system = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    system.setDark(true);
    expect(result.current.theme).toBe('dark');
  });

  it('saves an explicit choice, which then overrides the system setting', () => {
    const system = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggle());
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    system.setDark(false);
    expect(result.current.theme).toBe('dark');
  });

  it('starts from a saved choice', () => {
    mockSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });
});
