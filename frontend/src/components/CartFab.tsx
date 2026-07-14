import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { money } from '../lib/format';
import { cartSubtotal } from '../lib/pricing';
import { useCart } from '../state/cartStore';
import { fonts, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { AppText } from './ui/AppText';
import { ScalePress } from './ui/ScalePress';

export function CartFab() {
  const { colors } = useTheme();
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  if (count === 0) return null;

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(16)}
      exiting={FadeOutDown.duration(200)}
      style={{ position: 'absolute', left: spacing.m, right: spacing.m, bottom: 96 }}
    >
      <ScalePress
        haptic="medium"
        onPress={() => router.push('/cart')}
        testID="view-cart-fab"
        accessibilityLabel={`View order, ${count} items, ${money(cartSubtotal(lines))}`}
        style={{
          minHeight: 52,
          borderRadius: radius.pill,
          backgroundColor: colors.primary,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.l,
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
          elevation: 6,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s }}>
          <Ionicons name="cart" size={19} color={colors.primaryForeground} />
          <AppText variant="title" color={colors.primaryForeground} style={{ fontFamily: fonts.bold }}>
            View Order
          </AppText>
          <View
            style={{
              backgroundColor: 'rgba(255,255,255,0.25)',
              borderRadius: 999,
              minWidth: 24,
              height: 24,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 6,
            }}
          >
            <AppText variant="caption" color={colors.primaryForeground} style={{ fontFamily: fonts.bold }} testID="cart-fab-count">
              {count}
            </AppText>
          </View>
        </View>
        <AppText variant="title" color={colors.primaryForeground} style={{ fontFamily: fonts.bold }} testID="cart-fab-subtotal">
          {money(cartSubtotal(lines))}
        </AppText>
      </ScalePress>
    </Animated.View>
  );
}
