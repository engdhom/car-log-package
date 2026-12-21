import {
  useId, useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent, type ReactNode, type SyntheticEvent,
} from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import { toArabicIndicDigit, toWesternDigits } from '../../utils/digits';
import {
  MAX_PLATE_DIGITS, MAX_PLATE_LETTERS, isIgnorable, isLetter, latinPlateLetter, readPastedPlate, shownPlateLetter,
  toPlateLetter, trimLeadingZeros, type PlateValue,
} from '../../utils/plate';
import styles from './PlateInput.module.css';

export interface PlateInputProps {
  label: string;
  /**
   * Stored plate (D-48): `letters` Arabic («بحد»), `digits` Western («4821», Arabic-Indic typing converted, D-32).
   * Leading zeros are removed when the user leaves the digits (D-69); all zeros stay for the app's message.
   */
  value: PlateValue;
  onChange: (value: PlateValue) => void;
  help?: ReactNode;
  /** Error from the form or the server («أدخل حروف اللوحة»). A letter plates do not use shows its own message first. */
  error?: ReactNode;
  disabled?: boolean;
}

type Half = 'letters' | 'digits';

interface Column {
  main: string;
  twin: string;
  bad?: boolean;
}

/**
 * Saudi plate input shaped like the real plate (7.11): letters half on the start (right) side, digits half on the
 * end (left) side. Each half is one text input; the top row shows what was typed, the bottom row its twin.
 */
export function PlateInput({ label, value, onChange, help, error, disabled = false }: PlateInputProps) {
  const groupId = useId();
  const lettersInput = useRef<HTMLInputElement>(null);
  const digitsInput = useRef<HTMLInputElement>(null);
  const [badLetter, setBadLetter] = useState<string | null>(null);
  const [activeHalf, setActiveHalf] = useState<Half | null>(null);
  // Latest value, so fast typing (several keys before the parent re-renders) never works on a stale value.
  const latest = useRef(value);
  latest.current = value;

  const emit = (next: PlateValue) => {
    latest.current = next;
    onChange(next);
  };

  /** Adds typed text to the letters half. Digits typed here go to the digits half. */
  function typeLetters(typed: string) {
    let { letters, digits } = latest.current;
    let bad: string | null = null;
    let movedToDigits = false;
    for (const character of toWesternDigits(typed)) {
      if (isIgnorable(character)) continue;
      if (/\d/.test(character)) {
        movedToDigits = true;
        if (digits.length < MAX_PLATE_DIGITS) digits += character;
        continue;
      }
      if (!isLetter(character) || [...letters].length >= MAX_PLATE_LETTERS) continue;
      const stored = toPlateLetter(character);
      if (stored) letters += stored;
      else bad ??= character;
    }
    setBadLetter(bad);
    emit({ letters, digits });
    if (!bad && (movedToDigits || [...letters].length >= MAX_PLATE_LETTERS)) digitsInput.current?.focus();
  }

  function typeDigits(typed: string) {
    const { letters, digits } = latest.current;
    const added = toWesternDigits(typed).replace(/\D/g, '');
    emit({ letters, digits: (digits + added).slice(0, MAX_PLATE_DIGITS) });
  }

  // The caret always stays at the end, so a change is the old text plus what was typed (or a full replacement).
  function handleChange(half: Half, event: ChangeEvent<HTMLInputElement>) {
    const before = latest.current[half];
    const after = event.target.value;
    const typed = after.startsWith(before) ? after.slice(before.length) : after;
    if (!after.startsWith(before)) {
      setBadLetter(null);
      latest.current = { ...latest.current, [half]: '' };
    }
    if (half === 'letters') typeLetters(typed);
    else typeDigits(typed);
  }

  function handleKeyDown(half: Half, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Backspace') return;
    event.preventDefault();
    const { letters, digits } = latest.current;
    if (half === 'letters') {
      if (badLetter) setBadLetter(null);
      else if (letters) emit({ letters: [...letters].slice(0, -1).join(''), digits });
    } else if (digits) {
      emit({ letters, digits: digits.slice(0, -1) });
    } else {
      // Backspace in an empty digits half goes back to the letters.
      lettersInput.current?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = readPastedPlate(event.clipboardData.getData('text'));
    const next = {
      letters: pasted.letters ?? latest.current.letters,
      digits: pasted.digits ?? latest.current.digits,
    };
    setBadLetter(pasted.badLetter);
    emit(next);
    if (pasted.badLetter || [...next.letters].length < MAX_PLATE_LETTERS && !next.digits) lettersInput.current?.focus();
    else digitsInput.current?.focus();
  }

  /** Keeps the caret at the end of the half, where the drawn caret is. */
  function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const end = input.value.length;
    if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end);
  }

  const letterColumns: Column[] = [...value.letters].map((stored) => ({ main: shownPlateLetter(stored), twin: latinPlateLetter(stored) }));
  if (badLetter) letterColumns.push({ main: badLetter, twin: '?', bad: true });
  const digitColumns: Column[] = [...value.digits].map((digit) => ({ main: digit, twin: toArabicIndicDigit(digit) }));

  const message = badLetter ? `حرف «${badLetter}» لا يُستخدم في اللوحات` : error;
  const invalid = Boolean(badLetter) || Boolean(error);
  const messageId = `${groupId}-message`;

  const half = (name: Half) => {
    const isLetters = name === 'letters';
    const columns = isLetters ? letterColumns : digitColumns;
    const active = activeHalf === name && !disabled;
    return (
      <div className={classNames(styles.half, active && styles.active)} dir={isLetters ? 'rtl' : 'ltr'}>
        <div className={styles.top}>
          {columns.map((column, index) => (
            <span key={index} className={classNames(styles.column, column.bad && styles.bad)}>{column.main}</span>
          ))}
          {active && <span className={styles.caret} aria-hidden="true" />}
          {columns.length === 0 && !active && (
            <span className={styles.placeholder} aria-hidden="true">{isLetters ? 'الحروف' : 'الأرقام'}</span>
          )}
          <input
            ref={isLetters ? lettersInput : digitsInput}
            className={styles.input}
            type="text"
            inputMode={isLetters ? 'text' : 'numeric'}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            value={value[name]}
            disabled={disabled}
            aria-label={`${label}: ${isLetters ? 'الحروف' : 'الأرقام'}`}
            aria-invalid={invalid || undefined}
            aria-describedby={message ?? help ? messageId : undefined}
            onChange={(event) => handleChange(name, event)}
            onKeyDown={(event) => handleKeyDown(name, event)}
            onPaste={handlePaste}
            onSelect={keepCaretAtEnd}
            onFocus={(event) => { setActiveHalf(name); keepCaretAtEnd(event); }}
            onBlur={() => {
              setActiveHalf((current) => (current === name ? null : current));
              // D-69: leading zeros go when the user leaves the digits, so what they see is what is saved.
              const trimmed = trimLeadingZeros(latest.current.digits);
              if (!isLetters && trimmed !== latest.current.digits) emit({ ...latest.current, digits: trimmed });
            }}
          />
        </div>
        <div className={styles.bottom} aria-hidden="true">
          {columns.map((column, index) => (
            <span key={index} className={classNames(styles.column, column.bad && styles.bad)}>{column.twin}</span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.field}>
      <span id={`${groupId}-label`} className={styles.label}>{label}</span>
      <div
        role="group"
        aria-labelledby={`${groupId}-label`}
        className={classNames(styles.plate, invalid && styles.invalid, disabled && styles.disabled)}
      >
        {half('letters')}
        {half('digits')}
      </div>
      {(message ?? help) && (
        <p id={messageId} className={message ? styles.error : styles.help} role={badLetter ? 'alert' : undefined}>
          {message && <Icon icon={CircleAlert} size="sm" />}
          <span>{message ?? help}</span>
        </p>
      )}
    </div>
  );
}
