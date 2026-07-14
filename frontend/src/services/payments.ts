import { Platform } from 'react-native';
import { STRIPE_CONFIGURED } from '../config/payments';

// ============================================================================
// PAYMENT SERVICE SEAM
// Runtime today: mock TEST-MODE payment sheet (see MockPaymentSheet component)
// because (a) Expo Go cannot load Stripe's native module and (b) real
// PaymentSheet needs a backend-created PaymentIntent client secret.
//
// Dev-build path (real keys + backend in place):
//   1. Wrap app in <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}
//        merchantIdentifier={APPLE_MERCHANT_ID}>
//   2. POST /api/payments/intent { orderDraftId } -> backend computes the
//      amount SERVER-SIDE from the cart (never trust client amounts) and
//      returns the PaymentIntent client secret.
//   3. initPaymentSheet({ paymentIntentClientSecret, applePay: { merchantCountryCode: 'US' },
//        merchantDisplayName: "Pietro's Pizzeria" }) then presentPaymentSheet().
// ============================================================================

export function isNativeStripeAvailable(): boolean {
  if (Platform.OS === 'web' || !STRIPE_CONFIGURED) return false;
  try {
    // Guarded require: throws in Expo Go (native module absent); works in a dev build.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@stripe/stripe-react-native');
    return true;
  } catch {
    return false;
  }
}

export type PaymentOutcome = 'success' | 'cancelled';
