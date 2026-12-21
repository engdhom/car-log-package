import { toArabicIndicDigit } from '../../utils/digits';
import { describePlate, latinPlateLetter, shownPlateLetter, type PlateValue } from '../../utils/plate';
import { classNames } from '../../utils/classNames';
import styles from './PlateTag.module.css';

export interface PlateTagProps {
  /** Stored plate (D-48): `letters` Arabic («بحد»), `digits` Western («4821»). */
  value: PlateValue;
  /** `sm` for cards, lists and tables; `lg` for a page header such as vehicle details. */
  size?: 'sm' | 'lg';
  className?: string;
}

/** Read-only mini plate: letters Arabic over Latin, digits Western over Arabic-Indic, each twin under its character. */
export function PlateTag({ value, size = 'sm', className }: PlateTagProps) {
  const latin = [...value.letters].map(latinPlateLetter).join('');
  return (
    <span
      className={classNames(styles.tag, size === 'lg' && styles.large, className)}
      role="img"
      aria-label={`لوحة ${describePlate(value)} (${`${latin} ${value.digits}`.trim()})`}
    >
      <span className={classNames(styles.segment, styles.letters)} dir="rtl">
        {[...value.letters].map((letter, index) => (
          <span key={index} className={styles.column}>
            <span>{shownPlateLetter(letter)}</span>
            <small className={styles.twin}>{latinPlateLetter(letter)}</small>
          </span>
        ))}
      </span>
      <span className={styles.segment} dir="ltr">
        {[...value.digits].map((digit, index) => (
          <span key={index} className={styles.column}>
            <span>{digit}</span>
            <small className={styles.twin}>{toArabicIndicDigit(digit)}</small>
          </span>
        ))}
      </span>
    </span>
  );
}
