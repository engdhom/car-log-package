import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../Icon';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  /** Symbol in the 72 badge, e.g. Car. */
  icon: LucideIcon;
  /** «لم تضف أي مركبة بعد». */
  title: string;
  /** One line under the title. */
  description?: ReactNode;
  /** One action, usually a primary `lg` Button («أضف مركبتك الأولى») or a link. */
  action?: ReactNode;
}

/** Centred empty state for inside a card: icon badge, h3 title, one line, one action. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <span className={styles.badge} aria-hidden="true">
        <Icon icon={icon} className={styles.icon} />
      </span>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
