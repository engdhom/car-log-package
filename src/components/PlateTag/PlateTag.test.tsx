import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PlateTag } from './PlateTag';

describe('PlateTag', () => {
  it('shows each character over its twin and names the plate for screen readers', () => {
    render(<PlateTag value={{ letters: 'بحه', digits: '4821' }} />);
    const tag = screen.getByRole('img', { name: 'لوحة ب ح هـ 4821 (BJH 4821)' });
    expect(tag).toHaveTextContent('بB');
    expect(tag).toHaveTextContent('هـH');
    expect(tag).toHaveTextContent('4٤');
  });

  it('has a large size for page headers', () => {
    render(<PlateTag value={{ letters: 'ب', digits: '1' }} size="lg" />);
    expect(screen.getByRole('img').className).toMatch(/large/);
  });
});
