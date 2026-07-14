// ============================================================================
// PAYMENTS INTEGRATION SEAM — the ONLY place payment credentials live.
// 1. Replace STRIPE_PUBLISHABLE_KEY with your real pk_test_/pk_live_ key.
// 2. Replace APPLE_MERCHANT_ID (Apple Developer portal) and mirror it in
//    app.json under the @stripe/stripe-react-native plugin config.
// 3. Real PaymentSheet ALSO requires a backend endpoint that creates a
//    PaymentIntent and returns its client secret (amounts must be computed
//    server-side, never trusted from the client). That backend does not exist
//    in this mock-first v1, so at runtime the app presents a clearly labeled
//    TEST-MODE mock payment sheet. The native path lives in
//    src/services/payments.ts, guarded so Expo Go / web never crash.
// ============================================================================
export const STRIPE_PUBLISHABLE_KEY = 'STRIPE_TEST_KEY_PLACEHOLDER';
export const APPLE_MERCHANT_ID = 'APPLE_MERCHANT_ID_PLACEHOLDER';

export const STRIPE_CONFIGURED = !STRIPE_PUBLISHABLE_KEY.includes('PLACEHOLDER');

// Mock saved payment method shown while in test mode.
export const TEST_SAVED_CARD = { brand: 'Visa', last4: '4242' } as const;
