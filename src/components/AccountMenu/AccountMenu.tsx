import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { classNames } from '../../utils/classNames';
import styles from './AccountMenu.module.css';

export interface AccountMenuItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
}

export interface AccountMenuProps {
  /** Full name: the avatar letter and the menu header. The button shows the first name. */
  name: string;
  email: string;
  /** e.g. «الملف التعريفي», «تسجيل الخروج». */
  items: AccountMenuItem[];
  /** Accessible name of the button, e.g. «قائمة الحساب». */
  label: string;
}

/** Account button for the top bar (avatar + first name + chevron) and its menu (240 wide, name and email header). */
export function AccountMenu({ name, email, items, label }: AccountMenuProps) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const firstName = name.trim().split(/\s+/)[0];

  useEffect(() => {
    if (!open) return;
    itemRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [open]);

  function openMenu(index: number) {
    setFocusIndex(index);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(event.key === 'ArrowDown' ? 0 : items.length - 1);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = items.length - 1;
    if (event.key === 'ArrowDown') { event.preventDefault(); setFocusIndex((index) => (index >= last ? 0 : index + 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setFocusIndex((index) => (index <= 0 ? last : index - 1)); }
    else if (event.key === 'Home') { event.preventDefault(); setFocusIndex(0); }
    else if (event.key === 'End') { event.preventDefault(); setFocusIndex(last); }
    else if (event.key === 'Escape') { event.preventDefault(); closeMenu(); }
    else if (event.key === 'Tab') setOpen(false);
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef}
        type="button"
        className={classNames(styles.button, open && styles.buttonOpen)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? closeMenu() : openMenu(0))}
        onKeyDown={handleButtonKeyDown}
      >
        <Avatar name={name} />
        <span className={styles.firstName}>{firstName}</span>
        <Icon icon={ChevronDown} size="md" className={classNames(styles.chevron, open && styles.chevronOpen)} />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label={label} className={styles.menu} onKeyDown={handleMenuKeyDown}>
          <div className={styles.header} role="presentation">
            <strong className={styles.name}>{name}</strong>
            <bdi className={styles.email}>{email}</bdi>
          </div>
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={(element) => { itemRefs.current[index] = element; }}
              type="button"
              role="menuitem"
              tabIndex={index === focusIndex ? 0 : -1}
              className={styles.item}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              <Icon icon={item.icon} size="md" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
