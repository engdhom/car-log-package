import {
  useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Field, frameStyles, helpId } from '../Field';
import { Icon } from '../Icon';
import { Spinner } from '../Spinner';
import { classNames } from '../../utils/classNames';
import { findMatch, matchRank } from '../../utils/searchText';
import styles from './Dropdown.module.css';

export interface DropdownOption {
  value: string;
  label: string;
  /** Second line in caption size, e.g. the workshop's district. */
  detail?: string;
  /** Leading icon shown in a 28 circle. */
  icon?: LucideIcon;
  /** Group label («ورش زرتها»). Groups show in the order they first appear. */
  group?: string;
  /**
   * Draws a divider line above this option: pinned options (e.g. «السعودية») come first in `options`, and the first
   * option after them gets `dividerBefore`.
   */
  dividerBefore?: boolean;
  /** Shorter text for the closed trigger, e.g. «+966» while the menu shows the country name. */
  triggerLabel?: string;
  /** Text on the end side of the option, left to right with tabular digits, e.g. the code «+966». */
  endText?: string;
  /** Extra strings the search matches, e.g. ['966', '+966']. */
  searchKeys?: string[];
}

/** Left to right for codes and Latin text, right to left for Arabic, so «+966» never shows as «966+». */
const textDirection = (text: string) => (/\p{Script=Arabic}/u.test(text) ? 'rtl' : 'ltr');

/** Best rank over the title and the search keys (0 exact, 1 starts with, 2 contains), or null when nothing matches. */
function optionRank(option: DropdownOption, query: string): number | null {
  const ranks = [option.label, ...(option.searchKeys ?? [])]
    .map((text) => matchRank(text, query))
    .filter((rank): rank is 0 | 1 | 2 => rank !== null);
  return ranks.length ? Math.min(...ranks) : null;
}

/** Matching options, exact matches first, then those that start with the query, then the rest; ties keep the given order. */
function searchOptions(options: DropdownOption[], query: string): DropdownOption[] {
  return options
    .map((option, index) => ({ option, index, rank: optionRank(option, query) }))
    .filter((entry): entry is { option: DropdownOption; index: number; rank: number } => entry.rank !== null)
    .sort((first, second) => first.rank - second.rank || first.index - second.index)
    .map((entry) => entry.option);
}

interface DropdownBaseProps {
  label: string;
  /** Hides the label on screen; screen readers still read it. */
  hideLabel?: boolean;
  options: DropdownOption[];
  placeholder?: string;
  help?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  /** Shows the spinner and «جارٍ البحث…» in the menu. */
  loading?: boolean;
  /** One centred line when nothing matches. */
  emptyText: string;
  /** Minimum menu width in px when the menu should be wider than the trigger (e.g. 280 for the country code). */
  menuMinWidth?: number;
  /** Called with the search text, e.g. to load options from the server. Local filtering still applies. */
  onSearchChange?: (text: string) => void;
  /** Adds a footer to create a new item from the menu (only where the list belongs to the user). */
  create?: {
    /** «أضف ورشة جديدة» */
    label: string;
    /** With no results: (text) => `أضف "${text}" كورشة جديدة` */
    labelForText: (text: string) => string;
    onCreate: (text: string) => void;
  };
}

interface SingleProps extends DropdownBaseProps {
  multiple?: false;
  value: string | null;
  onChange: (value: string) => void;
  /** For optional fields: shows a clear × before the chevron while a value is chosen. */
  onClear?: () => void;
}

interface MultipleProps extends DropdownBaseProps {
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
}

export type DropdownProps = SingleProps | MultipleProps;

const CREATE_ITEM = '__create__';
const TYPEAHEAD_RESET_MS = 600;

/** CarLog dropdown: single or multi select, search from 8 options, groups, create from the menu. Replaces the native select. */
export function Dropdown(props: DropdownProps) {
  const { label, hideLabel, menuMinWidth, options, placeholder, help, error, disabled = false, loading = false, emptyText, onSearchChange, create } = props;
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const listId = `${baseId}-list`;
  const optionId = (value: string) => `${baseId}-option-${value}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', timer: 0 });

  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState<string | null>(null);

  const selectedValues = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const hasSearch = options.length >= 8;

  const visibleOptions = useMemo(
    () => (hasSearch && query ? searchOptions(options, query) : options),
    [options, query, hasSearch],
  );
  const showCreate = Boolean(create) && !loading;
  const navigableItems = [...(loading ? [] : visibleOptions.map((option) => option.value)), ...(showCreate ? [CREATE_ITEM] : [])];

  const groups = useMemo(() => {
    const byGroup = new Map<string, DropdownOption[]>();
    for (const option of visibleOptions) {
      const key = option.group ?? '';
      byGroup.set(key, [...(byGroup.get(key) ?? []), option]);
    }
    return [...byGroup.entries()];
  }, [visibleOptions]);

  // Close on a press outside the component.
  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open || !highlighted) return;
    const element = document.getElementById(highlighted === CREATE_ITEM ? `${baseId}-create` : optionId(highlighted));
    element?.scrollIntoView({ block: 'nearest' });
  }, [highlighted, open]);

  function openMenu() {
    if (disabled) return;
    const rectangle = triggerRef.current?.getBoundingClientRect();
    if (rectangle) {
      const menuSpace = 320 + 60;
      setOpenAbove(window.innerHeight - rectangle.bottom < menuSpace && rectangle.top > window.innerHeight - rectangle.bottom);
    }
    setQuery('');
    setHighlighted(selectedValues[0] ?? options[0]?.value ?? (create ? CREATE_ITEM : null));
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  // Focus the search box when it appears.
  useEffect(() => {
    if (open && hasSearch) searchRef.current?.focus();
  }, [open, hasSearch]);

  function choose(value: string) {
    if (value === CREATE_ITEM) {
      create?.onCreate(query.trim());
      closeMenu();
      return;
    }
    if (props.multiple) {
      const next = props.value.includes(value) ? props.value.filter((item) => item !== value) : [...props.value, value];
      props.onChange(next);
      setHighlighted(value);
    } else {
      props.onChange(value);
      closeMenu();
    }
  }

  function removeChoice(value: string) {
    if (props.multiple) props.onChange(props.value.filter((item) => item !== value));
  }

  function moveHighlight(step: number | 'first' | 'last') {
    if (navigableItems.length === 0) return;
    const current = highlighted ? navigableItems.indexOf(highlighted) : -1;
    const next = step === 'first' ? 0
      : step === 'last' ? navigableItems.length - 1
      : Math.min(Math.max(current + step, 0), navigableItems.length - 1);
    setHighlighted(navigableItems[next]);
  }

  function jumpByTypeahead(character: string) {
    window.clearTimeout(typeahead.current.timer);
    typeahead.current.text += character;
    typeahead.current.timer = window.setTimeout(() => { typeahead.current.text = ''; }, TYPEAHEAD_RESET_MS);
    const match = options.find((option) => findMatch(option.label, typeahead.current.text) === 0);
    if (match) setHighlighted(match.value);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openMenu();
      } else if (event.key === 'Backspace' && props.multiple && props.value.length > 0) {
        // Backspace on the closed trigger removes the last chip.
        removeChoice(props.value[props.value.length - 1]);
      } else if (event.key.length === 1 && hasSearch && !event.metaKey && !event.ctrlKey) {
        // Typing on the closed trigger opens the menu and starts the search.
        openMenu();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); moveHighlight(1); break;
      case 'ArrowUp': event.preventDefault(); moveHighlight(-1); break;
      case 'Home': if (!hasSearch) { event.preventDefault(); moveHighlight('first'); } break;
      case 'End': if (!hasSearch) { event.preventDefault(); moveHighlight('last'); } break;
      case 'Enter': event.preventDefault(); if (highlighted) choose(highlighted); break;
      case 'Escape': event.preventDefault(); closeMenu(); break;
      case 'Tab': setOpen(false); break;
      case ' ':
        if (!hasSearch) { event.preventDefault(); if (highlighted) choose(highlighted); }
        break;
      default:
        if (!hasSearch && event.key.length === 1 && !event.metaKey && !event.ctrlKey) jumpByTypeahead(event.key);
    }
  }

  function handleSearch(text: string) {
    setQuery(text);
    onSearchChange?.(text);
    // Same match and order as the visible list (title or searchKeys), so Enter picks the first option shown.
    const firstMatch = text ? searchOptions(options, text)[0] : undefined;
    setHighlighted(firstMatch?.value ?? (create ? CREATE_ITEM : null));
  }

  const selectedOptions = selectedValues
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is DropdownOption => Boolean(option));
  const activeDescendant = open && highlighted
    ? (highlighted === CREATE_ITEM ? `${baseId}-create` : optionId(highlighted))
    : undefined;
  const describedBy = error ?? help ? helpId(triggerId) : undefined;
  const createText = query.trim();
  // A short trigger label («+966») alone is not enough for screen readers: name the choice in full.
  const singleChoice = !props.multiple ? selectedOptions[0] : undefined;
  const triggerAriaLabel = singleChoice?.triggerLabel ? `${label}: ${singleChoice.label} ${singleChoice.triggerLabel}` : undefined;

  return (
    <Field controlId={triggerId} label={label} hideLabel={hideLabel} help={help} error={error} labelAsText>
      <div
        ref={rootRef}
        className={styles.root}
        style={menuMinWidth ? ({ '--dropdown-min-width': `${menuMinWidth}px` } as CSSProperties) : undefined}
      >
        <div
          ref={triggerRef}
          id={triggerId}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={triggerAriaLabel ? undefined : `${triggerId}-label`}
          aria-label={triggerAriaLabel}
          aria-describedby={describedBy}
          aria-expanded={open}
          aria-controls={listId}
          aria-haspopup="listbox"
          aria-activedescendant={hasSearch ? undefined : activeDescendant}
          aria-invalid={error ? true : undefined}
          aria-disabled={disabled || undefined}
          className={classNames(
            frameStyles.frame, styles.trigger, open && frameStyles.open,
            Boolean(error) && frameStyles.invalid, disabled && frameStyles.disabled,
          )}
          onClick={() => (open ? closeMenu() : openMenu())}
          onKeyDown={handleKeyDown}
        >
          <div className={styles.value}>
            {selectedOptions.length === 0 && <span className={styles.placeholder}>{placeholder}</span>}
            {singleChoice && (
              singleChoice.triggerLabel
                ? <bdi className={classNames(styles.single, styles.tabular)} dir={textDirection(singleChoice.triggerLabel)}>{singleChoice.triggerLabel}</bdi>
                : <span className={styles.single}>{singleChoice.label}</span>
            )}
            {props.multiple && selectedOptions.length > 0 && (
              <Chips options={selectedOptions} disabled={disabled} onRemove={removeChoice} />
            )}
          </div>
          {!props.multiple && props.onClear && props.value !== null && !disabled && (
            <button
              type="button"
              className={styles.clear}
              aria-label={`مسح ${label}`}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                if (!props.multiple) props.onClear?.();
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <Icon icon={X} size="md" />
            </button>
          )}
          <Icon icon={ChevronDown} size="md" className={classNames(styles.chevron, open && styles.chevronOpen)} />
        </div>

        {open && (
          <div className={classNames(styles.menu, openAbove && styles.above)}>
            {hasSearch && (
              <div className={styles.search}>
                <Icon icon={Search} size="sm" />
                <input
                  ref={searchRef}
                  className={styles.searchInput}
                  type="text"
                  role="combobox"
                  aria-label={`ابحث في ${label}`}
                  aria-expanded={open}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeDescendant}
                  value={query}
                  onChange={(event) => handleSearch(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
            )}

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={`${triggerId}-label`}
              aria-multiselectable={props.multiple || undefined}
              className={styles.list}
            >
              {loading && (
                <li className={styles.state} role="presentation">
                  <Spinner size="md" />
                  <span>جارٍ البحث…</span>
                </li>
              )}
              {!loading && visibleOptions.length === 0 && (
                <li className={styles.state} role="presentation">{emptyText}</li>
              )}
              {!loading && groups.map(([group, groupOptions]) => (
                <li key={group || 'ungrouped'} role="presentation">
                  {group && <div className={styles.groupLabel} id={`${baseId}-group-${group}`}>{group}</div>}
                  <ul role="group" aria-labelledby={group ? `${baseId}-group-${group}` : undefined} className={styles.groupList}>
                    {groupOptions.map((option) => {
                      const selected = selectedValues.includes(option.value);
                      return (
                        <li
                          key={option.value}
                          id={optionId(option.value)}
                          role="option"
                          aria-selected={selected}
                          className={classNames(
                            styles.option,
                            // Results are reordered while searching, so the pinned divider only shows on the full list.
                            option.dividerBefore && !(hasSearch && query) && styles.dividerBefore,
                            highlighted === option.value && styles.highlighted,
                            selected && styles.selected,
                          )}
                          onPointerMove={() => setHighlighted(option.value)}
                          onPointerDown={(event) => event.preventDefault()}
                          onClick={() => choose(option.value)}
                        >
                          {props.multiple && (
                            <span className={classNames(styles.checkbox, selected && styles.checkboxOn)} aria-hidden="true">
                              {selected && <Icon icon={Check} size="sm" />}
                            </span>
                          )}
                          {option.icon && (
                            <span className={styles.lead} aria-hidden="true"><Icon icon={option.icon} size="sm" /></span>
                          )}
                          <span className={styles.texts}>
                            <span className={styles.title}><Highlighted text={option.label} query={hasSearch ? query : ''} /></span>
                            {option.detail && <span className={styles.detail}>{option.detail}</span>}
                          </span>
                          {option.endText && (
                            <bdi className={styles.endText} dir={textDirection(option.endText)}>{option.endText}</bdi>
                          )}
                          {!props.multiple && selected && <Icon icon={Check} size="md" className={styles.check} />}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>

            {showCreate && create && (
              <div
                id={`${baseId}-create`}
                role="option"
                aria-selected={false}
                className={classNames(styles.create, highlighted === CREATE_ITEM && styles.highlighted)}
                onPointerMove={() => setHighlighted(CREATE_ITEM)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(CREATE_ITEM)}
              >
                <Icon icon={Plus} size="md" />
                <span>{visibleOptions.length === 0 && createText ? create.labelForText(createText) : create.label}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Field>
  );
}

/** The matching part of an option title: bold with an amber underline. */
function Highlighted({ text, query }: { text: string; query: string }) {
  const start = findMatch(text, query.trim());
  if (start < 0) return <>{text}</>;
  const end = start + query.trim().length;
  return (
    <>
      {text.slice(0, start)}
      <mark className={styles.match}>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

/** Chosen items as chips; at most 2 lines, then a +N chip. */
function Chips({ options, disabled, onRemove }: { options: DropdownOption[]; disabled: boolean; onRemove: (value: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(options.length);
  const [, setMeasureRound] = useState(0);

  // Start from all chips whenever the choices change, then drop chips until everything fits in 2 lines.
  useLayoutEffect(() => setVisibleCount(options.length), [options]);
  // A width change (window resize) also starts over.
  useEffect(() => {
    const container = containerRef.current?.parentElement;
    if (!container) return;
    let lastWidth = container.clientWidth;
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === lastWidth) return;
      lastWidth = container.clientWidth;
      setVisibleCount(options.length);
      setMeasureRound((round) => round + 1); // re-measure even when the count is already the full list
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [options]);
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const fitsInTwoLines = container.scrollHeight <= container.clientHeight + 1;
    if (!fitsInTwoLines && visibleCount > 1) setVisibleCount(visibleCount - 1);
  });

  const hiddenCount = options.length - visibleCount;
  return (
    <div ref={containerRef} className={styles.chips}>
      {options.slice(0, visibleCount).map((option) => (
        <span key={option.value} className={styles.chip}>
          {option.label}
          {!disabled && (
            <button
              type="button"
              className={styles.chipRemove}
              aria-label={`إزالة ${option.label}`}
              tabIndex={-1}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => { event.stopPropagation(); onRemove(option.value); }}
            >
              <Icon icon={X} size="sm" />
            </button>
          )}
        </span>
      ))}
      {hiddenCount > 0 && <span className={styles.chip} dir="ltr">+{hiddenCount}</span>}
    </div>
  );
}
