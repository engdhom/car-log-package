import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OtpInput, codeFromPastedText, type OtpInputProps } from './OtpInput';

type HarnessProps = Partial<OtpInputProps> & { initialValue?: string };

function OtpHarness({ initialValue = '', ...props }: HarnessProps) {
  const [code, setCode] = useState(initialValue);
  return (
    <>
      <OtpInput label="رمز التحقق" value={code} onChange={setCode} onResend={() => {}} resendAvailableInSeconds={0} {...props} />
      <output data-testid="code">{code}</output>
    </>
  );
}

const box = (position: number) => screen.getByLabelText(`رمز التحقق: الخانة ${position} من 8`) as HTMLInputElement;
const storedCode = () => screen.getByTestId('code').textContent;
const resendButton = () => screen.getByRole('button', { name: 'أعد الإرسال' });

afterEach(() => {
  vi.useRealTimers();
});

describe('codeFromPastedText', () => {
  it('takes the 8-digit run from the e-mail line, not the validity minutes (BUG-PKG-01)', () => {
    expect(codeFromPastedText('صالح 10 دقائق، رمزك 48213907')).toBe('48213907');
    expect(codeFromPastedText('رمزك ٤٨٢١٣٩٠٧ صالح ١٠ دقائق')).toBe('48213907');
  });

  it('falls back to all digits in order when there is no 8-digit run (TC-2-05)', () => {
    expect(codeFromPastedText('١٢٣٤ ٥٦٧٨')).toBe('12345678');
    expect(codeFromPastedText(' 1234-5678 9 ')).toBe('123456789');
  });

  it('does not take 8 digits out of a longer number', () => {
    expect(codeFromPastedText('1234567890')).toBe('1234567890');
  });
});

describe('OtpInput', () => {
  it('has 8 named boxes left to right, one-time-code on the first', () => {
    render(<OtpHarness />);
    expect(screen.getByRole('group', { name: 'رمز التحقق' })).toHaveAttribute('dir', 'ltr');
    expect(box(1)).toHaveAttribute('autocomplete', 'one-time-code');
    expect(box(8)).toBeInTheDocument();
  });

  it('converts Arabic digits, ignores letters and moves focus (TC-2-04, TC-2-06)', async () => {
    render(<OtpHarness />);
    await userEvent.click(box(1));
    await userEvent.keyboard('١٢a۳');
    expect(storedCode()).toBe('123');
    expect(box(4)).toHaveFocus();
  });

  it('Backspace removes the last digits and moves focus back', async () => {
    render(<OtpHarness initialValue="123" />);
    await userEvent.click(box(4));
    await userEvent.keyboard('{Backspace}{Backspace}');
    expect(storedCode()).toBe('1');
  });

  it('pasting the e-mail line fills the right code and completes (BUG-PKG-01)', async () => {
    const onComplete = vi.fn();
    render(<OtpHarness onComplete={onComplete} />);
    await userEvent.click(box(1));
    await userEvent.paste('صالح 10 دقائق، رمزك 48213907');
    expect(storedCode()).toBe('48213907');
    expect(onComplete).toHaveBeenCalledWith('48213907');
    expect(box(8)).toHaveFocus();
  });

  it('pasting into any box with spaces and Arabic digits fills all 8 (TC-2-05)', async () => {
    render(<OtpHarness />);
    await userEvent.click(box(6));
    await userEvent.paste('١٢٣٤ ٥٦٧٨');
    expect(storedCode()).toBe('12345678');
  });

  it('announces the error with role=alert and marks every box invalid (BUG-PKG-04)', () => {
    render(<OtpHarness error="الرمز غير صحيح. باقي محاولتان" />);
    expect(screen.getByRole('alert')).toHaveTextContent('الرمز غير صحيح. باقي محاولتان');
    expect(box(1)).toHaveAttribute('aria-invalid', 'true');
    expect(box(8)).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows the countdown from the server value, then the resend button', () => {
    vi.useFakeTimers();
    render(<OtpHarness resendAvailableInSeconds={2} />);
    expect(screen.getByText(/أعد الإرسال بعد/)).toHaveTextContent('0:02');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText(/أعد الإرسال بعد/)).toHaveTextContent('0:01');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(resendButton()).toBeEnabled();
  });

  it('a successful resend restarts the countdown and focuses the first empty box (TC-2-17, BUG-PKG-03)', async () => {
    const onResend = vi.fn(() => Promise.resolve());
    render(<OtpHarness initialValue="12" onResend={onResend} resendAvailableInSeconds={0} />);
    await userEvent.click(resendButton());
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(box(3)).toHaveFocus();
  });

  it('restarts the countdown from the server value after a successful resend', async () => {
    function ServerHarness() {
      const [seconds, setSeconds] = useState(0);
      return <OtpHarness resendAvailableInSeconds={seconds} onResend={async () => { setSeconds(120); }} />;
    }
    render(<ServerHarness />);
    await userEvent.click(resendButton());
    expect(await screen.findByText(/أعد الإرسال بعد/)).toHaveTextContent('2:00');
  });

  it('a failed resend does not restart the countdown and does not throw (BUG-PKG-02)', async () => {
    const unhandled = vi.fn();
    window.addEventListener('unhandledrejection', unhandled);
    const onResend = vi.fn(() => Promise.reject(new Error('network')));
    render(<OtpHarness onResend={onResend} resendAvailableInSeconds={0} />);
    await userEvent.click(resendButton());
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/أعد الإرسال بعد/)).not.toBeInTheDocument();
    expect(resendButton()).toBeEnabled();
    expect(box(1)).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(unhandled).not.toHaveBeenCalled();
    window.removeEventListener('unhandledrejection', unhandled);
  });

  it('a failed resend follows a new server value when the app passes one (429)', async () => {
    function CooldownHarness() {
      const [seconds, setSeconds] = useState(0);
      return (
        <OtpHarness
          resendAvailableInSeconds={seconds}
          onResend={async () => {
            setSeconds(45);
            throw new Error('429 ResendCooldown');
          }}
        />
      );
    }
    render(<CooldownHarness />);
    await userEvent.click(resendButton());
    expect(await screen.findByText(/أعد الإرسال بعد/)).toHaveTextContent('0:45');
  });

  it('shows the busy button while resending', async () => {
    let finish: () => void = () => {};
    const onResend = () => new Promise<void>((resolve) => { finish = resolve; });
    render(<OtpHarness onResend={onResend} />);
    await userEvent.click(resendButton());
    expect(resendButton()).toBeDisabled();
    expect(resendButton()).toHaveAttribute('aria-busy', 'true');
    await act(async () => { finish(); });
  });

  it('reads «لم يصلك الرمز؟» before the countdown and before the button (ACCOUNT_SCREENS resend.wait / resend.ready)', () => {
    vi.useFakeTimers();
    render(<OtpHarness resendAvailableInSeconds={105} />);
    expect(screen.getByText(/أعد الإرسال بعد/).parentElement).toHaveTextContent('لم يصلك الرمز؟ أعد الإرسال بعد 1:45');
    act(() => { vi.advanceTimersByTime(105_000); });
  });

  it('keeps «لم يصلك الرمز؟» beside the resend button', () => {
    render(<OtpHarness resendAvailableInSeconds={0} />);
    expect(resendButton().parentElement).toHaveTextContent('لم يصلك الرمز؟ أعد الإرسال');
  });

  it('resendDisabled hides the countdown and disables the button (D-34)', () => {
    render(<OtpHarness resendAvailableInSeconds={90} resendDisabled />);
    expect(screen.queryByText(/أعد الإرسال بعد/)).not.toBeInTheDocument();
    expect(resendButton()).toBeDisabled();
  });

  it('draws no resend line when onResend is left out (FR-14 transfer code)', async () => {
    function TransferCode() {
      const [code, setCode] = useState('');
      return <OtpInput label="رمز النقل" value={code} onChange={setCode} autoFocus error={code === '00000000' ? 'الرمز غير صحيح' : undefined} />;
    }
    render(<TransferCode />);
    expect(screen.queryByText(/لم يصلك الرمز/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByLabelText('رمز النقل: الخانة 1 من 8')).toHaveFocus();
    await userEvent.paste('٠٠٠٠ ٠٠٠٠');
    expect(screen.getByRole('alert')).toHaveTextContent('الرمز غير صحيح');
  });

  it('typing over a full code from box 1 replaces each box in turn (Client BUG, after a wrong code)', async () => {
    render(<OtpHarness initialValue="11122272" />);
    box(1).focus();
    await userEvent.keyboard('12345678');
    expect(storedCode()).toBe('12345678');
  });

  it('typing the same digit a box already holds moves on to the next box', async () => {
    render(<OtpHarness initialValue="11111111" />);
    box(1).focus();
    await userEvent.keyboard('1');
    expect(box(2)).toHaveFocus();
    await userEvent.keyboard('9');
    expect(storedCode()).toBe('19111111');
  });

  it('typing into a middle box of a full code replaces only that digit and moves on', async () => {
    render(<OtpHarness initialValue="12345678" />);
    await userEvent.click(box(5));
    await userEvent.keyboard('٩');
    expect(storedCode()).toBe('12349678');
    expect(box(6)).toHaveFocus();
  });
});
