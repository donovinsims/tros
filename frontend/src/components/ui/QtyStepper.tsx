import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from './AppText';
import { ScalePress } from './ScalePress';

interface Props {
  qty: number;
  onChange: (qty: number) => void;
  min?: number;
  testID?: string;
}

export function QtyStepper({ qty, onChange, min = 1, testID }: Props) {
  const { colors } = useTheme();
  const btn = (icon: 'remove' | 'add', onPress: () => void, disabled: boolean, id: string) => (
    <ScalePress
      haptic="select"
      onPress={onPress}
      disabled={disabled}
      testID={id}
      accessibilityLabel={icon === 'add' ? 'Increase quantity' : 'Decrease quantity'}
      style={{
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Ionicons name={icon} size={18} color={colors.text} />
    </ScalePress>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} testID={testID}>
      {btn('remove', () => onChange(qty - 1), qty <= min, `${testID ?? 'qty'}-minus`)}
      <AppText variant="title" style={{ fontFamily: fonts.bold, minWidth: 22, textAlign: 'center' }}>
        {qty}
      </AppText>
      {btn('add', () => onChange(qty + 1), false, `${testID ?? 'qty'}-plus`)}
    </View>
  );
}
