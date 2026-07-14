import type { HomeData } from '../../types/domain';
import { IMAGES } from '../../data/images';
import { describePizza, pizzaLineName, priceForPizza } from '../../lib/pricing';
import { delay, type HomeService } from '../types';
import type { PizzaConfig } from '../../types/domain';

const USUAL_PIZZA: PizzaConfig = {
  style: 'thin',
  size: 's14',
  sauce: 'regular',
  cheese: 'normal',
  toppings: [
    { id: 'sausage', placement: 'whole' },
    { id: 'mushroom', placement: 'whole' },
  ],
};

const HOME_DATA: HomeData = {
  firstName: 'Maria',
  lastOrder: {
    id: 'order-mock-1',
    title: 'Your Friday usual',
    lines: ['14" Thin Crust — Sausage & Mushroom', 'Garlic Bread + Cheese', 'Fried Mozzarella Sticks'],
    total: 2735,
    orderedLabel: 'Last Friday',
    image: IMAGES.pizzaHero,
    cartLines: [
      {
        kind: 'pizza',
        name: pizzaLineName(USUAL_PIZZA),
        detail: describePizza(USUAL_PIZZA),
        unitPrice: priceForPizza(USUAL_PIZZA),
        qty: 1,
        config: USUAL_PIZZA,
      },
      { kind: 'item', name: 'Garlic Bread + Cheese', detail: [], unitPrice: 375, qty: 1, itemId: 'garlic-bread-cheese' },
      { kind: 'item', name: 'Fried Mozzarella Sticks', detail: [], unitPrice: 675, qty: 1, itemId: 'mozzarella-sticks' },
    ],
  },
  favorites: [
    { id: 'fav-1', name: '14" Sausage & Mushroom', price: 1685, image: IMAGES.pizzaCategory },
    { id: 'fav-2', name: 'Fried Mozzarella Sticks', price: 675, image: IMAGES.appetizers },
    { id: 'fav-3', name: 'Italian Beef', price: 935, image: IMAGES.sandwiches },
  ],
  specials: [
    { id: 'sp-1', title: 'Personal Pizza', subtitle: '1 topping + pop · Lunch Special', price: 550, image: IMAGES.pizzaHero },
    { id: 'sp-2', title: 'Pizza by the Slice', subtitle: '2 slices + pop · Lunch Special', price: 720, image: IMAGES.pizzaCategory },
    { id: 'sp-3', title: '1/2 Spaghetti or Mostaccoli', subtitle: 'w/ 1/2 loaf bread + pop', price: 550, image: IMAGES.dinners },
  ],
  featured: {
    name: "Pietro's Deluxe",
    description: 'The works — our signature loaded pizza on the crust that made us famous.',
    fromPrice: 2105,
    image: IMAGES.pizzaHero,
  },
  loyalty: { punches: 4, target: 10, rewardLabel: 'FREE large 1-topping pizza' },
};

export const mockHomeService: HomeService = {
  async getHomeData(): Promise<HomeData> {
    await delay(350);
    return HOME_DATA;
  },
};
