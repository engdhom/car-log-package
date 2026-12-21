import { classNames } from '../../utils/classNames';
import styles from './Avatar.module.css';

export interface AvatarProps {
  /** Full name; the avatar shows its first letter. */
  name: string;
  /** md 36 (top bar) · lg 64 (profile). */
  size?: 'md' | 'lg';
  className?: string;
}

/** Circle with the first letter of the name, in the primary action colours. Decorative: the name is shown next to it. */
export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const firstLetter = [...name.trim()][0] ?? '';
  return (
    <span className={classNames(styles.avatar, styles[size], className)} aria-hidden="true">
      {firstLetter}
    </span>
  );
}
