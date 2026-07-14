import React from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  safeTop?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Screen({ children, scroll, padded = true, safeTop = true, style, testID }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const base: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: safeTop ? insets.top + spacing.s : 0,
  };
  if (scroll) {
    return (
      <View style={[base, style]} testID={testID}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: padded ? spacing.m : 0, paddingBottom: 120 }}
        >
          {children}
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={[base, { paddingHorizontal: padded ? spacing.m : 0 }, style]} testID={testID}>
      {children}
    </View>
  );
}
