import { useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../Icon';
import { Spinner } from '../Spinner';
import { classNames } from '../../utils/classNames';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'dangerOutline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * primary: one main action per screen · danger: destructive, always confirmed ·
   * dangerOutline: a destructive action on a page («حذف» on vehicle details), followed by a dialog with `danger`.
   */
  variant?: ButtonVariant;
  /** sm 36 (dense tables) · md 44 (default) · lg 52 (main call to action). */
  size?: ButtonSize;
  /** Lucide icon shown on the start side. */
  icon?: LucideIcon;
  /** Shows the spinner in place of the icon and disables the button. Pass the in-progress verb as children («جارٍ الحفظ»); the width does not change. */
  loading?: boolean;
  fullWidth?: boolean;
  /** The button element, e.g. for Dialog initialFocus. */
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  fullWidth = false,
  disabled,
  type = 'button',
  className,
  style,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [lockedWidth, setLockedWidth] = useState<number>();

  // Keep the width from before loading so the button never shrinks when the label changes to the in-progress verb.
  useLayoutEffect(() => {
    setLockedWidth(loading ? buttonRef.current?.offsetWidth : undefined);
  }, [loading]);

  return (
    <button
      ref={(element) => {
        buttonRef.current = element;
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
      }}
      type={type}
      style={lockedWidth ? { minInlineSize: lockedWidth, ...style } : style}
      className={classNames(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-variant={variant}
      {...rest}
    >
      {loading ? <Spinner size={size === 'lg' ? 'md' : 'sm'} /> : icon && <Icon icon={icon} size="md" />}
      {children}
    </button>
  );
}
