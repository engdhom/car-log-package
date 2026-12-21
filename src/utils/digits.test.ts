import { describe, expect, it } from 'vitest';
import { toArabicIndicDigit, toWesternDigits } from './digits';

describe('toWesternDigits (D-32)', () => {
  it('converts Arabic-Indic digits', () => {
    expect(toWesternDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  });

  it('converts Persian digits', () => {
    expect(toWesternDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
  });

  it('converts both kinds mixed with text and keeps everything else', () => {
    expect(toWesternDigits('ali٣۴@x.com')).toBe('ali34@x.com');
    expect(toWesternDigits('رمزك ١٢٣٤ ٥٦٧٨')).toBe('رمزك 1234 5678');
  });

  it('leaves Western digits, letters and an empty text unchanged', () => {
    expect(toWesternDigits('Ab 12-x')).toBe('Ab 12-x');
    expect(toWesternDigits('')).toBe('');
  });
});

describe('toArabicIndicDigit', () => {
  it('turns a Western digit into its Arabic-Indic form', () => {
    expect(toArabicIndicDigit('4')).toBe('٤');
    expect(toArabicIndicDigit('0')).toBe('٠');
  });
});
