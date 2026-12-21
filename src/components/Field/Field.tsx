import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import styles from './Field.module.css';

export interface FieldProps {
  /** Id of the control, used by the label. */
  controlId: string;
  label: string;
  /** Help text below the control. Hidden while an error shows. */
  help?: ReactNode;
  /** Error message that says how to fix the value («أدخل رقم اللوحة كاملًا»). */
  error?: ReactNode;
  /** Renders the label as plain text when the control labels itself (e.g. a button-role trigger). */
  labelAsText?: boolean;
  /** Hides the label on screen but keeps it for screen readers, e.g. two controls under one «رقم الجوال» heading. */
  hideLabel?: boolean;
  children: ReactNode;
}

export const helpId = (controlId: string) => `${controlId}-help`;

/** Label above, control, then help or error below. Shared by every text-like control. */
export function Field({ controlId, label, help, error, labelAsText = false, hideLabel = false, children }: FieldProps) {
  const message = error ?? help;
  const labelClass = hideLabel ? styles.visuallyHidden : styles.label;
  return (
    <div className={styles.field}>
      {labelAsText ? (
        <span id={`${controlId}-label`} className={labelClass}>{label}</span>
      ) : (
        <label htmlFor={controlId} className={labelClass}>{label}</label>
      )}
      {children}
      {message && (
        <p id={helpId(controlId)} className={error ? styles.error : styles.help}>
          {error && <Icon icon={CircleAlert} size="sm" />}
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}

/** Frame state classes for the boxed control (border, focus, error, disabled). */
export const frameStyles = styles;
