import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { fonts, typeScale } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

type Variant = 'h1' | 'h2' | 'h3' | 'title' | 'body' | 'caption' | 'price' | 'accent';

interface Props extends TextProps {
  variant?: Variant;
  muted?: boolean;
  color?: string;
}

export function AppText({ variant = 'body', muted, color, style, ...rest }: Props) {
  const { colors } = useTheme();
  const variants: Record<Variant, TextStyle> = {
    h1: { fontFamily: fonts.extrabold, fontSize: typeScale.h1, lineHeight: 40 },
    h2: { fontFamily: fonts.bold, fontSize: typeScale.h2, lineHeight: 34 },
    h3: { fontFamily: fonts.bold, fontSize: typeScale.h3, lineHeight: 28 },
    title: { fontFamily: fonts.semibold, fontSize: typeScale.bodyLg, lineHeight: 22 },
    body: { fontFamily: fonts.regular, fontSize: typeScale.body, lineHeight: 21 },
    caption: { fontFamily: fonts.medium, fontSize: typeScale.caption, lineHeight: 18 },
    price: { fontFamily: fonts.bold, fontSize: typeScale.bodyLg, lineHeight: 22 },
    accent: { fontFamily: fonts.accentBlack, fontSize: typeScale.h2, lineHeight: 36 },
  };
  return (
    <Text
      maxFontSizeMultiplier={1.5}
      {...rest}
      style={[variants[variant], { color: color ?? (muted ? colors.textMuted : colors.text) }, style]}
    />
  );
}
