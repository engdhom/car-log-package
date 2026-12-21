import type { HTMLAttributes } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Card.module.css';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** md 16 (default) · lg 24 (page-level cards: profile, edit). */
  padding?: 'md' | 'lg';
}

/** Surface frame: radius lg, border in light mode, shadow sm (none in dark mode). Content is up to the app. */
export function Card({ padding = 'md', className, ...rest }: CardProps) {
  return <div className={classNames(styles.card, styles[padding], className)} {...rest} />;
}
