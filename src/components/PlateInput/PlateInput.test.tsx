import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlateInput } from './PlateInput';
import { EMPTY_PLATE, type PlateValue } from '../../utils/plate';

function PlateHarness({ initial = EMPTY_PLATE, error }: { initial?: PlateValue; error?: string }) {
  const [plate, setPlate] = useState(initial);
  return (
    <>
      <PlateInput label="رقم اللوحة" value={plate} onChange={setPlate} error={error} />
      <output data-testid="stored">{JSON.stringify(plate)}</output>
    </>
  );
}

const lettersInput = () => screen.getByLabelText('رقم اللوحة: الحروف') as HTMLInputElement;
const digitsInput = () => screen.getByLabelText('رقم اللوحة: الأرقام') as HTMLInputElement;
const stored = () => JSON.parse(screen.getByTestId('stored').textContent ?? '{}') as PlateValue;
const plate = () => screen.getByRole('group', { name: 'رقم اللوحة' });

describe('PlateInput (7.11 v1.6.0)', () => {
  it('has one input per half, letters first (start side)', () => {
    render(<PlateHarness />);
    const inputs = plate().querySelectorAll('input');
    expect(inputs).toHaveLength(2);
    expect(inputs[0]).toBe(lettersInput());
    expect(inputs[1]).toBe(digitsInput());
  });

  it('shows the placeholders «الحروف» and «الأرقام» when empty', () => {
    render(<PlateHarness />);
    expect(plate()).toHaveTextContent('الحروف');
    expect(plate()).toHaveTextContent('الأرقام');
  });

  it('stores Latin typing as Arabic letters (D-48) and shows both rows', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'bj');
    expect(stored()).toEqual({ letters: 'بح', digits: '' });
    expect(plate()).toHaveTextContent('ب');
    expect(plate()).toHaveTextContent('B');
    expect(plate()).toHaveTextContent('J');
  });

  it('moves to the digits after 3 letters, and digits get Arabic-Indic twins', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'BJD');
    expect(digitsInput()).toHaveFocus();
    await userEvent.keyboard('48٢١');
    expect(stored()).toEqual({ letters: 'بحد', digits: '4821' });
    expect(plate()).toHaveTextContent('٤٨٢١');
  });

  it('a digit typed in the letters half moves to the digits half', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'ب4');
    expect(stored()).toEqual({ letters: 'ب', digits: '4' });
    expect(digitsInput()).toHaveFocus();
  });

  it('ignores spaces and stores heh without tatweel', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'ب هـ');
    expect(stored().letters).toBe('به');
    expect(plate()).toHaveTextContent('هـ');
  });

  it('caps at 3 letters and 4 digits', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'ABJD');
    await userEvent.type(digitsInput(), '123456');
    expect(stored()).toEqual({ letters: 'ابح', digits: '1234' });
  });

  it('a bad letter shows in red with «?» and its message, and is not stored', async () => {
    render(<PlateHarness />);
    await userEvent.type(lettersInput(), 'بث');
    expect(stored().letters).toBe('ب');
    expect(screen.getByRole('alert')).toHaveTextContent('حرف «ث» لا يُستخدم في اللوحات');
    expect(plate()).toHaveTextContent('?');
    expect(lettersInput()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.keyboard('{Backspace}');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(stored().letters).toBe('ب');
  });

  it('Backspace removes the last digit, then goes back to the letters from an empty digits half', async () => {
    render(<PlateHarness initial={{ letters: 'بحد', digits: '4' }} />);
    await userEvent.click(digitsInput());
    await userEvent.keyboard('{Backspace}');
    expect(stored().digits).toBe('');
    await userEvent.keyboard('{Backspace}');
    expect(lettersInput()).toHaveFocus();
    expect(stored().letters).toBe('بحد');
    await userEvent.keyboard('{Backspace}');
    expect(stored().letters).toBe('بح');
  });

  it('paste fills both halves in any order and language', async () => {
    render(<PlateHarness />);
    await userEvent.click(lettersInput());
    await userEvent.paste('4821 BJD');
    expect(stored()).toEqual({ letters: 'بحد', digits: '4821' });
    expect(digitsInput()).toHaveFocus();
  });

  it('pasting only digits keeps the letters', async () => {
    render(<PlateHarness initial={{ letters: 'بحد', digits: '' }} />);
    await userEvent.click(digitsInput());
    await userEvent.paste('٤٨٢١');
    expect(stored()).toEqual({ letters: 'بحد', digits: '4821' });
  });

  it('shows the form error and marks both halves invalid', () => {
    render(<PlateHarness error="أدخل أرقام اللوحة" />);
    expect(screen.getByText('أدخل أرقام اللوحة')).toBeInTheDocument();
    expect(digitsInput()).toHaveAttribute('aria-invalid', 'true');
    expect(digitsInput()).toHaveAccessibleDescription('أدخل أرقام اللوحة');
  });

  it('removes leading zeros when leaving the digits (D-69), and keeps all zeros', async () => {
    render(<PlateHarness initial={{ letters: 'بحد', digits: '' }} />);
    await userEvent.type(digitsInput(), '٠١٢٣');
    expect(stored().digits).toBe('0123');
    await userEvent.click(lettersInput());
    expect(stored().digits).toBe('123');
    await userEvent.clear(digitsInput());
    await userEvent.type(digitsInput(), '000');
    await userEvent.click(lettersInput());
    expect(stored().digits).toBe('000');
  });
});
