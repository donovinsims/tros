import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { OrderStatus } from '../types/domain';
import { MILESTONE_MESSAGES } from '../lib/tracking';

// NOTIFICATIONS SEAM — local notifications fired on mock milestone transitions.
// A real backend replaces these with push notifications (Expo Push API).

const isNative = Platform.OS !== 'web';

if (isNative) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNative) return false;
  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function notifyMilestone(status: OrderStatus, orderId: string): Promise<void> {
  if (!isNative) return;
  const message = MILESTONE_MESSAGES[status];
  if (!message) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: message.title, body: `${message.body} (${orderId})` },
      trigger: null,
    });
  } catch {
    // Notifications unavailable (e.g. simulator restrictions) — tracking UI still updates.
  }
}
