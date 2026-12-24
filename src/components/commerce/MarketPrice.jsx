import { createContext, useContext } from "react";
import { markets, unitPrice } from "../../data/markets";

export const MarketContext = createContext(markets[0]);

export function MarketPrice({ product }) {
  const market = useContext(MarketContext);
  return market.format(unitPrice(product, market));
}
