import React from 'react';
import { Alert, Platform, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartLineRow } from '../components/cart/CartLineRow';
import { PriceBreakdown } from '../components/cart/PriceBreakdown';
import { AppText } from '../components/ui/AppText';
import { PillButton } from '../components/ui/PillButton';
import { ScalePress } from '../components/ui/ScalePress';
import { haptics } from '../lib/haptics';
import { cartSubtotal, computeTotals } from '../lib/pricing';
import { useCart } from '../state/cartStore';
import { fonts, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export default function CartScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lines, setQty, removeLine, clear } = useCart();
  const totals = computeTotals(cartSubtotal(lines));

  const confirmClear = () => {
    haptics.warning();
    if (Platform.OS === 'web') {
      if (window.confirm('Remove all items from your order?')) clear();
      return;
    }
    Alert.alert('Clear order?', 'Remove all items from your order?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clear },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="cart-screen">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.m,
          paddingTop: spacing.l,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <ScalePress
            haptic="tap"
            onPress={() => router.back()}
            testID="cart-close-button"
            accessibilityLabel="Close cart"
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: colors.card,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="chevron-down" size={20} color={colors.text} />
          </ScalePress>
          <AppText variant="h2">Your Order</AppText>
        </View>
        {lines.length > 0 ? (
          <ScalePress
            haptic="none"
            onPress={confirmClear}
            testID="cart-clear-button"
            accessibilityLabel="Clear order"
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.s }}
          >
            <AppText variant="caption" color={colors.error} style={{ fontFamily: fonts.semibold }}>
              Clear
            </AppText>
          </ScalePress>
        ) : null}
      </View>

      {lines.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl }}>
          <Ionicons name="cart-outline" size={44} color={colors.textMuted} />
          <AppText variant="title" muted>
            Your order is empty
          </AppText>
          <AppText variant="caption" muted style={{ textAlign: 'center' }}>
            Add a pizza or something from the menu — it'll show up here.
          </AppText>
          <PillButton
            small
            label="Browse Menu"
            icon="pizza"
            testID="cart-browse-menu-button"
            style={{ marginTop: spacing.m }}
            onPress={() => {
              router.back();
              router.push('/(tabs)/menu');
            }}
          />
        </View>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.m, paddingBottom: 160 }}>
            {lines.map((line) => (
              <CartLineRow key={line.id} line={line} onQty={(q) => setQty(line.id, q)} onRemove={() => removeLine(line.id)} />
            ))}
            <PriceBreakdown totals={totals} />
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
              label="Proceed to Checkout"
              icon="arrow-forward"
              testID="checkout-button"
              onPress={() => router.push('/checkout')}
            />
          </View>
        </>
      )}
    </View>
  );
}
