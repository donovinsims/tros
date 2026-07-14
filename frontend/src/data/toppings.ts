// FLAGGED FOR OWNER CONFIRMATION: topping names are not listed on the provided menu.
// This is a standard pizzeria set — replace with Pietro's real topping list when available.
export interface Topping {
  id: string;
  name: string;
}

export const TOPPINGS: Topping[] = [
  { id: 'sausage', name: 'Italian Sausage' },
  { id: 'pepperoni', name: 'Pepperoni' },
  { id: 'ground-beef', name: 'Ground Beef' },
  { id: 'ham', name: 'Ham' },
  { id: 'bacon', name: 'Bacon' },
  { id: 'mushroom', name: 'Mushroom' },
  { id: 'onion', name: 'Onion' },
  { id: 'green-pepper', name: 'Green Pepper' },
  { id: 'black-olive', name: 'Black Olive' },
  { id: 'green-olive', name: 'Green Olive' },
  { id: 'tomato', name: 'Tomato' },
  { id: 'jalapeno', name: 'Jalapeño' },
  { id: 'pineapple', name: 'Pineapple' },
  { id: 'anchovies', name: 'Anchovies' },
  { id: 'giardiniera', name: 'Hot Giardiniera' },
];

export function toppingName(id: string): string {
  return TOPPINGS.find((t) => t.id === id)?.name ?? id;
}
