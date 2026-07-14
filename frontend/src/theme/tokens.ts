export const palette = {
  light: {
    primary: '#D32F2F',
    primaryForeground: '#FFFFFF',
    background: '#F2F2F7',
    card: '#FFFFFF',
    text: '#1C1C1E',
    textMuted: '#8E8E93',
    border: '#E5E5EA',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    surfaceTint: '#FDE8E8',
  },
  dark: {
    primary: '#FF453A',
    primaryForeground: '#FFFFFF',
    background: '#000000',
    card: '#1C1C1E',
    text: '#FFFFFF',
    textMuted: '#98989D',
    border: '#38383A',
    success: '#32D74B',
    warning: '#FF9F0A',
    error: '#FF453A',
    surfaceTint: '#331616',
  },
} as const;

export type ThemeColors = { [K in keyof typeof palette.light]: string };

export const spacing = { xs: 4, s: 8, sm: 12, m: 16, l: 24, xl: 32, xxl: 48 } as const;

export const radius = { sm: 12, card: 20, lg: 24, pill: 9999 } as const;

export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
  accent: 'PlayfairDisplay_700Bold',
  accentBlack: 'PlayfairDisplay_900Black',
} as const;

export const typeScale = {
  h1: 34,
  h2: 28,
  h3: 22,
  bodyLg: 17,
  body: 15,
  caption: 13,
} as const;
