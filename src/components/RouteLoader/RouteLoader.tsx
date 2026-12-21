import { classNames } from '../../utils/classNames';
import styles from './RouteLoader.module.css';

export interface RouteLoaderProps {
  /** Always shown under the symbol, e.g. «جارٍ تحميل السجل…». */
  label: string;
  /** section 36 (a card or section) · page 60 (a whole page or a long upload). */
  size?: 'section' | 'page';
  className?: string;
}

const ROAD = 'M26 84 C26 58 74 62 74 38';

/** Loader made from the logo symbol: lane dashes flow toward the pin and the pin bobs. Lists and cards use skeletons. */
export function RouteLoader({ label, size = 'section', className }: RouteLoaderProps) {
  return (
    <div className={classNames(styles.loader, styles[size], className)} role="status">
      <svg className={styles.symbol} viewBox="14 6 74 90" aria-hidden="true" focusable="false">
        <path className={styles.road} d={ROAD} />
        <path className={styles.lane} d={ROAD} />
        <g className={styles.pin}>
          <circle cx="74" cy="25" r="10" className={styles.pinHead} />
          <circle cx="74" cy="25" r="3.6" className={styles.pinDot} />
        </g>
      </svg>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
