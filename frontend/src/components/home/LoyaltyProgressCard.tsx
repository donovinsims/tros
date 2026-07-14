import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { ScalePress } from '../ui/ScalePress';

interface LoyaltyLike {
  punches: number;
  target: number;
  rewardLabel: string;
}

export function LoyaltyProgressCard({ loyalty, onPress }: { loyalty: LoyaltyLike; onPress?: () => void }) {
  const { colors } = useTheme();
  const remaining = loyalty.target - loyalty.punches;
  return (
    <ScalePress
      haptic="select"
      onPress={onPress}
      disabled={!onPress}
      testID="loyalty-progress-card"
      accessibilityLabel={`Pietro's Pizza Club: ${loyalty.punches} of ${loyalty.target} punches`}
      style={{
        backgroundColor: colors.surfaceTint,
        borderRadius: radius.card,
        padding: spacing.m,
        marginTop: spacing.xl,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s }}>
          <Ionicons name="gift" size={18} color={colors.primary} />
          <AppText variant="title" color={colors.primary}>
            Pietro's Pizza Club
          </AppText>
        </View>
        {onPress ? <Ionicons name="chevron-forward" size={17} color={colors.primary} /> : null}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.s, marginTop: spacing.m }}>
        {Array.from({ length: loyalty.target }).map((_, i) => {
          const filled = i < loyalty.punches;
          return (
            <View
              key={i}
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: filled ? colors.primary : 'transparent',
                borderWidth: filled ? 0 : 1.5,
                borderColor: colors.primary,
              }}
            >
              {filled ? <Ionicons name="pizza" size={13} color={colors.primaryForeground} /> : null}
            </View>
          );
        })}
      </View>
      <AppText variant="caption" style={{ marginTop: spacing.sm }} testID="loyalty-progress-text">
        {remaining <= 0
          ? `Your ${loyalty.rewardLabel} is ready — tap to redeem!`
          : `${loyalty.punches} of ${loyalty.target} punches — ${remaining} more ${remaining === 1 ? 'pizza' : 'pizzas'} until your ${loyalty.rewardLabel}`}
      </AppText>
    </ScalePress>
  );
}
