import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { PlayfairDisplay_700Bold, PlayfairDisplay_900Black } from '@expo-google-fonts/playfair-display';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/useTheme';

void SplashScreen.preventAutoHideAsync();

// Native iOS form sheet with detents; plain modal elsewhere (web preview / Android).
function sheetOptions(detent: number) {
  if (Platform.OS === 'ios') {
    return {
      presentation: 'formSheet' as const,
      sheetAllowedDetents: [detent],
      sheetGrabberVisible: true,
      sheetCornerRadius: 24,
    };
  }
  return { presentation: 'modal' as const };
}

export default function RootLayout() {
  const { colors } = useTheme();
  const [loaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_900Black,
  });

  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="pizza-builder" options={sheetOptions(0.97)} />
        <Stack.Screen name="add-item" options={sheetOptions(0.85)} />
        <Stack.Screen name="cart" options={{ presentation: 'modal' }} />
        <Stack.Screen name="sign-in" options={sheetOptions(0.93)} />
        <Stack.Screen name="checkout" options={{ presentation: 'modal' }} />
        <Stack.Screen name="order/[id]" options={{ presentation: 'modal', gestureEnabled: false }} />
        <Stack.Screen name="loyalty" options={sheetOptions(0.9)} />
      </Stack>
      <StatusBar style="auto" />
    </GestureHandlerRootView>
  );
}
