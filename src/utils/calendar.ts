// Hijri (Umm al-Qura) and Gregorian calendars with the browser's Intl calendars.
// Dates are always stored Gregorian as ISO "YYYY-MM-DD"; Hijri is for display and picking only.
import { gregorianLocale, hijriLocale } from './locale';

export type Calendar = 'hijri' | 'gregorian';

export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

/** A month of one calendar: `month` is 1-12. */
export interface CalendarMonth {
  year: number;
  month: number;
}

export interface MonthDay {
  iso: string;
  /** Day number in the chosen calendar (big). */
  day: number;
  /** Day number in the other calendar (small). */
  otherDay: number;
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number;
}

const DAY_MS = 86_400_000;

const formatter = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });

const hijriNumbers = formatter('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
const hijriShort = formatter(hijriLocale, { day: '2-digit', month: '2-digit', year: 'numeric' });
const hijriMonthName = formatter(hijriLocale, { month: 'long' });
const gregorianMonthName = formatter(gregorianLocale, { month: 'long' });
const gregorianLong = formatter(gregorianLocale, { day: 'numeric', month: 'long', year: 'numeric' });
const weekdayName = formatter(gregorianLocale, { weekday: 'long' });

const isoToUtc = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const pad = (value: number, length = 2) => String(value).padStart(length, '0');
const utcToIso = (date: Date) => `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
const partOf = (parts: Intl.DateTimeFormatPart[], type: string) => parts.find((part) => part.type === type)?.value ?? '';

/** Today in the user's time zone as ISO. */
export function todayIso(): string {
  const now = new Date();
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  return utcToIso(new Date(isoToUtc(iso).getTime() + days * DAY_MS));
}

/** The date in the given calendar. */
export function toCalendarDate(iso: string, calendar: Calendar): CalendarDate {
  const date = isoToUtc(iso);
  if (calendar === 'gregorian') {
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  }
  const parts = hijriNumbers.formatToParts(date);
  return { year: Number(partOf(parts, 'year')), month: Number(partOf(parts, 'month')), day: Number(partOf(parts, 'day')) };
}

/** Gregorian ISO of a Hijri date, or null when that day does not exist (day 30 of a 29-day month). */
export function hijriToIso({ year, month, day }: CalendarDate): string | null {
  // Estimate from the mean Hijri month (29.530589 days) since 1/1/1 AH = 16 July 622, then search nearby days.
  const epoch = Date.UTC(622, 6, 16);
  const estimate = epoch + Math.round(((year - 1) * 12 + (month - 1)) * 29.530589 + (day - 1)) * DAY_MS;
  for (let offset = -3; offset <= 3; offset += 1) {
    const candidate = utcToIso(new Date(estimate + offset * DAY_MS));
    const parts = toCalendarDate(candidate, 'hijri');
    if (parts.year === year && parts.month === month && parts.day === day) return candidate;
  }
  return null;
}

/** ISO of the first day of a month in the given calendar. */
function firstDayIso(calendar: Calendar, { year, month }: CalendarMonth): string {
  if (calendar === 'gregorian') return `${pad(year, 4)}-${pad(month)}-01`;
  return hijriToIso({ year, month, day: 1 }) as string;
}

export function addMonths({ year, month }: CalendarMonth, months: number): CalendarMonth {
  const index = year * 12 + (month - 1) + months;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** Every day of a month in the chosen calendar, with the other calendar's day number. */
export function monthDays(calendar: Calendar, month: CalendarMonth): MonthDay[] {
  const other: Calendar = calendar === 'hijri' ? 'gregorian' : 'hijri';
  const days: MonthDay[] = [];
  let iso = firstDayIso(calendar, month);
  while (toCalendarDate(iso, calendar).month === month.month) {
    days.push({
      iso,
      day: toCalendarDate(iso, calendar).day,
      otherDay: toCalendarDate(iso, other).day,
      weekday: isoToUtc(iso).getUTCDay(),
    });
    iso = addDays(iso, 1);
  }
  return days;
}

const monthName = (iso: string, calendar: Calendar) =>
  (calendar === 'hijri' ? hijriMonthName : gregorianMonthName).format(isoToUtc(iso));

/** «رجب 1448» */
export function monthTitle(calendar: Calendar, month: CalendarMonth): string {
  return `${monthName(firstDayIso(calendar, month), calendar)} ${month.year}`;
}

/** The other calendar's months that a month spans: «ديسمبر 2026 – يناير 2027». */
export function otherCalendarRange(calendar: Calendar, month: CalendarMonth): string {
  const other: Calendar = calendar === 'hijri' ? 'gregorian' : 'hijri';
  const days = monthDays(calendar, month);
  const label = (iso: string) => `${monthName(iso, other)} ${toCalendarDate(iso, other).year}`;
  const first = label(days[0].iso);
  const last = label(days[days.length - 1].iso);
  return first === last ? first : `${first} – ${last}`;
}

/** Short field text: «12/09/1448 هـ» or «19 فبراير 2027 م». */
export function formatDate(iso: string, calendar: Calendar): string {
  if (calendar === 'hijri') {
    const parts = hijriShort.formatToParts(isoToUtc(iso));
    return `${partOf(parts, 'day')}/${partOf(parts, 'month')}/${partOf(parts, 'year')} هـ`;
  }
  return `${gregorianLong.format(isoToUtc(iso))} م`;
}

/** Full date with the weekday: «الاثنين 5 رجب 1448 هـ» or «الاثنين 14 ديسمبر 2026 م». */
export function formatLongDate(iso: string, calendar: Calendar): string {
  const { year, day } = toCalendarDate(iso, calendar);
  const era = calendar === 'hijri' ? 'هـ' : 'م';
  return `${weekdayName.format(isoToUtc(iso))} ${day} ${monthName(iso, calendar)} ${year} ${era}`;
}
