import { markets } from "./markets.js";

export function deliveryMarket(account, shoppingMarket) {
  const country = account?.addresses?.[0]?.country ?? account?.country;
  return markets.find(market => market.country === country) ?? shoppingMarket;
}

export function receiptContact(account, address) {
  if (account?.method === "email" && account.value) return { channel:"email", value:account.value.trim() };
  const phone = account?.method === "whatsapp" && account.value ? account.value : address.phone;
  return { channel:"sms", value:"+" + phone.replace(/\D/g, "") };
}

export function maskContact({ channel, value }) {
  if (channel === "email") return value.slice(0, 1) + "•••" + value.slice(value.indexOf("@"));
  return "•••• " + value.slice(-4);
}
