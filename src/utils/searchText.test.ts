import { describe, expect, it } from 'vitest';
import { findMatch, matchRank } from './searchText';

describe('search text', () => {
  it('ignores case and Arabic spelling variants', () => {
    expect(findMatch('Toyota', 'toy')).toBe(0);
    expect(findMatch('الأردن', 'الاردن')).toBe(0);
    expect(findMatch('مكة المكرمة', 'مكه')).toBe(0);
  });

  it('ranks exact, then starts with, then contains', () => {
    expect(matchRank('+20', '+20')).toBe(0);
    expect(matchRank('20', '20')).toBe(0);
    expect(matchRank('2045', '20')).toBe(1);
    expect(matchRank('+420', '20')).toBe(2);
    expect(matchRank('+44', '20')).toBeNull();
    expect(matchRank('تويوتا', 'تويوتا')).toBe(0);
  });
});
