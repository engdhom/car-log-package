// Hijri (Umm al-Qura) and Gregorian conversion with the browser's Intl calendars.
// Dates are always stored Gregorian as ISO "YYYY-MM-DD"; Hijri is for display and entry only.
import { gregorianLocale, hijriLocale } from './locale';

export type Calendar = 'hijri' | 'gregorian';

export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

const DAY_MS = 86_400_000;
const hijriPartsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC',
});
const hijriDisplayFormatter = new Intl.DateTimeFormat(hijriLocale, {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC',
});
const gregorianDisplayFormatter = new Intl.DateTimeFormat(gregorianLocale, {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

const isoToUtc = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const pad = (value: number, length = 2) => String(value).padStart(length, '0');
const utcToIso = (date: Date) => `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

/** True when the string is a real Gregorian date "YYYY-MM-DD". */
export function isIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return utcToIso(isoToUtc(iso)) === iso;
}

function hijriParts(date: Date): CalendarDate {
  const parts = hijriPartsFormatter.formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read('year'), month: read('month'), day: read('day') };
}

export function gregorianToHijri(iso: string): CalendarDate {
  return hijriParts(isoToUtc(iso));
}

/** Returns the Gregorian ISO date, or null when that Hijri day does not exist (e.g. day 30 of a 29-day month). */
export function hijriToGregorian({ year, month, day }: CalendarDate): string | null {
  // Estimate from the mean Hijri month (29.530589 days) since 1/1/1 AH = 16 July 622, then search nearby days.
  const epoch = Date.UTC(622, 6, 16);
  const estimate = epoch + Math.round(((year - 1) * 12 + (month - 1)) * 29.530589 + (day - 1)) * DAY_MS;
  for (let offset = -3; offset <= 3; offset += 1) {
    const candidate = new Date(estimate + offset * DAY_MS);
    const parts = hijriParts(candidate);
    if (parts.year === year && parts.month === month && parts.day === day) return utcToIso(candidate);
  }
  return null;
}

/** "2027-02-19" → "12/09/1448 هـ" (hijri) or "19 فبراير 2027 م" (gregorian). */
export function formatDate(iso: string, calendar: Calendar): string {
  const date = isoToUtc(iso);
  if (calendar === 'hijri') {
    const parts = hijriDisplayFormatter.formatToParts(date);
    const read = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return `${read('day')}/${read('month')}/${read('year')} هـ`;
  }
  return `${gregorianDisplayFormatter.format(date)} م`;
}

/** Parses typed "DD/MM/YYYY" in the chosen calendar to a Gregorian ISO date, or null. */
export function parseTypedDate(text: string, calendar: Calendar): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (month < 1 || month > 12 || day < 1) return null;
  if (calendar === 'hijri') return day > 30 ? null : hijriToGregorian({ year, month, day });
  const iso = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  return isIsoDate(iso) ? iso : null;
}

/** Gregorian ISO → "DD/MM/YYYY" typed form in the chosen calendar. */
export function toTypedDate(iso: string, calendar: Calendar): string {
  const { year, month, day } = calendar === 'hijri' ? gregorianToHijri(iso) : (() => {
    const date = isoToUtc(iso);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  })();
  return `${pad(day)}/${pad(month)}/${year}`;
}
