import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../components/ui/AppText';
import { ScalePress } from '../../../components/ui/ScalePress';
import { CATEGORIES } from '../../../data/menu';
import { money } from '../../../lib/format';
import { menuService } from '../../../services';
import { fonts, radius, spacing } from '../../../theme/tokens';
import { useTheme } from '../../../theme/useTheme';
import type { CategoryId, MenuItem, MenuSection, PizzaStyle } from '../../../types/domain';

const BUILDER_STYLE_BY_ITEM: Record<string, PizzaStyle> = {
  'cheese-thin': 'thin',
  'cheese-thick': 'thick',
  'cheese-pan': 'pan',
  'cheese-stuffed': 'stuffed',
};

function NoticeBadge({ color, bg }: { color: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <AppText variant="caption" color={color} style={{ fontSize: 10, fontFamily: fonts.bold, letterSpacing: 0.5 }}>
        24-HR NOTICE
      </AppText>
    </View>
  );
}

function ItemRow({ item, onPress }: { item: MenuItem; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <ScalePress
      haptic="select"
      onPress={onPress}
      testID={`menu-item-${item.id}`}
      accessibilityLabel={`Add ${item.name} to order`}
      style={{ paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m }}>
        <View style={{ flex: 1 }}>
          <AppText variant="title" style={{ fontSize: 16 }}>
            {item.name}
          </AppText>
          {item.description ? (
            <AppText variant="caption" muted style={{ marginTop: 2 }}>
              {item.description}
            </AppText>
          ) : null}
          {item.requires24hNotice ? (
            <View style={{ marginTop: spacing.xs }}>
              <NoticeBadge color={colors.warning} bg={colors.surfaceTint} />
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s, alignSelf: 'flex-start' }}>
          {item.price !== undefined ? (
            <AppText variant="price" color={colors.primary}>
              {money(item.price)}
            </AppText>
          ) : null}
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: colors.surfaceTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="add" size={16} color={colors.primary} />
          </View>
        </View>
      </View>
      {item.sizes ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s, marginTop: spacing.s }}>
          {item.sizes.map((s) => (
            <View
              key={s.label}
              style={{
                backgroundColor: colors.background,
                borderRadius: 999,
                paddingHorizontal: 10,
                paddingVertical: 5,
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <AppText variant="caption" muted style={{ fontSize: 12 }}>
                {s.label}
              </AppText>
              <AppText variant="caption" style={{ fontSize: 12, fontFamily: fonts.bold }}>
                {money(s.price)}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
      {item.note ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.s, fontStyle: 'italic' }}>
          {item.note}
        </AppText>
      ) : null}
    </ScalePress>
  );
}

export default function CategoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { category } = useLocalSearchParams<{ category: string }>();
  const info = CATEGORIES.find((c) => c.id === category);
  const [sections, setSections] = useState<MenuSection[] | null>(null);

  useEffect(() => {
    if (info) void menuService.getSections(info.id as CategoryId).then(setSections);
  }, [info]);

  if (!info) return null;

  const openItem = (item: MenuItem) => {
    const builderStyle = info.id === 'pizza' ? BUILDER_STYLE_BY_ITEM[item.id] : undefined;
    if (builderStyle) {
      router.push({ pathname: '/pizza-builder', params: { style: builderStyle } });
    } else {
      router.push({ pathname: '/add-item', params: { category: info.id, itemId: item.id } });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID={`category-screen-${info.id}`}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View>
          <Image source={{ uri: info.image }} style={{ width: '100%', height: 210 }} contentFit="cover" transition={250} />
          <ScalePress
            haptic="tap"
            testID="category-back-button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={{
              position: 'absolute',
              top: insets.top + spacing.s,
              left: spacing.m,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.card,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: 3,
            }}
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </ScalePress>
        </View>

        <View style={{ paddingHorizontal: spacing.m, marginTop: spacing.m }}>
          <AppText variant="h1">{info.title}</AppText>
          <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
            {info.tagline}
          </AppText>

          {!sections ? (
            <View style={{ paddingVertical: spacing.xxl, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            sections.map((section) => (
              <View key={section.id} style={{ marginTop: spacing.l }}>
                {section.title ? <AppText variant="h3">{section.title}</AppText> : null}
                {section.subtitle ? (
                  <AppText variant="caption" muted style={{ marginTop: 2 }}>
                    {section.subtitle}
                  </AppText>
                ) : null}
                <View
                  style={{
                    backgroundColor: colors.card,
                    borderRadius: radius.card,
                    paddingHorizontal: spacing.m,
                    marginTop: spacing.sm,
                  }}
                >
                  {section.items.map((item, i) => (
                    <View key={item.id} style={i === section.items.length - 1 ? { borderBottomWidth: 0 } : undefined}>
                      <ItemRow item={item} onPress={() => openItem(item)} />
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
