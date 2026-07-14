import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, TextInput, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { AppText } from '../components/ui/AppText';
import { GroupCard } from '../components/ui/GroupCard';
import { PillButton } from '../components/ui/PillButton';
import { ScalePress } from '../components/ui/ScalePress';
import { GOOGLE_AUTH_CONFIGURED, GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_IOS_CLIENT_ID } from '../config/auth';
import { haptics } from '../lib/haptics';
import { authService } from '../services';
import { useAuth } from '../state/authStore';
import { fonts, radius, spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import type { User } from '../types/domain';

WebBrowser.maybeCompleteAuthSession();

type Busy = 'email' | 'google' | 'apple' | null;

export default function SignInScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  // Real Google path (activates once real client IDs replace placeholders in config/auth.ts)
  const [, googleResponse, promptGoogleAsync] = Google.useAuthRequest({
    clientId: GOOGLE_OAUTH_CLIENT_ID,
    iosClientId: GOOGLE_OAUTH_IOS_CLIENT_ID,
  });

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => setAppleAvailable(false));
    }
  }, []);

  const done = (user: User) => {
    setUser(user);
    haptics.success();
    router.back();
  };

  useEffect(() => {
    if (googleResponse?.type === 'success' && googleResponse.authentication?.accessToken) {
      void (async () => {
        try {
          const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
            headers: { Authorization: `Bearer ${googleResponse.authentication!.accessToken}` },
          });
          const info = (await res.json()) as { id: string; name: string; email: string };
          done(await authService.signInWithGoogle(info));
        } catch {
          setError('Google sign-in failed. Please try again.');
        } finally {
          setBusy(null);
        }
      })();
    } else if (googleResponse && googleResponse.type !== 'success') {
      setBusy(null);
    }
  }, [googleResponse]);

  const submitEmail = async () => {
    if (busy) return;
    setError(null);
    setBusy('email');
    try {
      const user =
        mode === 'signup'
          ? await authService.signUpWithEmail(name, email, password)
          : await authService.signInWithEmail(email, password);
      done(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const signInGoogle = async () => {
    if (busy) return;
    setError(null);
    setBusy('google');
    try {
      if (GOOGLE_AUTH_CONFIGURED) {
        await promptGoogleAsync();
      } else {
        done(await authService.signInWithGoogle());
        setBusy(null);
      }
    } catch {
      setError('Google sign-in failed. Please try again.');
      setBusy(null);
    }
  };

  const signInApple = async () => {
    if (busy) return;
    setError(null);
    setBusy('apple');
    try {
      if (appleAvailable) {
        const cred = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        const fullName = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(' ') || null;
        done(await authService.signInWithApple({ id: cred.user, name: fullName, email: cred.email }));
      } else {
        done(await authService.signInWithApple());
      }
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== 'ERR_REQUEST_CANCELED') setError('Apple sign-in failed. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const inputStyle = {
    minHeight: 48,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  } as const;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="sign-in-screen">
      <ScrollView contentContainerStyle={{ padding: spacing.m, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.s }}>
          <View>
            <AppText variant="accent">Pietro's</AppText>
            <AppText variant="caption" muted style={{ marginTop: 2 }}>
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </AppText>
          </View>
          <ScalePress
            haptic="tap"
            onPress={() => router.back()}
            testID="sign-in-close-button"
            accessibilityLabel="Close sign in"
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </ScalePress>
        </View>

        <GroupCard>
          {mode === 'signup' ? (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Name"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              style={inputStyle}
              testID="auth-name-input"
            />
          ) : null}
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={inputStyle}
            testID="auth-email-input"
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            style={[inputStyle, { borderBottomWidth: 0 }]}
            testID="auth-password-input"
          />
        </GroupCard>

        {error ? (
          <View
            testID="auth-error"
            style={{ backgroundColor: colors.surfaceTint, borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.sm }}
          >
            <AppText variant="caption" color={colors.error}>
              {error}
            </AppText>
          </View>
        ) : null}

        <PillButton
          label={busy === 'email' ? 'One moment…' : mode === 'signup' ? 'Create Account' : 'Sign In'}
          icon={busy === 'email' ? undefined : 'log-in-outline'}
          testID="auth-submit-button"
          style={{ marginTop: spacing.m }}
          onPress={() => void submitEmail()}
        />
        <ScalePress
          haptic="tap"
          onPress={() => {
            setError(null);
            setMode(mode === 'signin' ? 'signup' : 'signin');
          }}
          testID="auth-toggle-mode"
          style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: spacing.s }}
        >
          <AppText variant="caption" color={colors.primary} style={{ fontFamily: fonts.semibold }}>
            {mode === 'signin' ? "New here? Create an account" : 'Already have an account? Sign in'}
          </AppText>
        </ScalePress>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.l }}>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          <AppText variant="caption" muted>
            or continue with
          </AppText>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
        </View>

        {appleAvailable ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={
              isDark
                ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={27}
            style={{ height: 54, width: '100%' }}
            onPress={() => void signInApple()}
            testID="apple-sign-in-button"
          />
        ) : (
          <ScalePress
            haptic="medium"
            onPress={() => void signInApple()}
            testID="apple-sign-in-button"
            accessibilityLabel="Sign in with Apple"
            style={{
              minHeight: 54,
              borderRadius: 27,
              backgroundColor: isDark ? '#FFFFFF' : '#000000',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: spacing.s,
            }}
          >
            <Ionicons name="logo-apple" size={20} color={isDark ? '#000' : '#fff'} />
            <AppText variant="title" color={isDark ? '#000' : '#fff'} style={{ fontFamily: fonts.bold }}>
              {busy === 'apple' ? 'One moment…' : 'Sign in with Apple'}
            </AppText>
          </ScalePress>
        )}

        <ScalePress
          haptic="medium"
          onPress={() => void signInGoogle()}
          testID="google-sign-in-button"
          accessibilityLabel="Sign in with Google"
          style={{
            minHeight: 54,
            borderRadius: 27,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: spacing.s,
            marginTop: spacing.sm,
          }}
        >
          {busy === 'google' ? (
            <ActivityIndicator size="small" color={colors.text} />
          ) : (
            <Ionicons name="logo-google" size={19} color={colors.text} />
          )}
          <AppText variant="title" style={{ fontFamily: fonts.bold }}>
            Sign in with Google
          </AppText>
        </ScalePress>

        {!GOOGLE_AUTH_CONFIGURED ? (
          <AppText variant="caption" muted style={{ textAlign: 'center', marginTop: spacing.m }} testID="auth-test-mode-note">
            TEST MODE: Google uses a placeholder client ID and signs in a labeled test identity. Demo email account:
            maria@pietros.app / pizza123
          </AppText>
        ) : null}
      </ScrollView>
    </View>
  );
}
