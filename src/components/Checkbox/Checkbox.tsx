import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** The whole label is part of the tap target. It may hold links (e.g. «الشروط والأحكام»); a link opens, it does not tick. */
  label: ReactNode;
  /** Shown under the checkbox, e.g. «يجب الموافقة على الشروط وسياسة الخصوصية». */
  error?: ReactNode;
}

/** 20 px box, radius xs; checked = primary action colour (navy, amber in dark mode). */
export function Checkbox({ label, error, className, disabled, id, ...rest }: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const checkbox = (
    <label className={classNames(styles.option, disabled && styles.disabled, !error && className)}>
      <input
        id={controlId}
        type="checkbox"
        className={styles.input}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${controlId}-error` : undefined}
        {...rest}
      />
      <span className={classNames(styles.box, Boolean(error) && styles.invalid)} aria-hidden="true">
        <svg viewBox="0 0 20 20" className={styles.check}><path d="M5 10.5l3.2 3.2L15 7" /></svg>
      </span>
      <span className={styles.text}>{label}</span>
    </label>
  );
  if (!error) return checkbox;
  return (
    <div className={classNames(styles.withError, className)}>
      {checkbox}
      <p id={`${controlId}-error`} className={styles.error}>
        <Icon icon={CircleAlert} size="sm" />
        <span>{error}</span>
      </p>
    </div>
  );
}
