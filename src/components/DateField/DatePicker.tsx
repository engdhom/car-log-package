import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import {
  addDays, addMonths, formatLongDate, monthDays, monthTitle, otherCalendarRange, toCalendarDate, todayIso,
  type Calendar, type CalendarMonth,
} from '../../utils/calendar';
import styles from './DatePicker.module.css';

export interface DatePickerProps {
  /** Selected Gregorian ISO date. */
  value: string | null;
  onChange: (iso: string) => void;
  calendar: Calendar;
  onCalendarChange: (calendar: Calendar) => void;
  /** Earliest and latest allowed ISO dates; days outside are faded. */
  min?: string;
  max?: string;
  /** Closes the popover (تم, Esc). */
  onClose: () => void;
  /** Accessible name of the dialog, usually the field label. */
  label: string;
}

const WEEKDAYS = ['أح', 'اث', 'ثل', 'أر', 'خم', 'جم', 'سب']; // week starts on Sunday
const CALENDARS: Array<{ value: Calendar; label: string }> = [
  { value: 'hijri', label: 'هجري' },
  { value: 'gregorian', label: 'ميلادي' },
];

const monthOf = (iso: string, calendar: Calendar): CalendarMonth => {
  const { year, month } = toCalendarDate(iso, calendar);
  return { year, month };
};

/** Hijri / Gregorian date picker: both calendars in every day cell, week starting on Sunday. */
export function DatePicker({ value, onChange, calendar, onCalendarChange, min, max, onClose, label }: DatePickerProps) {
  const today = todayIso();
  const [focusedIso, setFocusedIso] = useState(value ?? today);
  const [shownMonth, setShownMonth] = useState(() => monthOf(value ?? today, calendar));
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocusIntoGrid = useRef(true);

  const isAllowed = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const days = monthDays(calendar, shownMonth);

  // The focused day always lives in the shown month.
  useEffect(() => {
    const month = monthOf(focusedIso, calendar);
    if (month.year !== shownMonth.year || month.month !== shownMonth.month) setShownMonth(month);
  }, [focusedIso, calendar]);

  // Keyboard focus follows the focused day once the user is moving inside the grid.
  useEffect(() => {
    if (!moveFocusIntoGrid.current) return;
    gridRef.current?.querySelector<HTMLElement>(`[data-iso="${focusedIso}"]`)?.focus();
  }, [focusedIso, shownMonth]);

  function changeCalendar(next: Calendar) {
    onCalendarChange(next);
    setShownMonth(monthOf(focusedIso, next));
  }

  function showMonth(step: number) {
    moveFocusIntoGrid.current = false;
    const next = addMonths(shownMonth, step);
    setShownMonth(next);
    const sameDay = monthDays(calendar, next).find((day) => day.day === toCalendarDate(focusedIso, calendar).day);
    setFocusedIso(sameDay?.iso ?? monthDays(calendar, next).at(-1)!.iso);
  }

  function select(iso: string) {
    if (!isAllowed(iso)) return;
    setFocusedIso(iso);
    onChange(iso);
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // In RTL the next day is on the left.
    const steps: Record<string, number> = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 };
    moveFocusIntoGrid.current = true;
    if (event.key in steps) {
      event.preventDefault();
      setFocusedIso(addDays(focusedIso, steps[event.key]));
    } else if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault();
      const target = addMonths(monthOf(focusedIso, calendar), event.key === 'PageDown' ? 1 : -1);
      const targetDays = monthDays(calendar, target);
      const sameDay = targetDays.find((day) => day.day === toCalendarDate(focusedIso, calendar).day);
      setFocusedIso((sameDay ?? targetDays[targetDays.length - 1]).iso);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(focusedIso);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  }

  const weeks: Array<Array<(typeof days)[number] | null>> = [];
  const cells = [...Array<null>(days[0].weekday).fill(null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));

  return (
    <div className={styles.picker} role="dialog" aria-modal="false" aria-label={label} onKeyDown={handleKeyDown}>
      <div className={styles.segmented} role="radiogroup" aria-label="التقويم">
        {CALENDARS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={calendar === option.value}
            className={classNames(styles.segment, calendar === option.value && styles.segmentOn)}
            onClick={() => changeCalendar(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className={styles.header}>
        <button type="button" className={styles.navigation} aria-label="الشهر السابق" onClick={() => showMonth(-1)}>
          <Icon icon={ChevronLeft} size="md" directional />
        </button>
        <div className={styles.title} aria-live="polite">
          <span className={styles.month}>{monthTitle(calendar, shownMonth)}</span>
          <span className={styles.range}>{otherCalendarRange(calendar, shownMonth)}</span>
        </div>
        <button type="button" className={styles.navigation} aria-label="الشهر التالي" onClick={() => showMonth(1)}>
          <Icon icon={ChevronRight} size="md" directional />
        </button>
      </div>

      <div ref={gridRef} role="grid" className={styles.grid} onKeyDown={handleGridKeyDown}>
        <div role="row" className={styles.week}>
          {WEEKDAYS.map((name) => <div key={name} role="columnheader" className={styles.weekday}>{name}</div>)}
        </div>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} role="row" className={styles.week}>
            {week.map((day, dayIndex) => day === null ? (
              <div key={`empty-${dayIndex}`} role="gridcell" />
            ) : (
              <div key={day.iso} role="gridcell" aria-selected={day.iso === value}>
                <button
                  type="button"
                  data-iso={day.iso}
                  tabIndex={day.iso === focusedIso ? 0 : -1}
                  aria-label={`${formatLongDate(day.iso, calendar)}، ${formatLongDate(day.iso, calendar === 'hijri' ? 'gregorian' : 'hijri')}`}
                  aria-current={day.iso === today ? 'date' : undefined}
                  aria-disabled={!isAllowed(day.iso) || undefined}
                  className={classNames(
                    styles.day,
                    day.iso === today && styles.today,
                    day.iso === value && styles.selected,
                    !isAllowed(day.iso) && styles.notAllowed,
                  )}
                  onClick={() => select(day.iso)}
                  onFocus={() => setFocusedIso(day.iso)}
                >
                  <span className={styles.dayNumber}>{day.day}</span>
                  <span className={styles.otherNumber}>{day.otherDay}</span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.reading}>
          {value && (
            <>
              <span className={styles.readingMain}>{formatLongDate(value, calendar)}</span>
              <span className={styles.readingOther}>{formatLongDate(value, calendar === 'hijri' ? 'gregorian' : 'hijri').replace(/^\S+ /, '')}</span>
            </>
          )}
        </div>
        <Button variant="tertiary" size="sm" onClick={() => { moveFocusIntoGrid.current = true; select(today); }} disabled={!isAllowed(today)}>
          اليوم
        </Button>
        <Button size="sm" onClick={onClose}>تم</Button>
      </div>
    </div>
  );
}
