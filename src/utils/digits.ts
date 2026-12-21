// Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits typed on an Arabic keyboard to Western digits.
export function toWesternDigits(text: string): string {
  return text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

/** Western digit → Arabic-Indic digit ("4" → "٤"). Used where real-world objects show both, like plates. */
export function toArabicIndicDigit(digit: string): string {
  return String.fromCharCode(0x0660 + Number(digit));
}
