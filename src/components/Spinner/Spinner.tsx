import { classNames } from '../../utils/classNames';
import styles from './Spinner.module.css';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps {
  /** sm 16 · md 20 · lg 24 · xl 32. */
  size?: SpinnerSize;
  /** Accessible name. Without it the spinner is decorative (e.g. inside a button whose label says what is happening). */
  label?: string;
  className?: string;
}

/**
 * CarLog spinner: a dashed ring (the road's lane marks) at 30% of the current colour,
 * a 90° arc of the current colour and an amber pin dot at its head. Lists and cards use skeletons instead.
 */
export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  return (
    <svg
      className={classNames(styles.spinner, styles[size], className)}
      viewBox="0 0 24 24"
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <circle className={styles.ring} cx="12" cy="12" r="9" />
      <path className={styles.arc} d="M12 3 A9 9 0 0 1 21 12" />
      <circle className={styles.pin} cx="21" cy="12" r="2.8" />
    </svg>
  );
}
