import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export function OptionPicker({ className, label, listLabel, options, value, onChange, renderOption, renderValue = renderOption }) {
  const listId = useId();
  const trigger = useRef(null);
  const list = useRef(null);
  const [active, setActive] = useState(null);
  const [above, setAbove] = useState(false);
  const open = active !== null;

  function show(index = options.findIndex(item => item.value === value)) {
    const bounds = trigger.current.getBoundingClientRect();
    const below = window.innerHeight - bounds.bottom;
    setAbove(below < Math.min(300, options.length * 44 + 20) && bounds.top > below);
    setActive(index);
  }

  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (!trigger.current.contains(event.target) && !list.current?.contains(event.target)) setActive(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (open) list.current.children[active].scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function select(item) {
    onChange(item.value);
    setActive(null);
    trigger.current.focus({ preventScroll: true });
  }

  function handleKey(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      if (open) setActive((active + delta + options.length) % options.length);
      else show();
    } else if (open && event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      setActive(null);
    } else if (open && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      select(options[active]);
    } else if (open && ["Home", "End"].includes(event.key)) {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : options.length - 1);
    } else if (/^[a-z]$/i.test(event.key) && !event.metaKey && !event.ctrlKey) {
      const start = (active ?? options.findIndex(item => item.value === value)) + 1;
      for (let n = 0; n < options.length; n++) {
        const index = (start + n) % options.length;
        if (options[index].label[0].toLowerCase() === event.key.toLowerCase()) {
          show(index);
          break;
        }
      }
    }
  }

  return <div className={className}>
    <button ref={trigger} type="button" role="combobox" className={className + "__trigger"}
      aria-label={label} aria-expanded={open} aria-controls={listId} aria-haspopup="listbox"
      aria-activedescendant={open ? listId + "-" + active : undefined}
      onKeyDown={handleKey} onBlur={() => setActive(null)}
      onClick={() => open ? setActive(null) : show()}>
      {renderValue(options.find(item => item.value === value))}
      <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true"/>
    </button>
    {open && <ul id={listId} ref={list} role="listbox" aria-label={listLabel}
      className={className + "__list" + (above ? " " + className + "__list--above" : "")}
      onMouseDown={event => event.preventDefault()}>
      {options.map((item, index) => <li id={listId + "-" + index} key={item.label}
        role="option" aria-selected={item.value === value} data-active={index === active}
        onClick={() => select(item)}>
        {renderOption(item)}
        {item.value === value && <Check size={16} strokeWidth={1.75} aria-hidden="true"/>}
      </li>)}
    </ul>}
  </div>;
}
