import { useState } from 'react';
import { ChevronLeft, Save, Trash2 } from 'lucide-react';
import { Button, Icon, RouteLoader, Spinner } from '../../src';
import { Example, Section } from '../Section';

export function ActionsSection() {
  const [saving, setSaving] = useState(false);
  function save() {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 2500);
  }
  return (
    <Section id="actions" title="الأزرار والتحميل">
      <Example name="Button: الأنواع">
        <div className="row">
          <Button icon={Save}>احفظ</Button>
          <Button variant="secondary">تعديل</Button>
          <Button variant="tertiary">إلغاء</Button>
          <Button variant="danger" icon={Trash2}>احذف</Button>
          <Button variant="dangerOutline" icon={Trash2}>حذف</Button>
          <Button disabled>معطّل</Button>
        </div>
      </Example>
      <Example name="Button: المقاسات sm 36 · md 44 · lg 52">
        <div className="row">
          <Button size="sm">صغير</Button>
          <Button>متوسط</Button>
          <Button size="lg">كبير</Button>
        </div>
      </Example>
      <Example name="Button: التحميل (اضغط، والعرض لا يتغير)">
        <div className="row">
          <Button icon={Save} loading={saving} onClick={save}>{saving ? 'جارٍ الحفظ' : 'احفظ'}</Button>
          <Button size="lg" loading>جارٍ الرفع</Button>
        </div>
      </Example>
      <Example name="Spinner: 16 · 20 · 24 · 32">
        <div className="row"><Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" /><Spinner size="xl" label="تحميل" /></div>
      </Example>
      <Example name="RouteLoader: section · page">
        <div className="row"><RouteLoader label="جارٍ تحميل السجل…" /><RouteLoader size="page" label="جارٍ رفع الملف…" /></div>
      </Example>
      <Example name="Icon: اتجاهية تنعكس في RTL">
        <div className="row"><Icon icon={ChevronLeft} directional label="رجوع" /></div>
      </Example>
    </Section>
  );
}
