import { describe, expect, it } from 'vitest';
import { describePlate, trimLeadingZeros, latinPlateLetter, readPastedPlate, shownPlateLetter, toPlateLetter } from './plate';

describe('toPlateLetter (FR-8 Plate Rules)', () => {
  it('maps Latin letters, any case, to the stored Arabic letter', () => {
    expect(toPlateLetter('B')).toBe('ب');
    expect(toPlateLetter('j')).toBe('ح');
    expect(toPlateLetter('h')).toBe('ه');
  });

  it('accepts the 17 Arabic letters and the typed variants', () => {
    expect(toPlateLetter('د')).toBe('د');
    expect(toPlateLetter('أ')).toBe('ا');
    expect(toPlateLetter('إ')).toBe('ا');
    expect(toPlateLetter('آ')).toBe('ا');
    expect(toPlateLetter('ي')).toBe('ى');
    expect(toPlateLetter('ه')).toBe('ه');
  });

  it('unifies the D-77 variants (FR-8 rule 2)', () => {
    expect(toPlateLetter('\u06CC')).toBe('ى'); // ی Persian yeh
    expect(toPlateLetter('\u06A9')).toBe('ك'); // ک keheh
    expect(toPlateLetter('\u06BE')).toBe('ه'); // ھ heh doachashmee
    expect(toPlateLetter('\u06C1')).toBe('ه'); // ہ heh goal
  });

  it('reads D-77 variants in a pasted plate', () => {
    expect(readPastedPlate('\u06A9\u06CC\u06BE 12').letters).toBe('كىه');
    expect(readPastedPlate('\u06C1 7').letters).toBe('ه');
  });

  it('refuses letters plates do not use', () => {
    expect(toPlateLetter('ث')).toBeNull();
    expect(toPlateLetter('C')).toBeNull();
    expect(toPlateLetter('1')).toBeNull();
  });
});

describe('plate letter forms', () => {
  it('shows heh with tatweel and gives the Latin twin', () => {
    expect(shownPlateLetter('ه')).toBe('هـ');
    expect(shownPlateLetter('ب')).toBe('ب');
    expect(latinPlateLetter('ه')).toBe('H');
    expect(latinPlateLetter('ص')).toBe('X');
  });

  it('describes the plate in one line', () => {
    expect(describePlate({ letters: 'بحه', digits: '4821' })).toBe('ب ح هـ 4821');
    expect(describePlate({ letters: '', digits: '' })).toBe('');
  });
});

describe('readPastedPlate', () => {
  it('reads every order and language', () => {
    const expected = { letters: 'بحد', digits: '4821', badLetter: null };
    expect(readPastedPlate('BJD 4821')).toEqual(expected);
    expect(readPastedPlate('ب ح د 4821')).toEqual(expected);
    expect(readPastedPlate('4821 BJD')).toEqual(expected);
    expect(readPastedPlate('bjd٤٨٢١')).toEqual(expected);
  });

  it('reads «هـ» with its tatweel as one letter', () => {
    expect(readPastedPlate('هـ 7').letters).toBe('ه');
  });

  it('reports the first bad letter and keeps the good ones', () => {
    expect(readPastedPlate('ث ب 12')).toEqual({ letters: 'ب', digits: '12', badLetter: 'ث' });
  });

  it('caps at 3 letters and 4 digits and says which parts are missing', () => {
    expect(readPastedPlate('ABJD 123456')).toEqual({ letters: 'ابح', digits: '1234', badLetter: null });
    expect(readPastedPlate('4821')).toEqual({ letters: null, digits: '4821', badLetter: null });
  });
});

describe('trimLeadingZeros (D-69)', () => {
  it('removes leading zeros but keeps a part made only of zeros', () => {
    expect(trimLeadingZeros('0123')).toBe('123');
    expect(trimLeadingZeros('0007')).toBe('7');
    expect(trimLeadingZeros('1020')).toBe('1020');
    expect(trimLeadingZeros('000')).toBe('000');
    expect(trimLeadingZeros('')).toBe('');
  });
});
