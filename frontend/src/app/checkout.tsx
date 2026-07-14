import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddressSection } from '../components/checkout/AddressSection';
import { MockPaymentSheet } from '../components/checkout/MockPaymentSheet';
import { TipSelector } from '../components/checkout/TipSelector';
import { PriceBreakdown } from '../components/cart/PriceBreakdown';
import { Segmented } from '../components/native/Segmented';
import { AppText } from '../components/ui/AppText';
import { GroupCard } from '../components/ui/GroupCard';
import { PillButton } from '../components/ui/PillButton';
import { ScalePress } from '../components/ui/ScalePress';
import { STORE } from '../config/store';
import { TEST_SAVED_CARD } from '../config/payments';
import { money } from '../lib/format';
import { haptics } from '../lib/haptics';
import { cartSubtotal, computeTotals } from '../lib/pricing';
import { orderService } from '../services';
import { useAuth } from '../state/authStore';
import { useCart } from '../state/cartStore';
import { fonts, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { FulfillmentType } from '../types/domain';

function CenteredNotice({ icon, title, caption, action }: { icon: keyof typeof Ionicons.glyphMap; title: string; caption: string; action?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl }}>
      <Ionicons name={icon} size={44} color={colors.textMuted} />
      <AppText variant="title" muted>
        {title}
      </AppText>
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        {caption}
      </AppText>
      {action}
    </View>
  );
}

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, addresses, addAddress, lastTipPct, setLastTipPct } = useAuth();
  const { lines, clear } = useCart();

  const [fulfillment, setFulfillment] = useState<FulfillmentType>('pickup');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(addresses[0]?.id ?? null);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [tipPct, setTipPct] = useState(lastTipPct);
  const [placing, setPlacing] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useRef(`idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  const subtotal = cartSubtotal(lines);
  const isDelivery = fulfillment === 'delivery';
  const tip = Math.round((subtotal * tipPct) / 100);
  const totals = useMemo(
    () => computeTotals(subtotal, { deliveryFee: isDelivery ? STORE.deliveryFeeCents : 0, tip }),
    [subtotal, isDelivery, tip],
  );

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? null;
  const blocked = isDelivery && !selectedAddress;

  const startPayment = () => {
    if (placing || blocked || lines.length === 0) return;
    setError(null);
    setPlacing(true);
    setSheetVisible(true);
  };

  const onPaymentResult = async (outcome: 'success' | 'cancelled') => {
    setSheetVisible(false);
    if (outcome === 'cancelled') {
      setPlacing(false);
      setError("Payment cancelled — you haven't been charged.");
      return;
    }
    try {
      const order = await orderService.placeOrder({
        userEmail: user!.email,
        lines,
        totals,
        fulfillment,
        address: isDelivery ? selectedAddress! : undefined,
        deliveryInstructions: isDelivery && deliveryInstructions.trim() ? deliveryInstructions.trim() : undefined,
        idempotencyKey: idempotencyKey.current,
      });
      setLastTipPct(tipPct);
      clear();
      router.replace({ pathname: '/order/[id]', params: { id: order.id } });
    } catch {
      setPlacing(false);
      setError("We couldn't place your order. Please try again — you haven't been charged.");
    }
  };

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.m, paddingTop: spacing.l }}>
      <ScalePress
        haptic="tap"
        onPress={() => router.back()}
        testID="checkout-back-button"
        accessibilityLabel="Back to cart"
        style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </ScalePress>
      <AppText variant="h2">Checkout</AppText>
    </View>
  );

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }} testID="checkout-signin-required">
        {header}
        <CenteredNotice
          icon="person-circle-outline"
          title="Sign in to check out"
          caption="Your name and email keep your orders and loyalty punches together."
          action={<PillButton small label="Sign In" icon="log-in-outline" testID="checkout-signin-button" style={{ marginTop: spacing.m }} onPress={() => router.push('/sign-in')} />}
        />
      </View>
    );
  }

  if (lines.length === 0 && !placing) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }} testID="checkout-empty">
        {header}
        <CenteredNotice icon="cart-outline" title="Nothing to check out" caption="Your order is empty — add something tasty first." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="checkout-screen">
      {header}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.m, paddingBottom: 160 }} keyboardShouldPersistTaps="handled">
        <GroupCard title="Pickup or Delivery">
          <Segmented
            testID="fulfillment-segment"
            options={[
              { label: 'Pickup', value: 'pickup' as const },
              { label: `Delivery +${money(STORE.deliveryFeeCents)}`, value: 'delivery' as const },
            ]}
            value={fulfillment}
            onChange={setFulfillment}
          />
          {!isDelivery ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s, marginTop: spacing.m }}>
              <Ionicons name="location" size={16} color={colors.primary} />
              <AppText variant="caption" muted style={{ flex: 1 }}>
                Pickup at {STORE.address}
              </AppText>
            </View>
          ) : null}
        </GroupCard>

        {isDelivery ? (
          <>
            <GroupCard title="Deliver To">
              <AddressSection
                addresses={addresses}
                selectedId={selectedAddressId}
                onSelect={(id) => setSelectedAddressId(id)}
                onAdd={(a) => {
                  const added = addAddress(a);
                  setSelectedAddressId(added.id);
                }}
              />
            </GroupCard>
            <GroupCard title="Delivery Instructions">
              <TextInput
                value={deliveryInstructions}
                onChangeText={setDeliveryInstructions}
                placeholder="e.g. ring doorbell, leave at side door…"
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={200}
                testID="delivery-instructions-input"
                style={{ minHeight: 56, color: colors.text, fontFamily: fonts.regular, fontSize: 15, textAlignVertical: 'top' }}
              />
            </GroupCard>
          </>
        ) : null}

        <GroupCard title="Tip" caption={isDelivery ? '100% goes to your driver.' : '100% goes to the kitchen crew.'}>
          <TipSelector
            pct={tipPct}
            onChange={(p) => {
              setTipPct(p);
            }}
          />
        </GroupCard>

        <GroupCard title="Payment">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="card" size={22} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                Apple Pay / {TEST_SAVED_CARD.brand} •••• {TEST_SAVED_CARD.last4}
              </AppText>
              <AppText variant="caption" muted>
                Presented at payment — TEST MODE (Stripe placeholder keys)
              </AppText>
            </View>
            <View style={{ backgroundColor: colors.surfaceTint, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
              <AppText variant="caption" color={colors.warning} style={{ fontSize: 10, fontFamily: fonts.bold }}>
                TEST
              </AppText>
            </View>
          </View>
        </GroupCard>

        <GroupCard title="Order Summary">
          {lines.map((l, i) => (
            <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m, paddingVertical: 6, borderBottomWidth: i === lines.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <AppText variant="body" style={{ flex: 1 }} numberOfLines={1}>
                {l.qty} × {l.name}
              </AppText>
              <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                {money(l.unitPrice * l.qty)}
              </AppText>
            </View>
          ))}
        </GroupCard>

        <PriceBreakdown totals={totals} footnote={null} />

        {error ? (
          <View testID="checkout-error" style={{ backgroundColor: colors.surfaceTint, borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.m, flexDirection: 'row', gap: spacing.s, alignItems: 'center' }}>
            <Ionicons name="information-circle" size={18} color={colors.error} />
            <AppText variant="caption" color={colors.error} style={{ flex: 1 }}>
              {error}
            </AppText>
          </View>
        ) : null}
        {blocked ? (
          <AppText variant="caption" color={colors.warning} style={{ marginTop: spacing.m }} testID="checkout-address-hint">
            Add and select a delivery address to place your order.
          </AppText>
        ) : null}
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingHorizontal: spacing.m,
          paddingTop: spacing.m,
          paddingBottom: Math.max(insets.bottom, spacing.m),
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        }}
      >
        <PillButton
          label={placing ? 'Placing your order…' : `Place Order · ${money(totals.total)}`}
          icon={placing ? undefined : 'bag-check'}
          testID="place-order-button"
          style={{ opacity: blocked || placing ? 0.6 : 1 }}
          onPress={startPayment}
        />
      </View>

      <MockPaymentSheet visible={sheetVisible} total={totals.total} onResult={(o) => void onPaymentResult(o)} />
    </View>
  );
}
