import { useState } from "react";
import {
  ArrowRight, Bookmark, ChevronDown, ChevronRight, Globe2, Menu, Minus, Plus, Search,
  Share2, ShoppingBag, UserRound, X,
} from "lucide-react";

const iconSet = {
  search: Search,
  bag: ShoppingBag,
  user: UserRound,
  menu: Menu,
  close: X,
  chevron: ChevronRight,
  down: ChevronDown,
  plus: Plus,
  minus: Minus,
  arrow: ArrowRight,
  globe: Globe2,
  bookmark: Bookmark,
  share: Share2,
};

export function Icon({ name, size = 18, strokeWidth = 1.5 }) {
  const IconComponent = iconSet[name];
  if (!IconComponent) return null;
  return <IconComponent aria-hidden="true" size={size} strokeWidth={strokeWidth}/>;
}

export function IconButton({ label, name, onClick, children, className = "", disabled = false }) {
  return <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} onClick={onClick} disabled={disabled}>{children || <Icon name={name}/>}</button>;
}

export function PillButton({ children, variant = "light", onClick, className = "", type = "button", disabled = false, showArrow = true }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`pill-button pill-button--${variant} ${className}`}>{children}{showArrow && <Icon name="arrow" size={15}/>}</button>;
}

export function BlockButton({ children, onClick, className = "", type = "button", disabled = false }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`block-button ${className}`}>{children}<Icon name="arrow" size={15}/></button>;
}

export function TextField({ label, help, message, state = "default", className = "", ...inputProps }) {
  const messageId = inputProps.id ? `${inputProps.id}-message` : undefined;
  return <label className={`text-field text-field--${state} ${className}`}>
    <span>{label}</span>
    <input aria-describedby={messageId} aria-invalid={state === "error" || undefined} {...inputProps}/>
    {(message || help) && <small id={messageId}>{message || help}</small>}
  </label>;
}

export function StatusBadge({ children, tone = "neutral" }) {
  return <span className={`status-badge status-badge--${tone}`}>{children}</span>;
}

export function Drawer({ open, side = "right", title, onClose, children, wide = false }) {
  return <div className={`drawer-shell ${open ? "is-open" : ""}`} aria-hidden={!open}>
    <button className="drawer-backdrop" onClick={onClose} aria-label="Close panel" />
    <aside className={`drawer drawer--${side} ${wide ? "drawer--wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <header className="drawer__header"><span>{title}</span><IconButton label="Close" name="close" onClick={onClose}/></header>
      <div className="drawer__body">{children}</div>
    </aside>
  </div>;
}

export function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return <div className={`accordion ${open ? "is-open" : ""}`}>
    <button onClick={() => setOpen(!open)} aria-expanded={open}><span>{title}</span><Icon name={open ? "minus" : "plus"} size={16}/></button>
    {open && <div className="accordion__content">{children}</div>}
  </div>;
}

