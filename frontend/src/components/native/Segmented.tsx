import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SegmentedControl } from '@expo/ui/community/segmented-control';
import { haptics } from '../../lib/haptics';
import { useTheme } from '../../theme/useTheme';

// Native-backed segmented control: SwiftUI segmented Picker on iOS (Expo Go supported),
// vendored fallback on web/Android. One shared API for the whole app.
interface Props<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Segmented<T extends string>({ options, value, onChange, style, testID }: Props<T>) {
  const { isDark } = useTheme();
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <View style={style} testID={testID}>
      <SegmentedControl
        values={options.map((o) => o.label)}
        selectedIndex={selectedIndex}
        appearance={isDark ? 'dark' : 'light'}
        onValueChange={(label) => {
          const opt = options.find((o) => o.label === label);
          if (opt && opt.value !== value) {
            haptics.select();
            onChange(opt.value);
          }
        }}
      />
    </View>
  );
}
