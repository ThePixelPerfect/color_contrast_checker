import type { CSSProperties, ReactNode } from 'react';
import type { ColorPair } from '../../lib/color';
import styles from './Preview.module.css';

interface Specimen {
  name: string;
  spec: string;
  sample: ReactNode;
}

const SPECIMENS: readonly Specimen[] = [
  {
    name: 'Heading',
    spec: '40px Bold',
    sample: <p className={styles.heading}>Readable by design</p>,
  },
  {
    name: 'Large text',
    spec: '24px Regular',
    sample: <p className={styles.large}>Large text needs a contrast ratio of at least 3:1.</p>,
  },
  {
    name: 'Large bold',
    spec: '19px Bold',
    sample: <p className={styles.largeBold}>Bold text counts as large from 18.7px.</p>,
  },
  {
    name: 'Body',
    spec: '16px Regular',
    sample: (
      <p className={styles.body}>
        Body copy needs 4.5:1 to meet AA. People read it for long stretches, often on bright screens or in
        sunlight, so this is where comfortable contrast matters most.
      </p>
    ),
  },
  {
    name: 'Small',
    spec: '13px Regular',
    sample: <p className={styles.small}>Captions, hints and timestamps are where low contrast hurts first.</p>,
  },
  {
    name: 'Components',
    spec: '14px Medium',
    sample: (
      <>
        <span className="sr-only">Sample button, outline button, text field, checkbox and link.</span>
        <div className={styles.components} aria-hidden="true">
          <span className={styles.primary}>Continue</span>
          <span className={styles.secondary}>Cancel</span>
          <span className={styles.input}>name@example.com</span>
          <span className={styles.checkbox}>
            <span className={styles.box}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M3.2 8.4l3 3 6.6-6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            Remember me
          </span>
          <span className={styles.link}>Learn more</span>
        </div>
      </>
    ),
  },
];

interface PreviewProps {
  /** The colors to render — already passed through any vision simulation. */
  colors: ColorPair;
}

export function Preview({ colors }: PreviewProps) {
  const style = { '--fg': colors.foreground, '--bg': colors.background } as CSSProperties;
  return (
    <div className={styles.canvas} style={style}>
      <dl className={styles.specimens}>
        {SPECIMENS.map(({ name, spec, sample }) => (
          <div key={name} className={styles.row}>
            <dt className={styles.meta}>
              <span>{name}</span>
              <span className={styles.spec}>{spec}</span>
            </dt>
            <dd className={styles.sample}>{sample}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
