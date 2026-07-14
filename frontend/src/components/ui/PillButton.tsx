import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from './AppText';
import { ScalePress } from './ScalePress';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'tinted';
  icon?: keyof typeof Ionicons.glyphMap;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function PillButton({ label, onPress, variant = 'primary', icon, small, style, testID }: Props) {
  const { colors } = useTheme();
  const isPrimary = variant === 'primary';
  const fg = isPrimary ? colors.primaryForeground : colors.primary;
  return (
    <ScalePress
      onPress={onPress}
      haptic="medium"
      testID={testID}
      accessibilityLabel={label}
      style={[
        {
          minHeight: small ? 44 : 54,
          borderRadius: radius.pill,
          backgroundColor: isPrimary ? colors.primary : colors.surfaceTint,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: spacing.l,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s }}>
        {icon ? <Ionicons name={icon} size={small ? 16 : 19} color={fg} /> : null}
        <AppText
          variant="title"
          color={fg}
          style={{ fontFamily: fonts.bold, fontSize: small ? 15 : 17 }}
        >
          {label}
        </AppText>
      </View>
    </ScalePress>
  );
}
