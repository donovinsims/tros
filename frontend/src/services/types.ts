import type {
  Address,
  CartLine,
  CategoryId,
  CategoryInfo,
  FulfillmentType,
  HomeData,
  MenuSection,
  Order,
  OrderTotals,
  User,
} from '../types/domain';

// Integration seam: swap Mock* implementations for real backend clients without touching UI.

export interface MenuService {
  getCategories(): Promise<CategoryInfo[]>;
  getSections(category: CategoryId): Promise<MenuSection[]>;
}

export interface HomeService {
  getHomeData(): Promise<HomeData>;
}

export interface AuthService {
  signUpWithEmail(name: string, email: string, password: string): Promise<User>;
  signInWithEmail(email: string, password: string): Promise<User>;
  signInWithGoogle(profile?: { id: string; name: string; email: string }): Promise<User>;
  signInWithApple(credential?: { id: string; name: string | null; email: string | null }): Promise<User>;
}

export interface PlaceOrderInput {
  userEmail: string;
  lines: CartLine[];
  totals: OrderTotals;
  fulfillment: FulfillmentType;
  address?: Address;
  deliveryInstructions?: string;
  idempotencyKey: string;
}

export interface OrderService {
  placeOrder(input: PlaceOrderInput): Promise<Order>;
  getOrders(userEmail: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
