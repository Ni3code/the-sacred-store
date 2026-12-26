import { markets } from "./markets.js";

// Older profiles may contain prefilled delivery records with reserved phone numbers.
export function isPlaceholderPhone(phone) {
  return /^910{7}10[1-4]$/.test(String(phone).replace(/\D/g, ""));
}

export function savedAddresses(addresses) {
  return Array.isArray(addresses) ? addresses.filter(a => a && !isPlaceholderPhone(a.phone)) : [];
}

export function addressErrors(values) {
  const errors = {};
  const field = name => values[name]?.trim() || "";
  const country = field("country");
  const india = country === "India";
  const dial = markets.find(m => m.country === country)?.dial ?? "";
  const phone = field("phone");
  const digits = phone.replace(/\D/g, "");
  if (!field("name")) errors.name = "Enter your full name.";
  if (!phone) errors.phone = "Enter your mobile number.";
  else if (!/^[0-9 .()\-]+$/.test(phone) || digits.length < 7 || digits.length + dial.length - 1 > 15) {
    errors.phone = "Enter a valid mobile number without the country code.";
  } else if (india && (digits.length !== 10 || isPlaceholderPhone(dial + digits))) errors.phone = "Enter a 10-digit mobile number.";
  if (india && !/^[1-9]\d{5}$/.test(field("postal"))) errors.postal = "Enter a valid 6-digit PIN code.";
  else if (country !== "United Arab Emirates" && !field("postal")) errors.postal = "Enter your postal code.";
  if (!field("building")) errors.building = india ? "Enter your house number or building name." : "Enter your street address.";
  if (india && !field("street")) errors.street = "Enter your area, street, sector or village.";
  if (["building", "street", "landmark"].map(field).filter(Boolean).join(", ").length > 180) {
    errors.building = "Shorten the address and landmark to 180 characters in total.";
  }
  if (!field("city")) errors.city = "Enter your town or city.";
  if (!["United Kingdom", "Singapore"].includes(country) && !field("state")) {
    errors.state = india ? "Choose your state." : "Enter your state or region.";
  }
  return errors;
}
