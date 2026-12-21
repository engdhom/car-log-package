import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordField } from './PasswordField';

function ControlledPassword() {
  const [password, setPassword] = useState('');
  return <PasswordField label="كلمة المرور" value={password} onChange={(event) => setPassword(event.target.value)} />;
}

const passwordInput = () => screen.getByLabelText('كلمة المرور') as HTMLInputElement;

describe('PasswordField', () => {
  it('keeps every typed character: no trim, no digit conversion, no tatweel removal (D-32, TC-1-29a)', async () => {
    render(<ControlledPassword />);
    const typed = ' Ab١۲ـَ x ';
    await userEvent.type(passwordInput(), typed);
    expect(passwordInput().value).toBe(typed);
  });

  it('is hidden by default and the eye button shows and hides it', async () => {
    render(<ControlledPassword />);
    expect(passwordInput()).toHaveAttribute('type', 'password');

    await userEvent.click(screen.getByRole('button', { name: 'إظهار كلمة المرور' }));
    expect(passwordInput()).toHaveAttribute('type', 'text');
    const hideButton = screen.getByRole('button', { name: 'إخفاء كلمة المرور' });
    expect(hideButton).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(hideButton);
    expect(passwordInput()).toHaveAttribute('type', 'password');
  });

  it('showing the password does not change its value', async () => {
    render(<ControlledPassword />);
    await userEvent.type(passwordInput(), 'abc١٢٣');
    await userEvent.click(screen.getByRole('button', { name: 'إظهار كلمة المرور' }));
    expect(passwordInput().value).toBe('abc١٢٣');
  });

  it('is left to right so a shown password reads in typed order (BUG-PKG-06)', () => {
    render(<ControlledPassword />);
    expect(passwordInput()).toHaveAttribute('dir', 'ltr');
  });

  it('has no maxlength that cuts a long password (TC-1-26i)', () => {
    render(<ControlledPassword />);
    expect(passwordInput()).not.toHaveAttribute('maxlength');
  });

  it('defaults autocomplete to current-password and accepts new-password', () => {
    const { unmount } = render(<PasswordField label="كلمة المرور" />);
    expect(passwordInput()).toHaveAttribute('autocomplete', 'current-password');
    unmount();
    render(<PasswordField label="كلمة المرور" autoComplete="new-password" />);
    expect(passwordInput()).toHaveAttribute('autocomplete', 'new-password');
  });

  it('links the hint and the error to the input', () => {
    render(<PasswordField label="كلمة المرور" help="من 8 إلى 128 حرفًا، فيها حرف ورقم" error="أدخل كلمة المرور" />);
    expect(passwordInput()).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput()).toHaveAccessibleDescription(/أدخل كلمة المرور/);
  });
});
