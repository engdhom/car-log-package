import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { classNames } from '../../utils/classNames';
import styles from './Dialog.module.css';

export interface DialogProps {
  open: boolean;
  /** Called on Esc and a press on the backdrop: make it do what the safe button does. */
  onClose: () => void;
  title: ReactNode;
  /** Body text. Destructive dialogs say what will be lost. */
  children: ReactNode;
  /** Buttons, primary first (it lands on the start side): e.g. «غادر دون حفظ» (danger) then «ابقَ هنا» (secondary). */
  actions: ReactNode;
  /**
   * Button that takes focus when the dialog opens. By default the first action that is not a danger button
   * («ابقَ هنا», «إلغاء»), so Enter never loses data; with no danger button that is the primary. Pass a ref when the
   * data-losing choice is not a danger button, e.g. focus «راجع القراءة» in the lower odometer dialog.
   * A field inside the body with autoFocus (OtpInput) takes focus before the safe button.
   */
  initialFocus?: RefObject<HTMLElement | null>;
  /** `default` 400 · `wide` 448, for an 8-digit OTP row such as the FR-14 transfer code. */
  width?: 'default' | 'wide';
}

const DESTRUCTIVE_VARIANTS = ['danger', 'dangerOutline'];

/** First action that is not destructive, so pressing Enter right away is always safe. */
function safeAction(actions: HTMLElement | null): HTMLElement | null {
  const buttons = Array.from(actions?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? []);
  return buttons.find((button) => !DESTRUCTIVE_VARIANTS.includes(button.dataset.variant ?? '')) ?? null;
}

/** Modal dialog on the native <dialog>: focus stays inside, Esc closes, the page behind is inert. */
export function Dialog({ open, onClose, title, children, actions, initialFocus, width = 'default' }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // A field marked to take focus (e.g. OtpInput autoFocus) wins over the safe button.
      const autoFocusField = dialog.querySelector<HTMLElement>('[data-autofocus]');
      (initialFocus?.current ?? autoFocusField ?? safeAction(actionsRef.current))?.focus();
    }
    if (!open && dialog.open) dialog.close();
    // Focus is set only when the dialog opens; a new initialFocus while open does not move it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={classNames(styles.dialog, width === 'wide' && styles.wide)}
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
        <div ref={actionsRef} className={styles.actions}>{actions}</div>
      </div>
    </dialog>
  );
}
