import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PriceBreakdown } from '../../components/cart/PriceBreakdown';
import { MilestoneList } from '../../components/tracking/MilestoneList';
import { SchematicMap } from '../../components/tracking/SchematicMap';
import { StatusIcon } from '../../components/tracking/StatusIcon';
import { AppText } from '../../components/ui/AppText';
import { GroupCard } from '../../components/ui/GroupCard';
import { PillButton } from '../../components/ui/PillButton';
import { STORE } from '../../config/store';
import { formatTimeRange, money } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import { isTerminal, STATUS_META, statusAt } from '../../lib/tracking';
import { orderService } from '../../services';
import { notifyMilestone, requestNotificationPermission } from '../../services/notifications';
import { fonts, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import type { Order, OrderStatus } from '../../types/domain';

export default function OrderTrackingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null | 'loading'>('loading');
  const [status, setStatus] = useState<OrderStatus>('received');
  const statusRef = useRef<OrderStatus>('received');

  useEffect(() => {
    if (id) void orderService.getOrder(id).then((o) => {
      setOrder(o);
      if (o) {
        const s = statusAt(o.createdAt, o.fulfillment, Date.now());
        setStatus(s);
        statusRef.current = s;
      }
    });
    void requestNotificationPermission();
  }, [id]);

  useEffect(() => {
    if (!order || order === 'loading' || isTerminal(statusRef.current)) return;
    const interval = setInterval(() => {
      const next = statusAt(order.createdAt, order.fulfillment, Date.now());
      if (next !== statusRef.current) {
        statusRef.current = next;
        setStatus(next);
        haptics.success();
        void notifyMilestone(next, order.id);
        if (isTerminal(next)) clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [order]);

  const goHome = () => {
    if (router.canDismiss()) router.dismissAll();
    router.replace('/(tabs)/orders');
  };

  if (order === 'loading') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }} testID="order-loading">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl }} testID="order-not-found">
        <Ionicons name="help-circle-outline" size={44} color={colors.textMuted} />
        <AppText variant="title" muted>
          Order not found
        </AppText>
        <PillButton small label="Back to Orders" onPress={goHome} testID="order-notfound-back" />
      </View>
    );
  }

  const terminal = isTerminal(status);
  const meta = STATUS_META[status];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="order-screen">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.m, paddingBottom: 140 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.s }}>
          <AppText variant="caption" muted style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
            Order {order.id}
          </AppText>
          <View style={{ backgroundColor: colors.surfaceTint, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <AppText variant="caption" color={colors.primary} style={{ fontFamily: fonts.bold, fontSize: 11 }}>
              {order.fulfillment === 'delivery' ? 'DELIVERY' : 'PICKUP'}
            </AppText>
          </View>
        </View>

        <Animated.View entering={FadeInDown.duration(350)} style={{ alignItems: 'center', marginTop: spacing.l }}>
          <StatusIcon status={status} />
          <AppText variant="h2" style={{ marginTop: spacing.m }} testID="tracking-status-label">
            {meta.label}
          </AppText>
          <AppText variant="caption" muted style={{ marginTop: spacing.xs, textAlign: 'center' }}>
            {meta.blurb}
          </AppText>
          {!terminal ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s, marginTop: spacing.m, backgroundColor: colors.card, borderRadius: 999, paddingHorizontal: spacing.m, paddingVertical: spacing.s }}>
              <Ionicons name="time" size={17} color={colors.primary} />
              <AppText variant="title" testID="order-eta-window">
                {order.fulfillment === 'delivery' ? 'Arriving' : 'Ready'} {formatTimeRange(order.etaStart, order.etaEnd)}
              </AppText>
            </View>
          ) : null}
        </Animated.View>

        {order.fulfillment === 'delivery' && order.address ? (
          <View style={{ marginTop: spacing.l }}>
            <SchematicMap status={status} addressLabel={`${order.address.street}, ${order.address.city}`} />
          </View>
        ) : (
          <GroupCard title="Pickup At">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Ionicons name="storefront" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                  {STORE.name}
                </AppText>
                <AppText variant="caption" muted>
                  {STORE.address} · {STORE.phone}
                </AppText>
              </View>
            </View>
          </GroupCard>
        )}

        <GroupCard title="Progress" caption="Demo: milestones advance on an accelerated mock timeline until a real kitchen feed exists.">
          <MilestoneList createdAt={order.createdAt} fulfillment={order.fulfillment} currentStatus={status} />
        </GroupCard>

        <GroupCard title="Items">
          {order.lines.map((l, i) => (
            <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m, paddingVertical: 6, borderBottomWidth: i === order.lines.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <AppText variant="body" style={{ flex: 1 }} numberOfLines={2}>
                {l.qty} × {l.name}
              </AppText>
              <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                {money(l.unitPrice * l.qty)}
              </AppText>
            </View>
          ))}
        </GroupCard>

        <PriceBreakdown totals={order.totals} footnote={null} />

        {order.punchesEarned > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s, backgroundColor: colors.surfaceTint, borderRadius: 12, padding: spacing.sm, marginTop: spacing.m }} testID="tracking-punches-note">
            <Ionicons name="gift" size={16} color={colors.primary} />
            <AppText variant="caption" style={{ flex: 1 }}>
              This order earned {order.punchesEarned} Pizza Club {order.punchesEarned === 1 ? 'punch' : 'punches'}!
            </AppText>
          </View>
        ) : null}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.m, paddingBottom: Math.max(insets.bottom, spacing.m) }}>
        <PillButton label="Done" icon="checkmark" testID="order-done-button" onPress={goHome} />
      </View>
    </View>
  );
}
