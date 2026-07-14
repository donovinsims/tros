import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from './AppText';

// iOS Settings-style grouped section card.
export function GroupCard({
  title,
  caption,
  children,
  style,
}: {
  title?: string;
  caption?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <View style={[{ marginTop: spacing.l }, style]}>
      {title ? (
        <AppText
          variant="caption"
          muted
          style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.s, marginLeft: spacing.xs }}
        >
          {title}
        </AppText>
      ) : null}
      <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m }}>{children}</View>
      {caption ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.s, marginLeft: spacing.xs }}>
          {caption}
        </AppText>
      ) : null}
    </View>
  );
}
