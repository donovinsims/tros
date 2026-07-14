import React from 'react';
import { View } from 'react-native';
import { spacing } from '../../theme/tokens';
import { AppText } from './AppText';

export function SectionHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: spacing.xl,
        marginBottom: spacing.sm,
      }}
    >
      <AppText variant="h3">{title}</AppText>
      {right}
    </View>
  );
}
