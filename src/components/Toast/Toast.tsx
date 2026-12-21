import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CircleCheck } from 'lucide-react';
import { Icon } from '../Icon';
import styles from './Toast.module.css';

const DURATION_MS = 4000;

export interface ToastOptions {
  message: string;
  /** Optional action link, e.g. «تراجع». */
  action?: { label: string; onClick: () => void };
}

interface ShownToast extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** Shows a temporary message for 4 s, one at a time (a new one replaces the old). Call from any child. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}

/** Wrap the app once. Toasts appear in the bottom corner on the start side. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ShownToast | null>(null);
  const nextId = useRef(0);

  const showToast = useCallback((options: ToastOptions) => {
    nextId.current += 1;
    setToast({ ...options, id: nextId.current });
  }, []);
  const hideToast = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {toast && <ToastMessage key={toast.id} toast={toast} onDone={hideToast} />}
      </div>
    </ToastContext.Provider>
  );
}

function ToastMessage({ toast, onDone }: { toast: ShownToast; onDone: () => void }) {
  const [paused, setPaused] = useState(false);

  // Hover or keyboard focus pauses the timer, so the message can be read and its action reached.
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(onDone, DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [paused, onDone]);

  return (
    <div
      className={styles.toast}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon icon={CircleCheck} size="md" />
      <span className={styles.message}>{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            toast.action?.onClick();
            onDone();
          }}
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}
