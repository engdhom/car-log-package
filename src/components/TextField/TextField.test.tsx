import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

function ControlledText({ convertDigits }: { convertDigits?: boolean }) {
  const [text, setText] = useState('');
  return (
    <>
      <TextField label="البريد الإلكتروني" convertDigits={convertDigits} value={text} onChange={(event) => setText(event.target.value)} />
      <output data-testid="stored">{text}</output>
    </>
  );
}

const textInput = () => screen.getByLabelText('البريد الإلكتروني') as HTMLInputElement;

describe('TextField', () => {
  it('turns Arabic-Indic and Persian digits into 0-9 while typing (D-32, TC-1-43)', async () => {
    render(<ControlledText />);
    await userEvent.type(textInput(), 'ali٣۴@x.com');
    expect(textInput().value).toBe('ali34@x.com');
    expect(screen.getByTestId('stored')).toHaveTextContent('ali34@x.com');
  });

  it('keeps the caret in place after converting a digit typed in the middle', async () => {
    render(<ControlledText />);
    await userEvent.type(textInput(), 'ab');
    textInput().setSelectionRange(1, 1);
    await userEvent.type(textInput(), '٥x', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(textInput().value).toBe('a5xb');
  });

  it('keeps the digits as typed when convertDigits is false', async () => {
    render(<ControlledText convertDigits={false} />);
    await userEvent.type(textInput(), 'رقم ١٢');
    expect(textInput().value).toBe('رقم ١٢');
  });

  it('shows the error and marks the field invalid', () => {
    render(<TextField label="البريد الإلكتروني" error="أدخل بريدًا صحيحًا" />);
    expect(textInput()).toHaveAttribute('aria-invalid', 'true');
    expect(textInput()).toHaveAccessibleDescription(/أدخل بريدًا صحيحًا/);
  });

  it('hideLabel hides the label on screen but keeps the accessible name', () => {
    render(<TextField label="الرقم" hideLabel />);
    expect(screen.getByRole('textbox', { name: 'الرقم' })).toBeInTheDocument();
    expect(screen.getByText('الرقم')).toHaveClass(/visuallyHidden/);
  });
});
