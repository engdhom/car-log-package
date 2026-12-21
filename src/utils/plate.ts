// Saudi plate letters and the stored plate (D-48): letters in Arabic, digits Western, kept as two parts
// like the database columns PlateLetters («بحد») and PlateDigits («4821»).
import { toWesternDigits } from './digits';

/**
 * The 17 plate letters: stored form → [shown on the plate, Latin twin] (design tokens component.plateInput.letters).
 * Heh is stored as the single letter «ه» (database rule) and shown as «هـ».
 */
const PLATE_LETTERS: Record<string, [shown: string, latin: string]> = {
  'ا': ['ا', 'A'], 'ب': ['ب', 'B'], 'ح': ['ح', 'J'], 'د': ['د', 'D'], 'ر': ['ر', 'R'], 'س': ['س', 'S'],
  'ص': ['ص', 'X'], 'ط': ['ط', 'T'], 'ع': ['ع', 'E'], 'ق': ['ق', 'G'], 'ك': ['ك', 'K'], 'ل': ['ل', 'L'],
  'م': ['م', 'Z'], 'ن': ['ن', 'N'], 'ه': ['هـ', 'H'], 'و': ['و', 'U'], 'ى': ['ى', 'V'],
};

// Keyboard variants that mean a plate letter (FR-8 rule 2, D-77): alef forms; yeh and Persian yeh for alef
// maqsura; Persian keheh for kaf; Urdu heh doachashmee and heh goal for heh.
const ARABIC_VARIANTS: Record<string, string> = {
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا',
  'ي': 'ى', '\u06CC': 'ى',
  '\u06A9': 'ك',
  '\u06BE': 'ه', '\u06C1': 'ه',
};

const LATIN_TO_STORED: Record<string, string> = Object.fromEntries(
  Object.entries(PLATE_LETTERS).map(([stored, [, latin]]) => [latin, stored]),
);

export const MAX_PLATE_LETTERS = 3;
export const MAX_PLATE_DIGITS = 4;

/** A plate as stored (D-48): `letters` Arabic without spaces («بحد»), `digits` Western («4821»). Partial while typing. */
export interface PlateValue {
  letters: string;
  digits: string;
}

export const EMPTY_PLATE: PlateValue = { letters: '', digits: '' };

/** Stored Arabic letter for a typed Arabic or Latin character, or null when plates do not use it. */
export function toPlateLetter(typed: string): string | null {
  const latin = LATIN_TO_STORED[typed.toUpperCase()];
  if (latin) return latin;
  const arabic = ARABIC_VARIANTS[typed] ?? typed;
  return PLATE_LETTERS[arabic] ? arabic : null;
}

/** How a stored letter looks on the plate: «ه» → «هـ», others unchanged. */
export function shownPlateLetter(stored: string): string {
  return PLATE_LETTERS[stored]?.[0] ?? stored;
}

/** Latin twin of a stored letter: «ب» → «B». */
export function latinPlateLetter(stored: string): string {
  return PLATE_LETTERS[stored]?.[1] ?? stored;
}

/** True for any letter in any script (plate letter or not), used to spot letters plates do not use. */
export function isLetter(character: string): boolean {
  return /\p{L}/u.test(character);
}

/** Characters a user types that carry no meaning in a plate: spaces and the tatweel of «هـ». */
export const isIgnorable = (character: string) => !character.trim() || character === 'ـ';

/**
 * Digits without leading zeros (D-69): «0123» → «123». A part made only of zeros stays as typed, so the app can
 * show «أرقام اللوحة لا تكون أصفارًا فقط» instead of «أدخل أرقام اللوحة».
 */
export function trimLeadingZeros(digits: string): string {
  return digits.replace(/^0+(?=[1-9])/, '');
}

/** Plate in one line for screen readers and logs: «ب ح د 4821». */
export function describePlate({ letters, digits }: PlateValue): string {
  return `${[...letters].map(shownPlateLetter).join(' ')} ${digits}`.trim();
}

export interface PastedPlate {
  /** Stored letters found in the text, or null when it has none. */
  letters: string | null;
  /** Western digits found in the text, or null when it has none. */
  digits: string | null;
  /** The first letter that plates do not use, if any. */
  badLetter: string | null;
}

/** Reads a pasted plate in any order or language: «BJD 4821», «ب ح د 4821», «4821 BJD», «bjd٤٨٢١». */
export function readPastedPlate(text: string): PastedPlate {
  let letters = '';
  let digits = '';
  let badLetter: string | null = null;
  for (const character of toWesternDigits(text)) {
    if (isIgnorable(character)) continue;
    if (/\d/.test(character)) {
      digits += character;
    } else if (isLetter(character)) {
      const stored = toPlateLetter(character);
      if (stored) letters += stored;
      else badLetter ??= character;
    }
  }
  return {
    letters: letters ? [...letters].slice(0, MAX_PLATE_LETTERS).join('') : null,
    digits: digits ? digits.slice(0, MAX_PLATE_DIGITS) : null,
    badLetter,
  };
}
