import type { ChangeEvent } from 'react';
import { VISION_MODES, type VisionMode } from '../../lib/vision';
import { ChevronDownIcon } from '../Icons';
import styles from './VisionSelect.module.css';

interface VisionSelectProps {
  value: VisionMode;
  onChange: (mode: VisionMode) => void;
}

export function VisionSelect({ value, onChange }: VisionSelectProps) {
  const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const mode = VISION_MODES.find((m) => m.value === e.target.value);
    if (mode) onChange(mode.value);
  };

  return (
    <label className={styles.wrap}>
      <span className={styles.label}>Simulate</span>
      <span className={styles.selectWrap}>
        <select className={styles.select} value={value} onChange={onSelect}>
          {VISION_MODES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={12} className={styles.chevron} />
      </span>
    </label>
  );
}
