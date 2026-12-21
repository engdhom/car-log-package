// Digits switch: Western digits (0-9) are pending owner confirmation.
// Change 'latn' to 'arab' here to show Arabic-Indic digits everywhere the package formats numbers or dates.
const DIGITS = 'latn';

export const numberLocale = `ar-SA-u-nu-${DIGITS}`;
export const gregorianLocale = `ar-SA-u-ca-gregory-nu-${DIGITS}`;
export const hijriLocale = `ar-SA-u-ca-islamic-umalqura-nu-${DIGITS}`;

const numberFormatter = new Intl.NumberFormat(numberLocale);

/** 1200 → "1,200". */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
