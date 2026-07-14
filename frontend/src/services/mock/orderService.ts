import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Order } from '../../types/domain';
import { delay, type OrderService, type PlaceOrderInput } from '../types';

const KEY = 'pietros-orders';

async function loadOrders(): Promise<Order[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Order[]) : [];
}

async function saveOrders(orders: Order[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(orders));
}

export const mockOrderService: OrderService = {
  // Duplicate-submission prevention: same idempotencyKey returns the existing order.
  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    await delay(900);
    const orders = await loadOrders();
    const existing = orders.find((o) => o.idempotencyKey === input.idempotencyKey);
    if (existing) return existing;

    const now = new Date();
    const [minA, minB] = input.fulfillment === 'delivery' ? [40, 55] : [25, 35];
    const order: Order = {
      id: `PZ-${String(1000 + orders.length + 1)}`,
      userEmail: input.userEmail,
      lines: input.lines,
      totals: input.totals,
      fulfillment: input.fulfillment,
      address: input.address,
      deliveryInstructions: input.deliveryInstructions,
      status: 'received',
      etaStart: new Date(now.getTime() + minA * 60000).toISOString(),
      etaEnd: new Date(now.getTime() + minB * 60000).toISOString(),
      createdAt: now.toISOString(),
      punchesEarned: input.lines.filter((l) => l.kind === 'pizza').reduce((n, l) => n + l.qty, 0),
      idempotencyKey: input.idempotencyKey,
    };
    await saveOrders([order, ...orders]);
    return order;
  },

  async getOrders(userEmail: string): Promise<Order[]> {
    await delay(300);
    return (await loadOrders()).filter((o) => o.userEmail === userEmail);
  },

  async getOrder(id: string): Promise<Order | null> {
    await delay(150);
    return (await loadOrders()).find((o) => o.id === id) ?? null;
  },
};
