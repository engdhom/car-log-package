import type { InputHTMLAttributes, ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Switch.module.css';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role'> {
  /** For instant settings only (notifications on/off). The label is part of the tap target. */
  label: ReactNode;
}

/** 44 × 26 switch; track = primary action colour when on (navy, amber in dark mode), white thumb. */
export function Switch({ label, className, disabled, ...rest }: SwitchProps) {
  return (
    <label className={classNames(styles.option, disabled && styles.disabled, className)}>
      <span className={styles.text}>{label}</span>
      <input type="checkbox" role="switch" className={styles.input} disabled={disabled} {...rest} />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </label>
  );
}
