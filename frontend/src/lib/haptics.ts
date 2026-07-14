import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const isNative = Platform.OS !== 'web';

export const haptics = {
  tap: () => { if (isNative) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
  medium: () => { if (isNative) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); },
  select: () => { if (isNative) void Haptics.selectionAsync(); },
  success: () => { if (isNative) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); },
  warning: () => { if (isNative) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); },
};

export type HapticKind = keyof typeof haptics | 'none';
