import { useContext } from "react";
import { ArrowLeft, Bookmark, ChevronRight, LayoutGrid, MapPin, Package, Settings, ShoppingBag, UserRound } from "lucide-react";
import { MarketContext } from "../commerce/MarketPrice";
import { demoOrders } from "../../data/accountPreview";

const accountDestinations = [
  ["Orders", Package],
  ["Cart", ShoppingBag],
  ["Wishlist", Bookmark],
  ["Account details", UserRound],
  ["Delivery addresses", MapPin],
  ["Settings", Settings],
];

function items(count) {
  return count === 1 ? "1 item" : count + " items";
}

export function AccountBreadcrumbs({ section, onBack }) {
  const [, SectionIcon] = accountDestinations.find(([label]) => label === section);
  return <div className="profile-path">
    <button className="profile-link primary-link overview-back" type="button" aria-label="Back to overview" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true"/><span>Back</span>
    </button>
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <button type="button" onClick={onBack}>
        <LayoutGrid size={16} strokeWidth={1.5} aria-hidden="true"/>My account
      </button>
      <ChevronRight size={14} aria-hidden="true"/>
      <span aria-current="page">
        <SectionIcon size={16} strokeWidth={1.5} aria-hidden="true"/>{section}
      </span>
    </nav>
  </div>;
}

export function AccountOverview({ cartCount, savedCount, addressCount, onSelect, onOpenCart }) {
  const market = useContext(MarketContext);
  const inTransit = demoOrders.filter(order => order.status === "In transit").length;
  const summaries = {
    Orders: inTransit ? inTransit + " in transit" : "View order history",
    Cart: items(cartCount),
    Wishlist: items(savedCount),
    "Account details": "Edit your profile",
    "Delivery addresses": addressCount ? addressCount + " saved" : "Add an address",
    Settings: market.label,
  };

  return <section className="account-cards" aria-label="Account overview">
    {accountDestinations.map(([label, Icon]) => (
      <button type="button" key={label} onClick={label === "Cart" ? onOpenCart : () => onSelect(label)}
        aria-haspopup={label === "Cart" ? "dialog" : undefined}>
        <Icon size={23} strokeWidth={1.5} aria-hidden="true"/>
        <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true"/>
        <span>{label}</span>
        <small>{summaries[label]}</small>
      </button>
    ))}
  </section>;
}
