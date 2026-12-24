// Preview records only. An explicitly emptied address book must stay empty.
export const sampleAddresses = [
  { label: "Home", name: "Aarav Mehta", street: "Flat 302, 18 Church Street, Ashok Nagar", city: "Bengaluru", state: "Karnataka", postal: "560001", country: "India", phone: "+91 00000 00101" },
  { label: "Work", name: "Aarav Mehta", street: "Suite 405, Cedar House, 12 Residency Road", city: "Bengaluru", state: "Karnataka", postal: "560025", country: "India", phone: "+91 00000 00102" },
  { label: "Parents’ home", name: "Mira Mehta", street: "Apartment 7B, 42 Palm Lane, Bandra West", city: "Mumbai", state: "Maharashtra", postal: "400050", country: "India", phone: "+91 00000 00103" },
  { label: "Studio", name: "Aarav Mehta", street: "Unit 9, The Courtyard, 8 Lake Road", city: "Pune", state: "Maharashtra", postal: "411001", country: "India", phone: "+91 00000 00104" },
];

export const demoOrders = [
  { number: "TS-0972", date: "22 Dec 2026", name: "Inner Quiet Heavyweight T-Shirt", variant: "Soft ivory · M", total: 90,
    image: "/images/account/inner-quiet.jpg", status: "In transit", delivery: "26 Dec 2026",
    shipment: { courier: "Delhivery", provider: "Shiprocket", awb: "DEMO-0972", trackingUrl: "https://www.shiprocket.in/shipment-tracking/" },
    address: sampleAddresses[0], shipping: 0, dispatched: "23 Dec", inTransit: "24 Dec" },
  { number: "TS-1048", date: "21 Oct 2026", name: "The Origin Oversized T-Shirt", variant: "Washed black · M", total: 95,
    image: "/images/account/the-origin.jpg", status: "Delivered", delivery: "25 Oct 2026",
    shipment: { courier: "Blue Dart", awb: "DEMO-1048", trackingUrl: "https://www.bluedart.com/tracking" },
    address: sampleAddresses[1], shipping: 0, dispatched: "23 Oct" },
];
