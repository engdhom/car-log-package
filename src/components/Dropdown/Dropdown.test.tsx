import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown, type DropdownOption } from './Dropdown';

// Country code menu (ACCOUNT_SCREENS 2.7, DESIGN_SYSTEM 7.11 v1.6.2): value is the country id, codes can repeat.
const COUNTRY_CODES: DropdownOption[] = [
  { value: 'sa', label: 'المملكة العربية السعودية', triggerLabel: '+966', endText: '+966', searchKeys: ['966', '+966'] },
  { value: 'ae', label: 'الإمارات', triggerLabel: '+971', endText: '+971', searchKeys: ['971', '+971'], dividerBefore: true },
  { value: 'bh', label: 'البحرين', triggerLabel: '+973', endText: '+973', searchKeys: ['973', '+973'] },
  { value: 'ca', label: 'كندا', triggerLabel: '+1', endText: '+1', searchKeys: ['1', '+1'] },
  { value: 'eg', label: 'مصر', triggerLabel: '+20', endText: '+20', searchKeys: ['20', '+20'] },
  { value: 'jo', label: 'الأردن', triggerLabel: '+962', endText: '+962', searchKeys: ['962', '+962'] },
  { value: 'kw', label: 'الكويت', triggerLabel: '+965', endText: '+965', searchKeys: ['965', '+965'] },
  { value: 'us', label: 'الولايات المتحدة', triggerLabel: '+1', endText: '+1', searchKeys: ['1', '+1'] },
];

function CountryCode() {
  const [country, setCountry] = useState<string | null>('sa');
  return (
    <Dropdown label="رمز الدولة" hideLabel options={COUNTRY_CODES} value={country} onChange={setCountry}
      menuMinWidth={280} emptyText="لا توجد دولة بهذا الاسم أو الرمز" />
  );
}

const trigger = () => screen.getByRole('combobox');

describe('Dropdown country code additions', () => {
  it('shows only the code in the closed trigger, left to right', () => {
    render(<CountryCode />);
    expect(trigger()).toHaveTextContent('+966');
    expect(trigger()).not.toHaveTextContent('السعودية');
    expect(within(trigger()).getByText('+966')).toHaveAttribute('dir', 'ltr');
  });

  it('names the closed trigger in full for screen readers: «رمز الدولة: {الدولة} {الرمز}»', () => {
    render(<CountryCode />);
    expect(trigger()).toHaveAccessibleName('رمز الدولة: المملكة العربية السعودية +966');
  });

  it('shows the code on the end side of each option, left to right', async () => {
    render(<CountryCode />);
    await userEvent.click(trigger());
    const option = screen.getByRole('option', { name: /الإمارات/ });
    expect(within(option).getByText('+971')).toHaveAttribute('dir', 'ltr');
  });

  it('searches by name or by code with or without +', async () => {
    render(<CountryCode />);
    await userEvent.click(trigger());
    const search = screen.getByLabelText('ابحث في رمز الدولة');
    await userEvent.type(search, '971');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['الإمارات+971']);
    await userEvent.clear(search);
    await userEvent.type(search, '+1');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    await userEvent.clear(search);
    await userEvent.type(search, 'مصر');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('tells shared codes apart by value: choosing the US keeps +1 in the trigger', async () => {
    render(<CountryCode />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('option', { name: /الولايات المتحدة/ }));
    expect(trigger()).toHaveTextContent('+1');
    expect(trigger()).toHaveAccessibleName('رمز الدولة: الولايات المتحدة +1');
  });

  it('sets the menu minimum width on the field', () => {
    const { container } = render(<CountryCode />);
    expect((container.querySelector('[style]') as HTMLElement).style.getPropertyValue('--dropdown-min-width')).toBe('280px');
  });

  it('keeps the field label as the name when options have no trigger label', () => {
    render(<Dropdown label="الدولة" options={[{ value: 'sa', label: 'السعودية' }]} value="sa" onChange={() => {}} emptyText="-" />);
    expect(trigger()).toHaveAccessibleName('الدولة');
    expect(trigger()).toHaveTextContent('السعودية');
  });

  it('orders results: exact match, then starts with, then contains, in searchKeys too (QA)', async () => {
    const codes: DropdownOption[] = [
      ['cz', 'التشيك', '420'], ['gm', 'غامبيا', '220'], ['eg', 'مصر', '20'], ['xx', 'دولة تجريبية', '2050'],
      ['sa', 'السعودية', '966'], ['ae', 'الإمارات', '971'], ['jo', 'الأردن', '962'], ['bh', 'البحرين', '973'],
    ].map(([value, label, code]) => ({ value, label, endText: `+${code}`, searchKeys: [code, `+${code}`] }));
    render(<Dropdown label="رمز الدولة" options={codes} value={null} onChange={() => {}} emptyText="-" />);
    await userEvent.click(trigger());
    await userEvent.type(screen.getByLabelText('ابحث في رمز الدولة'), '20');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'مصر+20', 'دولة تجريبية+2050', 'التشيك+420', 'غامبيا+220',
    ]);
  });

  it('orders title matches the same way and hides the pinned divider while searching', async () => {
    const makes: DropdownOption[] = ['كيا موتورز', 'مازدا كيا', 'كيا', 'تويوتا', 'نيسان', 'هوندا', 'فورد', 'لكزس']
      .map((label, index) => ({ value: String(index), label, dividerBefore: index === 1 }));
    render(<Dropdown label="الصانع" options={makes} value={null} onChange={() => {}} emptyText="-" />);
    await userEvent.click(trigger());
    await userEvent.type(screen.getByLabelText('ابحث في الصانع'), 'كيا');
    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['كيا', 'كيا موتورز', 'مازدا كيا']);
    expect(options.some((option) => /dividerBefore/.test(option.className))).toBe(false);
  });

  it('highlights the first visible option when it matched by searchKeys, so Enter picks it (D-75)', async () => {
    const makes: DropdownOption[] = ['تويوتا', 'نيسان', 'هوندا', 'فورد', 'لكزس', 'كيا', 'مازدا', 'هيونداي']
      .map((label, index) => ({ value: String(index), label, searchKeys: [['Toyota', 'Nissan', 'Honda', 'Ford', 'Lexus', 'Kia', 'Mazda', 'Hyundai'][index]] }));
    function MakeField() {
      const [make, setMake] = useState<string | null>(null);
      return (
        <Dropdown label="الصانع" options={makes} value={make} onChange={setMake} emptyText="-"
          create={{ label: 'أخرى: اكتب اسم الصانع', labelForText: (text) => `أخرى: ${text}`, onCreate: () => {} }} />
      );
    }
    render(<MakeField />);
    await userEvent.click(trigger());
    const search = screen.getByLabelText('ابحث في الصانع');
    await userEvent.type(search, 'toyota');
    const toyota = screen.getByRole('option', { name: /تويوتا/ });
    expect(search).toHaveAttribute('aria-activedescendant', toyota.id);
    await userEvent.keyboard('{Enter}');
    expect(trigger()).toHaveTextContent('تويوتا');
  });
});
