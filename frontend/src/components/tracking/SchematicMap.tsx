import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { OrderStatus } from '../../types/domain';
import { routeFraction } from '../../lib/tracking';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

// Web fallback: stylized schematic route (native uses Apple MapKit — see .native.tsx).
// The vehicle marker jumps to fixed waypoints on milestones only — never live GPS.
export function SchematicMap({ status, addressLabel }: { status: OrderStatus; addressLabel: string }) {
  const { colors } = useTheme();
  const fraction = routeFraction(status);

  return (
    <View testID="schematic-map" style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m }}>
      <View style={{ height: 90, justifyContent: 'center' }}>
        <View style={{ height: 3, backgroundColor: colors.border, borderRadius: 2, marginHorizontal: 22 }} />
        <View
          style={{
            position: 'absolute',
            left: 22,
            right: `${(1 - fraction) * 84 + 8}%`,
            height: 3,
            backgroundColor: colors.primary,
            borderRadius: 2,
          }}
        />
        <View style={{ position: 'absolute', left: 0, alignItems: 'center' }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceTint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="storefront" size={20} color={colors.primary} />
          </View>
          <AppText variant="caption" muted style={{ fontSize: 10, marginTop: 2 }}>
            Pietro's
          </AppText>
        </View>
        <View style={{ position: 'absolute', right: 0, alignItems: 'center' }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: fraction === 1 ? colors.success : colors.surfaceTint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="home" size={20} color={fraction === 1 ? '#fff' : colors.primary} />
          </View>
          <AppText variant="caption" muted style={{ fontSize: 10, marginTop: 2 }}>
            You
          </AppText>
        </View>
        <View
          testID="schematic-vehicle"
          style={{
            position: 'absolute',
            left: `${10 + fraction * 70}%`,
            top: 8,
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="car" size={17} color={colors.primaryForeground} />
        </View>
      </View>
      <AppText variant="caption" muted style={{ marginTop: spacing.s }}>
        Delivering to {addressLabel}
      </AppText>
      <AppText variant="caption" muted style={{ marginTop: 2, fontStyle: 'italic' }}>
        Schematic route — the marker moves at milestones only, not live GPS.
      </AppText>
    </View>
  );
}
