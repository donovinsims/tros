import React from 'react';
import { Alert, Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppText } from '../../components/ui/AppText';
import { PillButton } from '../../components/ui/PillButton';
import { ScalePress } from '../../components/ui/ScalePress';
import { Screen } from '../../components/ui/Screen';
import { STORE } from '../../config/store';
import { TEST_SAVED_CARD } from '../../config/payments';
import { haptics } from '../../lib/haptics';
import { useAuth } from '../../state/authStore';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

function InfoRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText variant="body" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
}

const PROVIDER_LABELS = { email: 'Email account', google: 'Google account', apple: 'Apple account' } as const;

export default function AccountScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { user, addresses, removeAddress, setUser } = useAuth();

  const confirmSignOut = () => {
    haptics.warning();
    if (Platform.OS === 'web') {
      if (window.confirm('Sign out of your account?')) setUser(null);
      return;
    }
    Alert.alert('Sign out?', 'You can sign back in anytime.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => setUser(null) },
    ]);
  };

  return (
    <Screen scroll testID="account-screen">
      <AppText variant="h1">Account</AppText>

      {!user ? (
        <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.m, alignItems: 'center', gap: spacing.s }}>
          <Ionicons name="person-circle-outline" size={52} color={colors.textMuted} />
          <AppText variant="title">Sign in to Pietro's</AppText>
          <AppText variant="caption" muted style={{ textAlign: 'center' }}>
            Reorder in seconds, save addresses, and earn free pizza with Pietro's Pizza Club.
          </AppText>
          <PillButton small label="Sign In or Create Account" icon="log-in-outline" testID="account-signin-button" style={{ marginTop: spacing.s }} onPress={() => router.push('/sign-in')} />
        </View>
      ) : (
        <>
          <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.m }} testID="account-profile-card">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.m }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surfaceTint, alignItems: 'center', justifyContent: 'center' }}>
                <AppText variant="h3" color={colors.primary}>
                  {user.name.charAt(0).toUpperCase()}
                </AppText>
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="title" testID="account-user-name">
                  {user.name}
                </AppText>
                <AppText variant="caption" muted>
                  {user.email}
                </AppText>
                <AppText variant="caption" color={colors.primary} style={{ marginTop: 2, fontFamily: fonts.semibold }}>
                  {PROVIDER_LABELS[user.provider]}
                </AppText>
              </View>
            </View>
          </View>

          <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.m }}>
            <AppText variant="h3">Saved Addresses</AppText>
            {addresses.length === 0 ? (
              <AppText variant="caption" muted style={{ marginTop: spacing.s }}>
                Added at checkout — your addresses will appear here.
              </AppText>
            ) : (
              addresses.map((a) => (
                <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
                  <Ionicons name="location-outline" size={18} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                      {a.label}
                    </AppText>
                    <AppText variant="caption" muted>
                      {a.street}, {a.city} {a.zip}
                    </AppText>
                  </View>
                  <ScalePress haptic="none" onPress={() => removeAddress(a.id)} testID={`account-remove-address-${a.id}`} accessibilityLabel={`Remove address ${a.label}`} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </ScalePress>
                </View>
              ))
            )}
          </View>

          <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.m }}>
            <AppText variant="h3">Payment</AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
              <Ionicons name="card" size={20} color={colors.primary} />
              <AppText variant="body" style={{ flex: 1, fontFamily: fonts.semibold }}>
                {TEST_SAVED_CARD.brand} •••• {TEST_SAVED_CARD.last4}
              </AppText>
              <View style={{ backgroundColor: colors.surfaceTint, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
                <AppText variant="caption" color={colors.warning} style={{ fontSize: 10, fontFamily: fonts.bold }}>
                  TEST
                </AppText>
              </View>
            </View>
          </View>

          <PillButton variant="tinted" label="Sign Out" icon="log-out-outline" testID="account-signout-button" style={{ marginTop: spacing.m }} onPress={confirmSignOut} />
        </>
      )}

      <View style={{ backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.m, marginTop: spacing.m }}>
        <AppText variant="h3">Visit Us</AppText>
        <InfoRow icon="location-outline" text={STORE.address} />
        <InfoRow icon="call-outline" text={STORE.phone} />
        {STORE.hours.map((h) => (
          <InfoRow key={h.days} icon="time-outline" text={`${h.days}: ${h.hours}`} />
        ))}
      </View>
    </Screen>
  );
}
