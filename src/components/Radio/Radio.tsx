import type { InputHTMLAttributes, ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Radio.module.css';

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** The whole label is part of the tap target. Radios that belong together share a `name`. */
  label: ReactNode;
}

/** 20 px radio; checked = primary action colour (navy, amber in dark mode). */
export function Radio({ label, className, disabled, ...rest }: RadioProps) {
  return (
    <label className={classNames(styles.option, disabled && styles.disabled, className)}>
      <input type="radio" className={styles.input} disabled={disabled} {...rest} />
      <span className={styles.circle} aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
