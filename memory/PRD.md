# Pietro's Pizzeria — iOS App (Expo/React Native) PRD

## Original problem statement (abridged)
Build a native-feeling iPhone pizza-ordering app for Pietro's Pizzeria (Roscoe, IL) using Expo SDK, React Native, Expo Router, TypeScript strict. Premium iOS polish (haptics, spring motion, Dark Mode, Dynamic Type) is a per-phase bar. Menu content provided verbatim in problem statement — use exactly as given, prices in USD, no substitutions. Phased build with explicit user approval between phases. Placeholder credentials for Stripe/Apple Pay/Google OAuth (never block on credentials). No fake GPS — milestone-based tracking with schematic route map only. Loyalty = simple punch card. Google Sign-In must ship with Sign in with Apple (Guideline 4.8).

## User decisions (June 2026)
- Full menu in v1: all categories browsable/orderable (builder pizza-only; calzone mini-configurator)
- Tax 8.75% (Roscoe, IL); $5.00 flat delivery fee, tip NOT included → optional tip selector at checkout
- Loyalty: "make it irresistible" → Pietro's Pizza Club: 10 punches = FREE large 1-topping pizza; card starts with 1 punch pre-filled (endowed progress)
- Preview via Expo Go QR + web preview OK; Stripe native module mocked in Expo Go (real code isolated behind seam)

## Key architecture decisions
- Emergent built-in Google Auth Playbook confirmed NOT suitable for native mobile (web redirects + httpOnly cookies) → use expo-auth-session Google provider with GOOGLE_OAUTH_CLIENT_ID_PLACEHOLDER in config/auth.ts
- Sign in with Apple via expo-apple-authentication (works in Expo Go)
- Payments: @stripe/stripe-react-native PaymentSheet, STRIPE_TEST_KEY_PLACEHOLDER in config/payments.ts; mock payment sheet fallback in Expo Go
- Maps: react-native-maps, Apple MapKit default (no key). Schematic route: 2 pins + route line + milestone-synced vehicle marker
- Notifications: expo-notifications local, fired on mock milestone transitions
- Data layer: typed service interfaces (Auth/Menu/Cart/Order/Payment/Loyalty/Notification) with Mock* implementations, AsyncStorage persistence, swappable via services/index.ts factory
- Pricing: pure unit-tested function, integer cents. Pizza = base[style×size] + toppings×rate[style×size]. Half-and-half toppings at full rate. GF toppings at 12" rate ($1.50). Tax on subtotal+delivery fee; tip untaxed.
- Milestones: received → preparing → in_oven → quality_check → out_for_delivery|ready_for_pickup → delivered|picked_up. ETA window computed from prep/drive estimates.

## Build phases & status
- Phase 0 — Planning deliverables: ✅ APPROVED by user ("Go")
- Phase 1 — Expo scaffold, Router shell, Home, Menu (all categories), UI primitives: ✅ DONE (June 2026, testing agent iteration_1: 100% pass)
- Phase 2 — Pizza Builder, pricing engine, Cart, haptics (NATIVE-FIRST pass per user): ✅ DONE (June 2026, iteration_2: 14/14 pass, 11/11 unit tests via `yarn test`)
- Phase 3 — Auth (email/Google/Apple placeholders) + Checkout + mock Stripe seam + duplicate-submit guard: ✅ DONE (June 2026, iteration_3: 13/13 pass; address auto-select bug found & fixed & verified)
- Phase 4 — Tracking (milestones, schematic map, ETA) + notifications + Loyalty: NOT STARTED
- Phase 5 — Accessibility, offline, state audit, performance: NOT STARTED

## Phase 1 implementation notes
- Expo SDK 57, RN 0.86, expo-router (src/app), TS strict, tsc clean. Supervisor runs `expo start --port 3000` (web preview + Expo Go via EXPO_PACKAGER_PROXY_URL in frontend/.env)
- Structure: src/{app,components/{ui,home},data,services/{mock},theme,lib,config,types}
- Verbatim menu in src/data/menu.ts (cents) incl. PIZZA_PRICING tables for Phase 2 builder; store info (real: 5724 Elevator Rd, (815) 623-2112, hours) in src/config/store.ts
- UI primitives: AppText (Manrope/Playfair, Dynamic Type capped 1.5x), ScalePress (reanimated spring + haptics), Screen, PillButton, SectionHeader; BlurView tab bar; Dark Mode via useColorScheme
- Reorder/Customize buttons intentionally alert "Phase 2"; Orders/Account tabs are intentional stubs
- Backend is a FastAPI health stub only (app is mock-first by design)

## Phase 2 implementation notes (native-first per user request)
- Pure pricing engine src/lib/pricing.ts (unit tests: src/lib/__tests__/pricing.test.ts, run `yarn test` = tsx --test). Rules: half-and-half toppings full rate; extra cheese = 1 topping (FLAGGED, not priced on menu); GF toppings at 12" rate; calzone $9.60 + $0.90/topping max 3 (FLAGGED reading); tax 8.75% on subtotal+delivery fee, tip untaxed
- Native controls: @expo/ui community SegmentedControl (SwiftUI segmented on iOS/Expo Go, vendored web fallback) via src/components/native/Segmented.tsx; RN Switch (UISwitch); builder/add-item presented as native iOS formSheet w/ detents (modal on web/Android) in root _layout; cart = modal; swipe-to-delete via ReanimatedSwipeable + visible Remove button
- Cart: zustand + AsyncStorage persist (key 'pietros-cart'), src/state/cartStore.ts; CartFab pill above tab bar; menu item rows open pizza-builder (build-your-own) or add-item sheet (flat/sized/calzone items)
- Home wired: Reorder pre-fills cart ($27.35) and opens cart; Featured opens Deluxe add-item
- Topping NAMES are a placeholder standard list in src/data/toppings.ts (FLAGGED for owner)
- Deviation noted to user: special instructions uses RN TextInput (native UITextView) instead of @expo/ui TextInput for web-preview reliability

## Phase 3 implementation notes
- Auth seams: src/config/auth.ts (GOOGLE_OAUTH_CLIENT_ID_PLACEHOLDER; real expo-auth-session Google path coded, activates when real IDs added); expo-apple-authentication real on iOS Expo Go, mock identity on web; mock email/pass (SHA-256+salt via expo-crypto) in services/mock/authService.ts; demo: maria@pietros.app/pizza123 (see /app/memory/test_credentials.md)
- Payments seam: src/config/payments.ts (STRIPE_TEST_KEY_PLACEHOLDER + merchant.APPLE_MERCHANT_ID_PLACEHOLDER also in app.json plugin); @stripe/stripe-react-native installed, guarded require in src/services/payments.ts; runtime = MockPaymentSheet (TEST MODE) since real PaymentSheet needs backend PaymentIntent (documented in seam). Integration playbooks (JWT auth, emergent Stripe checkout) archived for the future backend phase — not applicable to backend-less mobile v1
- Checkout: pickup/delivery segmented, address book (auto-selects newly added), delivery instructions, tip (None/10/15/20, remembers last), order summary, PriceBreakdown w/ fee+tip, duplicate-submit guard (idempotencyKey + placing lock, verified), cancel/error states
- Orders: mock orderService (AsyncStorage, idempotent placeOrder, ETA window pickup 25-35min / delivery 40-55min); order/[id] confirmation screen; Orders tab lists per-user orders (status 'received' until Phase 4)
- Stack presentations: sign-in formSheet, checkout/order modals; screens registered in src/app/_layout.tsx

## Open items
- Calzone create-your-own = mini-configurator (up to 3 toppings @ $0.90) — awaiting user confirmation
- Real store hours, Stripe keys, Google OAuth client ID, Apple merchant ID — user will supply later (placeholders in config/)

## Backlog / future (real infrastructure required)
- Migrate shadow* style props to boxShadow (web console deprecation warning only — Phase 5 polish item)
- Topping NAMES not in provided menu — need owner's real topping list before/at Phase 2 (reasonable default list will be used and flagged)
- Real backend (orders, menu CMS), real push notifications, live driver GPS feed, real Stripe/Apple Pay credentials, App Store build via EAS
