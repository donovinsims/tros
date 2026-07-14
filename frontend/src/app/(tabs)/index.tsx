import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useFocusEffect, useRouter } from 'expo-router';
import { FavoritesRow } from '../../components/home/FavoritesRow';
import { FeaturedPizzaCard } from '../../components/home/FeaturedPizzaCard';
import { LoyaltyProgressCard } from '../../components/home/LoyaltyProgressCard';
import { OrderAgainCard } from '../../components/home/OrderAgainCard';
import { SpecialsRow } from '../../components/home/SpecialsRow';
import { AppText } from '../../components/ui/AppText';
import { PillButton } from '../../components/ui/PillButton';
import { Screen } from '../../components/ui/Screen';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { STORE } from '../../config/store';
import { loyaltyCardFor } from '../../lib/loyalty';
import { homeService, orderService } from '../../services';
import { useAuth } from '../../state/authStore';
import { fonts, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import type { HomeData, LoyaltyCard } from '../../types/domain';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [data, setData] = useState<HomeData | null>(null);
  const [loyalty, setLoyalty] = useState<LoyaltyCard | null>(null);

  useEffect(() => {
    void homeService.getHomeData().then(setData);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void (async () => {
        const punches = user
          ? (await orderService.getOrders(user.email)).reduce((n, o) => n + o.punchesEarned, 0)
          : 0;
        setLoyalty(await loyaltyCardFor(user?.email ?? null, punches));
      })();
    }, [user]),
  );

  if (!data) {
    return (
      <Screen testID="home-loading">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll testID="home-screen">
      <Animated.View entering={FadeInDown.duration(400)}>
        <AppText variant="caption" color={colors.primary} style={{ letterSpacing: 2, textTransform: 'uppercase' }}>
          {STORE.city} · Since day one, family-owned
        </AppText>
        <AppText variant="accent" style={{ marginTop: spacing.xs }} testID="home-greeting">
          Buonasera{user ? `, ${user.name.split(' ')[0]}` : ''}
        </AppText>
      </Animated.View>

      {data.lastOrder ? (
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <OrderAgainCard order={data.lastOrder} />
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(160).duration(400)}>
        <PillButton
          label="Start New Order"
          icon="pizza"
          testID="start-new-order-button"
          style={{ marginTop: spacing.m }}
          onPress={() => router.push('/(tabs)/menu')}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).duration(400)}>
        <SectionHeader title="Tonight's Specials" />
        <SpecialsRow specials={data.specials} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(320).duration(400)}>
        <SectionHeader title="Featured Pizza" />
        <FeaturedPizzaCard featured={data.featured} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(400)}>
        <SectionHeader title="Your Favorites" />
        <FavoritesRow favorites={data.favorites} />
        <LoyaltyProgressCard loyalty={loyalty ?? data.loyalty} onPress={() => router.push('/loyalty')} />
        <AppText variant="caption" muted style={{ marginTop: spacing.l, fontFamily: fonts.regular }}>
          {STORE.menuDisclaimer}
        </AppText>
      </Animated.View>
    </Screen>
  );
}
