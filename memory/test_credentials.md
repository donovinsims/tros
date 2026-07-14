# Test Credentials — Pietro's Pizzeria (mock-first Expo app)

All auth is MOCK (local AsyncStorage, no backend). Placeholder third-party credentials.

## Demo email account (seeded automatically by mock auth service)
- Email: maria@pietros.app
- Password: pizza123
- Provider: email

## Google Sign-In (placeholder client ID → labeled TEST identity)
- Signs in as: Google Test User / google.test@pietros.app

## Sign in with Apple
- Real Apple sheet on iOS (Expo Go). On web/Android fallback: Apple Test User / apple.test@pietros.app

## Payments
- TEST MODE mock PaymentSheet (Stripe placeholder keys in src/config/payments.ts). No real charges.
- Mock saved card: Visa •••• 4242

## Notes for testing
- Sign-in screen route: /sign-in (also reachable from Account tab and Checkout guard)
- New email signups accepted with any valid-looking email + password ≥ 6 chars
- Storage keys: pietros-users, pietros-auth, pietros-cart, pietros-orders (localStorage on web)
