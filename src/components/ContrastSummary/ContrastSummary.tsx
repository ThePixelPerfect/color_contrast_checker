import type { ColorPair } from '../../lib/color';
import type { ContrastReport, Rating } from '../../lib/contrast';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Section } from '../Section/Section';
import styles from './ContrastSummary.module.css';

const RATINGS: Record<Rating, { title: string; detail: string }> = {
  excellent: { title: 'Excellent', detail: 'Passes AA and AAA at every size.' },
  good: { title: 'Good', detail: 'Passes AA. Normal text falls short of AAA.' },
  'large-only': { title: 'Large text only', detail: 'Too low for body copy. Passes AA for large text and UI.' },
  poor: { title: 'Poor', detail: 'Fails every WCAG contrast requirement.' },
};

/** Wait for the picker to settle before announcing, so screen readers aren't flooded while dragging. */
const ANNOUNCE_DELAY = 600;

interface ContrastSummaryProps {
  colors: ColorPair;
  report: ContrastReport;
}

export function ContrastSummary({ colors, report }: ContrastSummaryProps) {
  const rating = RATINGS[report.rating];
  const announcement = useDebouncedValue(`Contrast ratio ${report.label} to 1. ${rating.title}. ${rating.detail}`, ANNOUNCE_DELAY);

  return (
    <Section title="Contrast ratio">
      <div className={styles.summary}>
        <div
          className={styles.sample}
          style={{ color: colors.foreground, backgroundColor: colors.background }}
          aria-hidden="true"
        >
          Aa
        </div>
        <div className={styles.result}>
          <p className={styles.ratio}>
            <span className={styles.value}>{report.label}</span>
            <span className={styles.suffix}>:1</span>
          </p>
          <p className={styles.rating}>
            <strong>{rating.title}.</strong> {rating.detail}
          </p>
        </div>
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </Section>
  );
}
