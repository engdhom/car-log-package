import type { LucideIcon, LucideProps } from 'lucide-react';
import styles from './Icon.module.css';

type IconSize = 'sm' | 'md' | 'lg' | 'xl';

export interface IconProps extends Omit<LucideProps, 'size' | 'strokeWidth' | 'ref'> {
  /** Any Lucide icon, e.g. `import { ChevronLeft } from 'lucide-react'`. */
  icon: LucideIcon;
  /** sm 16 · md 20 · lg 24 · xl 32. Size and stroke come from the design tokens. */
  size?: IconSize;
  /** Flip in RTL. Use for directional icons only (back, forward, chevrons); never for checkmarks or media controls. */
  directional?: boolean;
  /** Accessible name. Without it the icon is decorative and hidden from screen readers. */
  label?: string;
}

export function Icon({ icon: LucideComponent, size = 'lg', directional = false, label, className, ...rest }: IconProps) {
  const classNames = [styles.icon, styles[size], directional && styles.directional, className].filter(Boolean).join(' ');
  return (
    <LucideComponent
      className={classNames}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
      {...rest}
    />
  );
}
