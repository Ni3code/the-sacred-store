import { createContext, useContext } from "react";
import { variantPrice } from "../../data/medusa";
import { markets, unitPrice } from "../../data/markets";

export const MarketContext = createContext(markets[0]);

export function MarketPrice({ product, variant, size }) {
  const market = useContext(MarketContext);
  const amount = variant?.choices ? variantPrice(variant, size) : unitPrice(product, market);
  return amount == null ? null : market.format(amount);
}
