import React from 'react';
import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import type { HomeSpecial } from '../../types/domain';
import { money } from '../../lib/format';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';

export function SpecialsRow({ specials }: { specials: HomeSpecial[] }) {
  const { colors, isDark } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.m }}
      testID="specials-row"
    >
      {specials.map((s) => (
        <View
          key={s.id}
          testID={`special-card-${s.id}`}
          style={{
            width: 190,
            backgroundColor: colors.card,
            borderRadius: radius.card,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOpacity: isDark ? 0 : 0.08,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 3 },
            elevation: isDark ? 0 : 2,
          }}
        >
          <Image source={{ uri: s.image }} style={{ width: '100%', height: 96 }} contentFit="cover" transition={200} />
          <View style={{ padding: spacing.sm }}>
            <AppText variant="title" numberOfLines={1} style={{ fontSize: 15 }}>
              {s.title}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1} style={{ marginTop: 2 }}>
              {s.subtitle}
            </AppText>
            <AppText variant="price" color={colors.primary} style={{ marginTop: spacing.s, fontSize: 16 }}>
              {money(s.price)}
            </AppText>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
