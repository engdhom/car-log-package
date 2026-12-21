import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Icon } from '../Icon';
import { Spinner } from '../Spinner';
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
  /**
   * Called when the user asks for a new code. Leave it out where there is nothing to resend (e.g. the FR-14 transfer
   * code the seller hands over): no resend line is drawn. May return a promise: the link shows the spinner until it settles.
   * When it resolves, the countdown restarts from `resendAvailableInSeconds`. When it rejects, the component
   * catches the error and does not restart the countdown: the app shows the server's message and may pass a
   * new `resendAvailableInSeconds` (e.g. from a 429 answer).
   */
  onResend?: () => Promise<void> | void;
  /**
   * Seconds until a new code may be sent, as the server says (e.g. 120). The countdown restarts whenever this
   * value changes, and after each successful resend with the latest value (even when the server returns the same number).
   */
  resendAvailableInSeconds?: number;
  /** Resend not allowed now, e.g. the hourly limit; the app explains why in a banner. */
  resendDisabled?: boolean;
  autoFocus?: boolean;
}

/**
 * Digits of a pasted text that make the code. A run of exactly 8 digits wins, so pasting the e-mail line
 * «صالح 10 دقائق، رمزك 48213907» gives 48213907; otherwise all digits in order, so «1234 5678» still works.
 */
export function codeFromPastedText(text: string): string {
  const western = toWesternDigits(text);
  const exactRun = western.match(new RegExp(`(?<!\\d)\\d{${LENGTH}}(?!\\d)`));
  return exactRun ? exactRun[0] : western.replace(/\D/g, '');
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
  resendAvailableInSeconds = 0,
  resendDisabled = false,
  autoFocus = false,
}: OtpInputProps) {
  const groupId = useId();
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const latestValue = useRef(value);
  latestValue.current = value;
  const [secondsLeft, setSecondsLeft] = useState(resendAvailableInSeconds);
  const [resending, setResending] = useState(false);
  const [resendRound, setResendRound] = useState(0);

  // Restart from the server's value when it changes, and after every finished resend.
  useEffect(() => {
    setSecondsLeft(resendAvailableInSeconds);
  }, [resendAvailableInSeconds, resendRound]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? '');

  function update(next: string, focusIndex: number) {
    const code = next.slice(0, LENGTH);
    latestValue.current = code;
    onChange(code);
    boxes.current[Math.min(focusIndex, LENGTH - 1)]?.focus();
    if (code.length === LENGTH) onComplete?.(code);
  }

  function handleInput(index: number, typed: string) {
    const value = latestValue.current;
    const typedDigits = toWesternDigits(typed).replace(/\D/g, '');
    if (!typedDigits) return;
    // Typing into any box continues from the first empty one, so the code has no gaps.
    const start = Math.min(index, value.length);
    update(value.slice(0, start) + typedDigits + value.slice(start + typedDigits.length), start + typedDigits.length);
  }

  // Typed text is handled before the browser changes the box. A controlled input fires no change event when the
  // new value equals the old one, so typing «1» over a box that holds «1» was lost and later digits shifted left.
  const insertText = useRef(handleInput);
  insertText.current = handleInput;
  useEffect(() => {
    const listeners = boxes.current.map((element, index) => {
      const listener = (event: InputEvent) => {
        if (event.inputType !== 'insertText' || event.data === null) return;
        event.preventDefault();
        insertText.current(index, event.data);
      };
      element?.addEventListener('beforeinput', listener);
      return () => element?.removeEventListener('beforeinput', listener);
    });
    return () => listeners.forEach((remove) => remove());
  }, []);

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    const value = latestValue.current;
    if (event.key === 'Backspace') {
      event.preventDefault();
      const removeAt = value[index] ? index : index - 1;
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
    const pasted = codeFromPastedText(event.clipboardData.getData('text'));
    if (pasted) update(pasted, pasted.length);
  }

  async function handleResend() {
    setResending(true);
    let sent = false;
    try {
      await onResend?.();
      sent = true;
    } catch {
      // The app reports the failure; the countdown waits for the server's value instead of restarting.
    } finally {
      setResending(false);
    }
    if (sent) setResendRound((round) => round + 1);
    // The resend button is replaced or disabled, so keep keyboard users in the code: first empty box.
    boxes.current[Math.min(latestValue.current.length, LENGTH - 1)]?.focus();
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
      data-autofocus={autoFocus && index === 0 ? '' : undefined}
      aria-label={`${label}: الخانة ${index + 1} من ${LENGTH}`}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${groupId}-error` : undefined}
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
        <p id={`${groupId}-error`} className={styles.error} role="alert">
          <Icon icon={CircleAlert} size="sm" />
          <span>{error}</span>
        </p>
      )}
      {onResend && (
        <p className={styles.resendLine}>
          <span>لم يصلك الرمز؟</span>{' '}
          {secondsLeft > 0 && !resending && !resendDisabled ? (
            <span className={styles.countdown} aria-live="off">
              أعد الإرسال بعد <bdi>{formatCountdown(secondsLeft)}</bdi>
            </span>
          ) : (
            <button
              type="button"
              className={styles.resend}
              onClick={handleResend}
              disabled={disabled || resendDisabled || resending}
              aria-busy={resending || undefined}
            >
              {resending && <Spinner size="sm" />}
              أعد الإرسال
            </button>
          )}
        </p>
      )}
    </div>
  );
}
