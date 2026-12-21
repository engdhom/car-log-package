import type { InputHTMLAttributes, ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** The whole label is part of the tap target. */
  label: ReactNode;
}

/** 20 px box, radius xs; checked = primary action colour (navy, amber in dark mode). */
export function Checkbox({ label, className, disabled, ...rest }: CheckboxProps) {
  return (
    <label className={classNames(styles.option, disabled && styles.disabled, className)}>
      <input type="checkbox" className={styles.input} disabled={disabled} {...rest} />
      <span className={styles.box} aria-hidden="true">
        <svg viewBox="0 0 20 20" className={styles.check}><path d="M5 10.5l3.2 3.2L15 7" /></svg>
      </span>
      <span>{label}</span>
    </label>
  );
}
