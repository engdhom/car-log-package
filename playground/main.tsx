import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from '../src';
import { ActionsSection } from './sections/ActionsSection';
import { FieldsSection } from './sections/FieldsSection';
import { ChoicesSection } from './sections/ChoicesSection';
import { DisplaySection } from './sections/DisplaySection';
import { FeedbackSection } from './sections/FeedbackSection';
import './playground.css';

const SECTIONS = [
  { id: 'actions', label: 'الأزرار' },
  { id: 'fields', label: 'الحقول' },
  { id: 'choices', label: 'الاختيارات' },
  { id: 'display', label: 'العرض' },
  { id: 'feedback', label: 'التنبيهات' },
];

function Playground() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <>
      <header className="top">
        <strong><bdi>@carlog/ui-package</bdi> · صفحة العرض</strong>
        <nav>{SECTIONS.map((section) => <a key={section.id} href={`#${section.id}`}>{section.label}</a>)}</nav>
        <button type="button" className="plain" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
        </button>
      </header>
      <main className="content">
        <ActionsSection />
        <FieldsSection />
        <ChoicesSection />
        <DisplaySection />
        <FeedbackSection />
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <Playground />
    </ToastProvider>
  </StrictMode>,
);
