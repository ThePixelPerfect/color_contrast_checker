import type { ConformanceLevel, CriterionGroup, CriterionResult } from '../../lib/contrast';
import { CheckIcon, CrossIcon } from '../Icons';
import { Section } from '../Section/Section';
import styles from './ComplianceTable.module.css';

const GROUPS: readonly { group: CriterionGroup; label: string; hint: string }[] = [
  { group: 'normal', label: 'Normal text', hint: 'Body copy, labels' },
  { group: 'large', label: 'Large text', hint: '24px+, or 18.7px+ bold' },
  { group: 'ui', label: 'UI components', hint: 'Icons, borders, focus' },
];

const LEVELS: readonly ConformanceLevel[] = ['AA', 'AAA'];

interface ComplianceTableProps {
  results: readonly CriterionResult[];
}

export function ComplianceTable({ results }: ComplianceTableProps) {
  const find = (group: CriterionGroup, level: ConformanceLevel) =>
    results.find((r) => r.group === group && r.level === level);

  return (
    <Section title="WCAG 2.2">
      <table className={styles.table}>
        <caption className="sr-only">WCAG 2.2 contrast requirements for the selected colors</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Content</span>
            </th>
            {LEVELS.map((level) => (
              <th key={level} scope="col" className={styles.level}>
                {level}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {GROUPS.map(({ group, label, hint }) => (
            <tr key={group}>
              <th scope="row" className={styles.rowHeader}>
                <span className={styles.label}>{label}</span>
                <span className={styles.hint} aria-hidden="true">
                  {hint}
                </span>
              </th>
              {LEVELS.map((level) => {
                const result = find(group, level);
                return <td key={level}>{result ? <ResultBadge result={result} /> : <NotApplicable />}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function ResultBadge({ result }: { result: CriterionResult }) {
  const { pass, minimum } = result;
  return (
    <span className={styles.cell}>
      <span className={`${styles.badge} ${pass ? styles.pass : styles.fail}`}>
        {pass ? <CheckIcon size={12} /> : <CrossIcon size={12} />}
        {pass ? 'Pass' : 'Fail'}
      </span>
      <span className={styles.minimum}>
        <span className="sr-only">, needs </span>
        {minimum}:1
      </span>
    </span>
  );
}

function NotApplicable() {
  return (
    <span className={styles.na}>
      <span aria-hidden="true">—</span>
      <span className="sr-only">Not applicable</span>
    </span>
  );
}
