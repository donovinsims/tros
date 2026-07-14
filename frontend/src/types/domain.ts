export type Cents = number;

export type CategoryId =
  | 'pizza'
  | 'broaster-chicken'
  | 'appetizers'
  | 'sandwiches'
  | 'dinners'
  | 'desserts'
  | 'family-trays'
  | 'lunch-specials';

export interface CategoryInfo {
  id: CategoryId;
  title: string;
  tagline: string;
  image: string;
  note?: string;
}

export interface SizePrice {
  label: string;
  price: Cents;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price?: Cents;
  sizes?: SizePrice[];
  requires24hNotice?: boolean;
  note?: string;
  image?: string;
}

export interface MenuSection {
  id: string;
  title?: string;
  subtitle?: string;
  items: MenuItem[];
}

export type PizzaStyle = 'thin' | 'thick' | 'pan' | 'stuffed';
export type PizzaSize = 's12' | 's14' | 's16' | 'gf10' | 'gfCauli10';

export interface PizzaStylePricing {
  base: Partial<Record<PizzaSize, Cents>>;
  topping: Partial<Record<PizzaSize, Cents>>;
}

export type SauceLevel = 'regular' | 'light' | 'extra';
export type CheeseLevel = 'normal' | 'extra' | 'none';
export type ToppingPlacement = 'left' | 'whole' | 'right';

export interface ToppingSelection {
  id: string;
  placement: ToppingPlacement;
}

export interface PizzaConfig {
  style: PizzaStyle;
  size: PizzaSize;
  sauce: SauceLevel;
  cheese: CheeseLevel;
  toppings: ToppingSelection[];
  specialInstructions?: string;
}

export interface CartLine {
  id: string;
  kind: 'pizza' | 'item';
  name: string;
  detail: string[];
  unitPrice: Cents;
  qty: number;
  config?: PizzaConfig;
  itemId?: string;
  requires24hNotice?: boolean;
}

export type CartLinePayload = Omit<CartLine, 'id'>;

export type AuthProvider = 'email' | 'google' | 'apple';

export interface User {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  zip: string;
}

export type FulfillmentType = 'pickup' | 'delivery';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'in_oven'
  | 'quality_check'
  | 'out_for_delivery'
  | 'ready_for_pickup'
  | 'delivered'
  | 'picked_up';

export interface OrderTotals {
  subtotal: Cents;
  tax: Cents;
  deliveryFee: Cents;
  tip: Cents;
  total: Cents;
}

export interface Order {
  id: string;
  userEmail: string;
  lines: CartLine[];
  totals: OrderTotals;
  fulfillment: FulfillmentType;
  address?: Address;
  deliveryInstructions?: string;
  status: OrderStatus;
  etaStart: string;
  etaEnd: string;
  createdAt: string;
  punchesEarned: number;
  idempotencyKey: string;
}

export interface LoyaltyCard {
  punches: number;
  rawPunches: number;
  target: number;
  rewardLabel: string;
  rewardAvailable: boolean;
  redemptions: number;
}

export interface HomeSpecial {
  id: string;
  title: string;
  subtitle: string;
  price: Cents;
  image: string;
}

export interface LastOrderSummary {
  id: string;
  title: string;
  lines: string[];
  total: Cents;
  orderedLabel: string;
  image: string;
  cartLines: CartLinePayload[];
}

export interface FavoriteItem {
  id: string;
  name: string;
  price: Cents;
  image: string;
}

export interface LoyaltySnapshot {
  punches: number;
  target: number;
  rewardLabel: string;
}

export interface HomeData {
  firstName: string;
  lastOrder: LastOrderSummary | null;
  favorites: FavoriteItem[];
  specials: HomeSpecial[];
  featured: { name: string; description: string; fromPrice: Cents; image: string };
  loyalty: LoyaltySnapshot;
}
