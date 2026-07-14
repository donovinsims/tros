import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Switch, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Segmented } from '../components/native/Segmented';
import { AppText } from '../components/ui/AppText';
import { GroupCard } from '../components/ui/GroupCard';
import { PillButton } from '../components/ui/PillButton';
import { ScalePress } from '../components/ui/ScalePress';
import { TOPPINGS } from '../data/toppings';
import { money } from '../lib/format';
import { haptics } from '../lib/haptics';
import {
  describePizza,
  pizzaLineName,
  priceForPizza,
  SIZE_SHORT,
  sizesForStyle,
  STYLE_LABELS,
  toppingRate,
} from '../lib/pricing';
import { useCart } from '../state/cartStore';
import { fonts, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { CheeseLevel, PizzaConfig, PizzaSize, PizzaStyle, SauceLevel, ToppingPlacement } from '../types/domain';

const STYLES: PizzaStyle[] = ['thin', 'thick', 'pan', 'stuffed'];

export default function PizzaBuilderScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ style?: string }>();
  const initialStyle: PizzaStyle = STYLES.includes(params.style as PizzaStyle) ? (params.style as PizzaStyle) : 'thin';

  const [style, setStyle] = useState<PizzaStyle>(initialStyle);
  const [size, setSize] = useState<PizzaSize>('s14');
  const [sauce, setSauce] = useState<SauceLevel>('regular');
  const [cheese, setCheese] = useState<CheeseLevel>('normal');
  const [toppings, setToppings] = useState<PizzaConfig['toppings']>([]);
  const [instructions, setInstructions] = useState('');
  const addLine = useCart((s) => s.addLine);

  const config: PizzaConfig = { style, size, sauce, cheese, toppings, specialInstructions: instructions };
  const price = useMemo(() => priceForPizza(config), [style, size, sauce, cheese, toppings]);
  const rate = toppingRate(style, size);

  const priceScale = useSharedValue(1);
  useEffect(() => {
    priceScale.value = withSequence(withSpring(1.12, { damping: 12, stiffness: 500 }), withSpring(1));
  }, [price]);
  const priceStyle = useAnimatedStyle(() => ({ transform: [{ scale: priceScale.value }] }));

  const onStyleChange = (next: PizzaStyle) => {
    setStyle(next);
    if (!sizesForStyle(next).includes(size)) setSize('s12');
  };

  const toggleTopping = (id: string, on: boolean) => {
    haptics.select();
    setToppings((prev) => (on ? [...prev, { id, placement: 'whole' as const }] : prev.filter((t) => t.id !== id)));
  };

  const setPlacement = (id: string, placement: ToppingPlacement) => {
    setToppings((prev) => prev.map((t) => (t.id === id ? { ...t, placement } : t)));
  };

  const addToOrder = () => {
    addLine({
      kind: 'pizza',
      name: pizzaLineName(config),
      detail: describePizza(config),
      unitPrice: price,
      qty: 1,
      config,
    });
    haptics.success();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="pizza-builder-screen">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.m,
          paddingTop: spacing.l,
        }}
      >
        <AppText variant="h2">Build Your Pizza</AppText>
        <ScalePress
          haptic="tap"
          onPress={() => router.back()}
          testID="builder-close-button"
          accessibilityLabel="Close builder"
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="close" size={20} color={colors.text} />
        </ScalePress>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.m, paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      >
        <GroupCard title="Crust">
          <Segmented
            testID="crust-segment"
            options={STYLES.map((s) => ({ label: STYLE_LABELS[s], value: s }))}
            value={style}
            onChange={onStyleChange}
          />
        </GroupCard>

        <GroupCard title="Size" caption={`Each topping: ${money(rate)}`}>
          <Segmented
            testID="size-segment"
            options={sizesForStyle(style).map((s) => ({ label: SIZE_SHORT[s], value: s }))}
            value={size}
            onChange={setSize}
          />
        </GroupCard>

        <GroupCard title="Sauce">
          <Segmented
            testID="sauce-segment"
            options={[
              { label: 'Regular', value: 'regular' as const },
              { label: 'Light', value: 'light' as const },
              { label: 'Extra', value: 'extra' as const },
            ]}
            value={sauce}
            onChange={setSauce}
          />
        </GroupCard>

        <GroupCard title="Cheese" caption="Extra cheese is charged as one topping.">
          <Segmented
            testID="cheese-segment"
            options={[
              { label: 'Normal', value: 'normal' as const },
              { label: 'Extra', value: 'extra' as const },
              { label: 'None', value: 'none' as const },
            ]}
            value={cheese}
            onChange={setCheese}
          />
        </GroupCard>

        <GroupCard title={`Toppings · ${money(rate)} each`} caption="Half-and-half? Toggle a topping, then pick Left ½ / Whole / Right ½.">
          {TOPPINGS.map((t, i) => {
            const selected = toppings.find((x) => x.id === t.id);
            return (
              <View
                key={t.id}
                style={{
                  paddingVertical: spacing.s,
                  borderBottomWidth: i === TOPPINGS.length - 1 ? 0 : 1,
                  borderBottomColor: colors.border,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
                  <AppText variant="body" style={{ fontFamily: fonts.medium, flex: 1 }}>
                    {t.name}
                  </AppText>
                  <Switch
                    value={!!selected}
                    onValueChange={(on) => toggleTopping(t.id, on)}
                    trackColor={{ true: colors.primary, false: colors.border }}
                    ios_backgroundColor={colors.border}
                    testID={`topping-switch-${t.id}`}
                  />
                </View>
                {selected ? (
                  <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={{ marginTop: spacing.s }}>
                    <Segmented
                      testID={`topping-placement-${t.id}`}
                      options={[
                        { label: 'Left ½', value: 'left' as const },
                        { label: 'Whole', value: 'whole' as const },
                        { label: 'Right ½', value: 'right' as const },
                      ]}
                      value={selected.placement}
                      onChange={(p) => setPlacement(t.id, p)}
                    />
                  </Animated.View>
                ) : null}
              </View>
            );
          })}
        </GroupCard>

        <GroupCard title="Special Instructions">
          <TextInput
            value={instructions}
            onChangeText={setInstructions}
            placeholder="e.g. well done, cut in squares…"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={200}
            testID="special-instructions-input"
            style={{
              minHeight: 70,
              color: colors.text,
              fontFamily: fonts.regular,
              fontSize: 15,
              textAlignVertical: 'top',
            }}
          />
        </GroupCard>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.card,
          borderTopLeftRadius: radius.lg,
          borderTopRightRadius: radius.lg,
          paddingHorizontal: spacing.m,
          paddingTop: spacing.m,
          paddingBottom: Math.max(insets.bottom, spacing.m),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.m,
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        }}
      >
        <View>
          <AppText variant="caption" muted>
            Your pizza
          </AppText>
          <Animated.View style={priceStyle}>
            <AppText variant="h3" color={colors.primary} testID="builder-price">
              {money(price)}
            </AppText>
          </Animated.View>
        </View>
        <PillButton label="Add to Order" icon="cart" testID="add-to-order-button" style={{ flex: 1 }} onPress={addToOrder} />
      </View>
    </View>
  );
}
