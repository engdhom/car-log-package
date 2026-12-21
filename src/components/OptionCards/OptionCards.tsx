import { useId, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import styles from './OptionCards.module.css';

export interface OptionCard {
  value: string;
  label: string;
}

export interface OptionCardsProps {
  label: string;
  options: OptionCard[];
  /** Chosen value, or null for none. */
  value: string | null;
  onChange: (value: string) => void;
  /** Optional choice: shows a link («مسح الاختيار») while a value is chosen. */
  clear?: { label: string; onClear: () => void };
  error?: ReactNode;
  disabled?: boolean;
}

/** A single choice shown as side-by-side tiles with radios (e.g. الجنس: ذكر · أنثى). «مسح الاختيار» sits under the tiles. */
export function OptionCards({ label, options, value, onChange, clear, error, disabled = false }: OptionCardsProps) {
  const groupId = useId();
  return (
    <fieldset className={styles.fieldset} disabled={disabled} aria-describedby={error ? `${groupId}-error` : undefined}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.tiles}>
        {options.map((option) => (
          <label key={option.value} className={classNames(styles.tile, value === option.value && styles.selected, Boolean(error) && styles.invalid)}>
            <input
              type="radio"
              className={styles.input}
              name={groupId}
              value={option.value}
              checked={value === option.value}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${groupId}-error` : undefined}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.radio} aria-hidden="true" />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {clear && value !== null && !disabled && (
        <button type="button" className={styles.clear} onClick={clear.onClear}>{clear.label}</button>
      )}
      {error && (
        <p id={`${groupId}-error`} className={styles.error}>
          <Icon icon={CircleAlert} size="sm" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
