import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartLinePayload, LoyaltyCard, PizzaConfig } from '../types/domain';
import { describePizza, pizzaLineName, priceForPizza } from './pricing';

// LOYALTY SEAM — Pietro's Pizza Club punch card, computed locally from orders.
// Model: every pizza = 1 punch; card starts with 1 welcome punch (endowed
// progress); 10 punches = FREE large 1-topping pizza; redeeming resets 10.

export const LOYALTY_TARGET = 10;
export const WELCOME_PUNCHES = 1;
export const REWARD_LABEL = 'FREE large 1-topping pizza';

const REDEMPTIONS_KEY = 'pietros-loyalty-redemptions';

async function getRedemptions(userEmail: string): Promise<number> {
  const raw = await AsyncStorage.getItem(REDEMPTIONS_KEY);
  const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
  return map[userEmail] ?? 0;
}

export async function loyaltyCardFor(userEmail: string | null, punchesFromOrders: number): Promise<LoyaltyCard> {
  const redemptions = userEmail ? await getRedemptions(userEmail) : 0;
  const punches = Math.max(0, WELCOME_PUNCHES + punchesFromOrders - redemptions * LOYALTY_TARGET);
  return {
    punches: Math.min(punches, LOYALTY_TARGET),
    rawPunches: punches,
    target: LOYALTY_TARGET,
    rewardLabel: REWARD_LABEL,
    rewardAvailable: punches >= LOYALTY_TARGET,
    redemptions,
  };
}

export async function redeemReward(userEmail: string): Promise<CartLinePayload> {
  const raw = await AsyncStorage.getItem(REDEMPTIONS_KEY);
  const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
  map[userEmail] = (map[userEmail] ?? 0) + 1;
  await AsyncStorage.setItem(REDEMPTIONS_KEY, JSON.stringify(map));

  const freePizza: PizzaConfig = {
    style: 'thin',
    size: 's14',
    sauce: 'regular',
    cheese: 'normal',
    toppings: [{ id: 'sausage', placement: 'whole' }],
  };
  return {
    kind: 'pizza',
    name: `${pizzaLineName(freePizza)} — Pizza Club Reward`,
    detail: [...describePizza(freePizza), `Reward value ${(priceForPizza(freePizza) / 100).toFixed(2)} — FREE`],
    unitPrice: 0,
    qty: 1,
    config: freePizza,
  };
}
