import { useState } from 'react';
import { Car, LogOut, Plus, User } from 'lucide-react';
import { AccountMenu, Avatar, Button, Card, EMPTY_PLATE, EmptyState, PlateInput, PlateTag, ProgressBar, useToast, type PlateValue } from '../../src';
import { Example, Section, Value } from '../Section';

export function DisplaySection() {
  const { showToast } = useToast();
  const [plate, setPlate] = useState<PlateValue>({ letters: 'بحد', digits: '4821' });
  const [newPlate, setNewPlate] = useState<PlateValue>(EMPTY_PLATE);
  return (
    <Section id="display" title="العرض">
      <Example name="AccountMenu: الأسهم، Esc، Home/End">
        <div className="row end">
          <AccountMenu label="قائمة الحساب" name="عبدالله محمد" email="user@example.com" items={[
            { label: 'الملف التعريفي', icon: User, onSelect: () => showToast({ message: 'الملف التعريفي' }) },
            { label: 'تسجيل الخروج', icon: LogOut, onSelect: () => showToast({ message: 'تسجيل الخروج' }) },
          ]} />
        </div>
      </Example>
      <Example name="Avatar: 36 · 64">
        <div className="row"><Avatar name="عبدالله" /><Avatar name="سارة" size="lg" /></div>
      </Example>
      <Example name="Card: md 16 · lg 24 · بطاقة الإكمال">
        <Card>بطاقة بحشو 16</Card>
        <Card padding="lg">بطاقة بحشو 24</Card>
        <div className="completion">
          <strong>أكملت 3 من 5</strong>
          <ProgressBar value={3} max={5} size="md" label="أكملت 3 من 5" />
        </div>
      </Example>
      <Example name="ProgressBar: 6 · accent / warning / danger">
        <ProgressBar value={2} max={5} label="2 من 5" />
        <ProgressBar value={4} max={5} tone="warning" label="قريبًا" />
        <ProgressBar value={5} max={5} tone="danger" label="متأخرة" />
      </Example>
      <Example name="PlateInput: اكتب عربي أو إنجليزي، الصق «4821 BJD»، جرّب «ث»، Backspace في الأرقام الفارغة يرجع للحروف">
        <PlateInput label="رقم اللوحة" value={newPlate} onChange={setNewPlate} help="اكتب الحروف بالعربية أو الإنجليزية" />
        <PlateInput label="مكتملة" value={plate} onChange={setPlate} />
        <PlateInput label="بلا أرقام عند الحفظ" value={{ letters: 'بحد', digits: '' }} onChange={() => {}} error="أدخل أرقام اللوحة" />
        <PlateInput label="معطّل" value={{ letters: 'ه', digits: '7' }} onChange={() => {}} disabled />
        <Value>{JSON.stringify(newPlate)} · {JSON.stringify(plate)}</Value>
      </Example>
      <Example name="PlateTag: sm · lg">
        <div className="row"><PlateTag value={plate} /><PlateTag value={{ letters: 'ه', digits: '7' }} /><PlateTag value={plate} size="lg" /></div>
      </Example>
      <Example name="EmptyState داخل Card">
        <Card padding="lg">
          <EmptyState icon={Car} title="لم تضف أي مركبة بعد" description="أضف مركبتك لتحفظ بياناتها في مكان واحد."
            action={<Button size="lg" icon={Plus}>أضف مركبتك الأولى</Button>} />
        </Card>
      </Example>
    </Section>
  );
}
