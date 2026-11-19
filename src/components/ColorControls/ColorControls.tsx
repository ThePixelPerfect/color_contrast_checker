import type { ColorPair, HexColor } from '../../lib/color';
import { ColorField } from '../ColorField/ColorField';
import { SwapIcon } from '../Icons';
import { Section } from '../Section/Section';
import styles from './ColorControls.module.css';

interface ColorControlsProps {
  colors: ColorPair;
  onChange: (role: keyof ColorPair, color: HexColor) => void;
  onSwap: () => void;
}

export function ColorControls({ colors, onChange, onSwap }: ColorControlsProps) {
  const swap = (
    <button type="button" className={styles.swap} onClick={onSwap} aria-label="Swap text and background colors">
      <SwapIcon size={14} />
      <span aria-hidden="true">Swap</span>
    </button>
  );

  return (
    <Section title="Colors" action={swap}>
      <div className={styles.fields}>
        <ColorField label="Text" value={colors.foreground} onChange={(c) => onChange('foreground', c)} />
        <ColorField label="Background" value={colors.background} onChange={(c) => onChange('background', c)} />
      </div>
    </Section>
  );
}
