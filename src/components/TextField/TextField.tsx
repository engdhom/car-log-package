import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, frameStyles, helpId } from '../Field';
import { classNames } from '../../utils/classNames';
import { toWesternDigits } from '../../utils/digits';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Always shown above the field; never rely on a placeholder alone. */
  label: string;
  /** Hides the label on screen; screen readers still read it. */
  hideLabel?: boolean;
  help?: ReactNode;
  /** How to fix the value. Turns the field red. */
  error?: ReactNode;
  /** Unit or prefix inside the field on the end side: «كم», «ر.س». */
  unit?: ReactNode;
  /**
   * Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to 0-9 as the user types (D-32). On by default.
   * Passwords never convert: use PasswordField.
   */
  convertDigits?: boolean;
}

/** Replaces the typed value with Western digits in place, keeping the caret (the change is one character for one). */
function convertTypedDigits(event: ChangeEvent<HTMLInputElement>) {
  const input = event.target;
  const converted = toWesternDigits(input.value);
  if (converted === input.value) return;
  const caret = input.selectionStart;
  input.value = converted;
  if (caret !== null) input.setSelectionRange(caret, caret);
}

export function TextField({
  label, hideLabel, help, error, unit, id, disabled, className, convertDigits = true, onChange, ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hasMessage = Boolean(error ?? help);
  return (
    <Field controlId={controlId} label={label} hideLabel={hideLabel} help={help} error={error}>
      <div className={classNames(frameStyles.frame, Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled, className)}>
        <input
          id={controlId}
          className={frameStyles.input}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasMessage ? helpId(controlId) : undefined}
          onChange={(event) => {
            if (convertDigits) convertTypedDigits(event);
            onChange?.(event);
          }}
          {...rest}
        />
        {unit && <span className={frameStyles.unit}>{unit}</span>}
      </div>
    </Field>
  );
}
