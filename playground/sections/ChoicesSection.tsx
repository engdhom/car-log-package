import { useState } from 'react';
import { Car, Wrench } from 'lucide-react';
import { Checkbox, Dropdown, OptionCards, Radio, Switch, type DropdownOption } from '../../src';
import { Example, Section, Value } from '../Section';

const workshops: DropdownOption[] = [
  { value: 'w1', label: 'ورشة الأمانة', detail: 'حي النسيم', icon: Wrench, group: 'ورش زرتها' },
  { value: 'w2', label: 'مركز تويوتا', detail: 'طريق الملك فهد', icon: Wrench, group: 'ورش زرتها' },
  { value: 'w3', label: 'ورشة الإتقان', detail: 'حي الملز', icon: Wrench, group: 'ورش أخرى' },
  { value: 'w4', label: 'بترومين', icon: Wrench, group: 'ورش أخرى' },
  { value: 'w5', label: 'ورشة السرعة', group: 'ورش أخرى' },
  { value: 'w6', label: 'ورشة الخليج', group: 'ورش أخرى' },
  { value: 'w7', label: 'كفرات الشرق', group: 'ورش أخرى' },
  { value: 'w8', label: 'ورشة النخبة', group: 'ورش أخرى' },
];
const services: DropdownOption[] = [
  { value: 'oil', label: 'تغيير الزيت', icon: Car },
  { value: 'tires', label: 'الإطارات' },
  { value: 'brakes', label: 'الفرامل' },
  { value: 'battery', label: 'البطارية' },
];
const countries: DropdownOption[] = [
  { value: 'sa', label: 'السعودية' },
  { value: 'ae', label: 'الإمارات', dividerBefore: true },
  { value: 'bh', label: 'البحرين' },
  { value: 'eg', label: 'مصر' },
];

const countryCodes: DropdownOption[] = [
  ['sa', 'المملكة العربية السعودية', '966'], ['ae', 'الإمارات', '971'], ['jo', 'الأردن', '962'], ['bh', 'البحرين', '973'],
  ['us', 'الولايات المتحدة', '1'], ['kw', 'الكويت', '965'], ['eg', 'مصر', '20'], ['ca', 'كندا', '1'],
].map(([value, label, code], index) => ({
  value, label, triggerLabel: `+${code}`, endText: `+${code}`, searchKeys: [code, `+${code}`], dividerBefore: index === 1,
}));

export function ChoicesSection() {
  const [workshop, setWorkshop] = useState<string | null>(null);
  const [service, setService] = useState<string | null>('tires');
  const [many, setMany] = useState<string[]>(['w1', 'w2', 'w3']);
  const [country, setCountry] = useState<string | null>('sa');
  const [countryCode, setCountryCode] = useState<string | null>('sa');
  const [engine, setEngine] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [notifications, setNotifications] = useState(true);
  return (
    <Section id="choices" title="الاختيارات">
      <Example name="Dropdown: بحث من 8 خيارات، مجموعات، إضافة جديدة">
        <Dropdown label="الورشة" placeholder="اختر الورشة" options={workshops} value={workshop} onChange={setWorkshop} emptyText="لا توجد ورشة بهذا الاسم"
          create={{ label: 'أضف ورشة جديدة', labelForText: (text) => `أضف "${text}" كورشة جديدة`, onCreate: (text) => window.alert(`create: ${text}`) }} />
        <Value>{JSON.stringify(workshop)}</Value>
      </Example>
      <Example name="Dropdown: بلا بحث (اكتب حرفًا للقفز)">
        <Dropdown label="نوع الصيانة" options={services} value={service} onChange={setService} emptyText="لا شيء" />
      </Example>
      <Example name="Dropdown: اختيار متعدد">
        <Dropdown label="ورش متعددة" multiple options={workshops} value={many} onChange={setMany} emptyText="لا شيء" />
        <Value>{JSON.stringify(many)}</Value>
      </Example>
      <Example name="Dropdown: زر المسح × · فاصل بعد السعودية · معطّل · تحميل وخطأ">
        <Dropdown label="الدولة" options={countries} value={country} onChange={setCountry} onClear={() => setCountry(null)} placeholder="غير محدد" emptyText="لا نتائج" />
        <Dropdown label="المنطقة" options={[]} value={null} onChange={() => {}} disabled placeholder="اختر الدولة أولًا" emptyText="-" />
        <Dropdown label="الورشة" options={[]} value={null} onChange={() => {}} loading emptyText="-" error="اختر الورشة" />
      </Example>
      <Example name="Dropdown: رمز الدولة (triggerLabel · endText · searchKeys · menuMinWidth 280)">
        <span className="example-name">رقم الجوال</span>
        <div className="row" dir="ltr" style={{ alignItems: 'flex-start' }}>
          <div style={{ inlineSize: 104 }}>
            <Dropdown label="رمز الدولة" hideLabel options={countryCodes} value={countryCode} onChange={setCountryCode}
              menuMinWidth={280} emptyText="لا توجد دولة بهذا الاسم أو الرمز" />
          </div>
        </div>
        <Value>{JSON.stringify(countryCode)}</Value>
      </Example>
      <Example name="OptionCards: نوع المحرك، أربع بطاقات تلتف صفين على الجوال (BUG-VEH-01)">
        <OptionCards label="نوع المحرك (اختياري)" options={[{ value: 'Petrol', label: 'بنزين' }, { value: 'Diesel', label: 'ديزل' }, { value: 'Hybrid', label: 'هايبرد' }, { value: 'Electric', label: 'كهربائي' }]} value={engine} onChange={setEngine} />
      </Example>
      <Example name="OptionCards: الجنس">
        <OptionCards label="الجنس" options={[{ value: 'male', label: 'ذكر' }, { value: 'female', label: 'أنثى' }]} value={gender} onChange={setGender}
          clear={{ label: 'مسح الاختيار', onClear: () => setGender(null) }} />
        <Value>{JSON.stringify(gender)}</Value>
      </Example>
      <Example name="Checkbox: الموافقة مع الروابط والخطأ">
        <Checkbox checked={consent} onChange={(event) => setConsent(event.target.checked)}
          error={submitted && !consent ? 'يجب الموافقة على الشروط وسياسة الخصوصية' : undefined}
          label={<>أوافق على <a href="#terms" target="_blank" rel="noreferrer">الشروط والأحكام</a> و<a href="#privacy" target="_blank" rel="noreferrer">سياسة الخصوصية</a></>} />
        <button type="button" className="plain" onClick={() => setSubmitted(true)}>أرسل النموذج</button>
      </Example>
      <Example name="Checkbox · Radio · Switch">
        <div className="row"><Checkbox label="تذكيري قبل الموعد" defaultChecked /><Checkbox label="معطّل" disabled /></div>
        <div className="row"><Radio name="calendar" label="هجري" defaultChecked /><Radio name="calendar" label="ميلادي" /><Radio name="other" label="معطّل" disabled /></div>
        <Switch label="الإشعارات" checked={notifications} onChange={(event) => setNotifications(event.target.checked)} />
      </Example>
    </Section>
  );
}
