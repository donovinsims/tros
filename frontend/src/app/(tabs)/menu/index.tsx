import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { AppText } from '../../../components/ui/AppText';
import { Screen } from '../../../components/ui/Screen';
import { ScalePress } from '../../../components/ui/ScalePress';
import { menuService } from '../../../services';
import { radius, spacing } from '../../../theme/tokens';
import { useTheme } from '../../../theme/useTheme';
import type { CategoryInfo } from '../../../types/domain';

export default function MenuScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryInfo[] | null>(null);

  useEffect(() => {
    void menuService.getCategories().then(setCategories);
  }, []);

  return (
    <Screen testID="menu-screen" padded={false}>
      {!categories ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(c) => c.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ gap: spacing.sm, paddingHorizontal: spacing.m }}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: 120 }}
          ListHeaderComponent={
            <View style={{ paddingHorizontal: spacing.m, marginBottom: spacing.m }}>
              <AppText variant="h1">Menu</AppText>
              <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
                Homemade food, fresh ingredients — carry out & delivery
              </AppText>
            </View>
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 60).duration(350)} style={{ flex: 1 }}>
              <ScalePress
                haptic="select"
                testID={`category-card-${item.id}`}
                accessibilityLabel={`${item.title} category`}
                onPress={() =>
                  router.push({ pathname: '/(tabs)/menu/[category]', params: { category: item.id } })
                }
                style={{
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
                <Image source={{ uri: item.image }} style={{ width: '100%', height: 100 }} contentFit="cover" transition={200} />
                <View style={{ padding: spacing.sm, minHeight: 74 }}>
                  <AppText variant="title" numberOfLines={1} style={{ fontSize: 15 }}>
                    {item.title}
                  </AppText>
                  <AppText variant="caption" muted numberOfLines={2} style={{ marginTop: 2 }}>
                    {item.tagline}
                  </AppText>
                </View>
              </ScalePress>
            </Animated.View>
          )}
        />
      )}
    </Screen>
  );
}
