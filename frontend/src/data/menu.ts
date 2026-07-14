import type { CategoryId, CategoryInfo, MenuSection, PizzaStyle, PizzaStylePricing } from '../types/domain';
import { IMAGES } from './images';

// Menu content is verbatim from Pietro's Pizzeria — do not edit prices without owner confirmation.

export const CATEGORIES: CategoryInfo[] = [
  { id: 'pizza', title: 'Pizza', tagline: 'Thin, thick, pan & stuffed — built your way', image: IMAGES.pizzaCategory },
  { id: 'broaster-chicken', title: 'Broaster Chicken', tagline: 'Crispy, juicy, by the piece', image: IMAGES.chicken },
  { id: 'appetizers', title: 'Appetizers', tagline: 'Wings, curds, garlic bread & more', image: IMAGES.appetizers },
  { id: 'sandwiches', title: 'Sandwiches', tagline: 'Italian classics, served with fries', image: IMAGES.sandwiches },
  { id: 'dinners', title: 'Dinners', tagline: 'Served with salad & bread', image: IMAGES.dinners },
  { id: 'desserts', title: 'Desserts', tagline: 'Cakes, cannoli & brownie bites', image: IMAGES.desserts },
  { id: 'family-trays', title: 'Family & Party Trays', tagline: 'Feeds a crowd · 24-hr notice', image: IMAGES.trays, note: '24-hour notice required' },
  { id: 'lunch-specials', title: 'Lunch Specials', tagline: 'Quick, easy, easy on the wallet', image: IMAGES.pizzaHero },
];

export const PIZZA_PRICING: Record<PizzaStyle, PizzaStylePricing> = {
  thin: {
    base: { s12: 1235, s14: 1335, s16: 1435, gf10: 1335, gfCauli10: 1435 },
    topping: { s12: 150, s14: 175, s16: 200, gf10: 150, gfCauli10: 150 },
  },
  thick: { base: { s12: 1385, s14: 1485, s16: 1585 }, topping: { s12: 175, s14: 200, s16: 225 } },
  pan: { base: { s12: 1485, s14: 1585, s16: 1685 }, topping: { s12: 175, s14: 200, s16: 225 } },
  stuffed: { base: { s12: 1585, s14: 1685, s16: 1785 }, topping: { s12: 175, s14: 200, s16: 225 } },
};

export const DELUXE_PRICING = { s12: 2105, s14: 2305, s16: 2505 } as const;

export const MENU: Record<CategoryId, MenuSection[]> = {
  pizza: [
    {
      id: 'build-your-own',
      title: 'Build Your Own',
      subtitle: 'Live price builder arrives with the Pizza Builder',
      items: [
        {
          id: 'cheese-thin',
          name: 'Cheese Pizza',
          description: 'Our classic crust',
          sizes: [
            { label: '12" Medium', price: 1235 },
            { label: '14" Large', price: 1335 },
            { label: '16" X-Large', price: 1435 },
            { label: '10" GF', price: 1335 },
            { label: '10" GF Cauliflower', price: 1435 },
          ],
          note: 'Each topping: 12" $1.50 · 14" $1.75 · 16" $2.00',
        },
        {
          id: 'cheese-thick',
          name: "Pietro's Thick",
          description: 'Thick crust cheese pizza',
          sizes: [
            { label: '12"', price: 1385 },
            { label: '14"', price: 1485 },
            { label: '16"', price: 1585 },
          ],
          note: 'Each topping: 12" $1.75 · 14" $2.00 · 16" $2.25',
        },
        {
          id: 'cheese-pan',
          name: "Pietro's Pan",
          description: 'Pan-baked cheese pizza',
          sizes: [
            { label: '12"', price: 1485 },
            { label: '14"', price: 1585 },
            { label: '16"', price: 1685 },
          ],
          note: 'Each topping: 12" $1.75 · 14" $2.00 · 16" $2.25',
        },
        {
          id: 'cheese-stuffed',
          name: "Pietro's Stuffed",
          description: 'Double-decker, stuffed with cheese',
          sizes: [
            { label: '12"', price: 1585 },
            { label: '14"', price: 1685 },
            { label: '16"', price: 1785 },
          ],
          note: 'Each topping: 12" $1.75 · 14" $2.00 · 16" $2.25',
        },
      ],
    },
    {
      id: 'specialty',
      title: 'Specialty',
      items: [
        {
          id: 'deluxe',
          name: "Pietro's Deluxe",
          description: 'The works — our signature loaded pizza',
          sizes: [
            { label: '12"', price: 2105 },
            { label: '14"', price: 2305 },
            { label: '16"', price: 2505 },
          ],
        },
      ],
    },
    {
      id: 'pizza-sides',
      title: 'Sides',
      items: [
        { id: 'side-sauce', name: 'Sauce', price: 90 },
        { id: 'side-garlic-butter', name: 'Garlic Butter', price: 90 },
        { id: 'side-pepperoncini', name: 'Pepperoncini', price: 90 },
        { id: 'side-giardiniera', name: 'Hot Giardiniera', price: 140 },
      ],
    },
  ],
  'broaster-chicken': [
    {
      id: 'chicken',
      items: [
        { id: 'chicken-4', name: '4 Piece Chicken', price: 985 },
        { id: 'chicken-8', name: '8 Piece Chicken', price: 1685 },
        { id: 'chicken-12', name: '12 Piece Chicken', price: 2185 },
        { id: 'chicken-16', name: '16 Piece Chicken', price: 2760 },
        { id: 'chicken-20', name: '20 Piece Chicken', price: 3160 },
        { id: 'chicken-24', name: '24 Piece Chicken', price: 3560 },
        { id: 'chicken-48', name: '48 Piece Chicken', price: 5810, requires24hNotice: true },
        { id: 'chicken-96', name: '96 Piece Chicken', price: 9910, requires24hNotice: true },
        { id: 'potato-wedges', name: 'Potato Wedges (Lb.)', price: 585 },
      ],
    },
  ],
  appetizers: [
    {
      id: 'apps',
      items: [
        { id: 'fried-pickles', name: 'Fried Pickles', description: 'With chipotle ranch', price: 700 },
        { id: 'french-fries', name: 'French Fries', price: 350 },
        { id: 'onion-rings', name: 'Onion Rings', price: 525 },
        { id: 'fried-mushrooms', name: 'Fried Mushrooms', price: 575 },
        { id: 'mozzarella-sticks', name: 'Fried Mozzarella Sticks', price: 675 },
        { id: 'regular-wings', name: 'Regular Wings', price: 845 },
        { id: 'regular-wings-fries', name: 'Regular Wings w/ Fries', price: 1045 },
        { id: 'hot-wings', name: 'Hot Wings', price: 855 },
        { id: 'hot-wings-fries', name: 'Hot Wings w/ Fries', price: 1055 },
        { id: 'cheese-curds', name: 'Fried Cheese Curds', price: 725 },
        { id: 'jalapeno-poppers', name: 'Jalapeno Poppers', price: 725 },
        { id: 'chicken-tenders', name: 'Chicken Tenders', price: 795 },
        { id: 'chicken-tenders-fries', name: 'Chicken Tenders w/ Fries', price: 1005 },
        { id: 'popcorn-shrimp', name: 'Popcorn Shrimp', price: 800 },
        { id: 'garlic-bread', name: 'Garlic Bread', price: 305 },
        { id: 'garlic-bread-cheese', name: 'Garlic Bread + Cheese', price: 375 },
        { id: 'pizza-bread', name: 'Pizza Bread', price: 405 },
        { id: 'bread-sticks', name: 'Bread Sticks', description: 'Cheese filled', price: 505 },
        { id: 'fried-ravioli', name: 'Fried Ravioli', price: 845 },
      ],
    },
  ],
  sandwiches: [
    {
      id: 'sandwiches',
      subtitle: 'Served with fries',
      items: [
        { id: 'italian-beef', name: 'Italian Beef', price: 935 },
        { id: 'italian-sausage', name: 'Italian Sausage', price: 915 },
        { id: 'italian-meatball', name: 'Italian Meatball', price: 915 },
        { id: 'combo-sandwich', name: 'Combo Sandwich', price: 1170 },
        { id: 'fish-sandwich', name: 'Fish Sandwich', price: 960 },
        { id: 'chicken-sandwich', name: 'Chicken Sandwich', price: 960 },
        { id: 'chicken-parm-sandwich', name: 'Chicken Parm. Sandwich', price: 1000 },
        { id: 'hot-calzone', name: 'Hot Calzone', price: 910 },
        {
          id: 'calzone-cyo',
          name: 'Calzone — Create Your Own',
          description: 'Up to 3 toppings',
          price: 960,
          note: 'Added topping $0.90 ea.',
        },
      ],
    },
    {
      id: 'sandwich-extras',
      title: 'Extras',
      items: [
        { id: 'au-jus', name: 'Au Jus', price: 100 },
        { id: 'extra-cheese', name: 'Cheese', price: 165 },
      ],
    },
  ],
  dinners: [
    {
      id: 'dinners',
      subtitle: 'Served with salad & bread',
      items: [
        { id: 'spaghetti', name: 'Spaghetti', price: 985 },
        { id: 'mostaccoli', name: 'Mostaccoli', price: 985 },
        { id: 'meat-lasagna', name: 'Meat Lasagna', price: 1135 },
        { id: 'meat-tortellini', name: 'Meat Tortellini', price: 1135 },
        { id: 'meat-ravioli', name: 'Meat Ravioli', price: 1135 },
        { id: 'cheese-ravioli', name: 'Cheese Ravioli', price: 1135 },
        { id: 'chicken-parm', name: 'Chicken Parm.', price: 1135 },
        { id: 'veal-parm', name: 'Veal Parm.', price: 1135 },
        { id: 'shrimp-parm', name: 'Shrimp Parm.', price: 1285 },
        { id: 'half-fried-chicken', name: '1/2 Fried Chicken', description: 'With fries', price: 1160 },
        { id: 'fried-cod', name: 'Fried Cod', description: 'With fries', price: 1375 },
        { id: 'fried-shrimp', name: 'Fried Shrimp', description: 'With fries', price: 1285 },
        { id: 'pietros-salad', name: "Pietro's Salad", price: 985 },
      ],
    },
    {
      id: 'dinner-extras',
      title: 'Extras',
      items: [
        { id: 'one-meatball', name: 'One Meatball', price: 245 },
        { id: 'one-sausage', name: 'One Sausage', price: 320 },
      ],
    },
  ],
  desserts: [
    {
      id: 'desserts',
      items: [
        { id: 'cannoli-cake', name: 'Cannoli Cake', price: 600 },
        { id: 'red-velvet-cake', name: 'Red Velvet Cake', price: 600 },
        { id: 'vanilla-confetti-cake', name: 'Vanilla Confetti Cake', price: 600 },
        { id: 'black-white-cake', name: 'Black & White Cake', price: 600 },
        { id: 'brownie-bites', name: 'Brownie Bites', price: 495 },
        { id: 'carrot-cake', name: 'Carrot Cake', price: 600 },
        { id: 'vanilla-rainbow-cake', name: 'Vanilla Rainbow Cake', price: 600 },
        { id: 'chocolate-fudge-cake', name: 'Chocolate Fudge Cake', price: 600 },
        { id: 'lava-cake', name: 'Lava Cake', price: 495 },
      ],
    },
  ],
  'family-trays': [
    {
      id: 'full-trays',
      title: 'Full Trays',
      subtitle: 'Serve 16–20 · includes salad & bread · 24-hr notice',
      items: [
        { id: 'full-lasagna', name: 'Lasagna', price: 8500, requires24hNotice: true },
        { id: 'full-ravioli', name: 'Meat or Cheese Ravioli', price: 8500, requires24hNotice: true },
        { id: 'full-tortellini', name: 'Meat Tortellini', price: 8500, requires24hNotice: true },
        { id: 'full-spaghetti', name: 'Spaghetti or Mostaccoli', price: 6500, requires24hNotice: true },
      ],
    },
    {
      id: 'half-trays',
      title: 'Half Trays',
      subtitle: 'Serve 8–10 · includes salad & bread · 24-hr notice',
      items: [
        { id: 'half-lasagna', name: 'Lasagna', price: 4500, requires24hNotice: true },
        { id: 'half-ravioli', name: 'Meat or Cheese Ravioli', price: 4500, requires24hNotice: true },
        { id: 'half-tortellini', name: 'Meat Tortellini', price: 4500, requires24hNotice: true },
        { id: 'half-spaghetti', name: 'Spaghetti or Mostaccoli', price: 3500, requires24hNotice: true },
      ],
    },
    {
      id: 'tray-more',
      title: 'More',
      items: [
        { id: 'beef-by-lb', name: "Pietro's Italian Beef", description: 'Per pound', price: 1250, requires24hNotice: true },
        {
          id: 'tray-salad',
          name: "Pietro's Salad",
          sizes: [
            { label: 'Full', price: 3400 },
            { label: 'Half', price: 1800 },
          ],
          requires24hNotice: true,
        },
      ],
    },
  ],
  'lunch-specials': [
    {
      id: 'lunch',
      items: [
        {
          id: 'personal-pizza',
          name: 'Personal Pizza',
          description: '1 topping + pop',
          price: 550,
          note: "Add'l toppings $0.50 ea.",
        },
        { id: 'lunch-large-pizza', name: 'Large Pizza', description: '1 topping', price: 1460 },
        {
          id: 'pizza-slice',
          name: 'Pizza by the Slice',
          sizes: [
            { label: '1 slice + pop', price: 420 },
            { label: '2 slices + pop', price: 720 },
          ],
        },
        {
          id: 'half-pasta',
          name: '1/2 Spaghetti or Mostaccoli',
          description: 'With 1/2 loaf bread + pop',
          price: 550,
        },
        { id: 'half-sandwich-fries', name: '1/2 Sandwich + 1/2 Fries', description: 'With pop', price: 550 },
      ],
    },
  ],
};
