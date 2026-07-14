import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { OrderStatus } from '../../types/domain';
import { isTerminal, STATUS_META } from '../../lib/tracking';
import { useTheme } from '../../theme/useTheme';

export function StatusIcon({ status }: { status: OrderStatus }) {
  const { colors } = useTheme();
  const pulse = useSharedValue(1);
  const terminal = isTerminal(status);

  useEffect(() => {
    if (terminal) {
      pulse.value = withTiming(1, { duration: 200 });
    } else {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      );
    }
  }, [status, terminal]);

  const ringStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }} testID="tracking-status-icon">
      <Animated.View
        style={[
          {
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: terminal ? colors.success : colors.surfaceTint,
            alignItems: 'center',
            justifyContent: 'center',
          },
          ringStyle,
        ]}
      >
        <Ionicons
          name={STATUS_META[status].icon as keyof typeof Ionicons.glyphMap}
          size={42}
          color={terminal ? '#fff' : colors.primary}
        />
      </Animated.View>
    </View>
  );
}
