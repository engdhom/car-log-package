import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';
import { Field, frameStyles, helpId } from '../Field';
import { Icon } from '../Icon';
import { DatePicker } from './DatePicker';
import { classNames } from '../../utils/classNames';
import { formatDate, type Calendar } from '../../utils/calendar';
import styles from './DateField.module.css';

export interface DateFieldProps {
  label: string;
  /** Gregorian ISO date "YYYY-MM-DD" (always stored Gregorian), or null. */
  value: string | null;
  onChange: (iso: string) => void;
  /** Shown calendar. The app remembers the user's last choice. */
  calendar: Calendar;
  onCalendarChange: (calendar: Calendar) => void;
  placeholder?: string;
  /** Shown while no date is chosen; once chosen, the other calendar shows here instead. */
  help?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  /** Allowed range, e.g. max = today for "date of last service". */
  min?: string;
  max?: string;
}

/** Date field: shows the chosen calendar, the other calendar below; opens the Hijri / Gregorian picker. No typing. */
export function DateField({
  label, value, onChange, calendar, onCalendarChange, placeholder, help, error, disabled = false, min, max,
}: DateFieldProps) {
  const triggerId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [open]);

  function openPicker() {
    if (disabled) return;
    const rectangle = triggerRef.current?.getBoundingClientRect();
    if (rectangle) {
      const pickerHeight = 460;
      setOpenAbove(window.innerHeight - rectangle.bottom < pickerHeight && rectangle.top > window.innerHeight - rectangle.bottom);
    }
    setOpen(true);
  }

  function closePicker() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  const otherCalendar: Calendar = calendar === 'hijri' ? 'gregorian' : 'hijri';
  const helper = value ? formatDate(value, otherCalendar) : help;

  return (
    <Field controlId={triggerId} label={label} help={helper} error={error}>
      <div ref={rootRef} className={styles.root}>
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          className={classNames(
            frameStyles.frame, styles.trigger, open && frameStyles.open,
            Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled,
          )}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ?? helper ? helpId(triggerId) : undefined}
          onClick={() => (open ? closePicker() : openPicker())}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && !open) {
              event.preventDefault();
              openPicker();
            }
          }}
        >
          <span className={classNames(styles.value, !value && styles.placeholder)}>
            {value ? formatDate(value, calendar) : placeholder}
          </span>
          <Icon icon={CalendarDays} size="md" className={styles.icon} />
        </button>
        {open && (
          <div className={classNames(styles.popover, openAbove && styles.above)}>
            <DatePicker
              label={label}
              value={value}
              onChange={onChange}
              calendar={calendar}
              onCalendarChange={onCalendarChange}
              min={min}
              max={max}
              onClose={closePicker}
            />
          </div>
        )}
      </div>
    </Field>
  );
}
