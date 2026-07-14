import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppText } from '../components/ui/AppText';
import { GroupCard } from '../components/ui/GroupCard';
import { PillButton } from '../components/ui/PillButton';
import { ScalePress } from '../components/ui/ScalePress';
import { loyaltyCardFor, redeemReward } from '../lib/loyalty';
import { haptics } from '../lib/haptics';
import { orderService } from '../services';
import { useAuth } from '../state/authStore';
import { useCart } from '../state/cartStore';
import { fonts, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { LoyaltyCard } from '../types/domain';

function HowItWorksRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText variant="body" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
}

export default function LoyaltyScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const addLine = useCart((s) => s.addLine);
  const [card, setCard] = useState<LoyaltyCard | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const load = useCallback(() => {
    void (async () => {
      const punches = user
        ? (await orderService.getOrders(user.email)).reduce((n, o) => n + o.punchesEarned, 0)
        : 0;
      setCard(await loyaltyCardFor(user?.email ?? null, punches));
    })();
  }, [user]);

  useFocusEffect(load);

  const redeem = async () => {
    if (!user || redeeming) return;
    setRedeeming(true);
    const freePizza = await redeemReward(user.email);
    addLine(freePizza);
    haptics.success();
    setRedeeming(false);
    router.back();
    router.push('/cart');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.m }} testID="loyalty-screen">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.s }}>
        <AppText variant="h2">Pietro's Pizza Club</AppText>
        <ScalePress
          haptic="tap"
          onPress={() => router.back()}
          testID="loyalty-close-button"
          accessibilityLabel="Close loyalty"
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="close" size={20} color={colors.text} />
        </ScalePress>
      </View>

      {!card ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <>
          <View style={{ backgroundColor: colors.surfaceTint, borderRadius: radius.card, padding: spacing.l, marginTop: spacing.m }} testID="loyalty-punch-card">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' }}>
              {Array.from({ length: card.target }).map((_, i) => {
                const filled = i < card.punches;
                return (
                  <View
                    key={i}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: filled ? colors.primary : colors.card,
                      borderWidth: filled ? 0 : 1.5,
                      borderColor: colors.primary,
                    }}
                  >
                    {filled ? (
                      <Ionicons name="pizza" size={24} color={colors.primaryForeground} />
                    ) : (
                      <AppText variant="caption" color={colors.primary} style={{ fontFamily: fonts.bold }}>
                        {i + 1}
                      </AppText>
                    )}
                  </View>
                );
              })}
            </View>
            <AppText variant="title" style={{ textAlign: 'center', marginTop: spacing.m }} testID="loyalty-progress-label">
              {card.rewardAvailable
                ? `Your ${card.rewardLabel} is ready!`
                : `${card.punches} of ${card.target} — ${card.target - card.punches} more ${card.target - card.punches === 1 ? 'pizza' : 'pizzas'} to a ${card.rewardLabel}`}
            </AppText>
          </View>

          {!user ? (
            <PillButton label="Sign In to Start Earning" icon="log-in-outline" testID="loyalty-signin-button" style={{ marginTop: spacing.m }} onPress={() => router.push('/sign-in')} />
          ) : card.rewardAvailable ? (
            <PillButton
              label={redeeming ? 'Adding your free pizza…' : 'Redeem — Add Free Pizza to Order'}
              icon="gift"
              testID="loyalty-redeem-button"
              style={{ marginTop: spacing.m }}
              onPress={() => void redeem()}
            />
          ) : null}

          <GroupCard title="How It Works">
            <HowItWorksRow icon="pizza" text="Every pizza you order earns 1 punch — any size, any style." />
            <HowItWorksRow icon="gift" text={`Fill ${card.target} punches and your next large 1-topping pizza is free.`} />
            <HowItWorksRow icon="sparkles" text="Your first punch is on us. Benvenuto!" />
          </GroupCard>
        </>
      )}
    </View>
  );
}
