import assert from 'node:assert/strict';
import test from 'node:test';
import { DELUXE_PRICING } from '../../data/menu';
import {
  basePrice,
  billableToppingCount,
  calzonePrice,
  cartSubtotal,
  computeTotals,
  priceForPizza,
  sizesForStyle,
  toppingRate,
} from '../pricing';
import type { CartLine, PizzaConfig } from '../../types/domain';

const base = (over: Partial<PizzaConfig> = {}): PizzaConfig => ({
  style: 'thin',
  size: 's12',
  sauce: 'regular',
  cheese: 'normal',
  toppings: [],
  ...over,
});

test('cheese base prices match menu verbatim', () => {
  assert.equal(basePrice('thin', 's12'), 1235);
  assert.equal(basePrice('thin', 's14'), 1335);
  assert.equal(basePrice('thin', 's16'), 1435);
  assert.equal(basePrice('thin', 'gf10'), 1335);
  assert.equal(basePrice('thin', 'gfCauli10'), 1435);
  assert.equal(basePrice('thick', 's12'), 1385);
  assert.equal(basePrice('pan', 's14'), 1585);
  assert.equal(basePrice('stuffed', 's16'), 1785);
});

test('topping rates match menu verbatim', () => {
  assert.equal(toppingRate('thin', 's12'), 150);
  assert.equal(toppingRate('thin', 's14'), 175);
  assert.equal(toppingRate('thin', 's16'), 200);
  assert.equal(toppingRate('thick', 's12'), 175);
  assert.equal(toppingRate('pan', 's14'), 200);
  assert.equal(toppingRate('stuffed', 's16'), 225);
});

test('GF sizes only exist on thin; GF toppings billed at 12" rate', () => {
  assert.deepEqual(sizesForStyle('thin'), ['s12', 's14', 's16', 'gf10', 'gfCauli10']);
  assert.deepEqual(sizesForStyle('pan'), ['s12', 's14', 's16']);
  assert.equal(toppingRate('thin', 'gf10'), 150);
});

test('pizza price = base + toppings x rate', () => {
  const pizza = base({ size: 's14', toppings: [{ id: 'sausage', placement: 'whole' }, { id: 'mushroom', placement: 'whole' }] });
  assert.equal(priceForPizza(pizza), 1335 + 2 * 175);
});

test('half-and-half toppings billed at full rate each', () => {
  const pizza = base({ toppings: [{ id: 'sausage', placement: 'left' }, { id: 'onion', placement: 'right' }] });
  assert.equal(priceForPizza(pizza), 1235 + 2 * 150);
});

test('extra cheese billed as one topping; no cheese changes nothing', () => {
  assert.equal(billableToppingCount(base({ cheese: 'extra' })), 1);
  assert.equal(priceForPizza(base({ style: 'pan', size: 's14', cheese: 'extra' })), 1585 + 200);
  assert.equal(priceForPizza(base({ cheese: 'none' })), 1235);
});

test('sauce level never changes price', () => {
  assert.equal(priceForPizza(base({ sauce: 'extra' })), priceForPizza(base()));
});

test('deluxe fixed prices verbatim', () => {
  assert.equal(DELUXE_PRICING.s12, 2105);
  assert.equal(DELUXE_PRICING.s14, 2305);
  assert.equal(DELUXE_PRICING.s16, 2505);
});

test('calzone pricing: $9.60 base + $0.90 per topping, max 3', () => {
  assert.equal(calzonePrice(0), 960);
  assert.equal(calzonePrice(3), 960 + 270);
  assert.throws(() => calzonePrice(4));
});

test('cart subtotal multiplies qty', () => {
  const lines: CartLine[] = [
    { id: '1', kind: 'item', name: 'Fries', detail: [], unitPrice: 350, qty: 2 },
    { id: '2', kind: 'item', name: 'Wings', detail: [], unitPrice: 845, qty: 1 },
  ];
  assert.equal(cartSubtotal(lines), 1545);
});

test('totals: 8.75% tax on subtotal + delivery fee; tip untaxed', () => {
  const pickup = computeTotals(2735);
  assert.equal(pickup.tax, Math.round(2735 * 0.0875));
  assert.equal(pickup.total, 2735 + pickup.tax);

  const delivery = computeTotals(2735, { deliveryFee: 500, tip: 400 });
  assert.equal(delivery.tax, Math.round((2735 + 500) * 0.0875));
  assert.equal(delivery.total, 2735 + 500 + 400 + delivery.tax);
});
