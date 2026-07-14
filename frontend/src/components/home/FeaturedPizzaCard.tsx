import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import type { HomeData } from '../../types/domain';
import { money } from '../../lib/format';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { PillButton } from '../ui/PillButton';

export function FeaturedPizzaCard({ featured }: { featured: HomeData['featured'] }) {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  return (
    <View
      testID="featured-pizza-card"
      style={{
        backgroundColor: colors.card,
        borderRadius: radius.card,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: isDark ? 0 : 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: isDark ? 0 : 3,
      }}
    >
      <Image source={{ uri: featured.image }} style={{ width: '100%', height: 170 }} contentFit="cover" transition={250} />
      <View style={{ padding: spacing.m }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="h3" style={{ flex: 1 }} numberOfLines={1}>
            {featured.name}
          </AppText>
          <AppText variant="price" color={colors.primary}>
            from {money(featured.fromPrice)}
          </AppText>
        </View>
        <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
          {featured.description}
        </AppText>
        <PillButton
          small
          variant="tinted"
          label="Add to Order"
          icon="cart-outline"
          testID="featured-customize-button"
          style={{ marginTop: spacing.m, alignSelf: 'flex-start' }}
          onPress={() => router.push({ pathname: '/add-item', params: { category: 'pizza', itemId: 'deluxe' } })}
        />
      </View>
    </View>
  );
}
