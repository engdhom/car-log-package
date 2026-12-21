import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import { toWesternDigits } from '../../utils/digits';
import styles from './OtpInput.module.css';

const LENGTH = 8;

export interface OtpInputProps {
  /** Accessible name of the group, e.g. «رمز التحقق». */
  label: string;
  /** Digits typed so far (up to 8). */
  value: string;
  onChange: (value: string) => void;
  /** Called once all 8 digits are filled. */
  onComplete?: (code: string) => void;
  /** One message under the row; all boxes turn red. */
  error?: ReactNode;
  disabled?: boolean;
  /** Called when the user asks for a new code. The countdown restarts. */
  onResend: () => void;
  /** Seconds before the code can be sent again. Default 120 (2 minutes). */
  resendCooldownSeconds?: number;
  autoFocus?: boolean;
}

const formatCountdown = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** 8-digit one-time code: boxes grouped 4 + 4, always left to right, paste fills all, resend after a countdown. */
export function OtpInput({
  label,
  value,
  onChange,
  onComplete,
  error,
  disabled = false,
  onResend,
  resendCooldownSeconds = 120,
  autoFocus = false,
}: OtpInputProps) {
  const groupId = useId();
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const [secondsLeft, setSecondsLeft] = useState(resendCooldownSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? '');

  function update(next: string, focusIndex: number) {
    const code = next.slice(0, LENGTH);
    onChange(code);
    boxes.current[Math.min(focusIndex, LENGTH - 1)]?.focus();
    if (code.length === LENGTH) onComplete?.(code);
  }

  function handleInput(index: number, typed: string) {
    const typedDigits = toWesternDigits(typed).replace(/\D/g, '');
    if (!typedDigits) return;
    // Typing into any box continues from the first empty one, so the code has no gaps.
    const start = Math.min(index, value.length);
    update(value.slice(0, start) + typedDigits + value.slice(start + typedDigits.length), start + typedDigits.length);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const removeAt = digits[index] ? index : index - 1;
      if (removeAt < 0) return;
      update(value.slice(0, removeAt) + value.slice(removeAt + 1), removeAt);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      boxes.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < LENGTH - 1) {
      boxes.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = toWesternDigits(event.clipboardData.getData('text')).replace(/\D/g, '');
    if (pasted) update(pasted, pasted.length);
  }

  function handleResend() {
    onResend();
    setSecondsLeft(resendCooldownSeconds);
  }

  const box = (index: number) => (
    <input
      key={index}
      ref={(element) => { boxes.current[index] = element; }}
      className={classNames(styles.box, Boolean(error) && styles.invalid)}
      type="text"
      inputMode="numeric"
      autoComplete={index === 0 ? 'one-time-code' : 'off'}
      maxLength={LENGTH}
      value={digits[index]}
      disabled={disabled}
      autoFocus={autoFocus && index === 0}
      aria-label={`${label}: الخانة ${index + 1} من ${LENGTH}`}
      aria-invalid={error ? true : undefined}
      onChange={(event) => handleInput(index, event.target.value.replace(digits[index], '') || event.target.value)}
      onKeyDown={(event) => handleKeyDown(index, event)}
      onPaste={handlePaste}
      onFocus={(event) => event.target.select()}
    />
  );

  return (
    <div className={styles.otp}>
      <div role="group" aria-label={label} aria-describedby={error ? `${groupId}-error` : undefined} className={styles.row} dir="ltr">
        <div className={styles.group}>{[0, 1, 2, 3].map(box)}</div>
        <div className={styles.group}>{[4, 5, 6, 7].map(box)}</div>
      </div>
      {error && (
        <p id={`${groupId}-error`} className={styles.error}>
          <Icon icon={CircleAlert} size="sm" />
          <span>{error}</span>
        </p>
      )}
      {secondsLeft > 0 ? (
        <p className={styles.countdown} aria-live="off">
          أعد الإرسال بعد <bdi>{formatCountdown(secondsLeft)}</bdi>
        </p>
      ) : (
        <button type="button" className={styles.resend} onClick={handleResend} disabled={disabled}>
          أعد الإرسال
        </button>
      )}
    </div>
  );
}
