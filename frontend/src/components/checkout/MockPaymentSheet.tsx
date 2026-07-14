import React, { useState } from 'react';
import { ActivityIndicator, Modal, Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TEST_SAVED_CARD } from '../../config/payments';
import { money } from '../../lib/format';
import { haptics } from '../../lib/haptics';
import type { Cents } from '../../types/domain';
import { fonts, radius, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';
import { AppText } from '../ui/AppText';
import { ScalePress } from '../ui/ScalePress';

// TEST-MODE stand-in for Stripe PaymentSheet (see src/config/payments.ts for
// the real integration seam). Never charges anything.
interface Props {
  visible: boolean;
  total: Cents;
  onResult: (outcome: 'success' | 'cancelled') => void;
}

export function MockPaymentSheet({ visible, total, onResult }: Props) {
  const { colors, isDark } = useTheme();
  const [processing, setProcessing] = useState(false);

  const pay = () => {
    if (processing) return;
    setProcessing(true);
    haptics.medium();
    setTimeout(() => {
      setProcessing(false);
      haptics.success();
      onResult('success');
    }, 1300);
  };

  const cancel = () => {
    if (processing) return;
    onResult('cancelled');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={cancel}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <View
          testID="mock-payment-sheet"
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.lg,
            borderTopRightRadius: radius.lg,
            padding: spacing.m,
            paddingBottom: spacing.xl,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="h3">Pietro's Pizzeria</AppText>
            <ScalePress
              haptic="tap"
              onPress={cancel}
              testID="payment-sheet-cancel"
              accessibilityLabel="Cancel payment"
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </ScalePress>
          </View>

          <View
            style={{
              backgroundColor: colors.surfaceTint,
              borderRadius: radius.sm,
              padding: spacing.s,
              marginTop: spacing.sm,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.s,
            }}
          >
            <Ionicons name="flask" size={15} color={colors.warning} />
            <AppText variant="caption" style={{ flex: 1 }}>
              TEST MODE — Stripe placeholder keys. No real charge. Real PaymentSheet + Apple Pay activate in a dev
              build with live credentials.
            </AppText>
          </View>

          {Platform.OS !== 'android' ? (
            <ScalePress
              haptic="medium"
              onPress={pay}
              testID="apple-pay-button"
              accessibilityLabel={`Pay ${money(total)} with Apple Pay`}
              style={{
                minHeight: 52,
                borderRadius: radius.pill,
                backgroundColor: isDark ? '#FFFFFF' : '#000000',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 6,
                marginTop: spacing.m,
              }}
            >
              <Ionicons name="logo-apple" size={19} color={isDark ? '#000' : '#fff'} />
              <AppText variant="title" color={isDark ? '#000' : '#fff'} style={{ fontFamily: fonts.bold }}>
                Pay
              </AppText>
            </ScalePress>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.m }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <AppText variant="caption" muted>
              or pay with card
            </AppText>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: radius.card,
              padding: spacing.m,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
            }}
          >
            <Ionicons name="card" size={22} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <AppText variant="body" style={{ fontFamily: fonts.semibold }}>
                {TEST_SAVED_CARD.brand} •••• {TEST_SAVED_CARD.last4}
              </AppText>
              <AppText variant="caption" muted>
                Saved test card
              </AppText>
            </View>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          </View>

          <ScalePress
            haptic="none"
            onPress={pay}
            testID="mock-pay-button"
            accessibilityLabel={`Pay ${money(total)}`}
            style={{
              minHeight: 54,
              borderRadius: radius.pill,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: spacing.m,
              opacity: processing ? 0.8 : 1,
            }}
          >
            {processing ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <AppText variant="title" color={colors.primaryForeground} style={{ fontFamily: fonts.bold }}>
                Pay {money(total)}
              </AppText>
            )}
          </ScalePress>
        </View>
      </View>
    </Modal>
  );
}
