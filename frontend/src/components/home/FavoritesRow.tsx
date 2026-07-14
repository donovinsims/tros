import React from 'react';
import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import type { FavoriteItem } from '../../types/domain';
import { money } from '../../lib/format';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

export function FavoritesRow({ favorites }: { favorites: FavoriteItem[] }) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.m }}
      testID="favorites-row"
    >
      {favorites.map((f) => (
        <View
          key={f.id}
          testID={`favorite-card-${f.id}`}
          style={{
            width: 132,
            backgroundColor: colors.card,
            borderRadius: radius.card,
            padding: spacing.sm,
            alignItems: 'flex-start',
          }}
        >
          <Image
            source={{ uri: f.image }}
            style={{ width: '100%', height: 76, borderRadius: radius.sm }}
            contentFit="cover"
            transition={200}
          />
          <AppText variant="caption" numberOfLines={2} style={{ marginTop: spacing.s, fontSize: 13 }}>
            {f.name}
          </AppText>
          <AppText variant="price" color={colors.primary} style={{ fontSize: 14, marginTop: 2 }}>
            {money(f.price)}
          </AppText>
        </View>
      ))}
    </ScrollView>
  );
}
