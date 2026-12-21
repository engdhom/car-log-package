import { useEffect, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, frameStyles, helpId } from '../Field';
import { classNames } from '../../utils/classNames';
import { formatNumber } from '../../utils/locale';
import { toWesternDigits } from '../../utils/digits';
import styles from './NumberField.module.css';

export interface NumberFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange'> {
  label: string;
  /** Whole number, or null when empty. */
  value: number | null;
  onChange: (value: number | null) => void;
  help?: ReactNode;
  error?: ReactNode;
  /** Unit on the end side: «كم», «ر.س». */
  unit?: ReactNode;
}

const display = (value: number | null) => (value === null ? '' : formatNumber(value));

/** Whole-number field: numeric keyboard, thousand separators (1,200), digits read left to right. */
export function NumberField({ label, value, onChange, help, error, unit, id, disabled, className, ...rest }: NumberFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [text, setText] = useState(display(value));

  // Follow outside changes to the value.
  useEffect(() => {
    setText((current) => (parse(current) === value ? current : display(value)));
  }, [value]);

  function parse(input: string): number | null {
    const digits = toWesternDigits(input).replace(/\D/g, '');
    return digits === '' ? null : Number(digits);
  }

  function handleChange(input: string) {
    const next = parse(input);
    setText(display(next));
    onChange(next);
  }

  return (
    <Field controlId={controlId} label={label} help={help} error={error}>
      <div className={classNames(frameStyles.frame, Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled, className)}>
        <input
          id={controlId}
          className={classNames(frameStyles.input, styles.number)}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          dir="ltr"
          value={text}
          disabled={disabled}
          onChange={(event) => handleChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ?? help ? helpId(controlId) : undefined}
          {...rest}
        />
        {unit && <span className={frameStyles.unit}>{unit}</span>}
      </div>
    </Field>
  );
}
