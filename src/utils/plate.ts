// Saudi plate letters and the stored plate format "BJD 4821" (Latin letters, Western digits).
import { toWesternDigits } from './digits';

/** The 17 plate letters: Arabic as shown on the plate → Latin twin (design tokens component.plateInput.letters). */
const PLATE_LETTERS: Array<[arabic: string, latin: string]> = [
  ['ا', 'A'], ['ب', 'B'], ['ح', 'J'], ['د', 'D'], ['ر', 'R'], ['س', 'S'], ['ص', 'X'], ['ط', 'T'], ['ع', 'E'],
  ['ق', 'G'], ['ك', 'K'], ['ل', 'L'], ['م', 'Z'], ['ن', 'N'], ['هـ', 'H'], ['و', 'U'], ['ى', 'V'],
];

// Keyboard variants that mean a plate letter: alef forms, plain heh, and yeh (often typed for alef maqsura).
const ARABIC_VARIANTS: Record<string, string> = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ه': 'هـ', 'ي': 'ى' };

export const MAX_PLATE_LETTERS = 3;
export const MAX_PLATE_DIGITS = 4;

export interface PlateParts {
  /** Latin plate letters, e.g. ["B", "J", "D"]. */
  letters: string[];
  /** Western digits, e.g. "4821". */
  digits: string;
}

/** Latin twin of a typed Arabic or Latin character, or null when it is not a plate letter. */
export function toPlateLetter(typed: string): string | null {
  const upper = typed.toUpperCase();
  if (PLATE_LETTERS.some(([, latin]) => latin === upper)) return upper;
  const arabic = ARABIC_VARIANTS[typed] ?? typed;
  return PLATE_LETTERS.find(([letter]) => letter === arabic)?.[1] ?? null;
}

/** Arabic letter shown on the plate for a Latin letter: "B" → "ب". */
export function arabicPlateLetter(latin: string): string {
  return PLATE_LETTERS.find(([, letter]) => letter === latin)?.[0] ?? latin;
}

/** True for any Arabic or Latin letter (plate letter or not), used to spot letters the plate does not allow. */
export function isLetter(character: string): boolean {
  return /\p{L}/u.test(character);
}

/** "BJD 4821" → { letters: ["B","J","D"], digits: "4821" }. Partial values ("BJ") are fine. */
export function parsePlate(value: string): PlateParts {
  const [letterPart = '', digitPart = ''] = value.trim().split(/\s+/);
  return { letters: [...letterPart].slice(0, MAX_PLATE_LETTERS), digits: digitPart.slice(0, MAX_PLATE_DIGITS) };
}

/** { letters, digits } → "BJD 4821" (trimmed when digits are empty). */
export function formatPlate({ letters, digits }: PlateParts): string {
  return `${letters.join('')} ${digits}`.trim();
}

export interface PastedPlate extends PlateParts {
  /** The first letter that plates do not use, if any. */
  badLetter: string | null;
}

/** Reads a pasted plate in any order or language: «BJD 4821», «ب ح د 4821», «4821 BJD». */
export function readPastedPlate(text: string): PastedPlate {
  const characters = [...toWesternDigits(text)].filter((character) => character.trim() && character !== 'ـ');
  const letters: string[] = [];
  let digits = '';
  let badLetter: string | null = null;
  for (const character of characters) {
    if (/\d/.test(character)) {
      digits += character;
    } else if (isLetter(character)) {
      const latin = toPlateLetter(character);
      if (latin) letters.push(latin);
      else badLetter ??= character;
    }
  }
  return { letters: letters.slice(0, MAX_PLATE_LETTERS), digits: digits.slice(0, MAX_PLATE_DIGITS), badLetter };
}
