import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppText } from '../../components/ui/AppText';
import { PillButton } from '../../components/ui/PillButton';
import { ScalePress } from '../../components/ui/ScalePress';
import { Screen } from '../../components/ui/Screen';
import { formatTimeRange, money } from '../../lib/format';
import { STATUS_META, statusAt } from '../../lib/tracking';
import { orderService } from '../../services';
import { useAuth } from '../../state/authStore';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import type { Order } from '../../types/domain';

export default function OrdersScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [orders, setOrders] = useState<Order[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (user) void orderService.getOrders(user.email).then(setOrders);
    }, [user]),
  );

  return (
    <Screen testID="orders-screen">
      <AppText variant="h1">Orders</AppText>
      {!user ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingBottom: 80 }}>
          <Ionicons name="person-circle-outline" size={44} color={colors.textMuted} />
          <AppText variant="title" muted>
            Sign in to see your orders
          </AppText>
          <PillButton small label="Sign In" icon="log-in-outline" testID="orders-signin-button" style={{ marginTop: spacing.s }} onPress={() => router.push('/sign-in')} />
        </View>
      ) : orders === null ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : orders.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingBottom: 80 }}>
          <Ionicons name="receipt-outline" size={44} color={colors.textMuted} />
          <AppText variant="title" muted>
            No orders yet
          </AppText>
          <AppText variant="caption" muted style={{ textAlign: 'center', maxWidth: 260 }}>
            Place your first order and it'll show up here.
          </AppText>
        </View>
      ) : (
        <View style={{ marginTop: spacing.m }}>
          {orders.map((o) => {
            const liveStatus = statusAt(o.createdAt, o.fulfillment, Date.now());
            return (
            <ScalePress
              key={o.id}
              haptic="select"
              testID={`order-card-${o.id}`}
              accessibilityLabel={`Order ${o.id}, ${STATUS_META[liveStatus].label}`}
              onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}
              style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginBottom: spacing.sm }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <AppText variant="title">{o.id}</AppText>
                <View style={{ backgroundColor: colors.surfaceTint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <AppText variant="caption" color={colors.primary} style={{ fontFamily: fonts.bold, fontSize: 11 }}>
                    {STATUS_META[liveStatus].label}
                  </AppText>
                </View>
              </View>
              <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
                {o.lines.reduce((n, l) => n + l.qty, 0)} items · {o.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} ·{' '}
                {formatTimeRange(o.etaStart, o.etaEnd)}
              </AppText>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.s }}>
                <AppText variant="price" color={colors.primary}>
                  {money(o.totals.total)}
                </AppText>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </View>
            </ScalePress>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
