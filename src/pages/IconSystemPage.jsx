import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, CreditCard,
  Globe2, Grid2X2, Grid3X3, Heart, LogOut, Menu, Minus, Package, Plus, Search,
  ShoppingBag, SlidersHorizontal, Truck, UserRound, X,
} from "lucide-react";
import { DesignSystemLayout } from "../design-system/DesignSystemLayout";

const icons = [
  ["Search", Search], ["Bag", ShoppingBag], ["Account", UserRound], ["Menu", Menu], ["Close", X],
  ["Previous", ArrowLeft], ["Next", ArrowRight], ["Chevron", ChevronRight], ["Expand", ChevronDown],
  ["Add", Plus], ["Remove", Minus], ["Selected", Check], ["Wishlist", Heart], ["Region", Globe2],
  ["Filter", SlidersHorizontal], ["Grid 2", Grid2X2], ["Grid 3", Grid3X3], ["Order", Package],
  ["Delivery", Truck], ["Payment", CreditCard], ["Help", CircleHelp], ["Sign out", LogOut],
];

export function IconSystemPage({ navigate }) {
  return <DesignSystemLayout
    active="/design-system/icons"
    title="Ecommerce icons"
    description="A deliberate Lucide set for navigation, discovery, purchase and account journeys."
    navigate={navigate}
  >
    <section className="system-board icon-board">
      <header className="system-board__header"><div><p>Lucide · 1.5px stroke</p><h2>Essential set</h2></div><p>Icons support text and familiar controls. They never replace a label when the action may be ambiguous.</p></header>
      <div className="icon-grid">
        {icons.map(([name, IconComponent]) => <article key={name}><IconComponent size={22} strokeWidth={1.5}/><span>{name}</span></article>)}
      </div>
      <aside className="system-note"><strong>Usage rule</strong><p>16px inside compact controls, 18 to 20px in navigation, and 24px only for empty states or service cues. Always provide an accessible name for icon-only buttons.</p></aside>
    </section>
  </DesignSystemLayout>;
}
