import { useState } from 'react';
import { DateField, NumberField, OtpInput, PasswordField, TextField, type Calendar } from '../../src';
import { Example, Section, Value } from '../Section';

export function FieldsSection() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [odometer, setOdometer] = useState<number | null>(1200);
  const [code, setCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(10);
  const [hourlyLimit, setHourlyLimit] = useState(false);
  const [calendar, setCalendar] = useState<Calendar>('hijri');
  const [lastService, setLastService] = useState<string | null>('2026-12-14');
  const [expiry, setExpiry] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Section id="fields" title="الحقول">
      <Example name="TextField: يحوّل ١٢٣ إلى 123 (D-32)">
        <TextField label="البريد الإلكتروني" type="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} help="جرّب كتابة أرقام عربية" />
        <Value>{JSON.stringify(email)}</Value>
      </Example>
      <Example name="TextField: خطأ · معطّل · وحدة">
        <TextField label="رقم الهيكل" defaultValue="JT12" error="أدخل رقم الهيكل كاملًا" />
        <TextField label="المبلغ" defaultValue="350" unit="ر.س" disabled />
      </Example>
      <Example name="hideLabel: حقلان تحت عنوان واحد «رقم الجوال»">
        <TextField label="رقم الجوال" hideLabel type="tel" dir="ltr" placeholder="5X XXX XXXX" help="العنوان مخفي على الشاشة، ويقرؤه قارئ الشاشة" />
      </Example>
      <Example name="PasswordField: لا يغيّر أي حرف">
        <PasswordField label="كلمة المرور" help="من 8 إلى 128 حرفًا، فيها حرف ورقم" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <Value>{JSON.stringify(password)}</Value>
      </Example>
      <Example name="NumberField: فواصل الآلاف">
        <NumberField label="قراءة العداد" value={odometer} onChange={setOdometer} unit="كم" />
        <Value>{String(odometer)}</Value>
      </Example>
      <Example name="OtpInput: 8 خانات، الصق 12345678، والعداد من الخادم">
        <OtpInput
          label="رمز التحقق"
          value={code}
          onChange={setCode}
          error={code === '00000000' ? 'الرمز غير صحيح. باقي محاولتان' : undefined}
          resendAvailableInSeconds={resendSeconds}
          resendDisabled={hourlyLimit}
          onResend={async () => {
            await new Promise((resolve) => window.setTimeout(resolve, 1200));
            setResendSeconds(120);
          }}
        />
        <label className="toggle"><input type="checkbox" checked={hourlyLimit} onChange={(event) => setHourlyLimit(event.target.checked)} /> حد الساعة (resendDisabled)</label>
        <Value>{JSON.stringify(code)} · 00000000 = خطأ</Value>
      </Example>
      <Example name="DateField: هجري / ميلادي، يُحفظ ميلادي">
        <DateField label="تاريخ آخر صيانة" value={lastService} onChange={setLastService} calendar={calendar} onCalendarChange={setCalendar} max={today} help="لا يقبل تاريخًا بعد اليوم" />
        <DateField label="تاريخ انتهاء الاستمارة" value={expiry} onChange={setExpiry} calendar={calendar} onCalendarChange={setCalendar} min={today} placeholder="اختر التاريخ" />
        <Value>{JSON.stringify({ calendar, lastService, expiry })}</Value>
      </Example>
    </Section>
  );
}
