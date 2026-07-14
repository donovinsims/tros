import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeOut } from 'react-native-reanimated';
import type { CartLine } from '../../types/domain';
import { money } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { QtyStepper } from '../ui/QtyStepper';
import { ScalePress } from '../ui/ScalePress';

interface Props {
  line: CartLine;
  onQty: (qty: number) => void;
  onRemove: () => void;
}

export function CartLineRow({ line, onQty, onRemove }: Props) {
  const { colors } = useTheme();

  const remove = () => {
    haptics.medium();
    onRemove();
  };

  const renderRightActions = () => (
    <ScalePress
      haptic="none"
      onPress={remove}
      accessibilityLabel={`Remove ${line.name}`}
      testID={`cart-swipe-delete-${line.id}`}
      style={{
        width: 72,
        marginLeft: spacing.s,
        borderRadius: radius.card,
        backgroundColor: colors.error,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name="trash" size={22} color="#fff" />
    </ScalePress>
  );

  return (
    <Animated.View exiting={FadeOut.duration(200)} style={{ marginTop: spacing.sm }}>
      <ReanimatedSwipeable renderRightActions={renderRightActions} rightThreshold={40} friction={2} overshootRight={false}>
        <View
          testID={`cart-line-${line.id}`}
          style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.m }}>
            <View style={{ flex: 1 }}>
              <AppText variant="title">{line.name}</AppText>
              {line.detail.map((d) => (
                <AppText key={d} variant="caption" muted style={{ marginTop: 2 }}>
                  {d}
                </AppText>
              ))}
            </View>
            <AppText variant="price" testID={`cart-line-total-${line.id}`}>
              {money(line.unitPrice * line.qty)}
            </AppText>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: spacing.m,
            }}
          >
            <QtyStepper qty={line.qty} onChange={onQty} min={0} testID={`cart-qty-${line.id}`} />
            <ScalePress
              haptic="none"
              onPress={remove}
              accessibilityLabel={`Remove ${line.name}`}
              testID={`cart-remove-${line.id}`}
              style={{ minWidth: 44, minHeight: 32, alignItems: 'center', justifyContent: 'center' }}
            >
              <AppText variant="caption" color={colors.error} style={{ fontFamily: fonts.semibold }}>
                Remove
              </AppText>
            </ScalePress>
          </View>
        </View>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}
