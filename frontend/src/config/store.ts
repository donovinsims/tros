export const STORE = {
  name: "Pietro's Pizzeria",
  city: 'Roscoe, IL',
  address: '5724 Elevator Rd, Roscoe, IL 61073',
  phone: '(815) 623-2112',
  hours: [
    { days: 'Mon – Thu', hours: '10:00 AM – 9:45 PM' },
    { days: 'Fri – Sat', hours: '10:00 AM – 10:45 PM' },
    { days: 'Sun', hours: '10:00 AM – 9:45 PM' },
  ],
  taxRate: 0.0875,
  deliveryFeeCents: 500,
  menuDisclaimer: 'All prices are subject to change, plus tax and delivery. No substitutions.',
} as const;
