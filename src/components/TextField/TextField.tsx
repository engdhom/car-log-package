import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, frameStyles, helpId } from '../Field';
import { classNames } from '../../utils/classNames';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Always shown above the field; never rely on a placeholder alone. */
  label: string;
  help?: ReactNode;
  /** How to fix the value. Turns the field red. */
  error?: ReactNode;
  /** Unit or prefix inside the field on the end side: «كم», «ر.س». */
  unit?: ReactNode;
}

export function TextField({ label, help, error, unit, id, disabled, className, ...rest }: TextFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hasMessage = Boolean(error ?? help);
  return (
    <Field controlId={controlId} label={label} help={help} error={error}>
      <div className={classNames(frameStyles.frame, Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled, className)}>
        <input
          id={controlId}
          className={frameStyles.input}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasMessage ? helpId(controlId) : undefined}
          {...rest}
        />
        {unit && <span className={frameStyles.unit}>{unit}</span>}
      </div>
    </Field>
  );
}
