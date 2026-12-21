import { toArabicIndicDigit } from '../../utils/digits';
import { arabicPlateLetter, formatPlate, parsePlate } from '../../utils/plate';
import { classNames } from '../../utils/classNames';
import styles from './PlateTag.module.css';

export interface PlateTagProps {
  /** Stored plate «BJD 4821». */
  value: string;
  className?: string;
}

/** Read-only mini plate for cards, lists and tables: each twin under its own character. */
export function PlateTag({ value, className }: PlateTagProps) {
  const { letters, digits } = parsePlate(value);
  const arabic = letters.map(arabicPlateLetter).join(' ');
  return (
    <span className={classNames(styles.tag, className)} role="img" aria-label={`لوحة ${arabic} ${digits} (${formatPlate({ letters, digits })})`}>
      <span className={classNames(styles.segment, styles.letters)} dir="rtl">
        {letters.map((letter, index) => (
          <span key={index} className={styles.column}>
            <span>{arabicPlateLetter(letter)}</span>
            <small className={styles.twin}>{letter}</small>
          </span>
        ))}
      </span>
      <span className={styles.segment} dir="ltr">
        {[...digits].map((digit, index) => (
          <span key={index} className={styles.column}>
            <span>{digit}</span>
            <small className={styles.twin}>{toArabicIndicDigit(digit)}</small>
          </span>
        ))}
      </span>
    </span>
  );
}
