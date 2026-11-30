import { useId, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { MAX_HEX_DIGITS, parseHex, sanitizeHexInput, toHexDigits, type HexColor } from '../../lib/color';
import styles from './ColorField.module.css';

interface ColorFieldProps {
  label: string;
  value: HexColor;
  onChange: (color: HexColor) => void;
}

const HEX_CHARS = /^[0-9a-f]*$/i;

/**
 * A native color picker and a HEX text field kept in sync. The text field holds its own draft,
 * so incomplete input never disturbs the rest of the UI: only complete, valid values are committed,
 * and the last valid color stays in use until then.
 */
export function ColorField({ label, value, onChange }: ColorFieldProps) {
  const id = useId();
  const hexId = `${id}-hex`;
  const messageId = `${id}-message`;

  const [draft, setDraft] = useState(() => toHexDigits(value));
  const [syncedValue, setSyncedValue] = useState(value);

  // The value changed from outside (picker or swap): show it, unless the draft already means it.
  if (value !== syncedValue) {
    setSyncedValue(value);
    if (parseHex(draft) !== value) setDraft(toHexDigits(value));
  }

  // Incomplete input is fine while typing; characters that can never be HEX are flagged.
  const hasInvalidChars = !HEX_CHARS.test(draft);
  // `3d5` may be the start of `3d5a80`, so shorthand waits for Enter or blur instead of
  // flashing an unrelated color mid-typing. Six digits apply immediately.
  const parsedDraft = parseHex(draft);
  const pendingShorthand = draft.length === 3 && parsedDraft !== null && parsedDraft !== value;
  const message = hasInvalidChars ? 'Use 0–9, A–F' : pendingShorthand ? 'Enter to apply' : null;

  const onDraftChange = (e: ChangeEvent<HTMLInputElement>) => {
    let next = sanitizeHexInput(e.target.value);
    if (next.length > MAX_HEX_DIGITS) {
      // A full field ignores extra input, like `maxLength`, instead of pushing the last digit out:
      // typing F after the 3 of 3D5A80 must not apply 3FD5A8. A long paste into a shorter draft
      // keeps its first six digits, so `#3d5a80ff` still gives 3D5A80.
      if (draft.length >= MAX_HEX_DIGITS) return;
      next = next.slice(0, MAX_HEX_DIGITS);
    }
    setDraft(next);
    const parsed = next.length === MAX_HEX_DIGITS ? parseHex(next) : null;
    if (parsed && parsed !== value) onChange(parsed);
  };

  /** Apply a valid draft and normalize it (`fff` → `FFFFFF`), or fall back to the last valid color. */
  const commit = () => {
    if (parsedDraft && parsedDraft !== value) onChange(parsedDraft);
    setDraft(toHexDigits(parsedDraft ?? value));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit();
    else if (e.key === 'Escape') setDraft(toHexDigits(value));
  };

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const parsed = parseHex(e.target.value);
    if (parsed) onChange(parsed);
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={hexId}>
        {label}
      </label>
      <div className={styles.control} data-invalid={hasInvalidChars || undefined}>
        <span className={styles.swatch} style={{ backgroundColor: value }}>
          <input
            type="color"
            className={styles.picker}
            value={value}
            onChange={onPick}
            aria-label={`${label} color picker`}
          />
        </span>
        <span className={styles.hash} aria-hidden="true">
          #
        </span>
        <input
          id={hexId}
          className={styles.hex}
          type="text"
          value={draft}
          onChange={onDraftChange}
          onBlur={commit}
          onKeyDown={onKeyDown}
          aria-invalid={hasInvalidChars}
          aria-describedby={message ? messageId : undefined}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          enterKeyHint="done"
          spellCheck={false}
        />
        {message && (
          <span id={messageId} className={hasInvalidChars ? styles.error : styles.hint}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
