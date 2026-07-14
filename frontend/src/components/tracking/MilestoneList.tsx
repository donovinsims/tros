import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FulfillmentType, OrderStatus } from '../../types/domain';
import { formatTime } from '../../lib/format';
import { DEMO_TIMELINE, milestoneTimeIso, STATUS_META } from '../../lib/tracking';
import { fonts, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

interface Props {
  createdAt: string;
  fulfillment: FulfillmentType;
  currentStatus: OrderStatus;
}

export function MilestoneList({ createdAt, fulfillment, currentStatus }: Props) {
  const { colors } = useTheme();
  const timeline = DEMO_TIMELINE[fulfillment];
  const currentIdx = timeline.findIndex((m) => m.status === currentStatus);

  return (
    <View testID="milestone-list">
      {timeline.map((m, i) => {
        const done = i < currentIdx;
        const current = i === currentIdx;
        const color = done || current ? colors.primary : colors.textMuted;
        return (
          <View key={m.status} style={{ flexDirection: 'row', gap: spacing.sm }} testID={`milestone-${m.status}`}>
            <View style={{ alignItems: 'center', width: 26 }}>
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: done || current ? colors.primary : 'transparent',
                  borderWidth: done || current ? 0 : 1.5,
                  borderColor: colors.border,
                }}
              >
                {done ? (
                  <Ionicons name="checkmark" size={15} color={colors.primaryForeground} />
                ) : current ? (
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryForeground }} />
                ) : null}
              </View>
              {i < timeline.length - 1 ? (
                <View style={{ width: 2, flex: 1, minHeight: 18, backgroundColor: done ? colors.primary : colors.border }} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: i < timeline.length - 1 ? spacing.m : 0 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <AppText variant="body" style={{ fontFamily: current ? fonts.bold : fonts.medium }} color={done || current ? colors.text : colors.textMuted}>
                  {STATUS_META[m.status].label}
                </AppText>
                <AppText variant="caption" muted>
                  {done ? formatTime(milestoneTimeIso(createdAt, m.atSec)) : current ? 'Now' : '—'}
                </AppText>
              </View>
              {current ? (
                <AppText variant="caption" color={color} style={{ marginTop: 2 }}>
                  {STATUS_META[m.status].blurb}
                </AppText>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
