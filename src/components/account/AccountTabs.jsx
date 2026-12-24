import { ReceiptText, Route } from "lucide-react";

const orderTabs = [["Tracking", Route], ["Order details", ReceiptText]];

export function AccountTabs({ active, onSelect }) {
  return <div className="profile-nav" role="group" aria-label="Order information">
    {orderTabs.map(([label, Icon]) => <button key={label} type="button"
      aria-pressed={label === active} onClick={() => onSelect(label)}>
      <Icon size={16} strokeWidth={1.5} aria-hidden="true"/>
      {label}
    </button>)}
  </div>;
}
