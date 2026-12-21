import { classNames } from '../../utils/classNames';
import styles from './ProgressBar.module.css';

export type ProgressTone = 'accent' | 'warning' | 'danger';

export interface ProgressBarProps {
  value: number;
  max: number;
  /** Accessible name, e.g. «أكملت 3 من 5». */
  label: string;
  /** sm 6 (reminder cards) · md 8 (profile completion). */
  size?: 'sm' | 'md';
  /** accent (amber) by default; warning or danger when a reminder is close or late. */
  tone?: ProgressTone;
  className?: string;
}

/** Thin progress bar, radius full. The track colour can be set with --progress-track (e.g. white on an amber card). */
export function ProgressBar({ value, max, label, size = 'sm', tone = 'accent', className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(Math.max(value / max, 0), 1) * 100 : 0;
  return (
    <div
      className={classNames(styles.track, styles[size], className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className={classNames(styles.fill, styles[tone])} style={{ inlineSize: `${percent}%` }} />
    </div>
  );
}
