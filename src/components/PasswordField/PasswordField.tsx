import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Field, frameStyles, helpId } from '../Field';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import styles from './PasswordField.module.css';

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label: string;
  /** Fixed hint, e.g. «8 أحرف على الأقل، فيها حرف ورقم». */
  help?: ReactNode;
  error?: ReactNode;
}

/** Password field with an eye button on the end side. Never changes a character the user types (D-32). */
export function PasswordField({ label, help, error, id, disabled, className, autoComplete = 'current-password', ...rest }: PasswordFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  return (
    <Field controlId={controlId} label={label} help={help} error={error}>
      <div className={classNames(frameStyles.frame, styles.frame, Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled, className)}>
        <input
          id={controlId}
          className={frameStyles.input}
          type={visible ? 'text' : 'password'}
          disabled={disabled}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ?? help ? helpId(controlId) : undefined}
          {...rest}
        />
        <button
          type="button"
          className={styles.toggle}
          disabled={disabled}
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible}
          aria-controls={controlId}
          onClick={() => setVisible((shown) => !shown)}
        >
          <Icon icon={visible ? EyeOff : Eye} size="md" />
        </button>
      </div>
    </Field>
  );
}
