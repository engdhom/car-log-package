import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import styles from './Banner.module.css';

export type BannerStatus = 'success' | 'warning' | 'danger' | 'info';

const iconByStatus: Record<BannerStatus, LucideIcon> = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
};

export interface BannerProps {
  status: BannerStatus;
  /** Optional bold first line. */
  title?: ReactNode;
  /** The message. May hold a link («هذا البريد مسجّل مسبقًا. سجّل الدخول»). */
  children: ReactNode;
  className?: string;
}

/** Inline, persistent message: status background, icon and text. Danger banners are announced at once. */
export function Banner({ status, title, children, className }: BannerProps) {
  return (
    <div className={classNames(styles.banner, styles[status], className)} role={status === 'danger' ? 'alert' : 'status'}>
      <Icon icon={iconByStatus[status]} size="md" className={styles.icon} />
      <div className={styles.content}>
        {title && <strong className={styles.title}>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}
