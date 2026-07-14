import React, { useMemo, useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Segmented } from '../components/native/Segmented';
import { AppText } from '../components/ui/AppText';
import { GroupCard } from '../components/ui/GroupCard';
import { PillButton } from '../components/ui/PillButton';
import { QtyStepper } from '../components/ui/QtyStepper';
import { ScalePress } from '../components/ui/ScalePress';
import { MENU } from '../data/menu';
import { TOPPINGS, toppingName } from '../data/toppings';
import { money } from '../lib/format';
import { haptics } from '../lib/haptics';
import { CALZONE_MAX_TOPPINGS, CALZONE_TOPPING, calzonePrice } from '../lib/pricing';
import { useCart } from '../state/cartStore';
import { fonts, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { CategoryId, MenuItem } from '../types/domain';

function findItem(category: CategoryId, itemId: string): MenuItem | undefined {
  return (MENU[category] ?? []).flatMap((s) => s.items).find((i) => i.id === itemId);
}

export default function AddItemScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { category, itemId } = useLocalSearchParams<{ category: string; itemId: string }>();
  const item = findItem(category as CategoryId, itemId ?? '');

  const isCalzone = item?.id === 'calzone-cyo';
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [calzoneToppings, setCalzoneToppings] = useState<string[]>([]);
  const addLine = useCart((s) => s.addLine);

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    if (isCalzone) return calzonePrice(calzoneToppings.length);
    if (item.sizes) return item.sizes[sizeIdx]?.price ?? 0;
    return item.price ?? 0;
  }, [item, isCalzone, calzoneToppings.length, sizeIdx]);

  if (!item) return null;

  const toggleCalzoneTopping = (id: string, on: boolean) => {
    if (on && calzoneToppings.length >= CALZONE_MAX_TOPPINGS) {
      haptics.warning();
      return;
    }
    haptics.select();
    setCalzoneToppings((prev) => (on ? [...prev, id] : prev.filter((t) => t !== id)));
  };

  const add = () => {
    const detail: string[] = [];
    if (item.sizes) detail.push(item.sizes[sizeIdx].label);
    if (item.description) detail.push(item.description);
    if (isCalzone && calzoneToppings.length > 0) detail.push(calzoneToppings.map(toppingName).join(', '));
    if (item.requires24hNotice) detail.push('24-hour notice required');
    addLine({
      kind: 'item',
      name: item.sizes ? `${item.name} — ${item.sizes[sizeIdx].label}` : item.name,
      detail,
      unitPrice,
      qty,
      itemId: item.id,
      requires24hNotice: item.requires24hNotice,
    });
    haptics.success();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="add-item-screen">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.m,
          paddingTop: spacing.l,
          gap: spacing.m,
        }}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="h2">{item.name}</AppText>
          {item.description ? (
            <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
              {item.description}
            </AppText>
          ) : null}
        </View>
        <ScalePress
          haptic="tap"
          onPress={() => router.back()}
          testID="add-item-close-button"
          accessibilityLabel="Close"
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.m, paddingBottom: 140 }}>
        {item.requires24hNotice ? (
          <View
            style={{
              backgroundColor: colors.surfaceTint,
              borderRadius: 12,
              padding: spacing.sm,
              marginTop: spacing.m,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.s,
            }}
          >
            <Ionicons name="time" size={16} color={colors.warning} />
            <AppText variant="caption" style={{ flex: 1 }}>
              This item requires 24-hour notice — the store will confirm your pickup/delivery time.
            </AppText>
          </View>
        ) : null}

        {item.sizes ? (
          <GroupCard title="Size">
            <Segmented
              testID="item-size-segment"
              options={item.sizes.map((s, i) => ({ label: `${s.label} ${money(s.price)}`, value: String(i) }))}
              value={String(sizeIdx)}
              onChange={(v) => setSizeIdx(Number(v))}
            />
          </GroupCard>
        ) : null}

        {isCalzone ? (
          <GroupCard
            title={`Toppings · ${money(CALZONE_TOPPING)} each`}
            caption={`Up to ${CALZONE_MAX_TOPPINGS} toppings.`}
          >
            {TOPPINGS.map((t, i) => {
              const on = calzoneToppings.includes(t.id);
              return (
                <View
                  key={t.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: spacing.s,
                    minHeight: 44,
                    borderBottomWidth: i === TOPPINGS.length - 1 ? 0 : 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <AppText variant="body" style={{ fontFamily: fonts.medium, flex: 1 }}>
                    {t.name}
                  </AppText>
                  <Switch
                    value={on}
                    onValueChange={(next) => toggleCalzoneTopping(t.id, next)}
                    disabled={!on && calzoneToppings.length >= CALZONE_MAX_TOPPINGS}
                    accessibilityState={{ disabled: !on && calzoneToppings.length >= CALZONE_MAX_TOPPINGS }}
                    style={!on && calzoneToppings.length >= CALZONE_MAX_TOPPINGS ? { opacity: 0.4 } : undefined}
                    trackColor={{ true: colors.primary, false: colors.border }}
                    ios_backgroundColor={colors.border}
                    testID={`calzone-topping-${t.id}`}
                  />
                </View>
              );
            })}
          </GroupCard>
        ) : null}

        <GroupCard title="Quantity">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="body" style={{ fontFamily: fonts.medium }}>
              How many?
            </AppText>
            <QtyStepper qty={qty} onChange={(q) => setQty(Math.max(1, q))} testID="item-qty" />
          </View>
        </GroupCard>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.card,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingHorizontal: spacing.m,
          paddingTop: spacing.m,
          paddingBottom: Math.max(insets.bottom, spacing.m),
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        }}
      >
        <PillButton
          label={`Add ${qty} to Order · ${money(unitPrice * qty)}`}
          icon="cart"
          testID="add-item-button"
          onPress={add}
        />
      </View>
    </View>
  );
}
