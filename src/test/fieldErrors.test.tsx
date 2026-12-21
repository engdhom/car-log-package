// DESIGN_SYSTEM 7.2 «When field errors appear and disappear» (v1.6.3): every field shows its error state from the
// `error` prop alone, and drops the red border, the message and aria-invalid the moment `error` becomes empty.
// Every field puts aria-invalid on a focusable element, so a form can focus its first error on submit (point 7).
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Checkbox } from '../components/Checkbox';
import { DateField } from '../components/DateField';
import { Dropdown } from '../components/Dropdown';
import { NumberField } from '../components/NumberField';
import { OptionCards } from '../components/OptionCards';
import { OtpInput } from '../components/OtpInput';
import { PasswordField } from '../components/PasswordField';
import { PlateInput } from '../components/PlateInput';
import { TextField } from '../components/TextField';

const MESSAGE = 'رسالة الخطأ';
const noop = () => {};

const FIELDS: Array<[name: string, field: (error?: string) => ReactElement]> = [
  ['TextField', (error) => <TextField label="الاسم" error={error} />],
  ['PasswordField', (error) => <PasswordField label="كلمة المرور" error={error} />],
  ['NumberField', (error) => <NumberField label="العداد" value={null} onChange={noop} error={error} />],
  ['OtpInput', (error) => <OtpInput label="الرمز" value="" onChange={noop} onResend={noop} resendAvailableInSeconds={0} error={error} />],
  ['Dropdown', (error) => <Dropdown label="الدولة" options={[]} value={null} onChange={noop} emptyText="-" error={error} />],
  ['DateField', (error) => <DateField label="التاريخ" value={null} onChange={noop} calendar="hijri" onCalendarChange={noop} error={error} />],
  ['PlateInput', (error) => <PlateInput label="اللوحة" value={{ letters: '', digits: '' }} onChange={noop} error={error} />],
  ['OptionCards', (error) => <OptionCards label="الجنس" options={[{ value: 'male', label: 'ذكر' }]} value={null} onChange={noop} error={error} />],
  ['Checkbox', (error) => <Checkbox label="أوافق" error={error} />],
];

const hasInvalidClass = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('*')).some((element) => /(^|\s)_?invalid/i.test(element.getAttribute('class') ?? ''));

describe.each(FIELDS)('%s error state (7.2)', (_name, field) => {
  it('shows the message, aria-invalid on a focusable element and the red state', () => {
    const { container } = render(field(MESSAGE));
    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    const invalid = container.querySelector<HTMLElement>('[aria-invalid="true"]');
    expect(invalid).not.toBeNull();
    invalid?.focus();
    expect(invalid).toHaveFocus();
    expect(invalid).toHaveAccessibleDescription(new RegExp(MESSAGE));
    expect(hasInvalidClass(container)).toBe(true);
  });

  it('drops message, aria-invalid and red state at once when error becomes empty', () => {
    const { container, rerender } = render(field(MESSAGE));
    rerender(field(undefined));
    expect(screen.queryByText(MESSAGE)).not.toBeInTheDocument();
    expect(container.querySelector('[aria-invalid]')).toBeNull();
    expect(hasInvalidClass(container)).toBe(false);
  });
});
