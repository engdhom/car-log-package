import type { ReactNode } from 'react';

/** One titled block of examples. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="section">
      <h2>{title}</h2>
      <div className="examples">{children}</div>
    </section>
  );
}

/** A labelled example inside a section. */
export function Example({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="example">
      <span className="example-name">{name}</span>
      {children}
    </div>
  );
}

/** Shows the current value of a component, so QA can see what is stored. */
export function Value({ children }: { children: ReactNode }) {
  return <code className="value" dir="ltr">{children}</code>;
}
