import { useCallback, useMemo, useState } from 'react';
import styles from './App.module.css';
import { AppHeader } from './components/AppHeader/AppHeader';
import { ColorControls } from './components/ColorControls/ColorControls';
import { ComplianceTable } from './components/ComplianceTable/ComplianceTable';
import { ContrastSummary } from './components/ContrastSummary/ContrastSummary';
import { Preview } from './components/Preview/Preview';
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle';
import { VisionSelect } from './components/VisionSelect/VisionSelect';
import { useTheme } from './hooks/useTheme';
import type { ColorPair, HexColor } from './lib/color';
import { contrastRatio, formatRatio, getContrastReport } from './lib/contrast';
import { simulateVision, type VisionMode } from './lib/vision';

/**
 * Ink blue on white: 7.06:1. Always store the normalized 6-digit form: the color picker
 * only accepts `#rrggbb`, and the HEX field shows these digits as-is.
 */
const DEFAULT_COLORS: ColorPair = { foreground: '#3d5a80', background: '#ffffff' };

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme();
  const [colors, setColors] = useState<ColorPair>(DEFAULT_COLORS);
  const [vision, setVision] = useState<VisionMode>('normal');

  const report = useMemo(() => getContrastReport(colors.foreground, colors.background), [colors]);

  const simulated = useMemo(() => {
    const pair: ColorPair = {
      foreground: simulateVision(colors.foreground, vision),
      background: simulateVision(colors.background, vision),
    };
    return { colors: pair, label: formatRatio(contrastRatio(pair.foreground, pair.background)) };
  }, [colors, vision]);

  const setColor = useCallback(
    (role: keyof ColorPair, color: HexColor) => setColors((c) => ({ ...c, [role]: color })),
    [],
  );
  const swap = useCallback(() => setColors((c) => ({ foreground: c.background, background: c.foreground })), []);

  return (
    <div className={styles.app}>
      <AppHeader>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </AppHeader>

      <main className={styles.main}>
        <div className={styles.panel}>
          <ColorControls colors={colors} onChange={setColor} onSwap={swap} />
          <ContrastSummary colors={colors} report={report} />
          <ComplianceTable results={report.results} />
        </div>

        <section className={styles.preview} aria-labelledby="preview-title">
          <div className={styles.previewBar}>
            <h2 id="preview-title" className={styles.previewTitle}>
              Preview
            </h2>
            {vision !== 'normal' && (
              <span className={styles.simulated}>
                Simulated ratio {simulated.label}:1
              </span>
            )}
            <div className={styles.previewActions}>
              <VisionSelect value={vision} onChange={setVision} />
            </div>
          </div>
          <Preview colors={simulated.colors} />
        </section>
      </main>
    </div>
  );
}
