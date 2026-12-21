import { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { AccountMenu, Avatar, Card, PlateInput, PlateTag, ProgressBar, useToast } from '../../src';
import { Example, Section, Value } from '../Section';

export function DisplaySection() {
  const { showToast } = useToast();
  const [plate, setPlate] = useState('BJD 4821');
  const [newPlate, setNewPlate] = useState('');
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
      <Example name="PlateInput: اكتب عربي أو إنجليزي، الصق «4821 BJD»، جرّب «ث»">
        <PlateInput label="رقم اللوحة" value={plate} onChange={setPlate} help="كما يظهر على لوحة المركبة" />
        <PlateInput label="لوحة جديدة" value={newPlate} onChange={setNewPlate} />
        <PlateInput label="معطّل" value="KSA 12" onChange={() => {}} disabled />
        <Value>{JSON.stringify(plate)} · {JSON.stringify(newPlate)}</Value>
      </Example>
      <Example name="PlateTag">
        <div className="row"><PlateTag value={plate} /><PlateTag value="H 7" /></div>
      </Example>
    </Section>
  );
}
