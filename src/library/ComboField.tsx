// From PhotoMatch's app/src/ComboField.tsx at its commit 342e5af (plan step 5.2, record 0014): the design system's controls imported from beside it.
// A filter field: type a value, or choose one of the folder's own from the list below it.
// Empty means Any, and the circled × inside it goes back to Any. An empty field shows, in grey,
// its hint: the folder's own bound, such as its earliest day (plan step 2.47); else "Any".
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../Button";
import { Field } from "../Field";
import { Icon } from "../Icon";

interface Props<T> {
  /** For screen readers, and the self-check. */
  name: string;
  value: T | null;
  options: T[];
  format: (value: T) => string;
  /** A typed value, or `null` if it isn't one. */
  parse: (text: string) => T | null;
  onChange: (value: T | null) => void;
  /** Shown in grey while the field is empty, where it would say "Any". It filters nothing. */
  hint?: string;
}

export function ComboField<T>({ name, value, options, format, parse, onChange, hint }: Props<T>) {
  /** What's typed, while the field is being edited. */
  const [text, setText] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Set while the field gives up the focus itself, so leaving it doesn't take what's typed again. */
  const finishing = useRef(false);
  const editing = text !== null;
  const shown = value === null ? "" : format(value);

  // While typing something new, list the values that contain it; otherwise list them all.
  const listed = editing && text.trim() && text !== shown ? options.filter((o) => format(o).toLowerCase().includes(text.trim().toLowerCase())) : options;

  /** Ends the editing, with a new value or none, and hands the keys back to the app. */
  const finish = (next?: { value: T | null }) => {
    if (next) onChange(next.value);
    setText(null);
    setInvalid(false);
    finishing.current = true;
    inputRef.current?.blur();
    finishing.current = false;
  };

  /** Takes what's typed: empty is Any; a value not understood stays, marked, to fix. */
  const commitTyped = () => {
    if (!editing || text === shown) return finish();
    if (!text.trim()) return finish({ value: null });
    const parsed = parse(text);
    if (parsed === null) return setInvalid(true);
    finish({ value: parsed });
  };

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((a) => Math.min(listed.length - 1, Math.max(-1, a + step)));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active >= 0 && listed[active] !== undefined) finish({ value: listed[active] });
      else commitTyped();
    } else if (event.key === "Escape") {
      event.preventDefault();
      finish();
    }
  }

  return (
    <div className={`combo${invalid ? " invalid" : ""}`}>
      <Field
        ref={inputRef}
        type="text"
        aria-label={name}
        data-check={name}
        placeholder={hint ?? "Any"}
        spellCheck={false}
        autoComplete="off"
        value={editing ? text : shown}
        onFocus={(e) => {
          setText(shown);
          setActive(-1);
          e.currentTarget.select();
        }}
        onChange={(e) => {
          setText(e.target.value);
          setActive(-1);
          setInvalid(false);
        }}
        onBlur={() => {
          if (finishing.current || !editing) return;
          // Leaving takes what's typed; a value not understood puts back the one before.
          const parsed = text.trim() ? parse(text) : null;
          if (text !== shown && (parsed !== null || !text.trim())) onChange(parsed);
          setText(null);
          setInvalid(false);
        }}
        onKeyDown={onKeyDown}
      />
      {value !== null && !editing ? (
        <ClearButton name={name} onClear={() => onChange(null)} />
      ) : (
        <Icon name="chevron-down" className="combo-arrow" />
      )}
      {editing && listed.length > 0 && (
        <OptionList anchor={inputRef} labels={listed.map(format)} active={active} onChoose={(i) => finish({ value: listed[i] })} />
      )}
    </div>
  );
}

/** A circled ×, to clear a filter back to Any. */
export function ClearButton({ name, onClear }: { name: string; onClear: () => void }) {
  return (
    <Button variant="quiet" className="clear" aria-label={`Clear ${name}`} title="Back to Any" data-check={`clear-${name}`} onPress={() => onClear()}>
      <svg viewBox="0 0 16 16" aria-hidden>
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </Button>
  );
}

/** The values to choose from, under the field. Placed on the page itself, so the panel's
 * scrolling never cuts it off. */
function OptionList(props: { anchor: React.RefObject<HTMLInputElement | null>; labels: string[]; active: number; onChoose: (i: number) => void }) {
  const { anchor, labels, active, onChoose } = props;
  const [place, setPlace] = useState<React.CSSProperties>({ visibility: "hidden" });
  const listRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const field = anchor.current?.parentElement?.getBoundingClientRect();
    if (!field) return;
    const below = window.innerHeight - field.bottom - 8;
    const height = Math.min(listRef.current?.scrollHeight ?? 0, 240);
    const up = below < height && field.top > below;
    setPlace({ left: field.left, width: field.width, ...(up ? { bottom: window.innerHeight - field.top + 2 } : { top: field.bottom + 2 }) });
  }, [anchor, labels.length]);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // The list stays where it opened, so scrolling the panel under it closes it.
  useEffect(() => {
    const close = (e: Event) => listRef.current?.contains(e.target as Node) || anchor.current?.blur();
    window.addEventListener("scroll", close, true);
    return () => window.removeEventListener("scroll", close, true);
  }, [anchor]);

  return (
    <ul ref={listRef} className="combo-list pu-popover" role="listbox" style={place}>
      {labels.map((label, i) => (
        <li
          key={label}
          role="option"
          aria-selected={i === active}
          className="pu-listbox-item"
          data-focused={i === active || undefined}
          // Chosen before the field loses the focus.
          onMouseDown={(e) => {
            e.preventDefault();
            onChoose(i);
          }}
        >
          {label}
        </li>
      ))}
    </ul>
  );
}
