import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { LastOrderSummary } from '../../types/domain';
import { money } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import { useCart } from '../../state/cartStore';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { PillButton } from '../ui/PillButton';

export function OrderAgainCard({ order }: { order: LastOrderSummary }) {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const addLines = useCart((s) => s.addLines);

  const reorder = () => {
    addLines(order.cartLines);
    haptics.success();
    router.push('/cart');
  };

  return (
    <View
      testID="order-again-card"
      style={{
        backgroundColor: colors.card,
        borderRadius: radius.card,
        padding: spacing.m,
        marginTop: spacing.m,
        shadowColor: '#000',
        shadowOpacity: isDark ? 0 : 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: isDark ? 0 : 3,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm }}>
        <Ionicons name="repeat" size={15} color={colors.primary} />
        <AppText variant="caption" color={colors.primary} style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
          Order Again · {order.orderedLabel}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.m }}>
        <Image
          source={{ uri: order.image }}
          style={{ width: 84, height: 84, borderRadius: radius.sm }}
          contentFit="cover"
          transition={200}
        />
        <View style={{ flex: 1 }}>
          <AppText variant="title">{order.title}</AppText>
          {order.lines.map((line) => (
            <AppText key={line} variant="caption" muted numberOfLines={1} style={{ marginTop: 2 }}>
              {line}
            </AppText>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.m }}>
        <View>
          <AppText variant="caption" muted>
            Subtotal
          </AppText>
          <AppText variant="price" testID="order-again-total">
            {money(order.total)}
          </AppText>
        </View>
        <PillButton
          small
          label="Reorder"
          icon="arrow-forward"
          testID="reorder-button"
          onPress={reorder}
        />
      </View>
    </View>
  );
}
