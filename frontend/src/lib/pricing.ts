import { STORE } from '../config/store';
import { PIZZA_PRICING } from '../data/menu';
import { toppingName } from '../data/toppings';
import type { CartLine, Cents, PizzaConfig, PizzaSize, PizzaStyle } from '../types/domain';

export const STYLE_LABELS: Record<PizzaStyle, string> = {
  thin: 'Thin',
  thick: 'Thick',
  pan: 'Pan',
  stuffed: 'Stuffed',
};

export const SIZE_LABELS: Record<PizzaSize, string> = {
  s12: '12" Medium',
  s14: '14" Large',
  s16: '16" X-Large',
  gf10: '10" Gluten-Free',
  gfCauli10: '10" GF Cauliflower',
};

export const SIZE_SHORT: Record<PizzaSize, string> = {
  s12: '12"',
  s14: '14"',
  s16: '16"',
  gf10: 'GF',
  gfCauli10: 'GF Caul.',
};

export function sizesForStyle(style: PizzaStyle): PizzaSize[] {
  return Object.keys(PIZZA_PRICING[style].base) as PizzaSize[];
}

export function basePrice(style: PizzaStyle, size: PizzaSize): Cents {
  const price = PIZZA_PRICING[style].base[size];
  if (price === undefined) throw new Error(`No base price for ${style} ${size}`);
  return price;
}

export function toppingRate(style: PizzaStyle, size: PizzaSize): Cents {
  const rate = PIZZA_PRICING[style].topping[size];
  if (rate === undefined) throw new Error(`No topping rate for ${style} ${size}`);
  return rate;
}

// Extra cheese is billed as one standard topping (not priced on the menu — flagged for owner confirmation).
export function billableToppingCount(config: PizzaConfig): number {
  return config.toppings.length + (config.cheese === 'extra' ? 1 : 0);
}

export function priceForPizza(config: PizzaConfig): Cents {
  return basePrice(config.style, config.size) + toppingRate(config.style, config.size) * billableToppingCount(config);
}

export function pizzaLineName(config: PizzaConfig): string {
  return `${SIZE_SHORT[config.size]} ${STYLE_LABELS[config.style]} Pizza`;
}

export function describePizza(config: PizzaConfig): string[] {
  const lines: string[] = [`${SIZE_LABELS[config.size]} · ${STYLE_LABELS[config.style]} crust`];
  if (config.toppings.length > 0) {
    lines.push(
      config.toppings
        .map((t) =>
          t.placement === 'whole'
            ? toppingName(t.id)
            : `${toppingName(t.id)} (${t.placement === 'left' ? 'Left' : 'Right'} ½)`,
        )
        .join(', '),
    );
  }
  if (config.cheese !== 'normal') lines.push(config.cheese === 'extra' ? 'Extra cheese' : 'No cheese');
  if (config.sauce !== 'regular') lines.push(config.sauce === 'light' ? 'Light sauce' : 'Extra sauce');
  if (config.specialInstructions?.trim()) lines.push(`Note: ${config.specialInstructions.trim()}`);
  return lines;
}

// Calzone (create your own): base $9.60, each added topping $0.90, up to 3 — flagged reading, see PRD.
export const CALZONE_BASE: Cents = 960;
export const CALZONE_TOPPING: Cents = 90;
export const CALZONE_MAX_TOPPINGS = 3;

export function calzonePrice(toppingCount: number): Cents {
  if (toppingCount < 0 || toppingCount > CALZONE_MAX_TOPPINGS) {
    throw new Error(`Calzone supports 0–${CALZONE_MAX_TOPPINGS} toppings`);
  }
  return CALZONE_BASE + CALZONE_TOPPING * toppingCount;
}

export function cartSubtotal(lines: CartLine[]): Cents {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
}

export interface Totals {
  subtotal: Cents;
  tax: Cents;
  deliveryFee: Cents;
  tip: Cents;
  total: Cents;
}

// Tax (8.75%, Roscoe IL) applies to food subtotal + delivery fee; tip untaxed.
export function computeTotals(subtotal: Cents, opts: { deliveryFee?: Cents; tip?: Cents } = {}): Totals {
  const deliveryFee = opts.deliveryFee ?? 0;
  const tip = opts.tip ?? 0;
  const tax = Math.round((subtotal + deliveryFee) * STORE.taxRate);
  return { subtotal, tax, deliveryFee, tip, total: subtotal + tax + deliveryFee + tip };
}
