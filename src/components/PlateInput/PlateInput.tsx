import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import { toArabicIndicDigit, toWesternDigits } from '../../utils/digits';
import {
  MAX_PLATE_DIGITS, MAX_PLATE_LETTERS, arabicPlateLetter, formatPlate, isLetter, parsePlate, readPastedPlate,
  toPlateLetter, type PlateParts,
} from '../../utils/plate';
import styles from './PlateInput.module.css';

export interface PlateInputProps {
  label: string;
  /** Stored plate: Latin letters + Western digits, «BJD 4821». Partial while typing. */
  value: string;
  onChange: (value: string) => void;
  help?: ReactNode;
  /** Error from the form («أدخل رقم اللوحة كاملًا»). A letter plates do not use shows its own message first. */
  error?: ReactNode;
  disabled?: boolean;
}

interface BadLetter {
  index: number;
  character: string;
}

// Cells in a single index space: letters 0-2, then digits 3-6.
const CELL_COUNT = MAX_PLATE_LETTERS + MAX_PLATE_DIGITS;
const isLetterCell = (cell: number) => cell < MAX_PLATE_LETTERS;
// Left to right on screen: digits segment (LTR) on the left, then letters (RTL) on the right.
const VISUAL_ORDER = [3, 4, 5, 6, 2, 1, 0];

/** Saudi plate input: letters on the start (right) side, digits on the end (left) side, each with its twin. */
export function PlateInput({ label, value, onChange, help, error, disabled = false }: PlateInputProps) {
  const groupId = useId();
  const cells = useRef<Array<HTMLInputElement | null>>([]);
  const [badLetter, setBadLetter] = useState<BadLetter | null>(null);
  const { letters, digits } = parsePlate(value);
  // Latest parts, so fast typing (several keys before the parent re-renders) never works on a stale value.
  const latest = useRef<PlateParts>({ letters, digits });
  latest.current = { letters, digits };

  const focusCell = (cell: number) => cells.current[Math.max(0, Math.min(cell, CELL_COUNT - 1))]?.focus();
  const emit = (parts: PlateParts) => {
    latest.current = parts;
    onChange(formatPlate(parts));
  };

  function typeInto(cell: number, typed: string) {
    const { letters, digits } = latest.current;
    const character = [...typed].at(-1);
    if (!character) return;
    if (isLetterCell(cell)) {
      const position = Math.min(cell, letters.length);
      const latin = toPlateLetter(character);
      if (!latin) {
        if (isLetter(character)) setBadLetter({ index: position, character });
        return;
      }
      setBadLetter(null);
      const next = [...letters];
      next[position] = latin;
      emit({ letters: next, digits });
      focusCell(position + 1);
    } else {
      const digit = toWesternDigits(character);
      if (!/^\d$/.test(digit)) return;
      const position = Math.min(cell - MAX_PLATE_LETTERS, digits.length);
      emit({ letters, digits: digits.slice(0, position) + digit + digits.slice(position + 1) });
      focusCell(MAX_PLATE_LETTERS + position + 1);
    }
  }

  function erase(cell: number) {
    const { letters, digits } = latest.current;
    setBadLetter(null);
    if (isLetterCell(cell)) {
      const target = letters[cell] ? cell : cell - 1;
      if (target < 0) return;
      emit({ letters: letters.slice(0, target), digits });
      focusCell(target);
    } else {
      const position = cell - MAX_PLATE_LETTERS;
      if (digits[position]) {
        emit({ letters, digits: digits.slice(0, position) + digits.slice(position + 1) });
        focusCell(cell);
      } else if (position === 0) {
        // Back from the first digit to the last letter.
        emit({ letters: letters.slice(0, -1), digits });
        focusCell(Math.max(letters.length - 1, 0));
      } else {
        emit({ letters, digits: digits.slice(0, position - 1) });
        focusCell(cell - 1);
      }
    }
  }

  function handleKeyDown(cell: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault();
      erase(cell);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const visualIndex = VISUAL_ORDER.indexOf(cell) + (event.key === 'ArrowLeft' ? -1 : 1);
      if (visualIndex >= 0 && visualIndex < CELL_COUNT) focusCell(VISUAL_ORDER[visualIndex]);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = readPastedPlate(event.clipboardData.getData('text'));
    setBadLetter(pasted.badLetter ? { index: pasted.letters.length, character: pasted.badLetter } : null);
    emit(pasted);
    focusCell(pasted.letters.length < MAX_PLATE_LETTERS && !pasted.digits ? pasted.letters.length : MAX_PLATE_LETTERS + pasted.digits.length);
  }

  const message = badLetter ? `حرف «${badLetter.character}» لا يُستخدم في اللوحات` : error;
  const invalid = Boolean(badLetter) || Boolean(error);

  const cell = (index: number) => {
    const letterCell = isLetterCell(index);
    const isBad = letterCell && badLetter?.index === index;
    const stored = letterCell ? letters[index] : digits[index - MAX_PLATE_LETTERS];
    const main = isBad ? badLetter.character : stored ? (letterCell ? arabicPlateLetter(stored) : stored) : '';
    const twin = isBad ? '?' : stored ? (letterCell ? stored : toArabicIndicDigit(stored)) : '';
    const position = letterCell ? index + 1 : index - MAX_PLATE_LETTERS + 1;
    return (
      <div key={index} className={classNames(styles.cell, isBad && styles.bad)}>
        <input
          ref={(element) => { cells.current[index] = element; }}
          className={styles.character}
          type="text"
          inputMode={letterCell ? 'text' : 'numeric'}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={main}
          placeholder={letterCell ? 'ـ' : '0'}
          disabled={disabled}
          aria-label={letterCell ? `الحرف ${position} من ${MAX_PLATE_LETTERS}` : `الرقم ${position} من ${MAX_PLATE_DIGITS}`}
          aria-invalid={isBad || undefined}
          onChange={(event) => typeInto(index, event.target.value.replace(main, '') || event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
        />
        <span className={styles.twin} aria-hidden="true">{twin || '\u00a0'}</span>
      </div>
    );
  };

  return (
    <div className={styles.field}>
      <span id={`${groupId}-label`} className={styles.label}>{label}</span>
      <div
        role="group"
        aria-labelledby={`${groupId}-label`}
        aria-describedby={message ?? help ? `${groupId}-message` : undefined}
        className={classNames(styles.plate, invalid && styles.invalid, disabled && styles.disabled)}
      >
        <div className={styles.letters} dir="rtl">{[0, 1, 2].map(cell)}</div>
        <div className={styles.digits} dir="ltr">{[3, 4, 5, 6].map(cell)}</div>
      </div>
      {(message ?? help) && (
        <p id={`${groupId}-message`} className={message ? styles.error : styles.help}>
          {message && <Icon icon={CircleAlert} size="sm" />}
          <span>{message ?? help}</span>
        </p>
      )}
    </div>
  );
}
