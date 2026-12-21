import { useEffect, useId, useRef, type ReactNode } from 'react';
import styles from './Dialog.module.css';

export interface DialogProps {
  open: boolean;
  /** Called on Esc, a press on the backdrop, or by the app's own buttons. */
  onClose: () => void;
  title: ReactNode;
  /** Body text. Destructive dialogs say what will be lost. */
  children: ReactNode;
  /** Buttons, primary first (it lands on the start side): e.g. «غادر دون حفظ» (danger) then «ابقَ هنا» (secondary). */
  actions: ReactNode;
}

/** Modal dialog on the native <dialog>: focus stays inside, Esc closes, the page behind is inert. */
export function Dialog({ open, onClose, title, children, actions }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onCancel={(event) => {
        event.preventDefault(); // the app decides by updating `open`
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // press on the backdrop
      }}
    >
      <div className={styles.panel}>
        <h2 id={titleId} className={styles.title}>{title}</h2>
        <div id={bodyId} className={styles.body}>{children}</div>
        <div className={styles.actions}>{actions}</div>
      </div>
    </dialog>
  );
}
